"use client"
import { create } from "zustand"

type ConnectionStatus = "disconnected" | "connecting" | "connected" | "error"

interface MqttState {
  status: ConnectionStatus
  subscribedTopics: Set<string>
  setStatus: (status: ConnectionStatus) => void
  addTopic: (topic: string) => void
  removeTopic: (topic: string) => void
  clearTopics: () => void
}

export const useMqttStore = create<MqttState>((set) => ({
  status: "disconnected",
  subscribedTopics: new Set(),

  setStatus: (status) => set({ status }),

  addTopic: (topic) =>
    set((s) => {
      const next = new Set(s.subscribedTopics)
      next.add(topic)
      return { subscribedTopics: next }
    }),

  removeTopic: (topic) =>
    set((s) => {
      const next = new Set(s.subscribedTopics)
      next.delete(topic)
      return { subscribedTopics: next }
    }),

  clearTopics: () => set({ subscribedTopics: new Set() }),
}))
