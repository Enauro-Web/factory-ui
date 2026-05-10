"use client"
import { use, useEffect, useState } from "react"
import { Wifi, WifiOff, Play } from "lucide-react"
import { RuntimeCanvas } from "@/components/runtime/RuntimeCanvas"
import { connectMqtt, disconnectMqtt, syncSubscriptions } from "@/lib/mqtt-client"
import { useTagStore } from "@/store/tagStore"
import { useMqttStore } from "@/store/mqttStore"
import type { ScadaNode } from "@/packages/engine"

interface PageInstance {
  id: string
  graphicId: string
  x: number
  y: number
}

interface PageDef {
  id: string
  name: string
  config: { instances: PageInstance[] }
}

interface GraphicData {
  id: string
  name: string
  data: { nodes: ScadaNode[] }
}

export default function RuntimePage({ params }: { params: Promise<{ appId: string }> }) {
  const { appId } = use(params)
  const [pages, setPages] = useState<PageDef[]>([])
  const [activePage, setActivePage] = useState<PageDef | null>(null)
  const [graphicsCache, setGraphicsCache] = useState<Record<string, GraphicData>>({})
  const [resolvedNodes, setResolvedNodes] = useState<ScadaNode[]>([])
  const { setTags, tags } = useTagStore()
  const mqttStatus = useMqttStore((s) => s.status)

  // Load app pages
  useEffect(() => {
    fetch(`/api/pages?appId=${appId}`)
      .then((r) => r.json())
      .then((data: PageDef[]) => {
        setPages(data)
        if (data.length > 0) setActivePage(data[0])
      })
  }, [appId])

  // Load tags and connect MQTT
  useEffect(() => {
    fetch("/api/tags")
      .then((r) => r.json())
      .then((data) => {
        setTags(data)
        syncSubscriptions(data)
      })

    const mqttUrl = process.env.NEXT_PUBLIC_MQTT_URL ?? "ws://localhost:15675/ws"
    const mqttUser = process.env.NEXT_PUBLIC_MQTT_USER ?? "factory"
    const mqttPass = process.env.NEXT_PUBLIC_MQTT_PASS ?? "factory_secret"
    connectMqtt(mqttUrl, mqttUser, mqttPass)

    return () => disconnectMqtt()
  }, [setTags])

  // Sync subscriptions when tags change
  useEffect(() => {
    syncSubscriptions(tags)
  }, [tags])

  // Load graphics for active page
  useEffect(() => {
    if (!activePage) return

    async function loadGraphics() {
      if (!activePage) return
      const instances = activePage.config.instances
      const needed = instances.map((i) => i.graphicId).filter((id) => !graphicsCache[id])

      const fetched: Record<string, GraphicData> = {}
      await Promise.all(
        needed.map(async (id) => {
          const res = await fetch(`/api/graphics/${id}`)
          if (res.ok) fetched[id] = await res.json()
        })
      )

      const cache = { ...graphicsCache, ...fetched }
      setGraphicsCache(cache)

      // Compose all nodes from instances
      const allNodes: ScadaNode[] = []
      for (const inst of instances) {
        const graphic = cache[inst.graphicId]
        if (!graphic) continue
        for (const node of graphic.data.nodes) {
          allNodes.push({ ...node, x: node.x + inst.x, y: node.y + inst.y })
        }
      }
      setResolvedNodes(allNodes)
    }

    loadGraphics()
  }, [activePage, graphicsCache])

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-zinc-100">
      <header className="flex items-center gap-3 px-4 py-2 bg-zinc-900 border-b border-zinc-800 shrink-0">
        <Play className="h-4 w-4 text-green-400" />
        <h1 className="text-sm font-semibold">Runtime Player</h1>

        {/* Page tabs */}
        <div className="flex items-center gap-1 ml-4">
          {pages.map((page) => (
            <button
              key={page.id}
              onClick={() => setActivePage(page)}
              className={`px-3 py-1 text-xs rounded transition-colors ${activePage?.id === page.id ? "bg-zinc-700 text-zinc-100" : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800"}`}
            >
              {page.name}
            </button>
          ))}
        </div>

        {/* MQTT status */}
        <div className="ml-auto flex items-center gap-2">
          {mqttStatus === "connected" ? (
            <Wifi className="h-4 w-4 text-green-400" />
          ) : (
            <WifiOff className="h-4 w-4 text-zinc-600" />
          )}
          <span className="text-xs text-zinc-500 capitalize">{mqttStatus}</span>
        </div>
      </header>

      <main className="flex-1 overflow-auto flex items-center justify-center bg-zinc-950 p-4">
        {activePage ? (
          <RuntimeCanvas nodes={resolvedNodes} />
        ) : (
          <div className="text-zinc-600 text-sm">No pages in this app</div>
        )}
      </main>
    </div>
  )
}
