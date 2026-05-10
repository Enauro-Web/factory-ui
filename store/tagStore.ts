"use client"
import { create } from "zustand"

export interface TagDefinition {
  id: string
  name: string
  topic: string
  path: string
  type: "number" | "boolean" | "string"
  tenantId: string
}

interface TagState {
  tags: TagDefinition[]
  values: Record<string, unknown>
  setTags: (tags: TagDefinition[]) => void
  addTag: (tag: TagDefinition) => void
  removeTag: (id: string) => void
  updateTag: (id: string, patch: Partial<TagDefinition>) => void
  setTagValue: (name: string, value: unknown) => void
  setTagValues: (values: Record<string, unknown>) => void
}

export const useTagStore = create<TagState>((set) => ({
  tags: [],
  values: {},

  setTags: (tags) => set({ tags }),

  addTag: (tag) => set((s) => ({ tags: [...s.tags, tag] })),

  removeTag: (id) => set((s) => ({ tags: s.tags.filter((t) => t.id !== id) })),

  updateTag: (id, patch) =>
    set((s) => ({ tags: s.tags.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),

  setTagValue: (name, value) =>
    set((s) => ({ values: { ...s.values, [name]: value } })),

  setTagValues: (values) =>
    set((s) => ({ values: { ...s.values, ...values } })),
}))
