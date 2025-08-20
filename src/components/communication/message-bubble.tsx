import React, { useState } from 'react';
import { cn } from '../../ui/utils';
import { Button } from '../../ui/button';
import { AgentMessage, Evidence, SuggestedAction } from '../../agent/types';

export interface MessageBubbleProps {
  message: AgentMessage;
  isOwn?: boolean;
  showAvatar?: boolean;
  showTimestamp?: boolean;
  showStatus?: boolean;
  showActions?: boolean;
  compact?: boolean;
  onReaction?: (messageId: string, emoji: string) => void;
  onEdit?: (messageId: string, newContent: string) => void;
  onDelete?: (messageId: string) => void;
  onAction?: (actionId: string, messageId: string) => void;
  onAttachmentClick?: (attachment: Evidence) => void;
  className?: string;
}

export function MessageBubble({
  message,
  isOwn = false,
  showAvatar = true,
  showTimestamp = true,
  showStatus = true,
  showActions = true,
  compact = false,
  onReaction,
  onEdit,
  onDelete,
  onAction,
  onAttachmentClick,
  className = ''
}: MessageBubbleProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(message.text || '');

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit' 
    });
  };

  const getRiskColor = (risk?: 'low' | 'medium' | 'high') => {
    switch (risk) {
      case 'high': return 'border-red-500 bg-red-50 dark:bg-red-900/20';
      case 'medium': return 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20';
      case 'low': return 'border-green-500 bg-green-50 dark:bg-green-900/20';
      default: return '';
    }
  };

  const getConfidenceColor = (confidence?: number) => {
    if (!confidence) return 'text-gray-400';
    if (confidence >= 0.8) return 'text-green-600 dark:text-green-400';
    if (confidence >= 0.6) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const handleSaveEdit = () => {
    onEdit?.(message.id, editText);
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditText(message.text || '');
    setIsEditing(false);
  };

  const handleReaction = (emoji: string) => {
    onReaction?.(message.id, emoji);
  };

  return (
    <div className={cn(
      'flex group',
      isOwn ? 'justify-end' : 'justify-start',
      compact ? 'mb-1' : 'mb-4',
      className
    )}>
      {/* Avatar */}
      {!isOwn && showAvatar && (
        <div className="flex-shrink-0 mr-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-medium">
            {message.from === 'agent' ? '🤖' : message.from.charAt(0).toUpperCase()}
          </div>
        </div>
      )}

      <div className={cn(
        'max-w-[70%] relative',
        isOwn && showAvatar && 'mr-3'
      )}>
        {/* Message bubble */}
        <div
          className={cn(
            'rounded-lg px-4 py-2 relative',
            isOwn
              ? 'bg-blue-500 text-white rounded-br-md'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-md',
            message.risk && getRiskColor(message.risk),
            compact ? 'px-3 py-1.5' : 'px-4 py-2',
            'shadow-sm transition-all duration-200 hover:shadow-md'
          )}
        >
          {/* Message content */}
          {isEditing ? (
            <div className="space-y-2">
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="w-full p-2 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded resize-none text-gray-900 dark:text-white"
                rows={2}
              />
              <div className="flex justify-end space-x-2">
                <Button size="sm" variant="ghost" onClick={handleCancelEdit}>
                  Cancel
                </Button>
                <Button size="sm" onClick={handleSaveEdit}>
                  Save
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className={cn(
                'leading-relaxed whitespace-pre-wrap',
                compact ? 'text-sm' : 'text-base'
              )}>
                {message.text}
              </div>

              {/* Confidence indicator */}
              {message.confidence !== undefined && (
                <div className={cn(
                  'text-xs mt-1 opacity-75',
                  getConfidenceColor(message.confidence)
                )}>
                  Confidence: {Math.round(message.confidence * 100)}%
                </div>
              )}

              {/* Risk indicator */}
              {message.risk && (
                <div className="text-xs mt-1 opacity-75">
                  Risk: {message.risk}
                </div>
              )}

              {/* Attachments */}
              {message.attachments && message.attachments.length > 0 && (
                <div className="mt-2 space-y-1">
                  {message.attachments.map((attachment) => (
                    <button
                      key={attachment.id}
                      onClick={() => onAttachmentClick?.(attachment)}
                      className="flex items-center space-x-2 p-2 bg-black/10 hover:bg-black/20 rounded text-xs transition-colors w-full text-left"
                    >
                      <span>
                        {attachment.kind === 'doc' && '📄'}
                        {attachment.kind === 'img' && '🖼️'}
                        {attachment.kind === 'pdf' && '📕'}
                        {attachment.kind === 'link' && '🔗'}
                        {attachment.kind === 'table' && '📊'}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{attachment.title}</div>
                        {attachment.excerpt && (
                          <div className="text-xs opacity-75 truncate">{attachment.excerpt}</div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Suggested Actions */}
              {message.actions && message.actions.length > 0 && showActions && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {message.actions.map((action) => (
                    <Button
                      key={action.id}
                      size="sm"
                      variant="ghost"
                      onClick={() => onAction?.(action.id, message.id)}
                      className={cn(
                        'h-6 px-2 text-xs',
                        isOwn ? 'bg-white/20 hover:bg-white/30 text-white' : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
                      )}
                    >
                      {action.label}
                    </Button>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Menu button */}
          {!isEditing && (
            <button
              onClick={() => setShowMenu(!showMenu)}
              className={cn(
                'absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity',
                'w-6 h-6 rounded-full flex items-center justify-center',
                isOwn ? 'bg-white/20 hover:bg-white/30' : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
              )}
            >
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>
          )}

          {/* Dropdown menu */}
          {showMenu && (
            <div className={cn(
              'absolute top-8 right-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1 z-10 min-w-32',
              isOwn ? 'right-0' : 'left-0'
            )}>
              <button
                onClick={() => handleReaction('👍')}
                className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                👍 Like
              </button>
              <button
                onClick={() => handleReaction('👎')}
                className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                👎 Dislike
              </button>
              <button
                onClick={() => handleReaction('❤️')}
                className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                ❤️ Love
              </button>
              {isOwn && onEdit && (
                <>
                  <hr className="my-1" />
                  <button
                    onClick={() => {
                      setIsEditing(true);
                      setShowMenu(false);
                    }}
                    className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => {
                      onDelete?.(message.id);
                      setShowMenu(false);
                    }}
                    className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 text-red-600 dark:text-red-400"
                  >
                    🗑️ Delete
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Timestamp and status */}
        {(showTimestamp || showStatus) && !compact && (
          <div className={cn(
            'flex items-center space-x-2 mt-1 text-xs text-gray-500 dark:text-gray-400',
            isOwn ? 'justify-end' : 'justify-start'
          )}>
            {showTimestamp && (
              <span>{formatTime(message.at)}</span>
            )}
            {showStatus && isOwn && (
              <span className="flex items-center space-x-1">
                <span>✓</span>
                <span>Sent</span>
              </span>
            )}
            {message.from === 'agent' && message.reasoningRef && (
              <button className="text-blue-500 dark:text-blue-400 hover:underline">
                View reasoning
              </button>
            )}
          </div>
        )}
      </div>

      {/* Own avatar */}
      {isOwn && showAvatar && (
        <div className="flex-shrink-0 ml-3">
          <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center text-gray-700 dark:text-gray-300 text-sm font-medium">
            You
          </div>
        </div>
      )}

      {/* Click outside handler */}
      {showMenu && (
        <div 
          className="fixed inset-0 z-0" 
          onClick={() => setShowMenu(false)}
        />
      )}
    </div>
  );
}