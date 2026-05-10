"use client"
/**
 * MQTT WebSocket client for RabbitMQ (web_mqtt plugin).
 * Connects once and manages subscriptions dynamically.
 * Uses mqtt.js with WebSocket transport.
 */
import mqtt, { type MqttClient } from "mqtt"
import { useTagStore, type TagDefinition } from "@/store/tagStore"
import { useMqttStore } from "@/store/mqttStore"

let client: MqttClient | null = null
let tags: TagDefinition[] = []

function getNestedValue(obj: unknown, path: string): unknown {
  if (!path || obj == null) return obj
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc != null && typeof acc === "object") {
      return (acc as Record<string, unknown>)[key]
    }
    return undefined
  }, obj)
}

function handleMessage(topic: string, payload: Buffer) {
  let parsed: unknown
  try {
    parsed = JSON.parse(payload.toString())
  } catch {
    parsed = payload.toString()
  }

  const matchingTags = tags.filter((t) => t.topic === topic)
  const values: Record<string, unknown> = {}

  for (const tag of matchingTags) {
    const value = tag.path ? getNestedValue(parsed, tag.path) : parsed

    // Type coercion
    if (tag.type === "number") {
      values[tag.name] = Number(value)
    } else if (tag.type === "boolean") {
      values[tag.name] = Boolean(value)
    } else {
      values[tag.name] = String(value ?? "")
    }
  }

  if (Object.keys(values).length > 0) {
    useTagStore.getState().setTagValues(values)
  }
}

export function connectMqtt(url: string, username: string, password: string) {
  if (client?.connected) return

  useMqttStore.getState().setStatus("connecting")

  client = mqtt.connect(url, {
    username,
    password,
    reconnectPeriod: 3000,
    connectTimeout: 10000,
    protocolVersion: 5,
  })

  client.on("connect", () => {
    useMqttStore.getState().setStatus("connected")
    // Re-subscribe all current topics
    const topics = useTagStore.getState().tags.map((t) => t.topic)
    const uniqueTopics = [...new Set(topics)]
    for (const topic of uniqueTopics) {
      client?.subscribe(topic)
    }
  })

  client.on("message", handleMessage)

  client.on("error", () => {
    useMqttStore.getState().setStatus("error")
  })

  client.on("close", () => {
    useMqttStore.getState().setStatus("disconnected")
  })
}

export function disconnectMqtt() {
  client?.end(true)
  client = null
  useMqttStore.getState().setStatus("disconnected")
}

export function syncSubscriptions(newTags: TagDefinition[]) {
  tags = newTags
  if (!client?.connected) return

  const currentTopics = useMqttStore.getState().subscribedTopics
  const neededTopics = new Set(newTags.map((t) => t.topic))

  // Subscribe new topics
  for (const topic of neededTopics) {
    if (!currentTopics.has(topic)) {
      client.subscribe(topic, () => {
        useMqttStore.getState().addTopic(topic)
      })
    }
  }

  // Unsubscribe removed topics
  for (const topic of currentTopics) {
    if (!neededTopics.has(topic)) {
      client.unsubscribe(topic, () => {
        useMqttStore.getState().removeTopic(topic)
      })
    }
  }
}

export function publishMessage(topic: string, payload: unknown) {
  if (!client?.connected) return
  client.publish(topic, JSON.stringify(payload))
}
