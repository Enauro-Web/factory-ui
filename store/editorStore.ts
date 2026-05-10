"use client"
import { create } from "zustand"

export type AnimationType = "blink" | "rotate" | "visibility"

export interface Animation {
  type: AnimationType
  condition: string
  params: Record<string, unknown>
}

export interface ScadaNode {
  id: string
  type: "rect" | "circle" | "text" | "line" | "tank" | "valve" | "pump" | "indicator" | "dynamic-text"
  x: number
  y: number
  width?: number
  height?: number
  rotation?: number
  visible?: boolean
  props: Record<string, unknown>
  bindings: Record<string, string>
  animations: Animation[]
}

interface EditorState {
  nodes: ScadaNode[]
  selectedIds: string[]
  graphicId: string | null
  graphicName: string
  isDirty: boolean
  history: ScadaNode[][]
  historyIndex: number

  setGraphic: (id: string | null, name: string, nodes: ScadaNode[]) => void
  addNode: (node: ScadaNode) => void
  updateNode: (id: string, patch: Partial<ScadaNode>) => void
  removeNode: (id: string) => void
  setSelectedIds: (ids: string[]) => void
  moveNodeOrder: (id: string, direction: "up" | "down") => void
  toggleVisibility: (id: string) => void
  setDirty: (dirty: boolean) => void
  clearCanvas: () => void
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean
}

function pushHistory(history: ScadaNode[][], index: number, nodes: ScadaNode[]) {
  const trimmed = history.slice(0, index + 1)
  const next = [...trimmed, [...nodes]]
  if (next.length > 50) next.shift()
  return { history: next, historyIndex: next.length - 1 }
}

export const useEditorStore = create<EditorState>((set, get) => ({
  nodes: [],
  selectedIds: [],
  graphicId: null,
  graphicName: "Untitled",
  isDirty: false,
  history: [[]],
  historyIndex: 0,

  setGraphic: (id, name, nodes) =>
    set({ graphicId: id, graphicName: name, nodes, isDirty: false, history: [nodes], historyIndex: 0 }),

  addNode: (node) =>
    set((s) => {
      const nodes = [...s.nodes, node]
      return { nodes, isDirty: true, ...pushHistory(s.history, s.historyIndex, nodes) }
    }),

  updateNode: (id, patch) =>
    set((s) => {
      const nodes = s.nodes.map((n) => (n.id === id ? { ...n, ...patch } : n))
      return { nodes, isDirty: true, ...pushHistory(s.history, s.historyIndex, nodes) }
    }),

  removeNode: (id) =>
    set((s) => {
      const nodes = s.nodes.filter((n) => n.id !== id)
      return {
        nodes,
        selectedIds: s.selectedIds.filter((sid) => sid !== id),
        isDirty: true,
        ...pushHistory(s.history, s.historyIndex, nodes),
      }
    }),

  setSelectedIds: (ids) => set({ selectedIds: ids }),

  moveNodeOrder: (id, direction) =>
    set((s) => {
      const idx = s.nodes.findIndex((n) => n.id === id)
      if (idx < 0) return s
      const nodes = [...s.nodes]
      const target = direction === "up" ? idx + 1 : idx - 1
      if (target < 0 || target >= nodes.length) return s
      ;[nodes[idx], nodes[target]] = [nodes[target], nodes[idx]]
      return { nodes, isDirty: true, ...pushHistory(s.history, s.historyIndex, nodes) }
    }),

  toggleVisibility: (id) =>
    set((s) => {
      const nodes = s.nodes.map((n) =>
        n.id === id ? { ...n, visible: n.visible === false ? true : false } : n
      )
      return { nodes, isDirty: true, ...pushHistory(s.history, s.historyIndex, nodes) }
    }),

  setDirty: (dirty) => set({ isDirty: dirty }),

  clearCanvas: () =>
    set((s) => ({ nodes: [], selectedIds: [], isDirty: true, ...pushHistory(s.history, s.historyIndex, []) })),

  undo: () =>
    set((s) => {
      if (s.historyIndex <= 0) return s
      const newIndex = s.historyIndex - 1
      return { nodes: [...s.history[newIndex]], historyIndex: newIndex, isDirty: true }
    }),

  redo: () =>
    set((s) => {
      if (s.historyIndex >= s.history.length - 1) return s
      const newIndex = s.historyIndex + 1
      return { nodes: [...s.history[newIndex]], historyIndex: newIndex, isDirty: true }
    }),

  canUndo: () => get().historyIndex > 0,
  canRedo: () => get().historyIndex < get().history.length - 1,
}))
