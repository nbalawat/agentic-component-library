import { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Bot, Zap, History, Copy, RotateCcw, AlertCircle, CheckCircle, Sparkles } from 'lucide-react';

export interface PromptTemplate {
  id: string;
  name: string;
  template: string;
  category: string;
  description?: string;
  variables?: string[];
}

interface PromptInputProps {
  value?: string;
  onChange?: (value: string) => void;
  onSubmit?: (prompt: string) => void;
  label?: string;
  placeholder?: string;
  error?: string;
  success?: string;
  hint?: string;
  disabled?: boolean;
  loading?: boolean;
  maxLength?: number;
  minRows?: number;
  maxRows?: number;
  showCharCount?: boolean;
  className?: string;
  // AI Agent specific props
  templates?: PromptTemplate[];
  recentPrompts?: string[];
  onTemplateSelect?: (template: PromptTemplate) => void;
  onRecentSelect?: (prompt: string) => void;
  aiSuggestions?: string[];
  onAISuggestionApply?: (suggestion: string) => void;
  enableVoiceInput?: boolean;
  isListening?: boolean;
  onVoiceToggle?: () => void;
  showOptimizeButton?: boolean;
  onOptimize?: (prompt: string) => void;
  contextVariables?: Record<string, string>;
}

export function PromptInput({
  value = '',
  onChange,
  onSubmit,
  label,
  placeholder = 'Enter your prompt...',
  error,
  success,
  hint,
  disabled = false,
  loading = false,
  maxLength = 4000,
  minRows = 3,
  maxRows = 10,
  showCharCount = true,
  className = '',
  templates = [],
  recentPrompts = [],
  onTemplateSelect,
  onRecentSelect,
  aiSuggestions = [],
  onAISuggestionApply,
  enableVoiceInput = false,
  isListening = false,
  onVoiceToggle,
  showOptimizeButton = false,
  onOptimize,
  contextVariables = {}
}: PromptInputProps) {
  const [showTemplates, setShowTemplates] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [filteredTemplates, setFilteredTemplates] = useState(templates);
  const [templateSearch, setTemplateSearch] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const charCount = value.length;
  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;

  useEffect(() => {
    if (templateSearch) {
      const filtered = templates.filter(t =>
        t.name.toLowerCase().includes(templateSearch.toLowerCase()) ||
        t.description?.toLowerCase().includes(templateSearch.toLowerCase()) ||
        t.category.toLowerCase().includes(templateSearch.toLowerCase())
      );
      setFilteredTemplates(filtered);
    } else {
      setFilteredTemplates(templates);
    }
  }, [templateSearch, templates]);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      const scrollHeight = textarea.scrollHeight;
      const minHeight = minRows * 24;
      const maxHeight = maxRows * 24;
      textarea.style.height = `${Math.max(minHeight, Math.min(maxHeight, scrollHeight))}px`;
    }
  }, [value, minRows, maxRows]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (maxLength && e.target.value.length > maxLength) return;
    onChange?.(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    if (value.trim() && !disabled && !loading) {
      onSubmit?.(value.trim());
    }
  };

  const applyTemplate = (template: PromptTemplate) => {
    let processedTemplate = template.template;
    
    // Replace context variables
    Object.entries(contextVariables).forEach(([key, val]) => {
      processedTemplate = processedTemplate.replace(
        new RegExp(`{{${key}}}`, 'g'),
        val
      );
    });

    onChange?.(processedTemplate);
    onTemplateSelect?.(template);
    setShowTemplates(false);
  };

  const applyRecentPrompt = (prompt: string) => {
    onChange?.(prompt);
    onRecentSelect?.(prompt);
    setShowHistory(false);
  };

  const applySuggestion = (suggestion: string) => {
    onChange?.(suggestion);
    onAISuggestionApply?.(suggestion);
  };

  const copyPrompt = () => {
    navigator.clipboard.writeText(value);
  };

  const clearPrompt = () => {
    onChange?.('');
  };

  const optimizePrompt = () => {
    if (value.trim() && onOptimize) {
      onOptimize(value.trim());
    }
  };

  const groupedTemplates = filteredTemplates.reduce((groups: Record<string, PromptTemplate[]>, template) => {
    const category = template.category;
    if (!groups[category]) groups[category] = [];
    groups[category].push(template);
    return groups;
  }, {});

  return (
    <div className={`space-y-3 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}

      {/* AI Suggestions */}
      {aiSuggestions.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-500" />
            <span className="text-sm font-medium text-gray-700">AI Suggestions</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {aiSuggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => applySuggestion(suggestion)}
                disabled={disabled}
                className="px-3 py-1 text-sm bg-blue-50 text-blue-700 rounded-full hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed max-w-xs truncate"
                title={suggestion}
              >
                {suggestion.length > 60 ? `${suggestion.slice(0, 60)}...` : suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="flex items-center gap-2">
        {templates.length > 0 && (
          <button
            onClick={() => setShowTemplates(!showTemplates)}
            disabled={disabled}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
          >
            <Zap className="w-4 h-4" />
            Templates
          </button>
        )}

        {recentPrompts.length > 0 && (
          <button
            onClick={() => setShowHistory(!showHistory)}
            disabled={disabled}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
          >
            <History className="w-4 h-4" />
            History
          </button>
        )}

        {showOptimizeButton && (
          <button
            onClick={optimizePrompt}
            disabled={!value.trim() || disabled || loading}
            className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded hover:bg-purple-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
          >
            <Bot className="w-4 h-4" />
            Optimize
          </button>
        )}
      </div>

      {/* Templates Dropdown */}
      {showTemplates && templates.length > 0 && (
        <div className="border rounded-lg bg-white shadow-lg max-h-64 overflow-y-auto">
          <div className="p-3 border-b">
            <input
              type="text"
              placeholder="Search templates..."
              value={templateSearch}
              onChange={(e) => setTemplateSearch(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div className="max-h-48 overflow-y-auto">
            {Object.entries(groupedTemplates).map(([category, categoryTemplates]) => (
              <div key={category}>
                <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase bg-gray-50 border-b">
                  {category}
                </div>
                {categoryTemplates.map((template) => (
                  <button
                    key={template.id}
                    onClick={() => applyTemplate(template)}
                    className="w-full text-left px-3 py-2 hover:bg-gray-50 border-b border-gray-100"
                  >
                    <div className="font-medium text-sm text-gray-900">{template.name}</div>
                    {template.description && (
                      <div className="text-xs text-gray-500 mt-1">{template.description}</div>
                    )}
                    <div className="text-xs text-gray-400 mt-1 truncate">
                      {template.template.slice(0, 100)}...
                    </div>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Prompts */}
      {showHistory && recentPrompts.length > 0 && (
        <div className="border rounded-lg bg-white shadow-lg max-h-48 overflow-y-auto">
          <div className="px-3 py-2 text-sm font-medium text-gray-700 border-b">Recent Prompts</div>
          <div>
            {recentPrompts.map((prompt, index) => (
              <button
                key={index}
                onClick={() => applyRecentPrompt(prompt)}
                className="w-full text-left px-3 py-2 hover:bg-gray-50 border-b border-gray-100 text-sm text-gray-700 truncate"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Input */}
      <div className="relative">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled || loading}
          maxLength={maxLength}
          rows={minRows}
          className={`
            w-full px-4 py-3 pr-16 border rounded-lg resize-none font-medium transition-colors
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
            ${error ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'}
            ${success ? 'border-green-500 focus:ring-green-500' : ''}
            ${disabled || loading ? 'bg-gray-50 cursor-not-allowed opacity-50' : 'bg-white'}
          `}
        />

        {/* Input Actions */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1">
          {value && (
            <>
              <button
                type="button"
                onClick={copyPrompt}
                className="p-1 text-gray-400 hover:text-gray-600 rounded"
                title="Copy prompt"
              >
                <Copy className="w-4 h-4" />
              </button>
              
              <button
                type="button"
                onClick={clearPrompt}
                disabled={disabled}
                className="p-1 text-gray-400 hover:text-gray-600 rounded disabled:opacity-50"
                title="Clear prompt"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </>
          )}

          {enableVoiceInput && (
            <button
              type="button"
              onClick={onVoiceToggle}
              disabled={disabled}
              className={`p-1 rounded ${
                isListening 
                  ? 'text-red-500 animate-pulse' 
                  : 'text-gray-400 hover:text-gray-600'
              } disabled:opacity-50`}
              title={isListening ? 'Stop listening' : 'Start voice input'}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!value.trim() || disabled || loading}
            className="p-1 text-blue-500 hover:text-blue-600 disabled:opacity-50 disabled:cursor-not-allowed rounded"
            title="Send prompt (Ctrl+Enter)"
          >
            {loading ? (
              <div className="w-4 h-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Status and Character Count */}
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center space-x-4">
          {error && (
            <p className="text-red-600 flex items-center gap-1">
              <AlertCircle className="w-4 h-4" />
              {error}
            </p>
          )}
          
          {success && !error && (
            <p className="text-green-600 flex items-center gap-1">
              <CheckCircle className="w-4 h-4" />
              {success}
            </p>
          )}
          
          {hint && !error && !success && (
            <p className="text-gray-500">{hint}</p>
          )}
        </div>

        <div className="flex items-center space-x-3 text-xs text-gray-500">
          <span>{wordCount} words</span>
          {showCharCount && (
            <span className={maxLength && charCount > maxLength * 0.9 ? 'text-orange-500' : ''}>
              {charCount}{maxLength && `/${maxLength}`} chars
            </span>
          )}
          {!disabled && !loading && (
            <span className="text-gray-400">Ctrl+Enter to send</span>
          )}
        </div>
      </div>
    </div>
  );
}