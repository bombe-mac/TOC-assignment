import { MarkerType, type Edge, type Node } from '@xyflow/react'
import dagre from '@dagrejs/dagre'
import type { DFAMachine, NFAMachine } from '../types/automata'

interface GraphState {
  nodes: Node[]
  edges: Edge[]
}

interface ActiveTransition {
  from: string
  to: string
}

type DockSide = 'top' | 'right' | 'bottom' | 'left'

const SOURCE_HANDLE_BY_SIDE: Record<DockSide, string> = {
  top: 'top-source',
  right: 'right-source',
  bottom: 'bottom-source',
  left: 'left-source',
}

const TARGET_HANDLE_BY_SIDE: Record<DockSide, string> = {
  top: 'top-target',
  right: 'right-target',
  bottom: 'bottom-target',
  left: 'left-target',
}

function pairKey(from: string, to: string): string {
  return `${from}->${to}`
}

type PairRecord = {
  from: string
  to: string
  symbols: Set<string>
}

function aggregatePairSymbols(
  items: Array<{ from: string; to: string; symbol: string }>,
): Map<string, PairRecord> {
  const map = new Map<string, PairRecord>()

  items.forEach(({ from, to, symbol }) => {
    const key = pairKey(from, to)
    if (!map.has(key)) {
      map.set(key, { from, to, symbols: new Set<string>() })
    }
    map.get(key)?.symbols.add(symbol)
  })

  return map
}

function layoutNodes(states: string[], pairs: Map<string, PairRecord>): Map<string, { x: number; y: number }> {
  const positions = new Map<string, { x: number; y: number }>()

  if (states.length <= 1) {
    states.forEach((state) => positions.set(state, { x: 0, y: 0 }))
    return positions
  }

  if (states.length === 2) {
    positions.set(states[0], { x: -180, y: 0 })
    positions.set(states[1], { x: 180, y: 0 })
    return positions
  }

  const graph = new dagre.graphlib.Graph()
  graph.setDefaultEdgeLabel(() => ({}))
  graph.setGraph({
    rankdir: 'LR',
    ranksep: 180,
    nodesep: 120,
    marginx: 24,
    marginy: 24,
  })

  states.forEach((state) => {
    graph.setNode(state, { width: 64, height: 64 })
  })

  pairs.forEach(({ from, to }) => {
    if (from !== to) {
      graph.setEdge(from, to)
    }
  })

  dagre.layout(graph)

  states.forEach((state) => {
    const node = graph.node(state)
    if (node) {
      positions.set(state, { x: node.x - 32, y: node.y - 32 })
    } else {
      positions.set(state, { x: 0, y: 0 })
    }
  })

  return positions
}

function circularPosition(index: number, total: number, radius = 220) {
  const angle = (index / Math.max(total, 1)) * Math.PI * 2
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
  }
}

function nodeCenter(node: Node): { x: number; y: number } {
  return {
    x: node.position.x + 32,
    y: node.position.y + 32,
  }
}

function pickDockingSides(sourceNode: Node, targetNode: Node): { sourceSide: DockSide; targetSide: DockSide } {
  const source = nodeCenter(sourceNode)
  const target = nodeCenter(targetNode)
  const dx = target.x - source.x
  const dy = target.y - source.y

  if (Math.abs(dx) >= Math.abs(dy)) {
    if (dx >= 0) {
      return { sourceSide: 'right', targetSide: 'left' }
    }
    return { sourceSide: 'left', targetSide: 'right' }
  }

  if (dy >= 0) {
    return { sourceSide: 'bottom', targetSide: 'top' }
  }

  return { sourceSide: 'top', targetSide: 'bottom' }
}

function makeNodes(
  states: string[],
  startState: string,
  acceptStates: string[],
  pairs: Map<string, PairRecord>,
  activeStates: string[] = [],
): Node[] {
  const positions = layoutNodes(states, pairs)

  return states.map((state, index) => {
    const position = positions.get(state) ?? circularPosition(index, states.length)
    const isActive = activeStates.includes(state)
    const isAccept = acceptStates.includes(state)

    return {
      id: state,
      position,
      type: 'automataStateNode',
      data: {
        label: `${state}${state === startState ? ' ⟶' : ''}`,
        isAccept,
        isActive,
      },
    }
  })
}

