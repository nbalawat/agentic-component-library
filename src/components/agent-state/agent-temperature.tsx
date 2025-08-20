interface AgentTemperatureProps {
  temperature: number; // 0-1 (0 = very focused, 1 = very creative)
  showLabel?: boolean;
  showValue?: boolean;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (value: number) => void;
  className?: string;
}

export function AgentTemperature({ 
  temperature, 
  showLabel = true,
  showValue = true,
  size = 'md',
  interactive = false,
  onChange,
  className = '' 
}: AgentTemperatureProps) {
  const getTemperatureColor = (temp: number) => {
    if (temp <= 0.3) return '#3b82f6'; // blue (focused)
    if (temp <= 0.7) return '#f59e0b'; // yellow (balanced)
    return '#ef4444'; // red (creative)
  };

  const getTemperatureLabel = (temp: number) => {
    if (temp <= 0.2) return 'Very Focused';
    if (temp <= 0.4) return 'Focused';
    if (temp <= 0.6) return 'Balanced';
    if (temp <= 0.8) return 'Creative';
    return 'Very Creative';
  };

  const sizeClasses = {
    sm: 'h-1 text-xs',
    md: 'h-2 text-sm',
    lg: 'h-3 text-base'
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseFloat(e.target.value);
    onChange?.(newValue);
  };

  const color = getTemperatureColor(temperature);
  const label = getTemperatureLabel(temperature);

  return (
    <div className={`space-y-2 ${className}`}>
      {showLabel && (
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">
            🌡️ Temperature: {label}
          </span>
          {showValue && (
            <span className="text-xs text-gray-500 font-mono">
              {temperature.toFixed(2)}
            </span>
          )}
        </div>
      )}

      <div className="space-y-1">
        {/* Visual temperature bar */}
        <div className={`w-full bg-gray-200 rounded-full overflow-hidden ${sizeClasses[size]}`}>
          <div 
            className={`${sizeClasses[size]} transition-all duration-300`}
            style={{ 
              width: `${temperature * 100}%`,
              backgroundColor: color
            }}
          />
        </div>

        {/* Interactive slider if enabled */}
        {interactive && onChange && (
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={temperature}
            onChange={handleChange}
            className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
            style={{
              background: `linear-gradient(to right, #3b82f6 0%, #f59e0b 50%, #ef4444 100%)`
            }}
          />
        )}

        {/* Temperature scale labels */}
        <div className="flex justify-between text-xs text-gray-400">
          <span>🎯 Focused</span>
          <span>⚖️ Balanced</span>
          <span>🎨 Creative</span>
        </div>
      </div>
    </div>
  );
}