import React, { useState, useCallback, useRef, useEffect } from 'react';

export interface WorkflowNode {
  id: string;
  type: 'start' | 'task' | 'decision' | 'parallel' | 'merge' | 'end';
  name: string;
  position: { x: number; y: number };
  data: {
    action?: string;
    condition?: string;
    parameters?: Record<string, any>;
    dependencies?: string[];
  };
  status: 'pending' | 'running' | 'completed' | 'failed' | 'paused';
}

export interface WorkflowConnection {
  id: string;
  sourceId: string;
  targetId: string;
  label?: string;
  condition?: string;
}

export interface WorkflowBuilderProps {
  workflow: {
    id: string;
    name: string;
    nodes: WorkflowNode[];
    connections: WorkflowConnection[];
  };
  onWorkflowChange?: (workflow: any) => void;
  onNodeSelect?: (node: WorkflowNode | null) => void;
  onExecute?: () => void;
  isReadOnly?: boolean;
  showGrid?: boolean;
  className?: string;
}

const nodeTypes = [
  { type: 'start', label: 'Start', color: 'bg-green-500', icon: '▶️' },
  { type: 'task', label: 'Task', color: 'bg-blue-500', icon: '⚙️' },
  { type: 'decision', label: 'Decision', color: 'bg-yellow-500', icon: '❓' },
  { type: 'parallel', label: 'Parallel', color: 'bg-purple-500', icon: '🔀' },
  { type: 'merge', label: 'Merge', color: 'bg-orange-500', icon: '🔗' },
  { type: 'end', label: 'End', color: 'bg-red-500', icon: '⏹️' }
];