export function buildDfaGraph(
  machine: DFAMachine,
  activeState?: string,
  activeTransition?: ActiveTransition,
): GraphState {
  const pairs = aggregatePairSymbols(
    Object.entries(machine.transitions).flatMap(([from, row]) =>
      Object.entries(row).map(([symbol, to]) => ({ from, to, symbol })),
    ),
  )

  const nodes = makeNodes(
    machine.states,
    machine.startState,
    machine.acceptStates,
    pairs,
    activeState ? [activeState] : [],
  )

  const medianX =
    nodes.length === 0
      ? 0
      : nodes.reduce((acc, node) => acc + node.position.x, 0) / nodes.length

  const edges: Edge[] = []
  const nodeById = new Map(nodes.map((node) => [node.id, node]))

  pairs.forEach(({ from, to, symbols }) => {
    const key = pairKey(from, to)
    const labels = [...symbols].sort().join(', ')
    const isActive = activeTransition ? activeTransition.from === from && activeTransition.to === to : false
    const hasReverse = pairs.has(pairKey(to, from))
    const isLoop = from === to

    if (isLoop) {
      const sourceNode = nodes.find((node) => node.id === from)
      const loopSide = (sourceNode?.position.x ?? 0) <= medianX ? 'right' : 'left'

      edges.push({
        id: `dfa-${key}`,
        source: from,
        target: to,
        type: 'loopTransitionEdge',
        data: {
          label: labels,
          loopSide,
        },
        sourceHandle: SOURCE_HANDLE_BY_SIDE.top,
        targetHandle: TARGET_HANDLE_BY_SIDE.top,
        animated: false,
        style: {
          stroke: isActive ? '#ffffff' : '#cbd5e1',
          strokeWidth: isActive ? 2.8 : 2.2,
          filter: isActive ? 'drop-shadow(0 0 8px rgba(255,255,255,0.85))' : 'none',
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: '#e2e8f0',
        },
      } as Edge)

      return
    }

    const sourceNode = nodeById.get(from)
    const targetNode = nodeById.get(to)
    const docking =
      sourceNode && targetNode
        ? pickDockingSides(sourceNode, targetNode)
        : { sourceSide: 'right' as DockSide, targetSide: 'left' as DockSide }

    if (hasReverse) {
      const isUpperArc = from.localeCompare(to) < 0
      edges.push({
        id: `dfa-${key}`,
        source: from,
        target: to,
        sourceHandle: SOURCE_HANDLE_BY_SIDE[docking.sourceSide],
        targetHandle: TARGET_HANDLE_BY_SIDE[docking.targetSide],
        type: 'curvedTransitionEdge',
        data: {
          label: labels,
          curvature: 0.55,
          arcSide: isUpperArc ? 'upper' : 'lower',
          labelOffset: 20,
        },
        animated: false,
        style: {
          stroke: isActive ? '#ffffff' : '#cbd5e1',
          strokeWidth: isActive ? 2.8 : 2.2,
          filter: isActive ? 'drop-shadow(0 0 8px rgba(255,255,255,0.85))' : 'none',
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: '#e2e8f0',
        },
      } as Edge)

      return
    }

    edges.push({
      id: `dfa-${key}`,
      source: from,
      target: to,
      sourceHandle: SOURCE_HANDLE_BY_SIDE[docking.sourceSide],
      targetHandle: TARGET_HANDLE_BY_SIDE[docking.targetSide],
      label: labels,
      type: 'smoothstep',
      pathOptions: {
        offset: 26,
        borderRadius: 20,
      },
      animated: false,
      style: {
        stroke: isActive ? '#ffffff' : '#cbd5e1',
        strokeWidth: isActive ? 2.8 : 2.2,
        filter: isActive ? 'drop-shadow(0 0 8px rgba(255,255,255,0.85))' : 'none',
      },
      labelStyle: { fill: '#ffffff', fontSize: 12, fontWeight: 600 },
      labelBgStyle: { fill: 'rgba(2,6,23,0.9)' },
      labelBgBorderRadius: 4,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: '#e2e8f0',
      },
    } as Edge)
  })

  return { nodes, edges }
}

