"use client"
import { Eye, EyeOff, ArrowUp, ArrowDown, Trash2 } from "lucide-react"
import { useEditorStore } from "@/store/editorStore"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function LayersPanel() {
  const { nodes, selectedIds, setSelectedIds, removeNode, moveNodeOrder, toggleVisibility } = useEditorStore()
  const reversed = [...nodes].reverse()

  return (
    <aside className="w-44 bg-zinc-900 border-l border-zinc-800 flex flex-col shrink-0">
      <div className="px-2 py-1.5 border-b border-zinc-800">
        <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">Layers</span>
      </div>
      <div className="flex-1 overflow-y-auto">
        {reversed.length === 0 && (
          <p className="text-xs text-zinc-600 p-2">No layers yet</p>
        )}
        {reversed.map((node) => {
          const selected = selectedIds.includes(node.id)
          return (
            <div
              key={node.id}
              onClick={() => setSelectedIds([node.id])}
              className={cn(
                "flex items-center gap-1 px-2 py-1 cursor-pointer hover:bg-zinc-800 text-xs",
                selected ? "bg-blue-900/40 text-blue-300" : "text-zinc-400"
              )}
            >
              <button
                className="p-0.5 hover:text-zinc-100"
                onClick={(e) => { e.stopPropagation(); toggleVisibility(node.id) }}
              >
                {node.visible === false ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
              </button>
              <span className="flex-1 truncate">{node.type} <span className="text-zinc-600">{node.id.slice(0, 4)}</span></span>
              <button className="p-0.5 hover:text-zinc-100" onClick={(e) => { e.stopPropagation(); moveNodeOrder(node.id, "up") }}>
                <ArrowUp className="h-3 w-3" />
              </button>
              <button className="p-0.5 hover:text-zinc-100" onClick={(e) => { e.stopPropagation(); moveNodeOrder(node.id, "down") }}>
                <ArrowDown className="h-3 w-3" />
              </button>
              <button className="p-0.5 hover:text-red-400" onClick={(e) => { e.stopPropagation(); removeNode(node.id) }}>
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          )
        })}
      </div>
    </aside>
  )
}
