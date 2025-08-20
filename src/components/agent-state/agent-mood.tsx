interface AgentMoodProps {
  mood: 'happy' | 'focused' | 'confused' | 'excited' | 'calm' | 'thinking' | 'tired';
  animated?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function AgentMood({ 
  mood, 
  animated = true, 
  size = 'md',
  className = '' 
}: AgentMoodProps) {
  const sizeClasses = {
    sm: 'w-6 h-6 text-lg',
    md: 'w-8 h-8 text-xl',
    lg: 'w-10 h-10 text-2xl'
  };

  const moodConfig = {
    happy: { emoji: '😊', color: 'text-yellow-500', bg: 'bg-yellow-100' },
    focused: { emoji: '🎯', color: 'text-blue-500', bg: 'bg-blue-100' },
    confused: { emoji: '🤔', color: 'text-orange-500', bg: 'bg-orange-100' },
    excited: { emoji: '🚀', color: 'text-purple-500', bg: 'bg-purple-100' },
    calm: { emoji: '😌', color: 'text-green-500', bg: 'bg-green-100' },
    thinking: { emoji: '💭', color: 'text-gray-500', bg: 'bg-gray-100' },
    tired: { emoji: '😴', color: 'text-gray-400', bg: 'bg-gray-50' }
  };

  const config = moodConfig[mood];
  const animationClass = animated ? 'animate-bounce' : '';

  return (
    <div 
      className={`${sizeClasses[size]} rounded-full flex items-center justify-center ${config.bg} ${config.color} ${animationClass} ${className}`}
      title={`Agent is ${mood}`}
    >
      <span>{config.emoji}</span>
    </div>
  );
}