export const WorkflowBuilder: React.FC<WorkflowBuilderProps> = ({
  workflow,
  onWorkflowChange,
  onNodeSelect,
  onExecute,
  isReadOnly = false,
  showGrid = true,
  className = ''
}) => {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [draggedNode, setDraggedNode] = useState<WorkflowNode | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [connecting, setConnecting] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);

  const handleNodeDragStart = useCallback((node: WorkflowNode, event: React.MouseEvent) => {
    if (isReadOnly) return;
    
    const rect = event.currentTarget.getBoundingClientRect();
    setDraggedNode(node);
    setDragOffset({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    });
    event.preventDefault();
  }, [isReadOnly]);

  const handleNodeDrag = useCallback((event: MouseEvent) => {
    if (!draggedNode || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const newPosition = {
      x: (event.clientX - rect.left - dragOffset.x - pan.x) / scale,
      y: (event.clientY - rect.top - dragOffset.y - pan.y) / scale
    };

    const updatedNodes = workflow.nodes.map(node =>
      node.id === draggedNode.id 
        ? { ...node, position: newPosition }
        : node
    );

    onWorkflowChange?.({
      ...workflow,
      nodes: updatedNodes
    });
  }, [draggedNode, dragOffset, pan, scale, workflow, onWorkflowChange]);

  const handleNodeDragEnd = useCallback(() => {
    setDraggedNode(null);
  }, []);

  const handleNodeClick = useCallback((node: WorkflowNode) => {
    setSelectedNode(node.id);
    onNodeSelect?.(node);
  }, [onNodeSelect]);

  const handleConnectionStart = useCallback((nodeId: string) => {
    if (isReadOnly) return;
    setConnecting(nodeId);
  }, [isReadOnly]);

  const handleConnectionEnd = useCallback((targetNodeId: string) => {
    if (!connecting || connecting === targetNodeId) {
      setConnecting(null);
      return;
    }

    const newConnection: WorkflowConnection = {
      id: `${connecting}-${targetNodeId}`,
      sourceId: connecting,
      targetId: targetNodeId
    };

    onWorkflowChange?.({
      ...workflow,
      connections: [...workflow.connections, newConnection]
    });

    setConnecting(null);
  }, [connecting, workflow, onWorkflowChange]);

  const addNode = useCallback((type: WorkflowNode['type']) => {
    if (isReadOnly) return;

    const newNode: WorkflowNode = {
      id: `node-${Date.now()}`,
      type,
      name: `New ${type}`,
      position: { x: 100 + workflow.nodes.length * 50, y: 100 },
      data: {},
      status: 'pending'
    };

    onWorkflowChange?.({
      ...workflow,
      nodes: [...workflow.nodes, newNode]
    });
  }, [isReadOnly, workflow, onWorkflowChange]);

  const deleteNode = useCallback((nodeId: string) => {
    if (isReadOnly) return;

    const updatedNodes = workflow.nodes.filter(node => node.id !== nodeId);
    const updatedConnections = workflow.connections.filter(
      conn => conn.sourceId !== nodeId && conn.targetId !== nodeId
    );

    onWorkflowChange?.({
      ...workflow,
      nodes: updatedNodes,
      connections: updatedConnections
    });

    if (selectedNode === nodeId) {
      setSelectedNode(null);
      onNodeSelect?.(null);
    }
  }, [isReadOnly, workflow, onWorkflowChange, selectedNode, onNodeSelect]);

  const getNodeColor = (node: WorkflowNode) => {
    const typeColor = nodeTypes.find(nt => nt.type === node.type)?.color || 'bg-gray-500';
    
    switch (node.status) {
      case 'running':
        return 'bg-blue-500 animate-pulse';
      case 'completed':
        return 'bg-green-500';
      case 'failed':
        return 'bg-red-500';
      case 'paused':
        return 'bg-yellow-500';
      default:
        return typeColor;
    }
  };

  const renderConnection = (connection: WorkflowConnection) => {
    const sourceNode = workflow.nodes.find(n => n.id === connection.sourceId);
    const targetNode = workflow.nodes.find(n => n.id === connection.targetId);
    
    if (!sourceNode || !targetNode) return null;

    const sourcePos = {
      x: sourceNode.position.x * scale + pan.x + 50,
      y: sourceNode.position.y * scale + pan.y + 25
    };
    
    const targetPos = {
      x: targetNode.position.x * scale + pan.x + 50,
      y: targetNode.position.y * scale + pan.y + 25
    };

    return (
      <line
        key={connection.id}
        x1={sourcePos.x}
        y1={sourcePos.y}
        x2={targetPos.x}
        y2={targetPos.y}
        stroke="#6b7280"
        strokeWidth="2"
        markerEnd="url(#arrowhead)"
        className="pointer-events-none"
      />
    );
  };

  useEffect(() => {
    if (draggedNode) {
      document.addEventListener('mousemove', handleNodeDrag);
      document.addEventListener('mouseup', handleNodeDragEnd);
      return () => {
        document.removeEventListener('mousemove', handleNodeDrag);
        document.removeEventListener('mouseup', handleNodeDragEnd);
      };
    }
  }, [draggedNode, handleNodeDrag, handleNodeDragEnd]);

  return (
    <div className={`relative w-full h-full border border-gray-300 rounded-lg overflow-hidden ${className}`}>
      {/* Toolbar */}
      <div className="absolute top-4 left-4 z-20 bg-white rounded-lg shadow-md p-2 flex gap-2">
        {!isReadOnly && (
          <div className="flex gap-1">
            {nodeTypes.map(nodeType => (
              <button
                key={nodeType.type}
                onClick={() => addNode(nodeType.type as WorkflowNode['type'])}
                className={`px-3 py-1 text-xs rounded ${nodeType.color} text-white hover:opacity-80`}
                title={`Add ${nodeType.label} Node`}
              >
                {nodeType.icon} {nodeType.label}
              </button>
            ))}
          </div>
        )}
        
        <div className="flex items-center gap-2 border-l pl-2">
          <button
            onClick={() => setScale(Math.max(0.5, scale - 0.1))}
            className="px-2 py-1 text-xs bg-gray-200 rounded hover:bg-gray-300"
          >
            -
          </button>
          <span className="text-xs">{Math.round(scale * 100)}%</span>
          <button
            onClick={() => setScale(Math.min(2, scale + 0.1))}
            className="px-2 py-1 text-xs bg-gray-200 rounded hover:bg-gray-300"
          >
            +
          </button>
        </div>

        {onExecute && (
          <button
            onClick={onExecute}
            className="px-3 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600"
          >
            Execute Workflow
          </button>
        )}
      </div>

      {/* Canvas */}
      <div
        ref={canvasRef}
        className={`w-full h-full relative ${showGrid ? 'bg-grid-pattern' : 'bg-gray-50'}`}
        style={{
          backgroundSize: `${20 * scale}px ${20 * scale}px`,
          backgroundPosition: `${pan.x}px ${pan.y}px`
        }}
      >
        {/* SVG for connections */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <defs>
            <marker
              id="arrowhead"
              markerWidth="10"
              markerHeight="7"
              refX="9"
              refY="3.5"
              orient="auto"
            >
              <polygon
                points="0 0, 10 3.5, 0 7"
                fill="#6b7280"
              />
            </marker>
          </defs>
          {workflow.connections.map(renderConnection)}
        </svg>

        {/* Nodes */}
        {workflow.nodes.map(node => {
          const nodeType = nodeTypes.find(nt => nt.type === node.type);
          const isSelected = selectedNode === node.id;
          
          return (
            <div
              key={node.id}
              className={`absolute cursor-pointer select-none ${
                isSelected ? 'ring-2 ring-blue-500' : ''
              }`}
              style={{
                left: node.position.x * scale + pan.x,
                top: node.position.y * scale + pan.y,
                transform: `scale(${scale})`
              }}
              onMouseDown={(e) => handleNodeDragStart(node, e)}
              onClick={() => handleNodeClick(node)}
            >
              <div
                className={`w-24 h-12 rounded-lg text-white text-xs flex items-center justify-center relative ${getNodeColor(node)}`}
              >
                <span className="mr-1">{nodeType?.icon}</span>
                <span className="truncate">{node.name}</span>
                
                {/* Connection handles */}
                {!isReadOnly && (
                  <>
                    <div
                      className="absolute -right-2 top-1/2 w-4 h-4 bg-blue-500 rounded-full border-2 border-white cursor-pointer transform -translate-y-1/2"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleConnectionStart(node.id);
                      }}
                      title="Connect from this node"
                    />
                    <div
                      className="absolute -left-2 top-1/2 w-4 h-4 bg-green-500 rounded-full border-2 border-white cursor-pointer transform -translate-y-1/2"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleConnectionEnd(node.id);
                      }}
                      title="Connect to this node"
                    />
                  </>
                )}
                
                {/* Delete button */}
                {!isReadOnly && isSelected && (
                  <button
                    className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 text-white rounded-full text-xs flex items-center justify-center"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNode(node.id);
                    }}
                    title="Delete node"
                  >
                    ×
                  </button>
                )}
              </div>
              
              {/* Node status indicator */}
              {node.status !== 'pending' && (
                <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2">
                  <div className={`w-2 h-2 rounded-full ${
                    node.status === 'running' ? 'bg-blue-500 animate-pulse' :
                    node.status === 'completed' ? 'bg-green-500' :
                    node.status === 'failed' ? 'bg-red-500' :
                    'bg-yellow-500'
                  }`} />
                </div>
              )}
            </div>
          );
        })}

        {/* Connection line preview */}
        {connecting && (
          <div className="absolute inset-0 pointer-events-none">
            {/* This would show a preview line while connecting */}
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkflowBuilder;