"use client"
import { Group, Rect, Text } from "react-konva"

interface TankProps {
  x: number
  y: number
  width?: number
  height?: number
  fill?: string
  stroke?: string
  level?: number        // 0-100
  label?: string
  onClick?: () => void
}

export function Tank({ x, y, width = 60, height = 100, fill = "#3b82f6", stroke = "#94a3b8", level = 50, label, onClick }: TankProps) {
  const clampedLevel = Math.max(0, Math.min(100, level))
  const liquidHeight = (clampedLevel / 100) * (height - 4)
  const liquidY = height - 2 - liquidHeight

  return (
    <Group x={x} y={y} onClick={onClick}>
      {/* Outer shell */}
      <Rect width={width} height={height} stroke={stroke} strokeWidth={2} cornerRadius={4} fill="#1e293b" />
      {/* Liquid */}
      <Rect
        x={2}
        y={liquidY}
        width={width - 4}
        height={liquidHeight}
        fill={fill}
        cornerRadius={2}
        opacity={0.85}
      />
      {/* Level text */}
      <Text
        x={0}
        y={height / 2 - 8}
        width={width}
        align="center"
        text={`${Math.round(clampedLevel)}%`}
        fontSize={11}
        fill="#f1f5f9"
        fontStyle="bold"
      />
      {label && (
        <Text x={0} y={height + 4} width={width} align="center" text={label} fontSize={10} fill="#94a3b8" />
      )}
    </Group>
  )
}
