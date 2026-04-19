import {
  Background,
  Controls,
  ReactFlow,
  ReactFlowProvider,
  type EdgeTypes,
  type NodeTypes,
  type Edge,
  type Node,
} from '@xyflow/react'
import { CurvedTransitionEdge, LoopTransitionEdge } from './CustomEdges'
import { AutomataStateNode } from './AutomataStateNode'

const edgeTypes: EdgeTypes = {
  curvedTransitionEdge: CurvedTransitionEdge,
  loopTransitionEdge: LoopTransitionEdge,
}

const nodeTypes: NodeTypes = {
  automataStateNode: AutomataStateNode,
}

interface GraphCanvasProps {
  nodes: Node[]
  edges: Edge[]
}

export function GraphCanvas({ nodes, edges }: GraphCanvasProps) {
  return (
    <div className="h-[30rem] overflow-hidden rounded-2xl border border-white/10 bg-slate-950/70">
      <ReactFlowProvider>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          edgeTypes={edgeTypes}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.3 }}
          nodesDraggable
          nodesConnectable={false}
          elementsSelectable={false}
          panOnDrag
          zoomOnScroll
          colorMode="dark"
        >
          <Background gap={24} color="rgba(255,255,255,0.08)" />
          <Controls />
        </ReactFlow>
      </ReactFlowProvider>
    </div>
  )
}
