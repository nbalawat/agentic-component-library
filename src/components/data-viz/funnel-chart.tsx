interface FunnelStage {
  id: string;
  label: string;
  value: number;
  color?: string;
  conversionRate?: number;
}

interface FunnelChartProps {
  stages: FunnelStage[];
  title?: string;
  orientation?: 'vertical' | 'horizontal';
  showValues?: boolean;
  showConversionRates?: boolean;
  width?: number;
  height?: number;
  className?: string;
}

export function FunnelChart({
  stages,
  title,
  orientation = 'vertical',
  showValues = true,
  showConversionRates = true,
  width = 400,
  height = 300,
  className = ''
}: FunnelChartProps) {
  const maxValue = Math.max(...stages.map(s => s.value));
  
  const defaultColors = [
    '#3b82f6', '#1d4ed8', '#1e40af', '#1e3a8a', '#172554'
  ];

  const getStageColor = (stage: FunnelStage, index: number) => {
    return stage.color || defaultColors[index % defaultColors.length];
  };

  const calculateConversionRate = (currentValue: number, previousValue?: number) => {
    if (!previousValue) return 100;
    return (currentValue / previousValue) * 100;
  };

  const renderVerticalFunnel = () => {
    const stageHeight = (height - 80) / stages.length;
    
    return (
      <svg width={width} height={height}>
        {stages.map((stage, index) => {
          const stageWidth = (stage.value / maxValue) * (width - 80);
          const x = (width - stageWidth) / 2;
          const y = index * stageHeight + 20;
          
          const conversionRate = index > 0 
            ? calculateConversionRate(stage.value, stages[index - 1].value)
            : 100;

          return (
            <g key={stage.id}>
              {/* Stage rectangle */}
              <rect
                x={x}
                y={y}
                width={stageWidth}
                height={stageHeight - 10}
                fill={getStageColor(stage, index)}
                rx="4"
                className="transition-all duration-300 hover:opacity-80"
              />
              
              {/* Stage label */}
              <text
                x={width / 2}
                y={y + stageHeight / 2 - 5}
                textAnchor="middle"
                dominantBaseline="middle"
                className="text-sm font-medium fill-white"
              >
                {stage.label}
              </text>
              
              {/* Value */}
              {showValues && (
                <text
                  x={width / 2}
                  y={y + stageHeight / 2 + 10}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="text-xs fill-white"
                >
                  {stage.value.toLocaleString()}
                </text>
              )}

              {/* Conversion rate arrow */}
              {index > 0 && showConversionRates && (
                <g>
                  <path
                    d={`M ${width / 2 - 10} ${y - 5} L ${width / 2} ${y - 15} L ${width / 2 + 10} ${y - 5}`}
                    stroke="#6b7280"
                    strokeWidth="2"
                    fill="none"
                    markerEnd="url(#arrowhead)"
                  />
                  <text
                    x={width / 2 + 20}
                    y={y - 10}
                    className="text-xs font-medium fill-gray-600"
                  >
                    {conversionRate.toFixed(1)}%
                  </text>
                </g>
              )}
            </g>
          );
        })}
        
        {/* Arrow marker definition */}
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
      </svg>
    );
  };

  const renderHorizontalFunnel = () => {
    const stageWidth = (width - 80) / stages.length;
    
    return (
      <svg width={width} height={height}>
        {stages.map((stage, index) => {
          const stageHeight = (stage.value / maxValue) * (height - 80);
          const x = index * stageWidth + 20;
          const y = (height - stageHeight) / 2;
          
          const conversionRate = index > 0 
            ? calculateConversionRate(stage.value, stages[index - 1].value)
            : 100;

          return (
            <g key={stage.id}>
              {/* Stage rectangle */}
              <rect
                x={x}
                y={y}
                width={stageWidth - 10}
                height={stageHeight}
                fill={getStageColor(stage, index)}
                rx="4"
                className="transition-all duration-300 hover:opacity-80"
              />
              
              {/* Stage label */}
              <text
                x={x + stageWidth / 2 - 5}
                y={height - 10}
                textAnchor="middle"
                className="text-xs font-medium fill-gray-700"
              >
                {stage.label}
              </text>
              
              {/* Value */}
              {showValues && (
                <text
                  x={x + stageWidth / 2 - 5}
                  y={y + stageHeight / 2}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="text-sm font-medium fill-white"
                >
                  {stage.value.toLocaleString()}
                </text>
              )}

              {/* Conversion rate */}
              {index > 0 && showConversionRates && (
                <text
                  x={x - 5}
                  y={y - 10}
                  textAnchor="middle"
                  className="text-xs font-medium fill-gray-600"
                >
                  {conversionRate.toFixed(1)}%
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
  };

  return (
    <div className={`bg-white border rounded-lg p-4 ${className}`}>
      {title && <h3 className="text-lg font-semibold mb-4">{title}</h3>}
      
      <div className="relative">
        {orientation === 'vertical' ? renderVerticalFunnel() : renderHorizontalFunnel()}
        
        {/* Summary stats */}
        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Total Input:</span>
            <span className="ml-2 font-medium">{stages[0]?.value.toLocaleString() || 0}</span>
          </div>
          <div>
            <span className="text-gray-500">Final Output:</span>
            <span className="ml-2 font-medium">{stages[stages.length - 1]?.value.toLocaleString() || 0}</span>
          </div>
          <div>
            <span className="text-gray-500">Overall Conversion:</span>
            <span className="ml-2 font-medium">
              {stages.length > 0 ? ((stages[stages.length - 1].value / stages[0].value) * 100).toFixed(1) : 0}%
            </span>
          </div>
          <div>
            <span className="text-gray-500">Drop-off:</span>
            <span className="ml-2 font-medium">
              {stages.length > 0 ? (stages[0].value - stages[stages.length - 1].value).toLocaleString() : 0}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}