"use client"
import { Group, Rect, Text } from "react-konva"

interface DynamicTextProps {
  x: number
  y: number
  width?: number
  height?: number
  value?: unknown
  unit?: string
  label?: string
  fill?: string
  textColor?: string
  fontSize?: number
  onClick?: () => void
}

export function DynamicText({ x, y, width = 80, height = 36, value, unit = "", label, fill = "#0f172a", textColor = "#f1f5f9", fontSize = 14, onClick }: DynamicTextProps) {
  const displayValue = value !== undefined && value !== null
    ? typeof value === "number"
      ? value.toFixed(2)
      : String(value)
    : "—"

  return (
    <Group x={x} y={y} onClick={onClick}>
      <Rect width={width} height={height} fill={fill} stroke="#334155" strokeWidth={1} cornerRadius={3} />
      <Text
        x={4}
        y={height / 2 - fontSize / 2 - 1}
        width={width - 8}
        text={`${displayValue}${unit}`}
        fontSize={fontSize}
        fill={textColor}
        fontStyle="bold"
        align="right"
      />
      {label && (
        <Text x={0} y={height + 4} width={width} align="center" text={label} fontSize={10} fill="#94a3b8" />
      )}
    </Group>
  )
}
