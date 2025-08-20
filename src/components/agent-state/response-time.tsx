interface ResponseTimeProps {
  currentTime: number; // in milliseconds
  averageTime?: number;
  unit?: 'ms' | 's';
  showTrend?: boolean;
  trend?: 'up' | 'down' | 'stable';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ResponseTime({ 
  currentTime, 
  averageTime,
  unit = 'ms',
  showTrend = false,
  trend = 'stable',
  size = 'md',
  className = '' 
}: ResponseTimeProps) {
  const displayTime = unit === 's' ? (currentTime / 1000).toFixed(2) : Math.round(currentTime);
  const displayAverage = averageTime ? 
    (unit === 's' ? (averageTime / 1000).toFixed(2) : Math.round(averageTime)) : null;

  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  };

  const getTimeColor = (time: number, average?: number) => {
    if (!average) return 'text-gray-600';
    if (time <= average * 0.8) return 'text-green-600';
    if (time <= average * 1.2) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getTrendIcon = () => {
    switch (trend) {
      case 'up': return '↗️';
      case 'down': return '↘️';
      default: return '➡️';
    }
  };

  return (
    <div className={`flex items-center gap-2 ${sizeClasses[size]} ${className}`}>
      <span className="text-gray-500">Response:</span>
      <span className={`font-mono font-medium ${getTimeColor(currentTime, averageTime)}`}>
        {displayTime}{unit}
      </span>
      
      {displayAverage && (
        <span className="text-gray-400">
          (avg: {displayAverage}{unit})
        </span>
      )}
      
      {showTrend && (
        <span className="text-xs opacity-60">
          {getTrendIcon()}
        </span>
      )}
    </div>
  );
}