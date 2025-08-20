interface GaugeChartProps {
  value: number;
  min?: number;
  max?: number;
  title?: string;
  unit?: string;
  size?: number;
  color?: string;
  warningThreshold?: number;
  dangerThreshold?: number;
  showLabels?: boolean;
  animated?: boolean;
  className?: string;
}

export function GaugeChart({
  value,
  min = 0,
  max = 100,
  title,
  unit = '%',
  size = 160,
  color = '#3b82f6',
  warningThreshold,
  dangerThreshold,
  showLabels = true,
  animated = true,
  className = ''
}: GaugeChartProps) {
  const center = size / 2;
  const radius = size / 2 - 20;
  const strokeWidth = 12;
  const circumference = Math.PI * radius;
  
  // Normalize value to 0-1 range
  const normalizedValue = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const normalizedWarning = warningThreshold ? (warningThreshold - min) / (max - min) : null;
  const normalizedDanger = dangerThreshold ? (dangerThreshold - min) / (max - min) : null;

  // Calculate stroke dash offset for half circle
  const offset = circumference - (normalizedValue * circumference);

  const getColor = () => {
    if (dangerThreshold && value >= dangerThreshold) return '#ef4444';
    if (warningThreshold && value >= warningThreshold) return '#f59e0b';
    return color;
  };

  const currentColor = getColor();

  return (
    <div className={`bg-white border rounded-lg p-4 inline-block ${className}`}>
      {title && <h3 className="text-lg font-semibold mb-2 text-center">{title}</h3>}
      
      <div className="relative" style={{ width: size, height: size / 2 + 40 }}>
        <svg width={size} height={size / 2 + 40} className="overflow-visible">
          {/* Background arc */}
          <path
            d={`M ${center - radius} ${center} A ${radius} ${radius} 0 0 1 ${center + radius} ${center}`}
            stroke="#e5e7eb"
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
          />

          {/* Warning threshold arc */}
          {normalizedWarning && (
            <path
              d={`M ${center - radius} ${center} A ${radius} ${radius} 0 0 1 ${center + radius * Math.cos(Math.PI * (1 - normalizedWarning))} ${center + radius * Math.sin(Math.PI * (1 - normalizedWarning))}`}
              stroke="#f59e0b"
              strokeWidth={strokeWidth / 3}
              fill="none"
              opacity="0.5"
            />
          )}

          {/* Danger threshold arc */}
          {normalizedDanger && (
            <path
              d={`M ${center - radius} ${center} A ${radius} ${radius} 0 0 1 ${center + radius * Math.cos(Math.PI * (1 - normalizedDanger))} ${center + radius * Math.sin(Math.PI * (1 - normalizedDanger))}`}
              stroke="#ef4444"
              strokeWidth={strokeWidth / 3}
              fill="none"
              opacity="0.5"
            />
          )}

          {/* Value arc */}
          <path
            d={`M ${center - radius} ${center} A ${radius} ${radius} 0 0 1 ${center + radius} ${center}`}
            stroke={currentColor}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={animated ? "transition-all duration-1000 ease-out" : ""}
          />

          {/* Center value text */}
          <text
            x={center}
            y={center + 10}
            textAnchor="middle"
            dominantBaseline="middle"
            className="text-2xl font-bold"
            fill={currentColor}
          >
            {value}{unit}
          </text>

          {/* Scale labels */}
          {showLabels && (
            <g className="text-xs fill-gray-500">
              <text x={center - radius - 10} y={center + 5} textAnchor="middle">
                {min}
              </text>
              <text x={center} y={center - radius + 15} textAnchor="middle">
                {Math.round((min + max) / 2)}
              </text>
              <text x={center + radius + 10} y={center + 5} textAnchor="middle">
                {max}
              </text>
            </g>
          )}

          {/* Needle */}
          <line
            x1={center}
            y1={center}
            x2={center + (radius - 10) * Math.cos(Math.PI * (1 - normalizedValue))}
            y2={center + (radius - 10) * Math.sin(Math.PI * (1 - normalizedValue))}
            stroke="#374151"
            strokeWidth="3"
            strokeLinecap="round"
            className={animated ? "transition-all duration-1000 ease-out" : ""}
          />
          
          {/* Center dot */}
          <circle
            cx={center}
            cy={center}
            r="4"
            fill="#374151"
          />
        </svg>
      </div>

      {/* Status indicators */}
      <div className="flex justify-center gap-4 mt-2">
        {warningThreshold && (
          <div className="flex items-center gap-1 text-xs text-yellow-600">
            <div className="w-2 h-2 bg-yellow-500 rounded-full" />
            <span>Warning: {warningThreshold}{unit}</span>
          </div>
        )}
        {dangerThreshold && (
          <div className="flex items-center gap-1 text-xs text-red-600">
            <div className="w-2 h-2 bg-red-500 rounded-full" />
            <span>Danger: {dangerThreshold}{unit}</span>
          </div>
        )}
      </div>
    </div>
  );
}