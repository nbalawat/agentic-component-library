interface LoadingSpinnerProps {
  type?: 'circle' | 'dots' | 'bars' | 'pulse';
  size?: 'sm' | 'md' | 'lg';
  color?: 'blue' | 'green' | 'purple' | 'gray';
  className?: string;
}

export function LoadingSpinner({ 
  type = 'circle', 
  size = 'md', 
  color = 'blue',
  className = '' 
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  const colorClasses = {
    blue: 'text-blue-500',
    green: 'text-green-500',
    purple: 'text-purple-500',
    gray: 'text-gray-500'
  };

  const renderSpinner = () => {
    switch (type) {
      case 'circle':
        return (
          <div className={`${sizeClasses[size]} ${colorClasses[color]} animate-spin`}>
            <svg className="w-full h-full" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          </div>
        );
      case 'dots':
        return (
          <div className="flex space-x-1">
            {[0, 1, 2].map(i => (
              <div
                key={i}
                className={`w-2 h-2 bg-current rounded-full animate-bounce ${colorClasses[color]}`}
                style={{ animationDelay: `${i * 150}ms` }}
              />
            ))}
          </div>
        );
      case 'bars':
        return (
          <div className="flex space-x-1 items-end">
            {[0, 1, 2, 3].map(i => (
              <div
                key={i}
                className={`w-1 bg-current animate-pulse ${colorClasses[color]}`}
                style={{ 
                  height: size === 'sm' ? '12px' : size === 'md' ? '16px' : '20px',
                  animationDelay: `${i * 100}ms` 
                }}
              />
            ))}
          </div>
        );
      case 'pulse':
        return (
          <div className={`${sizeClasses[size]} bg-current rounded-full animate-pulse ${colorClasses[color]}`} />
        );
      default:
        return null;
    }
  };

  return <div className={className}>{renderSpinner()}</div>;
}