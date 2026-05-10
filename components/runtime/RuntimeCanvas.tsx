"use client"
import { useEffect, useRef, useCallback } from "react"
import { Stage, Layer, Rect, Circle, Text, Line } from "react-konva"
import { useTagStore } from "@/store/tagStore"
import { applyBindings, applyAnimations, type ScadaNode } from "@/packages/engine"
import { Tank } from "@/components/canvas/widgets/Tank"
import { Valve } from "@/components/canvas/widgets/Valve"
import { Pump } from "@/components/canvas/widgets/Pump"
import { Indicator } from "@/components/canvas/widgets/Indicator"
import { DynamicText } from "@/components/canvas/widgets/DynamicText"

interface RuntimeNodeProps {
  node: ScadaNode
}

function RuntimeNode({ node }: RuntimeNodeProps) {
  const p = node.props as Record<string, unknown>
  const baseProps = { x: node.x, y: node.y, rotation: node.rotation ?? 0, visible: node.visible !== false }

  switch (node.type) {
    case "rect":
      return <Rect {...baseProps} width={(p.width as number) ?? 100} height={(p.height as number) ?? 60} fill={String(p.fill ?? "#3b82f6")} stroke={String(p.stroke ?? "")} strokeWidth={(p.strokeWidth as number) ?? 0} />
    case "circle":
      return <Circle {...baseProps} radius={(p.radius as number) ?? 40} fill={String(p.fill ?? "#8b5cf6")} stroke={String(p.stroke ?? "")} strokeWidth={(p.strokeWidth as number) ?? 0} />
    case "text":
      return <Text {...baseProps} text={String(p.text ?? "")} fontSize={(p.fontSize as number) ?? 16} fill={String(p.fill ?? "#f1f5f9")} />
    case "line":
      return <Line {...baseProps} points={(p.points as number[]) ?? [0, 0, 100, 0]} stroke={String(p.stroke ?? "#94a3b8")} strokeWidth={(p.strokeWidth as number) ?? 2} />
    case "tank":
      return <Tank {...baseProps} width={(p.width as number) ?? 60} height={(p.height as number) ?? 100} level={(p.level as number) ?? 0} fill={String(p.fill ?? "#3b82f6")} label={String(p.label ?? "")} />
    case "valve":
      return <Valve {...baseProps} size={(p.size as number) ?? 40} open={Boolean(p.open ?? true)} />
    case "pump":
      return <Pump {...baseProps} size={(p.size as number) ?? 50} running={Boolean(p.running ?? false)} rotation={node.rotation ?? 0} />
    case "indicator":
      return <Indicator {...baseProps} size={(p.size as number) ?? 30} active={Boolean(p.active ?? false)} />
    case "dynamic-text":
      return <DynamicText {...baseProps} width={(p.width as number) ?? 80} height={(p.height as number) ?? 36} value={p.value} unit={String(p.unit ?? "")} />
    default:
      return null
  }
}

interface RuntimeCanvasProps {
  nodes: ScadaNode[]
  width?: number
  height?: number
}

export function RuntimeCanvas({ nodes, width = 1200, height = 800 }: RuntimeCanvasProps) {
  const tagValues = useTagStore((s) => s.values)
  const rafRef = useRef<number>(0)
  const timestampRef = useRef(0)
  const [resolvedNodes, setResolvedNodes] = React.useState<ScadaNode[]>(nodes)

  const tick = useCallback((ts: number) => {
    timestampRef.current = ts
    const tags = useTagStore.getState().values
    let result = applyBindings(nodes, tags)
    result = applyAnimations(result, tags, ts)
    setResolvedNodes(result)
    rafRef.current = requestAnimationFrame(tick)
  }, [nodes])

  useEffect(() => {
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [tick])

  return (
    <Stage width={width} height={height} style={{ background: "#18181b" }}>
      <Layer>
        {resolvedNodes.map((node) => (
          <RuntimeNode key={node.id} node={node} />
        ))}
      </Layer>
    </Stage>
  )
}

// Fix missing React import for useState
import React from "react"
