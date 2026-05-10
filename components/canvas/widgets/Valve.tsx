"use client"
import { Group, Line, Circle, Text } from "react-konva"

interface ValveProps {
  x: number
  y: number
  size?: number
  open?: boolean
  fill?: string
  stroke?: string
  label?: string
  onClick?: () => void
}

export function Valve({ x, y, size = 40, open = true, fill, stroke = "#94a3b8", label, onClick }: ValveProps) {
  const color = fill ?? (open ? "#22c55e" : "#ef4444")
  const half = size / 2

  return (
    <Group x={x} y={y} onClick={onClick}>
      {/* Left triangle */}
      <Line points={[0, half, half, 0, half, size]} closed fill={color} stroke={stroke} strokeWidth={1.5} />
      {/* Right triangle */}
      <Line points={[size, half, half, 0, half, size]} closed fill={color} stroke={stroke} strokeWidth={1.5} />
      {/* Center stem */}
      <Line points={[half, 0, half, -10]} stroke={stroke} strokeWidth={2} />
      <Circle x={half} y={-14} radius={6} fill={color} stroke={stroke} strokeWidth={1.5} />
      {label && (
        <Text x={0} y={size + 6} width={size} align="center" text={label} fontSize={10} fill="#94a3b8" />
      )}
    </Group>
  )
}
