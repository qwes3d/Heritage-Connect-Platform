import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { useParams } from 'wouter';
import { 
  ReactFlow, 
  Controls, 
  Background, 
  useNodesState, 
  useEdgesState,
  Panel,
  Handle,
  Position as FlowPosition
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import dagre from '@dagrejs/dagre';
import { useGetPersonTreeData, getGetPersonTreeDataQueryKey } from '@workspace/api-client-react';
import { AppLayout } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Maximize, ZoomIn, ZoomOut, User, Plus } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

// Custom Node Component
function PersonNode({ data }: { data: any }) {
  const isMale = data.gender === 'male';
  const isFemale = data.gender === 'female';
  
  return (
    <div className={`px-4 py-3 rounded-xl shadow-lg border-2 bg-card min-w-[180px]
      ${isMale ? 'border-blue-700' : isFemale ? 'border-pink-600' : 'border-border'}
      ${!data.isAlive ? 'opacity-80' : ''}
    `}>
      <Handle type="target" position={FlowPosition.Top} className="w-3 h-3 !bg-muted-foreground" />
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full overflow-hidden bg-muted flex-shrink-0 flex items-center justify-center border border-border">
          {data.photoUrl ? (
            <img src={data.photoUrl} alt={`${data.firstName} ${data.lastName}`} className="w-full h-full object-cover" />
          ) : (
            <User className="w-6 h-6 text-muted-foreground" />
          )}
        </div>
        <div>
          <div className="font-serif font-bold text-foreground text-sm leading-tight">
            {data.firstName} {data.lastName}
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">
            {data.birthDate ? new Date(data.birthDate).getFullYear() : '?'} - 
            {!data.isAlive ? (data.deathDate ? new Date(data.deathDate).getFullYear() : '?') : 'Present'}
          </div>
        </div>
      </div>
      <Handle type="source" position={FlowPosition.Bottom} className="w-3 h-3 !bg-muted-foreground" />
    </div>
  );
}

const nodeTypes = {
  person: PersonNode,
};

const getLayoutedElements = (nodes: any[], edges: any[], direction = 'TB') => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  
  const isHorizontal = direction === 'LR';
  dagreGraph.setGraph({ rankdir: direction });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: 220, height: 80 });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const newNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    const newNode = {
      ...node,
      targetPosition: isHorizontal ? FlowPosition.Left : FlowPosition.Top,
      sourcePosition: isHorizontal ? FlowPosition.Right : FlowPosition.Bottom,
      position: {
        x: nodeWithPosition.x - 220 / 2,
        y: nodeWithPosition.y - 80 / 2,
      },
    };
    return newNode;
  });

  return { nodes: newNodes, edges };
};

export default function FamilyTree() {
  const { id } = useParams();
  const familyId = parseInt(id || '0', 10);
  
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // For now, we need a root person ID to fetch the tree. 
  // Let's assume we fetch it or use a default.
  // In a real app, we might have an API `useGetFamilyTreeData(familyId)`
  // But we only have `useGetPersonTreeData`. We'll just show a placeholder if we don't have it.
  
  return (
    <AppLayout>
      <div className="h-full w-full flex flex-col relative">
        <div className="absolute top-4 left-4 z-10 flex items-center gap-4 bg-card/90 backdrop-blur p-4 rounded-xl shadow-lg border border-border">
          <div>
            <h1 className="font-serif font-bold text-xl text-foreground">Interactive Tree</h1>
            <p className="text-xs text-muted-foreground">Pan and zoom to explore</p>
          </div>
          <div className="h-8 w-px bg-border mx-2" />
          <Button size="sm" className="bg-primary text-primary-foreground">
            <Plus className="h-4 w-4 mr-2" /> Add Relative
          </Button>
        </div>

        <div className="flex-1 w-full bg-[#fdfbf8]">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            nodeTypes={nodeTypes}
            fitView
            minZoom={0.1}
            className="font-sans"
          >
            <Background color="#DBCDBB" gap={20} size={1} />
            <Controls className="bg-card border-border fill-foreground" />
          </ReactFlow>
        </div>
      </div>
    </AppLayout>
  );
}