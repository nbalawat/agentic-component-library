import React from 'react';
import { cn } from '../../ui/utils';

export interface TypingIndicatorProps {
  isTyping?: boolean;
  users?: Array<{
    id: string;
    name: string;
    avatar?: string;
  }>;
  variant?: 'dots' | 'wave' | 'pulse' | 'bars';
  size?: 'sm' | 'md' | 'lg';
  showAvatars?: boolean;
  showNames?: boolean;
  customMessage?: string;
  position?: 'left' | 'right';
  className?: string;
}

export function TypingIndicator({
  isTyping = false,
  users = [],
  variant = 'dots',
  size = 'md',
  showAvatars = true,
  showNames = true,
  customMessage,
  position = 'left',
  className = ''
}: TypingIndicatorProps) {
  if (!isTyping) return null;

  const sizeClasses = {
    sm: {
      container: 'px-3 py-2',
      text: 'text-xs',
      avatar: 'w-6 h-6 text-xs',
      dot: 'w-1.5 h-1.5',
      bar: 'w-0.5 h-3'
    },
    md: {
      container: 'px-4 py-3',
      text: 'text-sm',
      avatar: 'w-8 h-8 text-sm',
      dot: 'w-2 h-2',
      bar: 'w-1 h-4'
    },
    lg: {
      container: 'px-5 py-4',
      text: 'text-base',
      avatar: 'w-10 h-10 text-base',
      dot: 'w-2.5 h-2.5',
      bar: 'w-1.5 h-5'
    }
  };

  const renderAnimation = () => {
    const classes = sizeClasses[size];
    
    switch (variant) {
      case 'dots':
        return (
          <div className="flex space-x-1">
            <div className={cn(classes.dot, 'bg-gray-400 rounded-full animate-bounce')} style={{ animationDelay: '0ms' }} />
            <div className={cn(classes.dot, 'bg-gray-400 rounded-full animate-bounce')} style={{ animationDelay: '150ms' }} />
            <div className={cn(classes.dot, 'bg-gray-400 rounded-full animate-bounce')} style={{ animationDelay: '300ms' }} />
          </div>
        );
      
      case 'wave':
        return (
          <div className="flex space-x-0.5 items-end">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className={cn(classes.bar, 'bg-gray-400 rounded-full animate-pulse')}
                style={{ 
                  animationDelay: `${i * 100}ms`,
                  height: `${12 + (i % 3) * 4}px`
                }}
              />
            ))}
          </div>
        );
      
      case 'pulse':
        return (
          <div className="flex space-x-1">
            <div className={cn(classes.dot, 'bg-gray-400 rounded-full animate-pulse')} />
            <div className={cn(classes.dot, 'bg-gray-400 rounded-full animate-pulse')} style={{ animationDelay: '200ms' }} />
            <div className={cn(classes.dot, 'bg-gray-400 rounded-full animate-pulse')} style={{ animationDelay: '400ms' }} />
          </div>
        );
      
      case 'bars':
        return (
          <div className="flex space-x-0.5 items-center">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className={cn(classes.bar, 'bg-gray-400 rounded-sm animate-pulse')}
                style={{ animationDelay: `${i * 150}ms` }}
              />
            ))}
          </div>
        );
      
      default:
        return null;
    }
  };

  const getTypingText = () => {
    if (customMessage) return customMessage;
    
    if (users.length === 0) {
      return 'Someone is typing...';
    } else if (users.length === 1) {
      return `${users[0].name} is typing...`;
    } else if (users.length === 2) {
      return `${users[0].name} and ${users[1].name} are typing...`;
    } else {
      return `${users[0].name} and ${users.length - 1} others are typing...`;
    }
  };

  return (
    <div className={cn(
      'flex items-center space-x-3 max-w-xs',
      position === 'right' && 'justify-end flex-row-reverse space-x-reverse',
      className
    )}>
      {/* Avatars */}
      {showAvatars && users.length > 0 && (
        <div className="flex -space-x-2">
          {users.slice(0, 3).map((user, index) => (
            <div
              key={user.id}
              className={cn(
                sizeClasses[size].avatar,
                'rounded-full border-2 border-white dark:border-gray-800 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-medium',
                index > 0 && 'z-10'
              )}
              style={{ zIndex: users.length - index }}
            >
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
              ) : (
                user.name.charAt(0).toUpperCase()
              )}
            </div>
          ))}
          {users.length > 3 && (
            <div className={cn(
              sizeClasses[size].avatar,
              'rounded-full border-2 border-white dark:border-gray-800 bg-gray-400 flex items-center justify-center text-white font-medium text-xs'
            )}>
              +{users.length - 3}
            </div>
          )}
        </div>
      )}

      {/* Typing bubble */}
      <div className={cn(
        'rounded-lg bg-gray-100 dark:bg-gray-800 shadow-sm',
        sizeClasses[size].container,
        position === 'right' ? 'rounded-br-md' : 'rounded-bl-md'
      )}>
        <div className="flex items-center space-x-2">
          {renderAnimation()}
          
          {showNames && (
            <span className={cn(
              'text-gray-600 dark:text-gray-400 italic',
              sizeClasses[size].text
            )}>
              {getTypingText()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// Typing indicator for agent-specific scenarios
export interface AgentTypingIndicatorProps {
  agentName?: string;
  agentAvatar?: string;
  status?: 'thinking' | 'typing' | 'processing' | 'generating';
  progress?: number; // 0-100 for processing status
  showProgress?: boolean;
  estimatedTime?: number; // in seconds
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function AgentTypingIndicator({
  agentName = 'AI Assistant',
  agentAvatar,
  status = 'typing',
  progress = 0,
  showProgress = false,
  estimatedTime,
  size = 'md',
  className = ''
}: AgentTypingIndicatorProps) {
  const sizeClasses = {
    sm: { container: 'px-3 py-2', text: 'text-xs', avatar: 'w-6 h-6' },
    md: { container: 'px-4 py-3', text: 'text-sm', avatar: 'w-8 h-8' },
    lg: { container: 'px-5 py-4', text: 'text-base', avatar: 'w-10 h-10' }
  };

  const getStatusText = () => {
    switch (status) {
      case 'thinking': return `${agentName} is thinking...`;
      case 'processing': return `${agentName} is processing...`;
      case 'generating': return `${agentName} is generating response...`;
      default: return `${agentName} is typing...`;
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'thinking': return '🤔';
      case 'processing': return '⚙️';
      case 'generating': return '✍️';
      default: return '💭';
    }
  };

  return (
    <div className={cn('flex items-center space-x-3 max-w-md', className)}>
      {/* Agent Avatar */}
      <div className={cn(
        sizeClasses[size].avatar,
        'rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-medium relative'
      )}>
        {agentAvatar ? (
          <img src={agentAvatar} alt={agentName} className="w-full h-full rounded-full object-cover" />
        ) : (
          <span>{agentName.charAt(0)}</span>
        )}
        
        {/* Status indicator */}
        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center">
          <span className="text-xs animate-pulse">{getStatusIcon()}</span>
        </div>
      </div>

      {/* Typing bubble */}
      <div className={cn(
        'rounded-lg bg-gray-100 dark:bg-gray-800 shadow-sm rounded-bl-md relative overflow-hidden',
        sizeClasses[size].container
      )}>
        {/* Progress bar */}
        {showProgress && status === 'processing' && (
          <div className="absolute top-0 left-0 h-1 w-full bg-gray-200 dark:bg-gray-700">
            <div 
              className="h-full bg-blue-500 transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        <div className="flex items-center space-x-3">
          {/* Animation based on status */}
          {status === 'thinking' && (
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '200ms' }} />
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '400ms' }} />
            </div>
          )}

          {status === 'processing' && (
            <div className="flex space-x-0.5">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="w-1 h-4 bg-blue-400 rounded-full animate-pulse"
                  style={{ animationDelay: `${i * 100}ms`, height: `${8 + (i % 3) * 4}px` }}
                />
              ))}
            </div>
          )}

          {status === 'generating' && (
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce" />
              <div className="w-1 h-3 bg-green-400 rounded animate-bounce" style={{ animationDelay: '100ms' }} />
              <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '200ms' }} />
            </div>
          )}

          {status === 'typing' && (
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          )}

          {/* Status text */}
          <span className={cn(
            'text-gray-600 dark:text-gray-400 italic',
            sizeClasses[size].text
          )}>
            {getStatusText()}
          </span>

          {/* Estimated time */}
          {estimatedTime && estimatedTime > 0 && (
            <span className={cn(
              'text-gray-500 dark:text-gray-500',
              sizeClasses[size].text
            )}>
              (~{estimatedTime}s)
            </span>
          )}
        </div>

        {/* Progress percentage */}
        {showProgress && status === 'processing' && (
          <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {progress}% complete
          </div>
        )}
      </div>
    </div>
  );
}