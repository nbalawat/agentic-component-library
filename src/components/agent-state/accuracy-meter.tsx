interface AccuracyMeterProps {
  accuracy: number; // 0-1
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  animated?: boolean;
  className?: string;
}

export function AccuracyMeter({ 
  accuracy, 
  size = 'md', 
  showLabel = true, 
  animated = true,
  className = '' 
}: AccuracyMeterProps) {
  const percentage = Math.round(accuracy * 100);
  const radius = size === 'sm' ? 30 : size === 'md' ? 40 : 50;
  const strokeWidth = size === 'sm' ? 4 : size === 'md' ? 6 : 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (accuracy * circumference);

  const sizeClasses = {
    sm: 'w-20 h-20',
    md: 'w-24 h-24',
    lg: 'w-32 h-32'
  };

  const getColor = (acc: number) => {
    if (acc >= 0.9) return '#10b981'; // green
    if (acc >= 0.8) return '#f59e0b'; // yellow
    if (acc >= 0.7) return '#f97316'; // orange
    return '#ef4444'; // red
  };

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div className={`relative ${sizeClasses[size]}`}>
        <svg className="w-full h-full -rotate-90" viewBox={`0 0 ${(radius + strokeWidth) * 2} ${(radius + strokeWidth) * 2}`}>
          {/* Background circle */}
          <circle
            cx={radius + strokeWidth}
            cy={radius + strokeWidth}
            r={radius}
            fill="transparent"
            stroke="#e5e7eb"
            strokeWidth={strokeWidth}
          />
          {/* Progress circle */}
          <circle
            cx={radius + strokeWidth}
            cy={radius + strokeWidth}
            r={radius}
            fill="transparent"
            stroke={getColor(accuracy)}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={animated ? strokeDashoffset : circumference - (accuracy * circumference)}
            strokeLinecap="round"
            className={animated ? "transition-all duration-1000 ease-out" : ""}
          />
        </svg>
        
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`font-bold ${size === 'sm' ? 'text-sm' : size === 'md' ? 'text-lg' : 'text-xl'}`} style={{ color: getColor(accuracy) }}>
            {percentage}%
          </span>
        </div>
      </div>
      
      {showLabel && (
        <span className="text-xs text-gray-500 mt-1">Accuracy</span>
      )}
    </div>
  );
}