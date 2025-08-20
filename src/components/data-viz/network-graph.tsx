interface NetworkNode {
  id: string;
  label: string;
  size?: number;
  color?: string;
  category?: string;
  x?: number;
  y?: number;
}

interface NetworkEdge {
  source: string;
  target: string;
  weight?: number;
  color?: string;
  label?: string;
}

interface NetworkGraphProps {
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  width?: number;
  height?: number;
  title?: string;
  showLabels?: boolean;
  interactive?: boolean;
  onNodeClick?: (node: NetworkNode) => void;
  className?: string;
}

export function NetworkGraph({
  nodes,
  edges,
  width = 500,
  height = 400,
  title,
  showLabels = true,
  interactive = true,
  onNodeClick,
  className = ''
}: NetworkGraphProps) {
  // Simple force-directed layout simulation (simplified)
  const positionedNodes = (nodes || []).map((node, index) => {
    if (node.x !== undefined && node.y !== undefined) {
      return { ...node, x: node.x, y: node.y };
    }
    
    // Simple circular layout
    const angle = (index / nodes.length) * 2 * Math.PI;
    const radius = Math.min(width, height) / 3;
    const centerX = width / 2;
    const centerY = height / 2;
    
    return {
      ...node,
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle)
    };
  });

  const getNodeById = (id: string) => positionedNodes.find(n => n.id === id);

  const defaultColors = [
    '#3b82f6', '#ef4444', '#10b981', '#f59e0b', 
    '#8b5cf6', '#06b6d4', '#84cc16', '#f97316'
  ];

  const getNodeColor = (node: NetworkNode) => {
    if (node.color) return node.color;
    if (node.category) {
      const categories = [...new Set(nodes.map(n => n.category).filter(Boolean))];
      const index = categories.indexOf(node.category);
      return defaultColors[index % defaultColors.length];
    }
    return '#6b7280';
  };

  const getNodeSize = (node: NetworkNode) => {
    return node.size || 8;
  };

  const maxWeight = Math.max(...edges.map(e => e.weight || 1));

  return (
    <div className={`bg-white border rounded-lg p-4 ${className}`}>
      {title && <h3 className="text-lg font-semibold mb-4">{title}</h3>}
      
      <div className="relative">
        <svg width={width} height={height} className="border rounded">
          {/* Edges */}
          {edges.map((edge, index) => {
            const sourceNode = getNodeById(edge.source);
            const targetNode = getNodeById(edge.target);
            
            if (!sourceNode || !targetNode) return null;

            const strokeWidth = edge.weight ? (edge.weight / maxWeight) * 4 + 1 : 1;

            return (
              <g key={index}>
                <line
                  x1={sourceNode.x}
                  y1={sourceNode.y}
                  x2={targetNode.x}
                  y2={targetNode.y}
                  stroke={edge.color || '#9ca3af'}
                  strokeWidth={strokeWidth}
                  opacity="0.6"
                  className="transition-opacity duration-200 hover:opacity-90"
                />
                {edge.label && (
                  <text
                    x={(sourceNode.x! + targetNode.x!) / 2}
                    y={(sourceNode.y! + targetNode.y!) / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="text-xs fill-gray-600"
                    style={{ pointerEvents: 'none' }}
                  >
                    {edge.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {positionedNodes.map((node) => {
            const nodeSize = getNodeSize(node);
            const nodeColor = getNodeColor(node);

            return (
              <g key={node.id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={nodeSize}
                  fill={nodeColor}
                  stroke="#fff"
                  strokeWidth="2"
                  className={`transition-all duration-200 ${
                    interactive 
                      ? 'cursor-pointer hover:r-12 hover:opacity-80' 
                      : ''
                  }`}
                  onClick={() => onNodeClick?.(node)}
                >
                  <title>{node.label}</title>
                </circle>
                
                {showLabels && (
                  <text
                    x={node.x}
                    y={node.y! + nodeSize + 15}
                    textAnchor="middle"
                    className="text-xs font-medium fill-gray-700"
                    style={{ pointerEvents: 'none' }}
                  >
                    {node.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {/* Legend */}
        {nodes.some(n => n.category) && (
          <div className="flex flex-wrap gap-3 mt-3">
            {[...new Set(nodes.map(n => n.category).filter(Boolean))].map((category, index) => (
              <div key={category} className="flex items-center gap-1 text-xs">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: defaultColors[index % defaultColors.length] }}
                />
                <span>{category}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}