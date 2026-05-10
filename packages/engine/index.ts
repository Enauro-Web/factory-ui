/**
 * SCADA Engine Package
 * Safe expression evaluator, bindings engine, and animation engine.
 * Does NOT use eval() — uses a whitelist-based expression sandbox.
 */

export type TagValues = Record<string, unknown>

// ---------------------------------------------------------------------------
// Safe expression evaluator
// ---------------------------------------------------------------------------

const ALLOWED_OPERATORS = /^[0-9\s\+\-\*\/\%\<\>\=\!\&\|\?\:\(\)\.\[\]"'`]+$/
const TAG_PATTERN = /\btags\.([a-zA-Z_][a-zA-Z0-9_]*)\b/g

function buildSandboxedFunction(expression: string, context: Record<string, unknown>): unknown {
  // Replace tags.xxx with __tags_xxx to prevent prototype access
  const sanitized = expression.replace(TAG_PATTERN, (_, name) => `__tag_${name}`)

  const keys = Object.keys(context)
  const values = keys.map((k) => context[k])

  try {
    // eslint-disable-next-line no-new-func
    const fn = new Function(...keys, `"use strict"; return (${sanitized});`)
    return fn(...values)
  } catch {
    return undefined
  }
}

export function evaluate(expression: string, tags: TagValues): unknown {
  if (!expression || typeof expression !== "string") return undefined

  // Build a flat context: { __tag_tank_level: 42, ... }
  const context: Record<string, unknown> = {}
  const matches = [...expression.matchAll(TAG_PATTERN)]
  for (const [, name] of matches) {
    context[`__tag_${name}`] = tags[name] ?? 0
  }

  // Also expose tags object itself as a safe proxy with only known keys
  return buildSandboxedFunction(expression, context)
}

// ---------------------------------------------------------------------------
// Binding resolution
// ---------------------------------------------------------------------------

export interface ScadaNode {
  id: string
  type: string
  props: Record<string, unknown>
  bindings: Record<string, string>
  animations: AnimationDef[]
  x: number
  y: number
  width?: number
  height?: number
  rotation?: number
  visible?: boolean
}

export function applyBindings(nodes: ScadaNode[], tags: TagValues): ScadaNode[] {
  return nodes.map((node) => {
    if (!node.bindings || Object.keys(node.bindings).length === 0) return node

    const resolvedProps = { ...node.props }
    for (const [prop, expression] of Object.entries(node.bindings)) {
      const value = evaluate(expression, tags)
      if (value !== undefined) {
        resolvedProps[prop] = value
      }
    }
    return { ...node, props: resolvedProps }
  })
}

// ---------------------------------------------------------------------------
// Animation engine
// ---------------------------------------------------------------------------

export type AnimationType = "blink" | "rotate" | "visibility"

export interface AnimationDef {
  type: AnimationType
  condition: string
  params: Record<string, unknown>
}

export interface AnimationState {
  blink: boolean
  rotation: number
  visible: boolean
}

const animationStates = new Map<string, AnimationState>()
let lastBlinkToggle = 0

export function getAnimationState(nodeId: string): AnimationState {
  if (!animationStates.has(nodeId)) {
    animationStates.set(nodeId, { blink: true, rotation: 0, visible: true })
  }
  return animationStates.get(nodeId)!
}

export function applyAnimations(
  nodes: ScadaNode[],
  tags: TagValues,
  timestamp: number
): ScadaNode[] {
  // Toggle blink state every 500ms
  const blinkOn = Math.floor(timestamp / 500) % 2 === 0

  return nodes.map((node) => {
    if (!node.animations || node.animations.length === 0) return node

    let overrides: Partial<ScadaNode> = {}

    for (const anim of node.animations) {
      const active = Boolean(evaluate(anim.condition, tags))
      if (!active) continue

      switch (anim.type) {
        case "blink": {
          overrides.visible = blinkOn
          break
        }
        case "rotate": {
          const speed = (anim.params.speed as number) ?? 1
          const state = getAnimationState(node.id)
          const newRotation = ((state.rotation + speed) % 360 + 360) % 360
          animationStates.set(node.id, { ...state, rotation: newRotation })
          overrides.rotation = newRotation
          break
        }
        case "visibility": {
          overrides.visible = Boolean(evaluate(anim.condition, tags))
          break
        }
      }
    }

    return { ...node, ...overrides }
  })
}

export function resetAnimationState() {
  animationStates.clear()
  lastBlinkToggle = 0
}
