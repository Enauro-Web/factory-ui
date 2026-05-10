"use client"
import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { useEditorStore, type ScadaNode, type Animation } from "@/store/editorStore"

interface FieldProps {
  label: string
  value: unknown
  onChange: (v: unknown) => void
  type?: "text" | "number" | "color"
}

function Field({ label, value, onChange, type = "text" }: FieldProps) {
  return (
    <div className="grid grid-cols-2 gap-1 items-center">
      <Label>{label}</Label>
      {type === "color" ? (
        <input
          type="color"
          value={String(value ?? "#ffffff")}
          onChange={(e) => onChange(e.target.value)}
          className="h-7 w-full rounded cursor-pointer border border-zinc-700 bg-zinc-900"
        />
      ) : (
        <Input
          type={type}
          value={String(value ?? "")}
          onChange={(e) => onChange(type === "number" ? Number(e.target.value) : e.target.value)}
          className="h-7"
        />
      )}
    </div>
  )
}

function PropsTab({ node }: { node: ScadaNode }) {
  const { updateNode } = useEditorStore()
  function update(key: string, value: unknown) {
    updateNode(node.id, { [key]: value } as Partial<ScadaNode>)
  }
  function updateProp(key: string, value: unknown) {
    updateNode(node.id, { props: { ...node.props, [key]: value } })
  }

  return (
    <div className="space-y-2 p-2">
      <Field label="X" value={node.x} onChange={(v) => update("x", v)} type="number" />
      <Field label="Y" value={node.y} onChange={(v) => update("y", v)} type="number" />
      {node.width !== undefined && <Field label="Width" value={node.props.width ?? node.width} onChange={(v) => updateProp("width", v)} type="number" />}
      {node.height !== undefined && <Field label="Height" value={node.props.height ?? node.height} onChange={(v) => updateProp("height", v)} type="number" />}
      {node.props.radius !== undefined && <Field label="Radius" value={node.props.radius} onChange={(v) => updateProp("radius", v)} type="number" />}
      {node.rotation !== undefined && <Field label="Rotation" value={node.rotation ?? 0} onChange={(v) => update("rotation", v)} type="number" />}
    </div>
  )
}

function StyleTab({ node }: { node: ScadaNode }) {
  const { updateNode } = useEditorStore()
  function updateProp(key: string, value: unknown) {
    updateNode(node.id, { props: { ...node.props, [key]: value } })
  }

  return (
    <div className="space-y-2 p-2">
      {node.props.fill !== undefined && <Field label="Fill" value={node.props.fill} onChange={(v) => updateProp("fill", v)} type="color" />}
      {node.props.stroke !== undefined && <Field label="Stroke" value={node.props.stroke} onChange={(v) => updateProp("stroke", v)} type="color" />}
      {node.props.strokeWidth !== undefined && <Field label="Stroke W." value={node.props.strokeWidth} onChange={(v) => updateProp("strokeWidth", v)} type="number" />}
      {node.props.opacity !== undefined && <Field label="Opacity" value={node.props.opacity} onChange={(v) => updateProp("opacity", v)} type="number" />}
      {node.props.text !== undefined && <Field label="Text" value={node.props.text} onChange={(v) => updateProp("text", v)} />}
      {node.props.fontSize !== undefined && <Field label="Font Size" value={node.props.fontSize} onChange={(v) => updateProp("fontSize", v)} type="number" />}
    </div>
  )
}

