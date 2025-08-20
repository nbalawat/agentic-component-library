interface HeartbeatProps {
  active?: boolean;
  rate?: 'slow' | 'normal' | 'fast';
  size?: 'sm' | 'md' | 'lg';
  color?: 'red' | 'blue' | 'green';
  className?: string;
}

export function Heartbeat({ 
  active = true, 
  rate = 'normal', 
  size = 'md', 
  color = 'red',
  className = '' 
}: HeartbeatProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  const colorClasses = {
    red: 'text-red-500',
    blue: 'text-blue-500',
    green: 'text-green-500'
  };

  const rateClasses = {
    slow: 'animate-pulse [animation-duration:2s]',
    normal: 'animate-pulse [animation-duration:1s]',
    fast: 'animate-pulse [animation-duration:0.5s]'
  };

  return (
    <div className={`${sizeClasses[size]} ${colorClasses[color]} ${active ? rateClasses[rate] : ''} ${className}`}>
      <svg className="w-full h-full" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
      </svg>
    </div>
  );
}