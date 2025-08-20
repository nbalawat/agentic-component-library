interface ConfidenceIndicatorProps {
  confidence: number; // 0-1
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ConfidenceIndicator({ 
  confidence, 
  showLabel = true, 
  size = 'md',
  className = '' 
}: ConfidenceIndicatorProps) {
  const percentage = Math.round(confidence * 100);
  
  const getColor = (conf: number) => {
    if (conf >= 0.8) return 'text-green-600 bg-green-100 border-green-200';
    if (conf >= 0.6) return 'text-yellow-600 bg-yellow-100 border-yellow-200';
    return 'text-red-600 bg-red-100 border-red-200';
  };

  const getBarColor = (conf: number) => {
    if (conf >= 0.8) return 'bg-green-500';
    if (conf >= 0.6) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const sizeClasses = {
    sm: 'h-1 text-xs px-1.5 py-0.5',
    md: 'h-1.5 text-sm px-2 py-1',
    lg: 'h-2 text-base px-3 py-1.5'
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {showLabel && (
        <span className={`inline-flex items-center rounded-full border font-medium ${getColor(confidence)} ${sizeClasses[size].split(' ').slice(2).join(' ')}`}>
          {percentage}% confident
        </span>
      )}
      
      <div className="flex-1 max-w-20 bg-slate-200 rounded-full overflow-hidden">
        <div 
          className={`${sizeClasses[size].split(' ')[0]} ${getBarColor(confidence)} transition-all duration-300 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}