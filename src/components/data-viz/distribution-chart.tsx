interface DistributionData {
  label: string;
  value: number;
  color?: string;
  confidence?: number;
}

interface DistributionChartProps {
  data: DistributionData[];
  type?: 'bar' | 'donut' | 'pie';
  title?: string;
  showValues?: boolean;
  showPercentages?: boolean;
  height?: number;
  className?: string;
}

export function DistributionChart({
  data,
  type = 'bar',
  title,
  showValues = true,
  showPercentages = true,
  height = 200,
  className = ''
}: DistributionChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const maxValue = Math.max(...data.map(d => d.value));

  const defaultColors = [
    '#3b82f6', '#ef4444', '#10b981', '#f59e0b', 
    '#8b5cf6', '#06b6d4', '#84cc16', '#f97316'
  ];

  const getColor = (index: number, customColor?: string) => 
    customColor || defaultColors[index % defaultColors.length];

  const renderBarChart = () => (
    <div className="space-y-2">
      {data.map((item, index) => {
        const percentage = total > 0 ? (item.value / total) * 100 : 0;
        const barWidth = maxValue > 0 ? (item.value / maxValue) * 100 : 0;
        
        return (
          <div key={index} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="font-medium">{item.label}</span>
              <div className="flex gap-2 text-gray-600">
                {showValues && <span>{item.value}</span>}
                {showPercentages && <span>({percentage.toFixed(1)}%)</span>}
              </div>
            </div>
            <div className="relative">
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="h-3 rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${barWidth}%`,
                    backgroundColor: getColor(index, item.color)
                  }}
                />
              </div>
              {item.confidence && (
                <div className="absolute top-0 right-0 text-xs text-gray-500">
                  {Math.round(item.confidence * 100)}% conf.
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderPieChart = () => {
    let cumulativeAngle = 0;
    const radius = 80;
    const centerX = 100;
    const centerY = 100;
    const innerRadius = type === 'donut' ? 50 : 0;

    return (
      <div className="flex items-center gap-6">
        <svg width="200" height="200" className="flex-shrink-0">
          {data.map((item, index) => {
            const percentage = total > 0 ? item.value / total : 0;
            const angle = percentage * 360;
            const startAngle = cumulativeAngle;
            const endAngle = cumulativeAngle + angle;

            const startAngleRad = (startAngle * Math.PI) / 180;
            const endAngleRad = (endAngle * Math.PI) / 180;

            const x1 = centerX + radius * Math.cos(startAngleRad);
            const y1 = centerY + radius * Math.sin(startAngleRad);
            const x2 = centerX + radius * Math.cos(endAngleRad);
            const y2 = centerY + radius * Math.sin(endAngleRad);

            const largeArcFlag = angle > 180 ? 1 : 0;

            const pathData = type === 'donut' 
              ? `M ${centerX + innerRadius * Math.cos(startAngleRad)} ${centerY + innerRadius * Math.sin(startAngleRad)} 
                 L ${x1} ${y1} 
                 A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} 
                 L ${centerX + innerRadius * Math.cos(endAngleRad)} ${centerY + innerRadius * Math.sin(endAngleRad)} 
                 A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${centerX + innerRadius * Math.cos(startAngleRad)} ${centerY + innerRadius * Math.sin(startAngleRad)} Z`
              : `M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;

            cumulativeAngle += angle;

            return (
              <path
                key={index}
                d={pathData}
                fill={getColor(index, item.color)}
                className="transition-all duration-300 hover:opacity-80"
              />
            );
          })}
          
          {type === 'donut' && (
            <text
              x={centerX}
              y={centerY}
              textAnchor="middle"
              dominantBaseline="middle"
              className="text-lg font-semibold fill-gray-700"
            >
              Total: {total}
            </text>
          )}
        </svg>

        {/* Legend */}
        <div className="space-y-1">
          {data.map((item, index) => {
            const percentage = total > 0 ? (item.value / total) * 100 : 0;
            return (
              <div key={index} className="flex items-center gap-2 text-sm">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: getColor(index, item.color) }}
                />
                <span className="font-medium">{item.label}</span>
                <div className="text-gray-600">
                  {showValues && <span>{item.value}</span>}
                  {showPercentages && <span> ({percentage.toFixed(1)}%)</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className={`bg-white border rounded-lg p-4 ${className}`}>
      {title && <h3 className="text-lg font-semibold mb-4">{title}</h3>}
      
      {type === 'bar' ? renderBarChart() : renderPieChart()}
    </div>
  );
}