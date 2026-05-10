"use client"
import { useState } from "react"
import { Save, Undo2, Redo2, Eye, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useEditorStore } from "@/store/editorStore"

interface TopbarProps {
  onSave: () => Promise<void>
  onPreview: () => void
}

export function Topbar({ onSave, onPreview }: TopbarProps) {
  const { graphicName, isDirty, canUndo, canRedo, undo, redo } = useEditorStore()
  const [saving, setSaving] = useState(false)
  const [name, setName] = useState(graphicName)

  async function handleSave() {
    setSaving(true)
    await onSave()
    setSaving(false)
  }

  return (
    <header className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900 border-b border-zinc-800 h-11 shrink-0">
      <div className="flex items-center gap-1.5 mr-3">
        <FileText className="h-4 w-4 text-blue-400" />
        <span className="text-sm font-semibold text-zinc-100">Factory UI</span>
        <span className="text-zinc-600 mx-1">|</span>
        <span className="text-xs text-zinc-500">Graphic Designer</span>
      </div>

      <Input
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={() => useEditorStore.setState({ graphicName: name })}
        className="h-7 w-48 text-sm"
        placeholder="Graphic name..."
      />

      {isDirty && <span className="text-xs text-amber-400">● Unsaved</span>}

      <div className="flex items-center gap-1 ml-2">
        <Button variant="ghost" size="icon" onClick={undo} disabled={!canUndo()} title="Undo (Ctrl+Z)">
          <Undo2 className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={redo} disabled={!canRedo()} title="Redo (Ctrl+Y)">
          <Redo2 className="h-4 w-4" />
        </Button>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onPreview}>
          <Eye className="h-4 w-4 mr-1" /> Preview
        </Button>
        <Button size="sm" onClick={handleSave} disabled={saving}>
          <Save className="h-4 w-4 mr-1" />
          {saving ? "Saving..." : "Save"}
        </Button>
      </div>
    </header>
  )
}
