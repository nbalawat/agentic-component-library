interface DataPoint {
  timestamp: string;
  value: number;
  confidence?: number;
  prediction?: boolean;
}

interface TrendChartProps {
  data: DataPoint[];
  title?: string;
  height?: number;
  showConfidence?: boolean;
  showGrid?: boolean;
  color?: string;
  predictiveColor?: string;
  className?: string;
}

export function TrendChart({
  data,
  title,
  height = 200,
  showConfidence = true,
  showGrid = true,
  color = '#3b82f6',
  predictiveColor = '#94a3b8',
  className = ''
}: TrendChartProps) {
  const maxValue = data.length > 0 ? Math.max(...data.map(d => d.value)) : 100;
  const minValue = data.length > 0 ? Math.min(...data.map(d => d.value)) : 0;
  const range = maxValue - minValue;
  const padding = 20;
  
  const getY = (value: number) => {
    return height - padding - ((value - minValue) / range) * (height - 2 * padding);
  };
  
  const getX = (index: number) => {
    return padding + (index / (data.length - 1)) * (400 - 2 * padding);
  };

  const pathData = data.map((point, index) => {
    const x = getX(index);
    const y = getY(point.value);
    return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');

  const actualData = data.filter(d => !d.prediction);
  const predictiveData = data.filter(d => d.prediction);

  return (
    <div className={`bg-white border rounded-lg p-4 ${className}`}>
      {title && <h3 className="text-lg font-semibold mb-4">{title}</h3>}
      
      <div className="relative">
        <svg width="400" height={height} className="overflow-visible">
          {/* Grid lines */}
          {showGrid && (
            <g className="opacity-20">
              {[0, 0.25, 0.5, 0.75, 1].map(ratio => (
                <line
                  key={ratio}
                  x1={padding}
                  y1={padding + ratio * (height - 2 * padding)}
                  x2={400 - padding}
                  y2={padding + ratio * (height - 2 * padding)}
                  stroke="#6b7280"
                  strokeWidth="1"
                />
              ))}
              {data.map((_, index) => (
                <line
                  key={index}
                  x1={getX(index)}
                  y1={padding}
                  x2={getX(index)}
                  y2={height - padding}
                  stroke="#6b7280"
                  strokeWidth="0.5"
                />
              ))}
            </g>
          )}

          {/* Confidence bands */}
          {showConfidence && (
            <g className="opacity-20">
              {data.map((point, index) => {
                if (!point.confidence) return null;
                const x = getX(index);
                const y = getY(point.value);
                const bandHeight = (1 - point.confidence) * 20;
                return (
                  <rect
                    key={index}
                    x={x - 2}
                    y={y - bandHeight / 2}
                    width="4"
                    height={bandHeight}
                    fill={point.prediction ? predictiveColor : color}
                  />
                );
              })}
            </g>
          )}

          {/* Actual data line */}
          <path
            d={pathData}
            stroke={color}
            strokeWidth="2"
            fill="none"
            className="transition-all duration-300"
          />

          {/* Data points */}
          {data.map((point, index) => (
            <g key={index}>
              <circle
                cx={getX(index)}
                cy={getY(point.value)}
                r="3"
                fill={point.prediction ? predictiveColor : color}
                className="transition-all duration-300 hover:r-5"
              />
              {point.confidence && (
                <circle
                  cx={getX(index)}
                  cy={getY(point.value)}
                  r="6"
                  fill="none"
                  stroke={point.prediction ? predictiveColor : color}
                  strokeWidth="1"
                  opacity={point.confidence}
                />
              )}
            </g>
          ))}
        </svg>

        {/* Legend */}
        <div className="flex items-center gap-4 mt-2 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
            <span>Actual</span>
          </div>
          {predictiveData.length > 0 && (
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: predictiveColor }} />
              <span>Predicted</span>
            </div>
          )}
          {showConfidence && (
            <div className="flex items-center gap-1">
              <div className="w-3 h-1 bg-gray-400 opacity-50" />
              <span>Confidence</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}