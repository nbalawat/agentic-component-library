import { useState, useRef, useEffect } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { ConfidenceIndicator } from './confidence-indicator';
import { RiskIndicator } from './risk-indicator';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'agent';
  timestamp: Date;
  confidence?: number;
  risk?: 'low' | 'medium' | 'high' | 'critical';
  attachments?: Array<{
    id: string;
    name: string;
    type: 'image' | 'document' | 'data';
    url?: string;
  }>;
  suggestedActions?: Array<{
    id: string;
    label: string;
    type: 'primary' | 'secondary' | 'danger';
    action: () => void;
  }>;
}

interface AgentConversationProps {
  messages: Message[];
  onSendMessage: (content: string) => void;
  onActionClick: (messageId: string, actionId: string) => void;
  isAgentTyping?: boolean;
  allowMultiline?: boolean;
  placeholder?: string;
  className?: string;
}

export function AgentConversation({
  messages,
  onSendMessage,
  onActionClick,
  isAgentTyping = false,
  allowMultiline = false,
  placeholder = "Type your message...",
  className = ''
}: AgentConversationProps) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAgentTyping]);

  const handleSend = () => {
    if (input.trim()) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !allowMultiline) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Card className={`flex flex-col h-96 ${className}`}>
      {/* Messages */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] ${
              message.sender === 'user' 
                ? 'bg-blue-500 text-white rounded-l-lg rounded-t-lg' 
                : 'bg-slate-100 text-slate-900 rounded-r-lg rounded-t-lg border'
            } p-3`}>
              <div className="space-y-2">
                <p className="text-sm">{message.content}</p>
                
                {/* Confidence and Risk indicators */}
                {message.sender === 'agent' && (message.confidence || message.risk) && (
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
                    {message.confidence && (
                      <ConfidenceIndicator confidence={message.confidence} size="sm" />
                    )}
                    {message.risk && (
                      <RiskIndicator risk={message.risk} size="sm" />
                    )}
                  </div>
                )}

                {/* Attachments */}
                {message.attachments && message.attachments.length > 0 && (
                  <div className="space-y-1 pt-2 border-t border-slate-200">
                    {message.attachments.map((attachment) => (
                      <div key={attachment.id} className="flex items-center gap-2 text-xs opacity-75">
                        <span>📎</span>
                        <span>{attachment.name}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Suggested Actions */}
                {message.suggestedActions && message.suggestedActions.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200">
                    {message.suggestedActions.map((action) => (
                      <Button
                        key={action.id}
                        size="sm"
                        variant={action.type === 'primary' ? 'default' : 'secondary'}
                        onClick={() => onActionClick(message.id, action.id)}
                      >
                        {action.label}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="text-xs opacity-60 mt-2">
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}

        {isAgentTyping && (
          <div className="flex justify-start">
            <div className="bg-slate-100 text-slate-900 rounded-r-lg rounded-t-lg border p-3">
              <div className="flex items-center gap-1">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="text-xs text-slate-500 ml-2">Agent is typing...</span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t bg-slate-50">
        <div className="flex gap-2">
          {allowMultiline ? (
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder={placeholder}
              className="resize-none"
              rows={2}
            />
          ) : (
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder={placeholder}
              className="flex-1"
            />
          )}
          <Button onClick={handleSend} disabled={!input.trim()}>
            Send
          </Button>
        </div>
      </div>
    </Card>
  );
}