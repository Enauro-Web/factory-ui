"use client"
import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Topbar } from "@/components/editor/Topbar"
import { Sidebar } from "@/components/editor/Sidebar"
import { Canvas } from "@/components/editor/Canvas"
import { PropertiesPanel } from "@/components/editor/PropertiesPanel"
import { LayersPanel } from "@/components/editor/LayersPanel"
import { useEditorStore } from "@/store/editorStore"

interface Graphic {
  id: string
  name: string
  data: { nodes: ReturnType<typeof useEditorStore.getState>["nodes"] }
}

export default function EditorPage() {
  const router = useRouter()
  const { nodes, graphicId, graphicName, setGraphic, setDirty } = useEditorStore()
  const [graphics, setGraphics] = useState<Graphic[]>([])

  useEffect(() => {
    fetch("/api/graphics")
      .then((r) => r.json())
      .then((data: Graphic[]) => setGraphics(data))
      .catch(() => {})
  }, [])

  const handleSave = useCallback(async () => {
    const payload = {
      name: graphicName,
      data: { nodes },
    }

    if (graphicId) {
      await fetch(`/api/graphics/${graphicId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    } else {
      const res = await fetch("/api/graphics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const created = await res.json() as Graphic
      setGraphic(created.id, created.name, nodes)
    }
    setDirty(false)
  }, [graphicId, graphicName, nodes, setGraphic, setDirty])

  const handlePreview = useCallback(() => {
    router.push("/runtime/preview")
  }, [router])

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-zinc-100">
      <Topbar onSave={handleSave} onPreview={handlePreview} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <Canvas />
        <PropertiesPanel />
        <LayersPanel />
      </div>
      {/* Status bar */}
      <footer className="flex items-center gap-4 px-3 py-1 bg-zinc-900 border-t border-zinc-800 text-xs text-zinc-500">
        <span>{nodes.length} nodes</span>
        <span className="ml-auto">Factory UI SCADA Designer</span>
      </footer>
    </div>
  )
}
