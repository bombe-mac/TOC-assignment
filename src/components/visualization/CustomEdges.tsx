import {
  BaseEdge,
  EdgeLabelRenderer,
  type EdgeProps,
} from '@xyflow/react'

type EdgeData = {
  label?: string
  curvature?: number
  arcSide?: 'upper' | 'lower'
  labelOffset?: number
  loopSide?: 'left' | 'right'
}

function EdgeText({ label, x, y }: { label: string; x: number; y: number }) {
  return (
    <EdgeLabelRenderer>
      <div
        style={{
          position: 'absolute',
          transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
          pointerEvents: 'none',
        }}
        className="rounded-md bg-black/80 px-2 py-1 text-xs font-semibold text-white"
      >
        {label}
      </div>
    </EdgeLabelRenderer>
  )
}

export function CurvedTransitionEdge(props: EdgeProps) {
  const { id, sourceX, sourceY, targetX, targetY, markerEnd, style, data } = props
  const edgeData = (data as EdgeData | undefined) ?? {}

  const dx = targetX - sourceX
  const dy = targetY - sourceY
  const distance = Math.max(Math.hypot(dx, dy), 1)

  let normalX = dy / distance
  let normalY = -dx / distance

  const arcSide = edgeData.arcSide ?? ((edgeData.curvature ?? 0) >= 0 ? 'upper' : 'lower')
  if ((arcSide === 'upper' && normalY > 0) || (arcSide === 'lower' && normalY < 0)) {
    normalX *= -1
    normalY *= -1
  }

  const curvature = Math.max(Math.abs(edgeData.curvature ?? 0.55), 0.45)
  const arcDistance = Math.min(Math.max(distance * curvature * 0.62, 84), 210)

  const c1X = sourceX + dx * 0.25 + normalX * arcDistance
  const c1Y = sourceY + dy * 0.25 + normalY * arcDistance
  const c2X = sourceX + dx * 0.75 + normalX * arcDistance
  const c2Y = sourceY + dy * 0.75 + normalY * arcDistance
  const path = `M ${sourceX},${sourceY} C ${c1X},${c1Y} ${c2X},${c2Y} ${targetX},${targetY}`

  const t = 0.5
  const mt = 1 - t
  const curveX =
    mt * mt * mt * sourceX +
    3 * mt * mt * t * c1X +
    3 * mt * t * t * c2X +
    t * t * t * targetX
  const curveY =
    mt * mt * mt * sourceY +
    3 * mt * mt * t * c1Y +
    3 * mt * t * t * c2Y +
    t * t * t * targetY

  const labelOffset = edgeData.labelOffset ?? 14
  const labelX = curveX + normalX * labelOffset
  const labelY = curveY + normalY * labelOffset

  return (
    <>
      <BaseEdge id={id} path={path} markerEnd={markerEnd} style={style} />
      {edgeData.label ? <EdgeText label={edgeData.label} x={labelX} y={labelY} /> : null}
    </>
  )
}

export function LoopTransitionEdge(props: EdgeProps) {
  const { id, sourceX, sourceY, markerEnd, style, data } = props
  const edgeData = (data as EdgeData | undefined) ?? {}

  const side = edgeData.loopSide === 'left' ? -1 : 1
  const radius = 32
  const centerX = sourceX
  const centerY = sourceY + radius
  const startAngle = side === 1 ? (-130 * Math.PI) / 180 : (-50 * Math.PI) / 180
  const endAngle = side === 1 ? (-50 * Math.PI) / 180 : (-130 * Math.PI) / 180

  const startX = centerX + radius * Math.cos(startAngle)
  const startY = centerY + radius * Math.sin(startAngle)
  const endX = centerX + radius * Math.cos(endAngle)
  const endY = centerY + radius * Math.sin(endAngle)

  const loopLift = 98
  const c1X = startX + side * 72
  const c1Y = centerY - loopLift
  const c2X = endX + side * 72
  const c2Y = centerY - loopLift

  const path = `M ${startX},${startY} C ${c1X},${c1Y} ${c2X},${c2Y} ${endX},${endY}`
  const labelX = centerX + side * 20
  const labelY = centerY - loopLift - 8

  return (
    <>
      <BaseEdge id={id} path={path} markerEnd={markerEnd} style={style} />
      {edgeData.label ? <EdgeText label={edgeData.label} x={labelX} y={labelY} /> : null}
    </>
  )
}
