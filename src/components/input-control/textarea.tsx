import { forwardRef, TextareaHTMLAttributes, useState, useEffect, useRef } from 'react';
import { AlertCircle, CheckCircle, RotateCcw, Copy, Expand, Shrink } from 'lucide-react';

interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'> {
  label?: string;
  placeholder?: string;
  error?: string;
  success?: string;
  hint?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'filled' | 'outlined';
  autoResize?: boolean;
  minRows?: number;
  maxRows?: number;
  showCharCount?: boolean;
  maxLength?: number;
  resizable?: boolean;
  className?: string;
  // AI Agent specific props
  aiSuggestions?: string[];
  onAISuggestionApply?: (suggestion: string) => void;
  showWordCount?: boolean;
  enableMarkdown?: boolean;
  quickActions?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(({
  label,
  placeholder,
  error,
  success,
  hint,
  size = 'md',
  variant = 'default',
  autoResize = false,
  minRows = 3,
  maxRows = 10,
  showCharCount = false,
  maxLength,
  resizable = true,
  className = '',
  value = '',
  onChange,
  disabled,
  aiSuggestions = [],
  onAISuggestionApply,
  showWordCount = false,
  enableMarkdown = false,
  quickActions = false,
  ...props
}, ref) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const combinedRef = (ref as React.RefObject<HTMLTextAreaElement>) || textareaRef;

  const sizeClasses = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-3 text-sm',
    lg: 'px-4 py-4 text-base'
  };

  const variantClasses = {
    default: 'border border-gray-300 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
    filled: 'border-0 bg-gray-100 focus:ring-2 focus:ring-blue-500 focus:bg-white',
    outlined: 'border-2 border-gray-300 bg-transparent focus:border-blue-500'
  };

  const currentValue = String(value || '');
  const charCount = currentValue.length;
  const wordCount = currentValue.trim() ? currentValue.trim().split(/\s+/).length : 0;
  const lineCount = currentValue.split('\n').length;

  // Auto-resize functionality
  useEffect(() => {
    if (autoResize && combinedRef.current) {
      const textarea = combinedRef.current;
      textarea.style.height = 'auto';
      const scrollHeight = textarea.scrollHeight;
      const minHeight = minRows * 24; // Approximate line height
      const maxHeight = maxRows * 24;
      textarea.style.height = `${Math.max(minHeight, Math.min(maxHeight, scrollHeight))}px`;
    }
  }, [currentValue, autoResize, minRows, maxRows]);

  const getTextareaClasses = () => {
    let classes = `w-full rounded-md transition-colors resize-${resizable ? 'y' : 'none'} ${sizeClasses[size]} ${variantClasses[variant]}`;
    
    if (error) {
      classes += ' border-red-500 focus:ring-red-500 focus:border-red-500';
    } else if (success) {
      classes += ' border-green-500 focus:ring-green-500 focus:border-green-500';
    }
    
    if (disabled) {
      classes += ' opacity-50 cursor-not-allowed bg-gray-50';
    }

    if (isExpanded) {
      classes += ' fixed inset-4 z-50 max-w-none max-h-none h-auto resize-none';
    }
    
    return classes;
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (maxLength && e.target.value.length > maxLength) {
      return;
    }
    onChange?.(e);
  };

  const applySuggestion = (suggestion: string) => {
    const event = {
      target: { value: suggestion }
    } as React.ChangeEvent<HTMLTextAreaElement>;
    onChange?.(event);
    onAISuggestionApply?.(suggestion);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(currentValue);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  const clearText = () => {
    const event = {
      target: { value: '' }
    } as React.ChangeEvent<HTMLTextAreaElement>;
    onChange?.(event);
  };

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <>
      <div className={`space-y-2 ${isExpanded ? 'hidden' : ''} ${className}`}>
        {label && (
          <label className="block text-sm font-medium text-gray-700">
            {label}
          </label>
        )}

        {/* AI Suggestions */}
        {aiSuggestions.length > 0 && (
          <div className="space-y-2">
            <span className="text-xs text-gray-500">AI Suggestions:</span>
            <div className="flex flex-wrap gap-2">
              {aiSuggestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => applySuggestion(suggestion)}
                  disabled={disabled}
                  className="px-3 py-1 text-xs bg-blue-50 text-blue-700 rounded-full hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed max-w-xs truncate"
                  title={suggestion}
                >
                  {suggestion.length > 50 ? `${suggestion.slice(0, 50)}...` : suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="relative">
          <textarea
            ref={combinedRef}
            value={currentValue}
            onChange={handleChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={placeholder}
            disabled={disabled}
            maxLength={maxLength}
            rows={autoResize ? minRows : undefined}
            className={getTextareaClasses()}
            {...props}
          />

          {/* Quick Actions */}
          {quickActions && currentValue && (
            <div className="absolute top-2 right-2 flex space-x-1">
              <button
                type="button"
                onClick={copyToClipboard}
                className="p-1 text-gray-400 hover:text-gray-600 bg-white rounded shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                title="Copy to clipboard"
              >
                <Copy className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={clearText}
                disabled={disabled}
                className="p-1 text-gray-400 hover:text-gray-600 bg-white rounded shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                title="Clear text"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={toggleExpand}
                className="p-1 text-gray-400 hover:text-gray-600 bg-white rounded shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                title="Expand"
              >
                <Expand className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Character/Word Count and Status */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {error && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {error}
              </p>
            )}
            
            {success && !error && (
              <p className="text-sm text-green-600 flex items-center gap-1">
                <CheckCircle className="w-4 h-4" />
                {success}
              </p>
            )}
            
            {hint && !error && !success && (
              <p className="text-sm text-gray-500">{hint}</p>
            )}
          </div>

          <div className="flex items-center space-x-3 text-xs text-gray-500">
            {showWordCount && (
              <span>{wordCount} words</span>
            )}
            
            {showCharCount && (
              <span className={maxLength && charCount > maxLength * 0.9 ? 'text-orange-500' : ''}>
                {charCount}{maxLength && `/${maxLength}`} chars
              </span>
            )}
            
            <span>{lineCount} lines</span>
          </div>
        </div>
      </div>

      {/* Expanded Modal */}
      {isExpanded && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-40">
          <div className="bg-white rounded-lg w-full max-w-4xl h-full max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-medium">
                {label || 'Text Editor'}
              </h3>
              <button
                onClick={toggleExpand}
                className="p-2 hover:bg-gray-100 rounded"
              >
                <Shrink className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 p-4">
              <textarea
                value={currentValue}
                onChange={handleChange}
                placeholder={placeholder}
                disabled={disabled}
                maxLength={maxLength}
                className="w-full h-full border-0 resize-none focus:outline-none focus:ring-0"
              />
            </div>
            
            <div className="p-4 border-t bg-gray-50 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {quickActions && (
                  <div className="flex space-x-2">
                    <button
                      onClick={copyToClipboard}
                      className="px-3 py-1 bg-white border rounded text-sm hover:bg-gray-50"
                    >
                      Copy
                    </button>
                    <button
                      onClick={clearText}
                      disabled={disabled}
                      className="px-3 py-1 bg-white border rounded text-sm hover:bg-gray-50 disabled:opacity-50"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>
              
              <div className="flex items-center space-x-3 text-sm text-gray-500">
                {showWordCount && <span>{wordCount} words</span>}
                {showCharCount && (
                  <span>{charCount}{maxLength && `/${maxLength}`} chars</span>
                )}
                <span>{lineCount} lines</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
});