export function buildNfaGraph(machine: NFAMachine, activeStates: string[] = []): GraphState {
  const pairs = aggregatePairSymbols(
    Object.entries(machine.transitions).flatMap(([from, row]) =>
      Object.entries(row).flatMap(([symbol, targets]) =>
        targets.map((to) => ({ from, to, symbol })),
      ),
    ),
  )

  const nodes = makeNodes(
    machine.states,
    machine.startState,
    machine.acceptStates,
    pairs,
    activeStates,
  )

  const medianX =
    nodes.length === 0
      ? 0
      : nodes.reduce((acc, node) => acc + node.position.x, 0) / nodes.length

  const edges: Edge[] = []
  const nodeById = new Map(nodes.map((node) => [node.id, node]))

  pairs.forEach(({ from, to, symbols }) => {
    const key = pairKey(from, to)
    const labels = [...symbols].sort().join(', ')
    const hasReverse = pairs.has(pairKey(to, from))
    const isLoop = from === to

    if (isLoop) {
      const sourceNode = nodes.find((node) => node.id === from)
      const loopSide = (sourceNode?.position.x ?? 0) <= medianX ? 'right' : 'left'

      edges.push({
        id: `nfa-${key}`,
        source: from,
        target: to,
        type: 'loopTransitionEdge',
        data: {
          label: labels,
          loopSide,
        },
        sourceHandle: SOURCE_HANDLE_BY_SIDE.top,
        targetHandle: TARGET_HANDLE_BY_SIDE.top,
        animated: symbols.has('ε'),
        style: {
          stroke: '#cbd5e1',
          strokeWidth: 2.2,
          filter: symbols.has('ε') ? 'drop-shadow(0 0 8px rgba(255,255,255,0.85))' : 'none',
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: '#e2e8f0',
        },
      } as Edge)

      return
    }

    const sourceNode = nodeById.get(from)
    const targetNode = nodeById.get(to)
    const docking =
      sourceNode && targetNode
        ? pickDockingSides(sourceNode, targetNode)
        : { sourceSide: 'right' as DockSide, targetSide: 'left' as DockSide }

    if (hasReverse) {
      const isUpperArc = from.localeCompare(to) < 0
      edges.push({
        id: `nfa-${key}`,
        source: from,
        target: to,
        sourceHandle: SOURCE_HANDLE_BY_SIDE[docking.sourceSide],
        targetHandle: TARGET_HANDLE_BY_SIDE[docking.targetSide],
        type: 'curvedTransitionEdge',
        data: {
          label: labels,
          curvature: 0.55,
          arcSide: isUpperArc ? 'upper' : 'lower',
          labelOffset: 20,
        },
        animated: symbols.has('ε'),
        style: {
          stroke: '#cbd5e1',
          strokeWidth: 2.2,
          filter: symbols.has('ε') ? 'drop-shadow(0 0 8px rgba(255,255,255,0.85))' : 'none',
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: '#e2e8f0',
        },
      } as Edge)

      return
    }

    edges.push({
      id: `nfa-${key}`,
      source: from,
      target: to,
      sourceHandle: SOURCE_HANDLE_BY_SIDE[docking.sourceSide],
      targetHandle: TARGET_HANDLE_BY_SIDE[docking.targetSide],
      label: labels,
      type: 'smoothstep',
      pathOptions: {
        offset: 26,
        borderRadius: 20,
      },
      animated: symbols.has('ε'),
      style: {
        stroke: '#cbd5e1',
        strokeWidth: 2.2,
        filter: symbols.has('ε') ? 'drop-shadow(0 0 8px rgba(255,255,255,0.85))' : 'none',
      },
      labelStyle: { fill: '#ffffff', fontSize: 12, fontWeight: 600 },
      labelBgStyle: { fill: 'rgba(2,6,23,0.9)' },
      labelBgBorderRadius: 4,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: '#e2e8f0',
      },
    } as Edge)
  })

  return { nodes, edges }
}
