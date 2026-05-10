"use client"
import { Group, Circle, Arc, Text } from "react-konva"

interface PumpProps {
  x: number
  y: number
  size?: number
  running?: boolean
  fill?: string
  stroke?: string
  rotation?: number
  label?: string
  onClick?: () => void
}

export function Pump({ x, y, size = 50, running = false, fill, stroke = "#94a3b8", rotation = 0, label, onClick }: PumpProps) {
  const r = size / 2
  const color = fill ?? (running ? "#3b82f6" : "#64748b")

  return (
    <Group x={x + r} y={y + r} rotation={rotation} onClick={onClick}>
      {/* Body circle */}
      <Circle radius={r} fill={color} stroke={stroke} strokeWidth={2} opacity={0.9} />
      {/* Impeller blades */}
      <Arc innerRadius={r * 0.2} outerRadius={r * 0.7} angle={90} fill="#f1f5f9" opacity={0.6} rotation={0} />
      <Arc innerRadius={r * 0.2} outerRadius={r * 0.7} angle={90} fill="#f1f5f9" opacity={0.6} rotation={120} />
      <Arc innerRadius={r * 0.2} outerRadius={r * 0.7} angle={90} fill="#f1f5f9" opacity={0.6} rotation={240} />
      {/* Center hub */}
      <Circle radius={r * 0.15} fill={stroke} />
      {label && (
        <Text x={-r} y={r + 4} width={size} align="center" text={label} fontSize={10} fill="#94a3b8" />
      )}
    </Group>
  )
}
