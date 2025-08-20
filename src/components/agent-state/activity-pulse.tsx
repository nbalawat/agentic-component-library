interface ActivityPulseProps {
  active?: boolean;
  intensity?: 'low' | 'medium' | 'high';
  color?: 'blue' | 'green' | 'purple' | 'red';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ActivityPulse({ 
  active = true, 
  intensity = 'medium', 
  color = 'blue', 
  size = 'md',
  className = '' 
}: ActivityPulseProps) {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    red: 'bg-red-500'
  };

  const sizeClasses = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4'
  };

  const intensityConfig = {
    low: { duration: '2s', scale: 'scale-110' },
    medium: { duration: '1s', scale: 'scale-125' },
    high: { duration: '0.5s', scale: 'scale-150' }
  };

  const config = intensityConfig[intensity];

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <div className={`${sizeClasses[size]} ${colorClasses[color]} rounded-full`} />
      
      {active && (
        <>
          {/* Pulse rings */}
          <div 
            className={`absolute ${sizeClasses[size]} ${colorClasses[color]} rounded-full opacity-30 animate-ping`}
            style={{ animationDuration: config.duration }}
          />
          <div 
            className={`absolute ${sizeClasses[size]} ${colorClasses[color]} rounded-full opacity-20 animate-ping`}
            style={{ animationDuration: config.duration, animationDelay: '0.1s' }}
          />
          <div 
            className={`absolute ${sizeClasses[size]} ${colorClasses[color]} rounded-full opacity-10 animate-ping`}
            style={{ animationDuration: config.duration, animationDelay: '0.2s' }}
          />
        </>
      )}
    </div>
  );
}