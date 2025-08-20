import { useEffect } from 'react';

interface SuccessIndicatorProps {
  message?: string;
  temporary?: boolean;
  duration?: number; // ms
  onTimeout?: () => void;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
  className?: string;
}

export function SuccessIndicator({ 
  message = 'Success!', 
  temporary = false, 
  duration = 3000, 
  onTimeout,
  size = 'md',
  animated = true,
  className = '' 
}: SuccessIndicatorProps) {
  const sizeConfig = {
    sm: {
      container: 'p-2',
      icon: 'w-4 h-4 text-sm',
      text: 'text-xs'
    },
    md: {
      container: 'p-3',
      icon: 'w-5 h-5 text-base',
      text: 'text-sm'
    },
    lg: {
      container: 'p-4',
      icon: 'w-6 h-6 text-lg',
      text: 'text-base'
    }
  };

  const config = sizeConfig[size];
  
  useEffect(() => {
    if (temporary && duration > 0) {
      const timer = setTimeout(() => {
        onTimeout?.();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [temporary, duration, onTimeout]);

  return (
    <div className={`flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg ${config.container} ${className}`}>
      <div className={`${config.icon} text-green-600 ${animated ? 'animate-bounce' : ''}`}>
        ✅
      </div>
      <span className={`font-medium text-green-800 ${config.text}`}>
        {message}
      </span>
    </div>
  );
}