"use client"
import { useEffect, useState } from "react"
import { Plus, Trash2, Pencil, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useMqttStore } from "@/store/mqttStore"
import { useTagStore, type TagDefinition } from "@/store/tagStore"

const EMPTY_FORM = { name: "", topic: "", path: "", type: "number" as const }

function TagFormDialog({ initial, onSave, trigger }: {
  initial?: Partial<TagDefinition>
  onSave: (data: Omit<TagDefinition, "id" | "tenantId">) => Promise<void>
  trigger: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ ...EMPTY_FORM, ...initial })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setSaving(true)
    try {
      await onSave(form)
      setOpen(false)
    } catch (err: unknown) {
      setError((err as Error).message ?? "Failed to save")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{initial?.id ? "Edit Tag" : "New Tag"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3 mt-2">
          <div className="space-y-1">
            <Label>Name (identifier)</Label>
            <Input placeholder="tank_level" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required pattern="[a-zA-Z_][a-zA-Z0-9_]*" />
            <p className="text-xs text-zinc-500">Used in expressions: <code className="text-green-400">tags.tank_level</code></p>
          </div>
          <div className="space-y-1">
            <Label>MQTT Topic</Label>
            <Input placeholder="plant/tank1" value={form.topic} onChange={(e) => setForm((f) => ({ ...f, topic: e.target.value }))} required />
          </div>
          <div className="space-y-1">
            <Label>JSON Path (optional)</Label>
            <Input placeholder="data.level" value={form.path} onChange={(e) => setForm((f) => ({ ...f, path: e.target.value }))} />
            <p className="text-xs text-zinc-500">Dot notation to extract value from JSON payload</p>
          </div>
          <div className="space-y-1">
            <Label>Type</Label>
            <Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v as TagDefinition["type"] }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="number">Number</SelectItem>
                <SelectItem value="boolean">Boolean</SelectItem>
                <SelectItem value="string">String</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {error && <p className="text-xs text-red-400">{error}</p>}
          <Button type="submit" disabled={saving} className="w-full">
            {saving ? "Saving..." : "Save Tag"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default function TagsPage() {
  const { tags, setTags, addTag, removeTag, values } = useTagStore()
  const mqttStatus = useMqttStore((s) => s.status)
  const [loading, setLoading] = useState(true)

  async function loadTags() {
    setLoading(true)
    const res = await fetch("/api/tags")
    const data = await res.json() as TagDefinition[]
    setTags(data)
    setLoading(false)
  }

  useEffect(() => { loadTags() }, [])

  async function createTag(data: Omit<TagDefinition, "id" | "tenantId">) {
    const res = await fetch("/api/tags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    if (!res.ok) throw new Error((await res.json()).error)
    const tag = await res.json() as TagDefinition
    addTag(tag)
  }

  async function deleteTag(id: string) {
    await fetch(`/api/tags/${id}`, { method: "DELETE" })
    removeTag(id)
  }

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-zinc-100">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-2.5 bg-zinc-900 border-b border-zinc-800">
        <h1 className="text-sm font-semibold">Tag Dictionary</h1>
        <div className={`h-2 w-2 rounded-full ml-2 ${mqttStatus === "connected" ? "bg-green-500" : mqttStatus === "connecting" ? "bg-amber-400" : "bg-zinc-600"}`} />
        <span className="text-xs text-zinc-500 capitalize">{mqttStatus}</span>
        <div className="ml-auto flex gap-2">
          <Button variant="ghost" size="icon" onClick={loadTags} title="Refresh">
            <RefreshCw className="h-4 w-4" />
          </Button>
          <TagFormDialog onSave={createTag} trigger={<Button size="sm"><Plus className="h-4 w-4 mr-1" /> New Tag</Button>} />
        </div>
      </header>

      {/* Tag table */}
      <div className="flex-1 overflow-auto p-4">
        {loading ? (
          <div className="text-zinc-500 text-sm">Loading...</div>
        ) : tags.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 gap-3">
            <p className="text-zinc-500 text-sm">No tags yet. Create your first tag to start binding MQTT data.</p>
            <TagFormDialog onSave={createTag} trigger={<Button variant="outline"><Plus className="h-4 w-4 mr-1" /> Create Tag</Button>} />
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-800 text-left">
                <th className="px-3 py-2 text-xs text-zinc-400 font-medium w-36">Name</th>
                <th className="px-3 py-2 text-xs text-zinc-400 font-medium">MQTT Topic</th>
                <th className="px-3 py-2 text-xs text-zinc-400 font-medium w-32">JSON Path</th>
                <th className="px-3 py-2 text-xs text-zinc-400 font-medium w-20">Type</th>
                <th className="px-3 py-2 text-xs text-zinc-400 font-medium w-28">Live Value</th>
                <th className="px-3 py-2 w-16"></th>
              </tr>
            </thead>
            <tbody>
              {tags.map((tag) => (
                <tr key={tag.id} className="border-b border-zinc-800/50 hover:bg-zinc-900/50">
                  <td className="px-3 py-2">
                    <code className="text-blue-400 text-xs">{tag.name}</code>
                  </td>
                  <td className="px-3 py-2">
                    <code className="text-zinc-300 text-xs">{tag.topic}</code>
                  </td>
                  <td className="px-3 py-2 text-zinc-400 text-xs">{tag.path || "—"}</td>
                  <td className="px-3 py-2">
                    <span className="text-xs px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">{tag.type}</span>
                  </td>
                  <td className="px-3 py-2">
                    <code className="text-green-400 text-xs">
                      {values[tag.name] !== undefined ? String(values[tag.name]) : <span className="text-zinc-600">no data</span>}
                    </code>
                  </td>
                  <td className="px-3 py-2">
                    <button onClick={() => deleteTag(tag.id)} className="text-zinc-600 hover:text-red-400 transition-colors">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Expression reference */}
      <div className="border-t border-zinc-800 px-4 py-3 bg-zinc-900/50">
        <p className="text-xs text-zinc-500 mb-1 font-medium">Expression examples (use in bindings)</p>
        <div className="flex flex-wrap gap-3">
          <code className="text-xs text-green-400">tags.tank_level &gt; 80 ? &apos;red&apos; : &apos;green&apos;</code>
          <code className="text-xs text-green-400">tags.pump_rpm &gt; 0</code>
          <code className="text-xs text-green-400">tags.temperature.toFixed(1)</code>
        </div>
      </div>
    </div>
  )
}
