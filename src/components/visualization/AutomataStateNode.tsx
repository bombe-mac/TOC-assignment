import { Handle, Position, type NodeProps } from '@xyflow/react'

type StateNodeData = {
  label: string
  isAccept?: boolean
  isActive?: boolean
}

type AnchorSide = 'top' | 'right' | 'bottom' | 'left'

const hiddenHandleStyle = {
  width: 8,
  height: 8,
  opacity: 0,
  pointerEvents: 'none' as const,
  border: 'none',
  background: 'transparent',
}

function SideHandles({ side }: { side: AnchorSide }) {
  const position =
    side === 'top'
      ? Position.Top
      : side === 'right'
        ? Position.Right
        : side === 'bottom'
          ? Position.Bottom
          : Position.Left

  return (
    <>
      <Handle id={`${side}-source`} type="source" position={position} style={hiddenHandleStyle} />
      <Handle id={`${side}-target`} type="target" position={position} style={hiddenHandleStyle} />
    </>
  )
}

export function AutomataStateNode({ data }: NodeProps) {
  const nodeData = (data as StateNodeData | undefined) ?? { label: '' }

  return (
    <div
      className={[
        'relative flex h-16 w-16 items-center justify-center rounded-full border-2 bg-slate-900/80 text-slate-100 shadow-lg backdrop-blur',
        nodeData.isAccept ? 'border-slate-200' : 'border-white/40',
        nodeData.isActive ? 'animate-pulse border-white bg-white/20' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <SideHandles side="top" />
      <SideHandles side="right" />
      <SideHandles side="bottom" />
      <SideHandles side="left" />

      <span className="text-sm font-semibold">{nodeData.label}</span>
    </div>
  )
}
