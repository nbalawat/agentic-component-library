import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../ui/utils';
import { Button } from '../../ui/button';
import { AgentMessage } from '../../agent/types';

// Extended communication types
export interface ChatMessage extends AgentMessage {
  status?: 'sending' | 'sent' | 'delivered' | 'failed';
  reactions?: { emoji: string; users: string[]; count: number }[];
  edited?: boolean;
  replyTo?: string;
  metadata?: {
    model?: string;
    tokens?: number;
    processingTime?: number;
  };
}

export interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (content: string, attachments?: File[]) => void;
  onEditMessage?: (messageId: string, newContent: string) => void;
  onDeleteMessage?: (messageId: string) => void;
  onReaction?: (messageId: string, emoji: string) => void;
  currentUser: string;
  agentName?: string;
  agentStatus?: 'online' | 'typing' | 'processing' | 'offline';
  isLoading?: boolean;
  placeholder?: string;
  maxLength?: number;
  allowAttachments?: boolean;
  allowVoice?: boolean;
  allowEditing?: boolean;
  showTimestamps?: boolean;
  showStatus?: boolean;
  theme?: 'light' | 'dark' | 'system';
  className?: string;
}

export function ChatInterface({
  messages = [],
  onSendMessage,
  onEditMessage,
  onDeleteMessage,
  onReaction,
  currentUser,
  agentName = 'AI Assistant',
  agentStatus = 'online',
  isLoading = false,
  placeholder = 'Type your message...',
  maxLength = 4000,
  allowAttachments = true,
  allowVoice = false,
  allowEditing = true,
  showTimestamps = true,
  showStatus = true,
  theme = 'light',
  className = ''
}: ChatInterfaceProps) {
  const [inputValue, setInputValue] = useState('');
  const [attachments, setAttachments] = useState<File[]>([]);
  const [editingMessage, setEditingMessage] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = `${inputRef.current.scrollHeight}px`;
    }
  }, [inputValue]);

  const handleSend = () => {
    if (!inputValue.trim() && attachments.length === 0) return;
    
    onSendMessage(inputValue.trim(), attachments);
    setInputValue('');
    setAttachments([]);
    
    // Reset textarea height
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setAttachments(prev => [...prev, ...files]);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const startEdit = (message: ChatMessage) => {
    setEditingMessage(message.id);
    setEditValue(message.text || '');
  };

  const saveEdit = (messageId: string) => {
    onEditMessage?.(messageId, editValue);
    setEditingMessage(null);
    setEditValue('');
  };

  const cancelEdit = () => {
    setEditingMessage(null);
    setEditValue('');
  };

  const handleReaction = (messageId: string, emoji: string) => {
    onReaction?.(messageId, emoji);
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit' 
    });
  };

  const themeClasses = {
    light: 'bg-white text-gray-900 border-gray-200',
    dark: 'bg-gray-900 text-white border-gray-700',
    system: 'bg-background text-foreground border-border'
  };

  return (
    <div className={cn(
      'flex flex-col h-full max-h-screen',
      themeClasses[theme],
      'border rounded-lg overflow-hidden',
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-medium">
            {agentName.charAt(0)}
          </div>
          <div>
            <h3 className="font-medium">{agentName}</h3>
            {showStatus && (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {agentStatus === 'online' && '🟢 Online'}
                {agentStatus === 'typing' && '💭 Typing...'}
                {agentStatus === 'processing' && '🔄 Processing...'}
                {agentStatus === 'offline' && '⚫ Offline'}
              </p>
            )}
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </Button>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
            </svg>
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn(
              'flex',
              message.from === currentUser ? 'justify-end' : 'justify-start'
            )}
          >
            <div
              className={cn(
                'max-w-[70%] group relative',
                message.from === currentUser
                  ? 'bg-blue-500 text-white rounded-l-2xl rounded-tr-2xl rounded-br-md'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-r-2xl rounded-tl-2xl rounded-bl-md',
                'p-3 shadow-sm'
              )}
            >
              {editingMessage === message.id ? (
                <div className="space-y-2">
                  <textarea
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="w-full p-2 text-sm bg-transparent border border-gray-300 dark:border-gray-600 rounded resize-none"
                    rows={2}
                  />
                  <div className="flex justify-end space-x-2">
                    <Button size="sm" variant="ghost" onClick={cancelEdit}>
                      Cancel
                    </Button>
                    <Button size="sm" onClick={() => saveEdit(message.id)}>
                      Save
                    </Button>
                  </div>
                </div>
              ) : (
                <div>
                  {message.replyTo && (
                    <div className="text-xs opacity-75 mb-1 p-2 bg-black/10 rounded">
                      Replying to previous message
                    </div>
                  )}
                  
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {message.text}
                  </p>
                  
                  {message.attachments && message.attachments.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {message.attachments.map((attachment) => (
                        <div
                          key={attachment.id}
                          className="flex items-center space-x-2 p-2 bg-black/10 rounded text-xs"
                        >
                          <span>📎</span>
                          <span>{attachment.title}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {message.actions && message.actions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {message.actions.map((action) => (
                        <Button
                          key={action.id}
                          size="sm"
                          variant="ghost"
                          className="h-6 px-2 text-xs"
                        >
                          {action.label}
                        </Button>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center space-x-1">
                      {showTimestamps && (
                        <span className="text-xs opacity-50">
                          {formatTime(message.at)}
                        </span>
                      )}
                      {message.edited && (
                        <span className="text-xs opacity-50">(edited)</span>
                      )}
                      {message.status === 'sending' && (
                        <span className="text-xs opacity-50">Sending...</span>
                      )}
                      {message.status === 'failed' && (
                        <span className="text-xs text-red-400">Failed</span>
                      )}
                    </div>

                    {/* Message actions */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center space-x-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0"
                        onClick={() => handleReaction(message.id, '👍')}
                      >
                        👍
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0"
                        onClick={() => handleReaction(message.id, '👎')}
                      >
                        👎
                      </Button>
                      {allowEditing && message.from === currentUser && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0"
                          onClick={() => startEdit(message)}
                        >
                          ✏️
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0"
                        onClick={() => onDeleteMessage?.(message.id)}
                      >
                        🗑️
                      </Button>
                    </div>
                  </div>

                  {/* Reactions */}
                  {message.reactions && message.reactions.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {message.reactions.map((reaction, index) => (
                        <button
                          key={index}
                          className="flex items-center space-x-1 px-2 py-1 bg-black/10 rounded-full text-xs hover:bg-black/20"
                          onClick={() => handleReaction(message.id, reaction.emoji)}
                        >
                          <span>{reaction.emoji}</span>
                          <span>{reaction.count}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 dark:bg-gray-800 rounded-r-2xl rounded-tl-2xl rounded-bl-md p-3">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-75"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-150"></div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-4">
        {/* Attachments */}
        {attachments.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {attachments.map((file, index) => (
              <div
                key={index}
                className="flex items-center space-x-2 bg-gray-100 dark:bg-gray-800 rounded-lg px-3 py-1 text-sm"
              >
                <span>📎</span>
                <span className="truncate max-w-32">{file.name}</span>
                <button
                  onClick={() => removeAttachment(index)}
                  className="text-gray-400 hover:text-red-500"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-end space-x-2">
          {allowAttachments && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={handleFileSelect}
              />
              <Button
                variant="ghost"
                size="sm"
                className="h-10 w-10 p-0"
                onClick={() => fileInputRef.current?.click()}
              >
                📎
              </Button>
            </>
          )}

          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              maxLength={maxLength}
              className={cn(
                'w-full p-3 pr-12 text-sm resize-none rounded-lg border border-gray-200 dark:border-gray-700',
                'bg-white dark:bg-gray-800 text-gray-900 dark:text-white',
                'placeholder-gray-500 dark:placeholder-gray-400',
                'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
                'min-h-[44px] max-h-32 overflow-y-auto'
              )}
              rows={1}
            />
            
            {maxLength && (
              <div className="absolute bottom-1 right-1 text-xs text-gray-400">
                {inputValue.length}/{maxLength}
              </div>
            )}
          </div>

          {allowVoice && (
            <Button
              variant="ghost"
              size="sm"
              className="h-10 w-10 p-0"
            >
              🎤
            </Button>
          )}

          <Button
            onClick={handleSend}
            disabled={!inputValue.trim() && attachments.length === 0}
            className="h-10 px-4"
          >
            Send
          </Button>
        </div>
      </div>
    </div>
  );
}