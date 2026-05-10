"use client"
import { Group, Circle, Text, Rect } from "react-konva"

interface IndicatorProps {
  x: number
  y: number
  size?: number
  active?: boolean
  fill?: string
  stroke?: string
  label?: string
  onClick?: () => void
}

export function Indicator({ x, y, size = 30, active = false, fill, stroke = "#475569", label, onClick }: IndicatorProps) {
  const color = fill ?? (active ? "#22c55e" : "#dc2626")
  const r = size / 2

  return (
    <Group x={x} y={y} onClick={onClick}>
      {/* Bezel */}
      <Circle x={r} y={r} radius={r + 2} fill="#0f172a" stroke={stroke} strokeWidth={1.5} />
      {/* LED */}
      <Circle x={r} y={r} radius={r - 2} fill={color} shadowBlur={active ? 8 : 0} shadowColor={color} shadowOpacity={0.8} />
      {/* Highlight */}
      <Circle x={r - 3} y={r - 3} radius={3} fill="rgba(255,255,255,0.4)" />
      {label && (
        <Text x={0} y={size + 6} width={size} align="center" text={label} fontSize={10} fill="#94a3b8" />
      )}
    </Group>
  )
}
