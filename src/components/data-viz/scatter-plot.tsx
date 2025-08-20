interface ScatterPoint {
  x: number;
  y: number;
  size?: number;
  color?: string;
  label?: string;
  confidence?: number;
  category?: string;
}

interface ScatterPlotProps {
  data: ScatterPoint[];
  title?: string;
  xLabel?: string;
  yLabel?: string;
  width?: number;
  height?: number;
  showGrid?: boolean;
  showTrendline?: boolean;
  colorBy?: 'category' | 'confidence' | 'none';
  onPointClick?: (point: ScatterPoint) => void;
  className?: string;
}

export function ScatterPlot({
  data,
  title,
  xLabel,
  yLabel,
  width = 400,
  height = 300,
  showGrid = true,
  showTrendline = false,
  colorBy = 'none',
  onPointClick,
  className = ''
}: ScatterPlotProps) {
  const padding = 40;
  const plotWidth = width - 2 * padding;
  const plotHeight = height - 2 * padding;

  const xValues = data.map(d => d.x);
  const yValues = data.map(d => d.y);
  const xMin = Math.min(...xValues);
  const xMax = Math.max(...xValues);
  const yMin = Math.min(...yValues);
  const yMax = Math.max(...yValues);

  const xRange = xMax - xMin;
  const yRange = yMax - yMin;

  const getX = (value: number) => padding + ((value - xMin) / xRange) * plotWidth;
  const getY = (value: number) => height - padding - ((value - yMin) / yRange) * plotHeight;

  const getPointColor = (point: ScatterPoint) => {
    if (point.color) return point.color;
    
    switch (colorBy) {
      case 'confidence':
        if (!point.confidence) return '#6b7280';
        const intensity = point.confidence;
        return `rgba(59, 130, 246, ${intensity})`;
      case 'category':
        const categories = [...new Set(data.map(d => d.category).filter(Boolean))];
        const categoryIndex = categories.indexOf(point.category || '');
        const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];
        return colors[categoryIndex % colors.length] || '#6b7280';
      default:
        return '#3b82f6';
    }
  };

  const calculateTrendline = () => {
    if (!showTrendline || data.length < 2) return null;

    const n = data.length;
    const sumX = data.reduce((sum, d) => sum + d.x, 0);
    const sumY = data.reduce((sum, d) => sum + d.y, 0);
    const sumXY = data.reduce((sum, d) => sum + d.x * d.y, 0);
    const sumXX = data.reduce((sum, d) => sum + d.x * d.x, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    return { slope, intercept };
  };

  const trendline = calculateTrendline();

  const categories = colorBy === 'category' 
    ? [...new Set(data.map(d => d.category).filter(Boolean))]
    : [];

  return (
    <div className={`bg-white border rounded-lg p-4 ${className}`}>
      {title && <h3 className="text-lg font-semibold mb-4">{title}</h3>}
      
      <div className="relative">
        <svg width={width} height={height}>
          {/* Grid */}
          {showGrid && (
            <g className="opacity-20">
              {[0, 0.25, 0.5, 0.75, 1].map(ratio => (
                <g key={ratio}>
                  <line
                    x1={padding}
                    y1={padding + ratio * plotHeight}
                    x2={width - padding}
                    y2={padding + ratio * plotHeight}
                    stroke="#6b7280"
                    strokeWidth="1"
                  />
                  <line
                    x1={padding + ratio * plotWidth}
                    y1={padding}
                    x2={padding + ratio * plotWidth}
                    y2={height - padding}
                    stroke="#6b7280"
                    strokeWidth="1"
                  />
                </g>
              ))}
            </g>
          )}

          {/* Axes */}
          <g>
            <line
              x1={padding}
              y1={height - padding}
              x2={width - padding}
              y2={height - padding}
              stroke="#374151"
              strokeWidth="2"
            />
            <line
              x1={padding}
              y1={padding}
              x2={padding}
              y2={height - padding}
              stroke="#374151"
              strokeWidth="2"
            />
          </g>

          {/* Trendline */}
          {trendline && (
            <line
              x1={getX(xMin)}
              y1={getY(trendline.slope * xMin + trendline.intercept)}
              x2={getX(xMax)}
              y2={getY(trendline.slope * xMax + trendline.intercept)}
              stroke="#ef4444"
              strokeWidth="2"
              strokeDasharray="5,5"
              opacity="0.7"
            />
          )}

          {/* Data points */}
          {data.map((point, index) => (
            <circle
              key={index}
              cx={getX(point.x)}
              cy={getY(point.y)}
              r={point.size || 4}
              fill={getPointColor(point)}
              className={`transition-all duration-200 ${
                onPointClick ? 'cursor-pointer hover:r-6' : ''
              }`}
              onClick={() => onPointClick?.(point)}
            >
              {point.label && (
                <title>{`${point.label}: (${point.x}, ${point.y})`}</title>
              )}
            </circle>
          ))}

          {/* Axis labels */}
          {xLabel && (
            <text
              x={width / 2}
              y={height - 10}
              textAnchor="middle"
              className="text-sm fill-gray-600"
            >
              {xLabel}
            </text>
          )}
          {yLabel && (
            <text
              x={15}
              y={height / 2}
              textAnchor="middle"
              transform={`rotate(-90, 15, ${height / 2})`}
              className="text-sm fill-gray-600"
            >
              {yLabel}
            </text>
          )}
        </svg>

        {/* Legend */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-3 mt-3">
            {categories.map((category, index) => {
              const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];
              const color = colors[index % colors.length];
              return (
                <div key={category} className="flex items-center gap-1 text-xs">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  <span>{category}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}