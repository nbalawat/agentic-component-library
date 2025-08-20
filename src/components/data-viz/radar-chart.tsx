interface RadarDataPoint {
  axis: string;
  value: number;
  maxValue?: number;
}

interface RadarChartProps {
  data: RadarDataPoint[];
  title?: string;
  size?: number;
  color?: string;
  fillColor?: string;
  showGrid?: boolean;
  showValues?: boolean;
  className?: string;
}

export function RadarChart({
  data,
  title,
  size = 200,
  color = '#3b82f6',
  fillColor,
  showGrid = true,
  showValues = true,
  className = ''
}: RadarChartProps) {
  const center = size / 2;
  const radius = size / 2 - 40;
  const angleStep = (2 * Math.PI) / data.length;

  const getPoint = (value: number, index: number, maxVal: number) => {
    const angle = -Math.PI / 2 + index * angleStep;
    const r = (value / maxVal) * radius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle)
    };
  };

  const gridLevels = 5;
  const maxValues = data.map(d => d.maxValue || 100);
  const globalMax = Math.max(...maxValues);

  const pathData = data.map((point, index) => {
    const { x, y } = getPoint(point.value, index, globalMax);
    return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ') + ' Z';

  return (
    <div className={`bg-white border rounded-lg p-4 ${className}`}>
      {title && <h3 className="text-lg font-semibold mb-4">{title}</h3>}
      
      <div className="flex justify-center">
        <svg width={size} height={size}>
          {/* Grid */}
          {showGrid && (
            <g className="opacity-20">
              {Array.from({ length: gridLevels }, (_, level) => {
                const r = ((level + 1) / gridLevels) * radius;
                const points = data.map((_, index) => {
                  const angle = -Math.PI / 2 + index * angleStep;
                  return `${center + r * Math.cos(angle)},${center + r * Math.sin(angle)}`;
                }).join(' ');

                return (
                  <polygon
                    key={level}
                    points={points}
                    fill="none"
                    stroke="#6b7280"
                    strokeWidth="1"
                  />
                );
              })}
              
              {/* Axis lines */}
              {data.map((_, index) => {
                const angle = -Math.PI / 2 + index * angleStep;
                const endX = center + radius * Math.cos(angle);
                const endY = center + radius * Math.sin(angle);
                
                return (
                  <line
                    key={index}
                    x1={center}
                    y1={center}
                    x2={endX}
                    y2={endY}
                    stroke="#6b7280"
                    strokeWidth="1"
                  />
                );
              })}
            </g>
          )}

          {/* Data area */}
          <path
            d={pathData}
            fill={fillColor || `${color}30`}
            stroke={color}
            strokeWidth="2"
            className="transition-all duration-300"
          />

          {/* Data points */}
          {data.map((point, index) => {
            const { x, y } = getPoint(point.value, index, globalMax);
            return (
              <circle
                key={index}
                cx={x}
                cy={y}
                r="4"
                fill={color}
                className="transition-all duration-300 hover:r-6"
              >
                <title>{`${point.axis}: ${point.value}`}</title>
              </circle>
            );
          })}

          {/* Axis labels */}
          {data.map((point, index) => {
            const angle = -Math.PI / 2 + index * angleStep;
            const labelRadius = radius + 20;
            const labelX = center + labelRadius * Math.cos(angle);
            const labelY = center + labelRadius * Math.sin(angle);

            return (
              <g key={index}>
                <text
                  x={labelX}
                  y={labelY}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="text-sm font-medium fill-gray-700"
                >
                  {point.axis}
                </text>
                {showValues && (
                  <text
                    x={labelX}
                    y={labelY + 15}
                    textAnchor="middle"
                    className="text-xs fill-gray-500"
                  >
                    {point.value}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}