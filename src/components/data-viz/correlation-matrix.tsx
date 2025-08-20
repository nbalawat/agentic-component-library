interface CorrelationData {
  variables: string[];
  matrix: number[][];
}

interface CorrelationMatrixProps {
  data: CorrelationData;
  title?: string;
  size?: number;
  colorRange?: [string, string];
  showValues?: boolean;
  onCellClick?: (row: string, col: string, value: number) => void;
  className?: string;
}

export function CorrelationMatrix({
  data,
  title,
  size = 300,
  colorRange = ['#ef4444', '#3b82f6'],
  showValues = true,
  onCellClick,
  className = ''
}: CorrelationMatrixProps) {
  const { variables, matrix } = data;
  const cellSize = size / variables.length;

  const getColor = (value: number) => {
    // Correlation values range from -1 to 1
    const intensity = (value + 1) / 2; // Normalize to 0-1
    const [negativeColor, positiveColor] = colorRange;
    
    if (value < 0) {
      const r = parseInt(negativeColor.slice(1, 3), 16);
      const g = parseInt(negativeColor.slice(3, 5), 16);
      const b = parseInt(negativeColor.slice(5, 7), 16);
      const alpha = Math.abs(value);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    } else {
      const r = parseInt(positiveColor.slice(1, 3), 16);
      const g = parseInt(positiveColor.slice(3, 5), 16);
      const b = parseInt(positiveColor.slice(5, 7), 16);
      const alpha = value;
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  };

  const getTextColor = (value: number) => {
    return Math.abs(value) > 0.5 ? 'white' : 'black';
  };

  return (
    <div className={`bg-white border rounded-lg p-4 ${className}`}>
      {title && <h3 className="text-lg font-semibold mb-4">{title}</h3>}
      
      <div className="relative">
        {/* Variable labels - top */}
        <div className="flex ml-20 mb-2">
          {variables.map((variable, index) => (
            <div
              key={index}
              className="text-xs font-medium text-gray-700 transform -rotate-45 origin-bottom-left"
              style={{ 
                width: cellSize,
                height: cellSize / 2,
                display: 'flex',
                alignItems: 'end',
                justifyContent: 'center'
              }}
            >
              {variable}
            </div>
          ))}
        </div>

        <div className="flex">
          {/* Variable labels - left */}
          <div className="flex flex-col justify-start mr-2">
            {variables.map((variable, index) => (
              <div
                key={index}
                className="text-xs font-medium text-gray-700 flex items-center justify-end pr-2"
                style={{ height: cellSize }}
              >
                {variable}
              </div>
            ))}
          </div>

          {/* Correlation matrix */}
          <svg width={size} height={size}>
            {matrix.map((row, i) =>
              row.map((value, j) => (
                <g key={`${i}-${j}`}>
                  <rect
                    x={j * cellSize}
                    y={i * cellSize}
                    width={cellSize - 1}
                    height={cellSize - 1}
                    fill={getColor(value)}
                    className={`transition-all duration-200 ${
                      onCellClick ? 'cursor-pointer hover:stroke-2 hover:stroke-gray-800' : ''
                    }`}
                    onClick={() => onCellClick?.(variables[i], variables[j], value)}
                  />
                  {showValues && (
                    <text
                      x={j * cellSize + cellSize / 2}
                      y={i * cellSize + cellSize / 2}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="text-xs font-medium"
                      fill={getTextColor(value)}
                      style={{ pointerEvents: 'none' }}
                    >
                      {value.toFixed(2)}
                    </text>
                  )}
                </g>
              ))
            )}
          </svg>
        </div>

        {/* Color legend */}
        <div className="flex items-center justify-center gap-4 mt-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Strong Negative</span>
            <div className="flex">
              {Array.from({ length: 10 }, (_, i) => (
                <div
                  key={i}
                  className="w-3 h-3"
                  style={{
                    backgroundColor: getColor(-1 + (i / 9))
                  }}
                />
              ))}
            </div>
            <span className="text-xs text-gray-500">Strong Positive</span>
          </div>
          <div className="text-xs text-gray-600">
            Range: -1.00 to 1.00
          </div>
        </div>
      </div>
    </div>
  );
}