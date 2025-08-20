interface ErrorIndicatorProps {
  message?: string;
  type?: 'critical' | 'warning' | 'minor';
  dismissible?: boolean;
  onDismiss?: () => void;
  animated?: boolean;
  className?: string;
}

export function ErrorIndicator({ 
  message = 'An error occurred', 
  type = 'critical', 
  dismissible = false, 
  onDismiss,
  animated = true,
  className = '' 
}: ErrorIndicatorProps) {
  const typeConfig = {
    critical: {
      bg: 'bg-red-50 border-red-200',
      text: 'text-red-800',
      icon: '🚨',
      iconBg: 'bg-red-500'
    },
    warning: {
      bg: 'bg-orange-50 border-orange-200',
      text: 'text-orange-800',
      icon: '⚠️',
      iconBg: 'bg-orange-500'
    },
    minor: {
      bg: 'bg-yellow-50 border-yellow-200',
      text: 'text-yellow-800',
      icon: '⚡',
      iconBg: 'bg-yellow-500'
    }
  };

  const config = typeConfig[type];
  const pulseClass = animated ? 'animate-pulse' : '';

  return (
    <div className={`flex items-center gap-3 p-3 border rounded-lg ${config.bg} ${pulseClass} ${className}`}>
      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-sm ${config.iconBg}`}>
        {config.icon}
      </div>
      
      <div className="flex-1">
        <span className={`text-sm font-medium ${config.text}`}>
          {message}
        </span>
      </div>
      
      {dismissible && onDismiss && (
        <button 
          onClick={onDismiss}
          className={`text-lg hover:opacity-70 transition-opacity ${config.text}`}
        >
          ×
        </button>
      )}
    </div>
  );
}