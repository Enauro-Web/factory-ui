"use client"
import { useState } from "react"
import { nanoid } from "nanoid"
import { Square, Circle, Type, Minus, Gauge, Activity, Wind, Lightbulb, AlignLeft } from "lucide-react"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { useEditorStore, type ScadaNode } from "@/store/editorStore"

function makeNode(type: ScadaNode["type"], extra: Partial<ScadaNode> = {}): ScadaNode {
  return {
    id: nanoid(),
    type,
    x: 80 + Math.random() * 100,
    y: 80 + Math.random() * 100,
    props: {},
    bindings: {},
    animations: [],
    visible: true,
    ...extra,
  }
}

const SHAPES = [
  { type: "rect" as const, label: "Rectangle", icon: Square, props: { width: 100, height: 60, fill: "#3b82f6", stroke: "#1d4ed8", strokeWidth: 2 } },
  { type: "circle" as const, label: "Circle", icon: Circle, props: { radius: 40, fill: "#8b5cf6", stroke: "#6d28d9", strokeWidth: 2 } },
  { type: "text" as const, label: "Text", icon: Type, props: { text: "Label", fontSize: 16, fill: "#f1f5f9" } },
  { type: "line" as const, label: "Line", icon: Minus, props: { points: [0, 0, 100, 0], stroke: "#94a3b8", strokeWidth: 2 } },
]

const WIDGETS = [
  { type: "tank" as const, label: "Tank", icon: Gauge, props: { width: 60, height: 100, level: 60, fill: "#3b82f6" } },
  { type: "valve" as const, label: "Valve", icon: Activity, props: { size: 40, open: true } },
  { type: "pump" as const, label: "Pump", icon: Wind, props: { size: 50, running: false } },
  { type: "indicator" as const, label: "Indicator", icon: Lightbulb, props: { size: 30, active: false } },
  { type: "dynamic-text" as const, label: "Display", icon: AlignLeft, props: { width: 80, height: 36, value: 0, unit: "" } },
]

export function Sidebar() {
  const { addNode } = useEditorStore()

  function add(type: ScadaNode["type"], props: Record<string, unknown>) {
    addNode(makeNode(type, { props }))
  }

  return (
    <aside className="w-52 bg-zinc-900 border-r border-zinc-800 flex flex-col overflow-y-auto shrink-0">
      <Tabs defaultValue="shapes" className="flex flex-col h-full">
        <TabsList className="mx-2 mt-2 w-auto rounded-md">
          <TabsTrigger value="shapes">Shapes</TabsTrigger>
          <TabsTrigger value="widgets">Widgets</TabsTrigger>
        </TabsList>

        <TabsContent value="shapes" className="flex-1 px-2">
          <p className="text-xs text-zinc-500 mb-2 mt-1">Click to add to canvas</p>
          <div className="grid grid-cols-2 gap-1.5">
            {SHAPES.map(({ type, label, icon: Icon, props }) => (
              <button
                key={type}
                onClick={() => add(type, props)}
                className="flex flex-col items-center gap-1 p-2 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-zinc-100 transition-colors text-xs"
              >
                <Icon className="h-5 w-5" />
                {label}
              </button>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="widgets" className="flex-1 px-2">
          <p className="text-xs text-zinc-500 mb-2 mt-1">SCADA widgets</p>
          <div className="grid grid-cols-2 gap-1.5">
            {WIDGETS.map(({ type, label, icon: Icon, props }) => (
              <button
                key={type}
                onClick={() => add(type, props)}
                className="flex flex-col items-center gap-1 p-2 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-zinc-100 transition-colors text-xs"
              >
                <Icon className="h-5 w-5 text-blue-400" />
                {label}
              </button>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </aside>
  )
}
