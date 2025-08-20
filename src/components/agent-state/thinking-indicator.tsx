interface ThinkingIndicatorProps {
  type?: 'dots' | 'pulse' | 'spinner' | 'wave';
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  className?: string;
}

export function ThinkingIndicator({ 
  type = 'dots', 
  size = 'md', 
  text = 'Thinking...',
  className = '' 
}: ThinkingIndicatorProps) {
  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  const dotSizes = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-2.5 h-2.5'
  };

  const renderIndicator = () => {
    switch (type) {
      case 'dots':
        return (
          <div className="flex space-x-1">
            {[0, 1, 2].map(i => (
              <div
                key={i}
                className={`${dotSizes[size]} bg-blue-500 rounded-full animate-bounce`}
                style={{ animationDelay: `${i * 150}ms` }}
              />
            ))}
          </div>
        );
      
      case 'pulse':
        return <div className={`${dotSizes[size]} bg-blue-500 rounded-full animate-pulse`} />;
      
      case 'spinner':
        return (
          <div className={`${dotSizes[size]} border-2 border-blue-500 border-t-transparent rounded-full animate-spin`} />
        );
      
      case 'wave':
        return (
          <div className="flex space-x-0.5">
            {[0, 1, 2, 3, 4].map(i => (
              <div
                key={i}
                className={`w-0.5 bg-blue-500 animate-pulse`}
                style={{ 
                  height: size === 'sm' ? '8px' : size === 'md' ? '12px' : '16px',
                  animationDelay: `${i * 100}ms` 
                }}
              />
            ))}
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className={`flex items-center space-x-2 text-gray-600 ${sizeClasses[size]} ${className}`}>
      {renderIndicator()}
      {text && <span>{text}</span>}
    </div>
  );
}