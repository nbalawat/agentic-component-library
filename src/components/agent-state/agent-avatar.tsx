interface AgentAvatarProps {
  name?: string;
  status?: 'online' | 'busy' | 'offline' | 'thinking';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  image?: string;
  className?: string;
}

export function AgentAvatar({ 
  name = 'AI',
  status = 'online',
  size = 'md',
  image,
  className = '' 
}: AgentAvatarProps) {
  const sizeClasses = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-12 h-12 text-lg',
    xl: 'w-16 h-16 text-xl'
  };

  const statusColors = {
    online: 'bg-green-500',
    busy: 'bg-yellow-500',
    offline: 'bg-gray-400',
    thinking: 'bg-blue-500'
  };

  const statusRing = status === 'thinking' ? 'animate-pulse' : '';

  return (
    <div className={`relative inline-block ${className}`}>
      <div className={`${sizeClasses[size]} rounded-full flex items-center justify-center font-medium text-white ${
        image ? 'overflow-hidden' : 'bg-gradient-to-br from-blue-500 to-purple-600'
      }`}>
        {image ? (
          <img src={image} alt={name} className="w-full h-full object-cover" />
        ) : (
          <span>{name.charAt(0).toUpperCase()}</span>
        )}
      </div>
      
      {/* Status indicator */}
      <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${statusColors[status]} ${statusRing}`} />
    </div>
  );
}