interface WarningIndicatorProps {
  message?: string;
  type?: 'caution' | 'alert' | 'notice';
  dismissible?: boolean;
  onDismiss?: () => void;
  animated?: boolean;
  className?: string;
}

export function WarningIndicator({ 
  message = 'Warning!', 
  type = 'caution', 
  dismissible = false, 
  onDismiss,
  animated = true,
  className = '' 
}: WarningIndicatorProps) {
  const typeConfig = {
    caution: {
      bg: 'bg-yellow-50 border-yellow-200',
      text: 'text-yellow-800',
      icon: '⚠️',
      iconBg: 'bg-yellow-500'
    },
    alert: {
      bg: 'bg-orange-50 border-orange-200',
      text: 'text-orange-800',
      icon: '🚨',
      iconBg: 'bg-orange-500'
    },
    notice: {
      bg: 'bg-blue-50 border-blue-200',
      text: 'text-blue-800',
      icon: '💡',
      iconBg: 'bg-blue-500'
    }
  };

  const config = typeConfig[type];
  const pulseClass = animated ? 'animate-pulse' : '';

  return (
    <div className={`flex items-center gap-3 p-3 border rounded-lg ${config.bg} ${className}`}>
      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-sm ${config.iconBg} ${pulseClass}`}>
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