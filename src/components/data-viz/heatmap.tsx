interface HeatmapCell {
  x: number;
  y: number;
  value: number;
  label?: string;
  metadata?: any;
}

interface HeatmapProps {
  data: HeatmapCell[];
  width?: number;
  height?: number;
  cellSize?: number;
  colorRange?: [string, string];
  showLabels?: boolean;
  title?: string;
  onCellClick?: (cell: HeatmapCell) => void;
  className?: string;
}

export function Heatmap({
  data,
  width = 400,
  height = 300,
  cellSize = 20,
  colorRange = ['#f3f4f6', '#ef4444'],
  showLabels = false,
  title,
  onCellClick,
  className = ''
}: HeatmapProps) {
  const maxValue = Math.max(...data.map(d => d.value));
  const minValue = Math.min(...data.map(d => d.value));
  const range = maxValue - minValue;

  const getColor = (value: number) => {
    const intensity = range > 0 ? (value - minValue) / range : 0;
    const [lowColor, highColor] = colorRange;
    
    // Simple color interpolation
    const r1 = parseInt(lowColor.slice(1, 3), 16);
    const g1 = parseInt(lowColor.slice(3, 5), 16);
    const b1 = parseInt(lowColor.slice(5, 7), 16);
    
    const r2 = parseInt(highColor.slice(1, 3), 16);
    const g2 = parseInt(highColor.slice(3, 5), 16);
    const b2 = parseInt(highColor.slice(5, 7), 16);
    
    const r = Math.round(r1 + (r2 - r1) * intensity);
    const g = Math.round(g1 + (g2 - g1) * intensity);
    const b = Math.round(b1 + (b2 - b1) * intensity);
    
    return `rgb(${r}, ${g}, ${b})`;
  };

  const maxX = Math.max(...data.map(d => d.x));
  const maxY = Math.max(...data.map(d => d.y));

  return (
    <div className={`bg-white border rounded-lg p-4 ${className}`}>
      {title && <h3 className="text-lg font-semibold mb-4">{title}</h3>}
      
      <div className="relative">
        <svg 
          width={width} 
          height={height}
          className="border rounded"
        >
          {data.map((cell, index) => (
            <g key={index}>
              <rect
                x={cell.x * cellSize}
                y={cell.y * cellSize}
                width={cellSize - 1}
                height={cellSize - 1}
                fill={getColor(cell.value)}
                className={`transition-all duration-200 ${
                  onCellClick ? 'cursor-pointer hover:stroke-2 hover:stroke-gray-800' : ''
                }`}
                onClick={() => onCellClick?.(cell)}
              />
              {showLabels && cell.label && (
                <text
                  x={cell.x * cellSize + cellSize / 2}
                  y={cell.y * cellSize + cellSize / 2}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="text-xs font-medium fill-current"
                  style={{ 
                    fill: cell.value > (maxValue + minValue) / 2 ? 'white' : 'black'
                  }}
                >
                  {cell.label}
                </text>
              )}
            </g>
          ))}
        </svg>

        {/* Color legend */}
        <div className="flex items-center gap-2 mt-3">
          <span className="text-xs text-gray-500">Low</span>
          <div className="flex">
            {Array.from({ length: 20 }, (_, i) => (
              <div
                key={i}
                className="w-3 h-3"
                style={{
                  backgroundColor: getColor(minValue + (range * i) / 19)
                }}
              />
            ))}
          </div>
          <span className="text-xs text-gray-500">High</span>
          <div className="ml-2 text-xs text-gray-600">
            Range: {minValue.toFixed(2)} - {maxValue.toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
}