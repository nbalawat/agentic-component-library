interface SankeyNode {
  id: string;
  label: string;
  color?: string;
  metadata?: any;
}

interface SankeyLink {
  source: string;
  target: string;
  value: number;
  color?: string;
}

interface SankeyDiagramProps {
  nodes: SankeyNode[];
  links: SankeyLink[];
  width?: number;
  height?: number;
  title?: string;
  className?: string;
}

export function SankeyDiagram({
  nodes,
  links,
  width = 600,
  height = 400,
  title,
  className = ''
}: SankeyDiagramProps) {
  // Simple layout calculation for demo
  const nodeWidth = 20;
  const nodePadding = 10;
  const linkOpacity = 0.5;

  // Group nodes by level (simplified)
  const levels = Math.max(3, Math.ceil(nodes.length / 3));
  const levelWidth = (width - nodeWidth) / (levels - 1);
  
  const positionedNodes = nodes.map((node, index) => {
    const level = Math.floor(index / Math.ceil(nodes.length / levels));
    const positionInLevel = index % Math.ceil(nodes.length / levels);
    const levelHeight = height / Math.ceil(nodes.length / levels);
    
    return {
      ...node,
      x: level * levelWidth,
      y: positionInLevel * levelHeight + levelHeight / 2,
      width: nodeWidth,
      height: Math.max(40, 100 / levels)
    };
  });

  const getNodeById = (id: string) => positionedNodes.find(n => n.id === id);

  return (
    <div className={`bg-white border rounded-lg p-4 ${className}`}>
      {title && <h3 className="text-lg font-semibold mb-4">{title}</h3>}
      
      <svg width={width} height={height} className="overflow-visible">
        {/* Links */}
        {links.map((link, index) => {
          const sourceNode = getNodeById(link.source);
          const targetNode = getNodeById(link.target);
          
          if (!sourceNode || !targetNode) return null;

          const x1 = sourceNode.x + sourceNode.width;
          const y1 = sourceNode.y + sourceNode.height / 2;
          const x2 = targetNode.x;
          const y2 = targetNode.y + targetNode.height / 2;

          const controlX1 = x1 + (x2 - x1) / 3;
          const controlX2 = x2 - (x2 - x1) / 3;

          // Link thickness based on value
          const maxValue = Math.max(...links.map(l => l.value));
          const thickness = Math.max(2, (link.value / maxValue) * 20);

          return (
            <path
              key={index}
              d={`M ${x1} ${y1} C ${controlX1} ${y1} ${controlX2} ${y2} ${x2} ${y2}`}
              stroke={link.color || '#3b82f6'}
              strokeWidth={thickness}
              fill="none"
              opacity={linkOpacity}
              className="transition-opacity duration-200 hover:opacity-80"
            >
              <title>{`${sourceNode.label} → ${targetNode.label}: ${link.value}`}</title>
            </path>
          );
        })}

        {/* Nodes */}
        {positionedNodes.map((node, index) => (
          <g key={node.id}>
            <rect
              x={node.x}
              y={node.y}
              width={node.width}
              height={node.height}
              fill={node.color || '#1f2937'}
              rx="4"
              className="transition-opacity duration-200 hover:opacity-80"
            />
            <text
              x={node.x + node.width + 8}
              y={node.y + node.height / 2}
              dominantBaseline="middle"
              className="text-sm font-medium fill-gray-700"
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>

      {/* Value legend */}
      <div className="mt-4 text-xs text-gray-600">
        Flow thickness represents value magnitude
      </div>
    </div>
  );
}