function BindingsTab({ node }: { node: ScadaNode }) {
  const { updateNode } = useEditorStore()
  const [newProp, setNewProp] = useState("")
  const [newExpr, setNewExpr] = useState("")

  function addBinding() {
    if (!newProp || !newExpr) return
    updateNode(node.id, { bindings: { ...node.bindings, [newProp]: newExpr } })
    setNewProp("")
    setNewExpr("")
  }

  function removeBinding(key: string) {
    const next = { ...node.bindings }
    delete next[key]
    updateNode(node.id, { bindings: next })
  }

  return (
    <div className="p-2 space-y-2">
      <p className="text-xs text-zinc-500">Bind node properties to tag expressions</p>
      <div className="space-y-1.5">
        {Object.entries(node.bindings).map(([prop, expr]) => (
          <div key={prop} className="flex items-center gap-1 bg-zinc-800 rounded p-1">
            <code className="text-xs text-blue-400 w-16 truncate shrink-0">{prop}</code>
            <code className="text-xs text-green-400 flex-1 truncate">{expr}</code>
            <button onClick={() => removeBinding(prop)} className="text-zinc-500 hover:text-red-400 shrink-0">
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>
      <div className="border-t border-zinc-800 pt-2 space-y-1.5">
        <p className="text-xs text-zinc-400 font-medium">Add binding</p>
        <Input placeholder="property (e.g. fill)" value={newProp} onChange={(e) => setNewProp(e.target.value)} className="h-7" />
        <Input placeholder="expression (e.g. tags.level > 80 ? 'red' : 'green')" value={newExpr} onChange={(e) => setNewExpr(e.target.value)} className="h-7 font-mono text-xs" />
        <Button size="sm" variant="outline" onClick={addBinding} className="w-full h-7">
          <Plus className="h-3 w-3 mr-1" /> Add Binding
        </Button>
      </div>
    </div>
  )
}

function AnimationsTab({ node }: { node: ScadaNode }) {
  const { updateNode } = useEditorStore()
  const [type, setType] = useState<Animation["type"]>("blink")
  const [condition, setCondition] = useState("")

  function addAnimation() {
    if (!condition) return
    const anim: Animation = { type, condition, params: {} }
    updateNode(node.id, { animations: [...node.animations, anim] })
    setCondition("")
  }

  function removeAnimation(idx: number) {
    updateNode(node.id, { animations: node.animations.filter((_, i) => i !== idx) })
  }

  return (
    <div className="p-2 space-y-2">
      <div className="space-y-1.5">
        {node.animations.map((anim, i) => (
          <div key={i} className="flex items-center gap-1 bg-zinc-800 rounded p-1">
            <span className="text-xs text-amber-400 w-14 shrink-0">{anim.type}</span>
            <code className="text-xs text-zinc-300 flex-1 truncate">{anim.condition}</code>
            <button onClick={() => removeAnimation(i)} className="text-zinc-500 hover:text-red-400">
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>
      <div className="border-t border-zinc-800 pt-2 space-y-1.5">
        <p className="text-xs text-zinc-400 font-medium">Add animation</p>
        <Select value={type} onValueChange={(v) => setType(v as Animation["type"])}>
          <SelectTrigger className="h-7"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="blink">Blink</SelectItem>
            <SelectItem value="rotate">Rotate</SelectItem>
            <SelectItem value="visibility">Visibility</SelectItem>
          </SelectContent>
        </Select>
        <Input placeholder="condition (e.g. tags.alarm > 0)" value={condition} onChange={(e) => setCondition(e.target.value)} className="h-7 font-mono text-xs" />
        <Button size="sm" variant="outline" onClick={addAnimation} className="w-full h-7">
          <Plus className="h-3 w-3 mr-1" /> Add Animation
        </Button>
      </div>
    </div>
  )
}

export function PropertiesPanel() {
  const { nodes, selectedIds } = useEditorStore()
  const selected = nodes.find((n) => n.id === selectedIds[0])

  if (!selected) {
    return (
      <aside className="w-56 bg-zinc-900 border-l border-zinc-800 flex items-center justify-center">
        <p className="text-xs text-zinc-600 text-center px-4">Select an element to edit its properties</p>
      </aside>
    )
  }

  return (
    <aside className="w-56 bg-zinc-900 border-l border-zinc-800 flex flex-col overflow-y-auto shrink-0">
      <div className="px-2 py-1.5 border-b border-zinc-800">
        <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">{selected.type}</span>
        <span className="text-xs text-zinc-600 ml-2">{selected.id.slice(0, 6)}</span>
      </div>
      <Tabs defaultValue="props" className="flex flex-col flex-1">
        <TabsList className="mx-2 mt-1.5 w-auto">
          <TabsTrigger value="props">Props</TabsTrigger>
          <TabsTrigger value="style">Style</TabsTrigger>
          <TabsTrigger value="data">Data</TabsTrigger>
          <TabsTrigger value="anim">Anim</TabsTrigger>
        </TabsList>
        <TabsContent value="props"><PropsTab node={selected} /></TabsContent>
        <TabsContent value="style"><StyleTab node={selected} /></TabsContent>
        <TabsContent value="data"><BindingsTab node={selected} /></TabsContent>
        <TabsContent value="anim"><AnimationsTab node={selected} /></TabsContent>
      </Tabs>
    </aside>
  )
}
