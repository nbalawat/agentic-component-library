import { useState, useRef, useEffect } from 'react';
import { Copy, Download, RotateCcw, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';

interface CodeEditorProps {
  value?: string;
  onChange?: (value: string) => void;
  language?: 'javascript' | 'typescript' | 'python' | 'html' | 'css' | 'json' | 'sql' | 'bash' | 'markdown';
  label?: string;
  placeholder?: string;
  error?: string;
  success?: string;
  hint?: string;
  disabled?: boolean;
  readOnly?: boolean;
  showLineNumbers?: boolean;
  minHeight?: number;
  maxHeight?: number;
  fontSize?: 'sm' | 'md' | 'lg';
  theme?: 'light' | 'dark';
  className?: string;
  // AI Agent specific props
  aiSuggestions?: string[];
  onAISuggestionApply?: (suggestion: string) => void;
  showSyntaxValidation?: boolean;
  enableAutoComplete?: boolean;
  syntaxErrors?: { line: number; message: string }[];
}

export function CodeEditor({
  value = '',
  onChange,
  language = 'javascript',
  label,
  placeholder = 'Enter your code here...',
  error,
  success,
  hint,
  disabled = false,
  readOnly = false,
  showLineNumbers = true,
  minHeight = 200,
  maxHeight = 600,
  fontSize = 'md',
  theme = 'light',
  className = '',
  aiSuggestions = [],
  onAISuggestionApply,
  showSyntaxValidation = false,
  enableAutoComplete = false,
  syntaxErrors = []
}: CodeEditorProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 });
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const fontSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  const themeClasses = {
    light: {
      bg: 'bg-white',
      text: 'text-gray-900',
      border: 'border-gray-300',
      lineNumbers: 'bg-gray-50 text-gray-500 border-gray-200',
      selection: 'selection:bg-blue-100'
    },
    dark: {
      bg: 'bg-gray-900',
      text: 'text-gray-100',
      border: 'border-gray-700',
      lineNumbers: 'bg-gray-800 text-gray-400 border-gray-700',
      selection: 'selection:bg-blue-900'
    }
  };

  const languageConfig = {
    javascript: { extension: '.js', mime: 'text/javascript' },
    typescript: { extension: '.ts', mime: 'text/typescript' },
    python: { extension: '.py', mime: 'text/x-python' },
    html: { extension: '.html', mime: 'text/html' },
    css: { extension: '.css', mime: 'text/css' },
    json: { extension: '.json', mime: 'application/json' },
    sql: { extension: '.sql', mime: 'text/x-sql' },
    bash: { extension: '.sh', mime: 'text/x-sh' },
    markdown: { extension: '.md', mime: 'text/x-markdown' }
  };

  const lines = value.split('\n');
  const lineCount = lines.length;

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea && isFocused) {
      const updateCursorPosition = () => {
        const selectionStart = textarea.selectionStart;
        const textBeforeCursor = value.substring(0, selectionStart);
        const line = textBeforeCursor.split('\n').length;
        const column = textBeforeCursor.split('\n').pop()?.length || 0;
        setCursorPosition({ line, column: column + 1 });
      };
      
      textarea.addEventListener('selectionchange', updateCursorPosition);
      textarea.addEventListener('keyup', updateCursorPosition);
      textarea.addEventListener('click', updateCursorPosition);
      
      return () => {
        textarea.removeEventListener('selectionchange', updateCursorPosition);
        textarea.removeEventListener('keyup', updateCursorPosition);
        textarea.removeEventListener('click', updateCursorPosition);
      };
    }
  }, [isFocused, value]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange?.(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Tab indentation
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = e.currentTarget;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      
      const newValue = value.substring(0, start) + '  ' + value.substring(end);
      onChange?.(newValue);
      
      setTimeout(() => {
        textarea.setSelectionRange(start + 2, start + 2);
      }, 0);
    }
    
    // Auto-indent on Enter
    if (e.key === 'Enter') {
      const textarea = e.currentTarget;
      const start = textarea.selectionStart;
      const currentLine = value.substring(0, start).split('\n').pop() || '';
      const indent = currentLine.match(/^(\s*)/)?.[1] || '';
      
      setTimeout(() => {
        const newValue = value.substring(0, start) + '\n' + indent + value.substring(start);
        onChange?.(newValue);
        textarea.setSelectionRange(start + indent.length + 1, start + indent.length + 1);
      }, 0);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  const downloadCode = () => {
    const blob = new Blob([value], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `code${languageConfig[language].extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const clearCode = () => {
    onChange?.('');
  };

  const applySuggestion = (suggestion: string) => {
    onChange?.(suggestion);
    onAISuggestionApply?.(suggestion);
  };

  const getLineNumbersWidth = () => {
    return Math.max(2, lineCount.toString().length) * 12 + 16;
  };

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
          <span className="text-xs text-gray-500">AI Code Suggestions:</span>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {aiSuggestions.map((suggestion, index) => (
              <div key={index} className="flex items-start justify-between p-2 bg-blue-50 rounded border border-blue-200">
                <pre className="text-xs text-blue-800 font-mono flex-1 overflow-x-auto whitespace-pre-wrap">
                  {suggestion.length > 100 ? `${suggestion.slice(0, 100)}...` : suggestion}
                </pre>
                <button
                  onClick={() => applySuggestion(suggestion)}
                  disabled={disabled || readOnly}
                  className="ml-2 px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Apply
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Editor Container */}
      <div className={`
        relative border rounded-lg overflow-hidden
        ${themeClasses[theme].border}
        ${disabled ? 'opacity-50' : ''}
        ${error ? 'border-red-500' : ''}
        ${success ? 'border-green-500' : ''}
      `}>
        {/* Toolbar */}
        <div className={`
          flex items-center justify-between px-3 py-2 border-b text-xs
          ${themeClasses[theme].lineNumbers}
        `}>
          <div className="flex items-center space-x-3">
            <span className="font-medium">{language}</span>
            <span>Lines: {lineCount}</span>
            <span>Cursor: {cursorPosition.line}:{cursorPosition.column}</span>
          </div>
          
          <div className="flex items-center space-x-1">
            <button
              onClick={copyToClipboard}
              disabled={!value || disabled}
              className="p-1 hover:bg-gray-200 rounded disabled:opacity-50 disabled:cursor-not-allowed"
              title="Copy code"
            >
              <Copy className="w-4 h-4" />
            </button>
            
            <button
              onClick={downloadCode}
              disabled={!value || disabled}
              className="p-1 hover:bg-gray-200 rounded disabled:opacity-50 disabled:cursor-not-allowed"
              title="Download code"
            >
              <Download className="w-4 h-4" />
            </button>
            
            <button
              onClick={clearCode}
              disabled={!value || disabled || readOnly}
              className="p-1 hover:bg-gray-200 rounded disabled:opacity-50 disabled:cursor-not-allowed"
              title="Clear code"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Editor */}
        <div className="relative flex">
          {/* Line Numbers */}
          {showLineNumbers && (
            <div
              className={`
                select-none border-r leading-6 font-mono
                ${themeClasses[theme].lineNumbers}
                ${fontSizeClasses[fontSize]}
              `}
              style={{ width: `${getLineNumbersWidth()}px` }}
            >
              {Array.from({ length: lineCount }, (_, i) => (
                <div key={i + 1} className="px-2 text-right">
                  {i + 1}
                </div>
              ))}
            </div>
          )}

          {/* Code Input */}
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={value}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder={placeholder}
              disabled={disabled}
              readOnly={readOnly}
              spellCheck={false}
              className={`
                w-full p-3 font-mono leading-6 resize-none border-none outline-none
                ${themeClasses[theme].bg}
                ${themeClasses[theme].text}
                ${themeClasses[theme].selection}
                ${fontSizeClasses[fontSize]}
              `}
              style={{
                minHeight: `${minHeight}px`,
                maxHeight: `${maxHeight}px`,
                paddingLeft: showLineNumbers ? '12px' : '16px'
              }}
            />

            {/* Syntax Error Indicators */}
            {showSyntaxValidation && syntaxErrors.length > 0 && (
              <div className="absolute top-0 right-0 p-2">
                {syntaxErrors.map((error, index) => (
                  <div
                    key={index}
                    className="text-red-500 text-xs mb-1"
                    title={error.message}
                  >
                    Line {error.line}: {error.message}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Status Bar */}
        <div className={`
          flex items-center justify-between px-3 py-1 border-t text-xs
          ${themeClasses[theme].lineNumbers}
        `}>
          <div className="flex items-center space-x-3">
            {syntaxErrors.length > 0 && showSyntaxValidation && (
              <span className="text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {syntaxErrors.length} error{syntaxErrors.length > 1 ? 's' : ''}
              </span>
            )}
            
            {syntaxErrors.length === 0 && showSyntaxValidation && value && (
              <span className="text-green-500 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                No syntax errors
              </span>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <span>Characters: {value.length}</span>
            {readOnly && (
              <span className="flex items-center gap-1">
                <Eye className="w-3 h-3" />
                Read-only
              </span>
            )}
          </div>
        </div>
      </div>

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
  );
}