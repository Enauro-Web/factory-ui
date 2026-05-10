"use client"
import { useEffect, useState } from "react"
import { Plus, Trash2, ChevronRight, LayoutTemplate } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

interface PageInstance {
  id: string
  graphicId: string
  x: number
  y: number
}

interface PageDef {
  id: string
  name: string
  appId: string
  config: { instances: PageInstance[] }
}

interface AppDef {
  id: string
  name: string
  pages: PageDef[]
}

interface Graphic {
  id: string
  name: string
}

function NewAppDialog({ onCreated }: { onCreated: (app: AppDef) => void }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")

  async function create() {
    if (!name) return
    const res = await fetch("/api/apps", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    })
    const app = await res.json() as AppDef
    onCreated(app)
    setOpen(false)
    setName("")
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm"><Plus className="h-4 w-4 mr-1" /> New App</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Create App</DialogTitle></DialogHeader>
        <div className="space-y-3 mt-2">
          <div className="space-y-1">
            <Label>App Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Production Monitor" />
          </div>
          <Button onClick={create} className="w-full">Create</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function AddPageDialog({ appId, graphics, onAdded }: { appId: string; graphics: Graphic[]; onAdded: (page: PageDef) => void }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [selected, setSelected] = useState<string[]>([])

  async function create() {
    if (!name) return
    const instances: PageInstance[] = selected.map((gId, i) => ({
      id: `inst-${gId}`,
      graphicId: gId,
      x: i * 120,
      y: 0,
    }))
    const res = await fetch("/api/pages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, appId, config: { instances } }),
    })
    const page = await res.json() as PageDef
    onAdded(page)
    setOpen(false)
    setName("")
    setSelected([])
  }

  function toggleGraphic(id: string) {
    setSelected((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id])
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline"><Plus className="h-3 w-3 mr-1" /> Add Page</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Add Page</DialogTitle></DialogHeader>
        <div className="space-y-3 mt-2">
          <div className="space-y-1">
            <Label>Page Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Overview" />
          </div>
          <div className="space-y-1">
            <Label>Graphics to include</Label>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {graphics.length === 0 && <p className="text-xs text-zinc-500">No graphics yet — create some in the editor first</p>}
              {graphics.map((g) => (
                <label key={g.id} className="flex items-center gap-2 p-1.5 rounded hover:bg-zinc-800 cursor-pointer text-sm text-zinc-300">
                  <input
                    type="checkbox"
                    checked={selected.includes(g.id)}
                    onChange={() => toggleGraphic(g.id)}
                    className="rounded"
                  />
                  {g.name}
                </label>
              ))}
            </div>
          </div>
          <Button onClick={create} className="w-full">Add Page</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default function AppBuilderPage() {
  const [apps, setApps] = useState<AppDef[]>([])
  const [selectedApp, setSelectedApp] = useState<AppDef | null>(null)
  const [graphics, setGraphics] = useState<Graphic[]>([])

  useEffect(() => {
    fetch("/api/apps").then((r) => r.json()).then(setApps)
    fetch("/api/graphics").then((r) => r.json()).then(setGraphics)
  }, [])

  async function deleteApp(id: string) {
    await fetch(`/api/apps/${id}`, { method: "DELETE" })
    setApps((a) => a.filter((x) => x.id !== id))
    if (selectedApp?.id === id) setSelectedApp(null)
  }

  async function deletePage(id: string) {
    await fetch(`/api/pages/${id}`, { method: "DELETE" })
    if (!selectedApp) return
    setSelectedApp((a) => a ? { ...a, pages: a.pages.filter((p) => p.id !== id) } : a)
    setApps((apps) => apps.map((a) => a.id === selectedApp.id ? { ...a, pages: a.pages.filter((p) => p.id !== id) } : a))
  }

  function handleAppCreated(app: AppDef) {
    const withPages = { ...app, pages: [] }
    setApps((a) => [withPages, ...a])
  }

  function handlePageAdded(page: PageDef) {
    setSelectedApp((a) => a ? { ...a, pages: [...a.pages, page] } : a)
    setApps((apps) => apps.map((a) => a.id === page.appId ? { ...a, pages: [...a.pages, page] } : a))
  }

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-zinc-100">
      <header className="flex items-center gap-3 px-4 py-2.5 bg-zinc-900 border-b border-zinc-800">
        <LayoutTemplate className="h-4 w-4 text-blue-400" />
        <h1 className="text-sm font-semibold">App Builder</h1>
        <div className="ml-auto">
          <NewAppDialog onCreated={handleAppCreated} />
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* App list */}
        <aside className="w-64 border-r border-zinc-800 overflow-y-auto bg-zinc-900/50">
          <div className="p-2 text-xs text-zinc-500 uppercase font-medium tracking-wide">Apps</div>
          {apps.length === 0 && <p className="text-xs text-zinc-600 px-3">No apps yet</p>}
          {apps.map((app) => (
            <div
              key={app.id}
              onClick={() => setSelectedApp(app)}
              className={`flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-zinc-800 ${selectedApp?.id === app.id ? "bg-blue-900/30 text-blue-300" : "text-zinc-300"}`}
            >
              <ChevronRight className="h-3 w-3 shrink-0" />
              <span className="flex-1 text-sm truncate">{app.name}</span>
              <span className="text-xs text-zinc-600">{app.pages?.length ?? 0}p</span>
              <button onClick={(e) => { e.stopPropagation(); deleteApp(app.id) }} className="text-zinc-600 hover:text-red-400">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </aside>

        {/* Page detail */}
        <main className="flex-1 overflow-y-auto p-6">
          {!selectedApp ? (
            <div className="flex items-center justify-center h-full text-zinc-600 text-sm">Select an app to view its pages</div>
          ) : (
            <div>
              <div className="flex items-center gap-3 mb-6">
                <h2 className="text-lg font-semibold">{selectedApp.name}</h2>
                <AddPageDialog appId={selectedApp.id} graphics={graphics} onAdded={handlePageAdded} />
                <Button size="sm" variant="ghost" onClick={() => window.open(`/runtime/${selectedApp.id}`, "_blank")}>
                  ▶ Run
                </Button>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {selectedApp.pages.map((page) => (
                  <div key={page.id} className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 hover:border-zinc-600 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-medium text-zinc-200">{page.name}</h3>
                      <button onClick={() => deletePage(page.id)} className="text-zinc-600 hover:text-red-400">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-zinc-500">{page.config.instances.length} graphic(s)</p>
                    <div className="mt-2 space-y-1">
                      {page.config.instances.map((inst) => {
                        const g = graphics.find((x) => x.id === inst.graphicId)
                        return (
                          <div key={inst.id} className="text-xs text-zinc-400 bg-zinc-800 rounded px-2 py-0.5">
                            {g?.name ?? inst.graphicId}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
