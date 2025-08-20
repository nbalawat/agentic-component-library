import { useState, useEffect, useCallback } from 'react';

interface RealTimeDataPoint {
  timestamp: number;
  value: number;
  label?: string;
}

interface RealTimeChartProps {
  data: RealTimeDataPoint[];
  maxPoints?: number;
  updateInterval?: number;
  title?: string;
  height?: number;
  color?: string;
  showGrid?: boolean;
  animated?: boolean;
  onDataUpdate?: (newPoint: RealTimeDataPoint) => void;
  className?: string;
}

export function RealTimeChart({
  data,
  maxPoints = 50,
  updateInterval = 1000,
  title,
  height = 200,
  color = '#3b82f6',
  showGrid = true,
  animated = true,
  onDataUpdate,
  className = ''
}: RealTimeChartProps) {
  const [chartData, setChartData] = useState<RealTimeDataPoint[]>(data || []);
  const [isStreaming, setIsStreaming] = useState(false);

  const addDataPoint = useCallback((newPoint: RealTimeDataPoint) => {
    setChartData(prevData => {
      const updatedData = [...prevData, newPoint];
      if (updatedData.length > maxPoints) {
        updatedData.shift(); // Remove oldest point
      }
      return updatedData;
    });
    onDataUpdate?.(newPoint);
  }, [maxPoints, onDataUpdate]);

  useEffect(() => {
    if (!isStreaming) return;

    const interval = setInterval(() => {
      // Simulate real-time data
      const newPoint: RealTimeDataPoint = {
        timestamp: Date.now(),
        value: Math.random() * 100 + Math.sin(Date.now() / 1000) * 20,
        label: new Date().toLocaleTimeString()
      };
      addDataPoint(newPoint);
    }, updateInterval);

    return () => clearInterval(interval);
  }, [isStreaming, updateInterval, addDataPoint]);

  const maxValue = chartData.length > 0 ? Math.max(...chartData.map(d => d.value), 100) : 100;
  const minValue = chartData.length > 0 ? Math.min(...chartData.map(d => d.value), 0) : 0;
  const range = maxValue - minValue;
  const padding = 20;
  const chartWidth = 600;

  const getY = (value: number) => {
    return height - padding - ((value - minValue) / range) * (height - 2 * padding);
  };

  const getX = (index: number) => {
    return padding + (index / (maxPoints - 1)) * (chartWidth - 2 * padding);
  };

  const pathData = chartData.map((point, index) => {
    const x = getX(index);
    const y = getY(point.value);
    return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');

  return (
    <div className={`bg-white border rounded-lg p-4 ${className}`}>
      <div className="flex justify-between items-center mb-4">
        {title && <h3 className="text-lg font-semibold">{title}</h3>}
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isStreaming ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
          <span className="text-sm text-gray-600">
            {isStreaming ? 'Streaming' : 'Paused'}
          </span>
          <button
            onClick={() => setIsStreaming(!isStreaming)}
            className="px-3 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
          >
            {isStreaming ? 'Pause' : 'Start'}
          </button>
        </div>
      </div>
      
      <div className="relative overflow-hidden">
        <svg width={chartWidth} height={height} className="transition-all duration-300">
          {/* Grid lines */}
          {showGrid && (
            <g className="opacity-20">
              {[0, 0.25, 0.5, 0.75, 1].map(ratio => (
                <line
                  key={ratio}
                  x1={padding}
                  y1={padding + ratio * (height - 2 * padding)}
                  x2={chartWidth - padding}
                  y2={padding + ratio * (height - 2 * padding)}
                  stroke="#6b7280"
                  strokeWidth="1"
                />
              ))}
            </g>
          )}

          {/* Data line */}
          {chartData.length > 1 && (
            <path
              d={pathData}
              stroke={color}
              strokeWidth="2"
              fill="none"
              className={animated ? "transition-all duration-300" : ""}
            />
          )}

          {/* Data points */}
          {chartData.map((point, index) => (
            <circle
              key={`${point.timestamp}-${index}`}
              cx={getX(index)}
              cy={getY(point.value)}
              r="3"
              fill={color}
              className={animated ? "transition-all duration-300" : ""}
            >
              <title>{`${point.label || new Date(point.timestamp).toLocaleTimeString()}: ${point.value.toFixed(2)}`}</title>
            </circle>
          ))}

          {/* Latest value indicator */}
          {chartData.length > 0 && (
            <g>
              <circle
                cx={getX(chartData.length - 1)}
                cy={getY(chartData[chartData.length - 1].value)}
                r="5"
                fill={color}
                className="animate-pulse"
              />
              <text
                x={getX(chartData.length - 1) + 10}
                y={getY(chartData[chartData.length - 1].value)}
                className="text-sm font-medium"
                fill={color}
              >
                {chartData[chartData.length - 1].value.toFixed(1)}
              </text>
            </g>
          )}
        </svg>

        {/* Y-axis labels */}
        <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-500 pr-2">
          <span>{maxValue.toFixed(0)}</span>
          <span>{((maxValue + minValue) / 2).toFixed(0)}</span>
          <span>{minValue.toFixed(0)}</span>
        </div>
      </div>

      {/* Stats */}
      <div className="flex justify-between mt-4 text-sm text-gray-600">
        <div>Points: {chartData.length}/{maxPoints}</div>
        <div>
          Latest: {chartData.length > 0 ? chartData[chartData.length - 1].value.toFixed(2) : '--'}
        </div>
        <div>
          Avg: {chartData.length > 0 ? (chartData.reduce((sum, p) => sum + p.value, 0) / chartData.length).toFixed(2) : '--'}
        </div>
      </div>
    </div>
  );
}