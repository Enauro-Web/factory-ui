"use client"
import { useEffect, useRef, useCallback } from "react"
import Konva from "konva"
import { Stage, Layer, Rect, Circle, Text, Line, Transformer } from "react-konva"
import { useEditorStore, type ScadaNode } from "@/store/editorStore"
import { Tank } from "@/components/canvas/widgets/Tank"
import { Valve } from "@/components/canvas/widgets/Valve"
import { Pump } from "@/components/canvas/widgets/Pump"
import { Indicator } from "@/components/canvas/widgets/Indicator"
import { DynamicText } from "@/components/canvas/widgets/DynamicText"

const CANVAS_WIDTH = 1200
const CANVAS_HEIGHT = 800

function NodeShape({ node, isSelected, onSelect }: { node: ScadaNode; isSelected: boolean; onSelect: () => void }) {
  const { updateNode } = useEditorStore()
  const shapeRef = useRef<Konva.Shape>(null)
  const p = node.props as Record<string, unknown>

  function handleDragEnd(e: Konva.KonvaEventObject<DragEvent>) {
    updateNode(node.id, { x: e.target.x(), y: e.target.y() })
  }

  function handleTransformEnd(e: Konva.KonvaEventObject<Event>) {
    const node_ = e.target
    const scaleX = node_.scaleX()
    const scaleY = node_.scaleY()
    node_.scaleX(1)
    node_.scaleY(1)
    updateNode(node.id, {
      x: node_.x(),
      y: node_.y(),
      rotation: node_.rotation(),
      props: {
        ...node.props,
        width: Math.max(5, (p.width as number ?? 100) * scaleX),
        height: Math.max(5, (p.height as number ?? 60) * scaleY),
        radius: p.radius ? Math.max(5, (p.radius as number) * scaleX) : undefined,
      },
    })
  }

  const commonProps = {
    x: node.x,
    y: node.y,
    rotation: node.rotation ?? 0,
    visible: node.visible !== false,
    draggable: true,
    onClick: onSelect,
    onDragEnd: handleDragEnd,
    onTransformEnd: handleTransformEnd,
    ref: shapeRef as React.Ref<never>,
  }

  switch (node.type) {
    case "rect":
      return <Rect {...commonProps} width={(p.width as number) ?? 100} height={(p.height as number) ?? 60} fill={String(p.fill ?? "#3b82f6")} stroke={String(p.stroke ?? "")} strokeWidth={(p.strokeWidth as number) ?? 0} cornerRadius={(p.cornerRadius as number) ?? 0} />
    case "circle":
      return <Circle {...commonProps} radius={(p.radius as number) ?? 40} fill={String(p.fill ?? "#8b5cf6")} stroke={String(p.stroke ?? "")} strokeWidth={(p.strokeWidth as number) ?? 0} />
    case "text":
      return <Text {...commonProps} text={String(p.text ?? "Text")} fontSize={(p.fontSize as number) ?? 16} fill={String(p.fill ?? "#f1f5f9")} fontFamily="Inter, sans-serif" />
    case "line":
      return <Line {...commonProps} points={(p.points as number[]) ?? [0, 0, 100, 0]} stroke={String(p.stroke ?? "#94a3b8")} strokeWidth={(p.strokeWidth as number) ?? 2} />
    case "tank":
      return <Tank {...commonProps} width={(p.width as number) ?? 60} height={(p.height as number) ?? 100} level={(p.level as number) ?? 50} fill={String(p.fill ?? "#3b82f6")} label={String(p.label ?? "")} onClick={onSelect} />
    case "valve":
      return <Valve {...commonProps} size={(p.size as number) ?? 40} open={Boolean(p.open ?? true)} onClick={onSelect} />
    case "pump":
      return <Pump {...commonProps} size={(p.size as number) ?? 50} running={Boolean(p.running ?? false)} onClick={onSelect} />
    case "indicator":
      return <Indicator {...commonProps} size={(p.size as number) ?? 30} active={Boolean(p.active ?? false)} onClick={onSelect} />
    case "dynamic-text":
      return <DynamicText {...commonProps} width={(p.width as number) ?? 80} height={(p.height as number) ?? 36} value={p.value} unit={String(p.unit ?? "")} onClick={onSelect} />
    default:
      return null
  }
}

function SelectionTransformer({ selectedIds }: { selectedIds: string[] }) {
  const trRef = useRef<Konva.Transformer>(null)
  const stageRef = useRef<Konva.Stage | null>(null)

  useEffect(() => {
    if (!trRef.current) return
    const stage = trRef.current.getStage()
    if (!stage) return
    const nodes = selectedIds.map((id) => stage.findOne(`#${id}`)).filter(Boolean) as Konva.Node[]
    trRef.current.nodes(nodes)
    trRef.current.getLayer()?.batchDraw()
  }, [selectedIds])

  return (
    <Transformer
      ref={trRef}
      boundBoxFunc={(oldBox, newBox) => (newBox.width < 5 || newBox.height < 5 ? oldBox : newBox)}
      borderStroke="#3b82f6"
      anchorStroke="#3b82f6"
      anchorFill="#1d4ed8"
      anchorSize={8}
    />
  )
}

export function Canvas() {
  const { nodes, selectedIds, setSelectedIds } = useEditorStore()
  const stageRef = useRef<Konva.Stage>(null)

  const handleStageClick = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      if (e.target === e.target.getStage()) {
        setSelectedIds([])
      }
    },
    [setSelectedIds]
  )

  return (
    <div className="flex-1 overflow-auto bg-zinc-950 relative">
      <div className="absolute inset-0 overflow-auto flex items-start justify-start p-8">
        <div className="shadow-2xl">
          <Stage
            ref={stageRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="bg-zinc-800"
            onClick={handleStageClick}
            style={{ cursor: "default" }}
          >
            <Layer>
              {/* Grid background */}
              {Array.from({ length: Math.ceil(CANVAS_WIDTH / 20) }).map((_, i) => (
                <Line key={`v${i}`} points={[i * 20, 0, i * 20, CANVAS_HEIGHT]} stroke="#27272a" strokeWidth={0.5} />
              ))}
              {Array.from({ length: Math.ceil(CANVAS_HEIGHT / 20) }).map((_, i) => (
                <Line key={`h${i}`} points={[0, i * 20, CANVAS_WIDTH, i * 20]} stroke="#27272a" strokeWidth={0.5} />
              ))}
            </Layer>
            <Layer>
              {nodes.map((node) => (
                <NodeShape
                  key={node.id}
                  node={node}
                  isSelected={selectedIds.includes(node.id)}
                  onSelect={() => setSelectedIds([node.id])}
                />
              ))}
              <SelectionTransformer selectedIds={selectedIds} />
            </Layer>
          </Stage>
        </div>
      </div>
    </div>
  )
}
