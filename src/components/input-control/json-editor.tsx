import { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, Copy, Download, RotateCcw, Code, Eye, Braces } from 'lucide-react';

interface JsonEditorProps {
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
  placeholder?: string;
  error?: string;
  success?: string;
  hint?: string;
  disabled?: boolean;
  readOnly?: boolean;
  minHeight?: number;
  maxHeight?: number;
  showLineNumbers?: boolean;
  autoFormat?: boolean;
  validateOnChange?: boolean;
  className?: string;
  // AI Agent specific props
  aiSuggestions?: Record<string, any>[];
  onAISuggestionApply?: (suggestion: Record<string, any>) => void;
  schemaValidation?: object;
  enableSchemaIntelliSense?: boolean;
}

export function JsonEditor({
  value = '',
  onChange,
  label,
  placeholder = 'Enter JSON here...',
  error,
  success,
  hint,
  disabled = false,
  readOnly = false,
  minHeight = 200,
  maxHeight = 600,
  showLineNumbers = true,
  autoFormat = false,
  validateOnChange = true,
  className = '',
  aiSuggestions = [],
  onAISuggestionApply,
  schemaValidation,
  enableSchemaIntelliSense = false
}: JsonEditorProps) {
  const [isValid, setIsValid] = useState(true);
  const [validationError, setValidationError] = useState<string>('');
  const [formattedValue, setFormattedValue] = useState(value);
  const [viewMode, setViewMode] = useState<'raw' | 'formatted'>('raw');

  useEffect(() => {
    setFormattedValue(value);
    if (validateOnChange) {
      validateJson(value);
    }
  }, [value, validateOnChange]);

  const validateJson = (jsonString: string) => {
    if (!jsonString.trim()) {
      setIsValid(true);
      setValidationError('');
      return;
    }

    try {
      const parsed = JSON.parse(jsonString);
      setIsValid(true);
      setValidationError('');

      // Schema validation if provided
      if (schemaValidation) {
        const schemaError = validateAgainstSchema(parsed, schemaValidation);
        if (schemaError) {
          setIsValid(false);
          setValidationError(`Schema validation error: ${schemaError}`);
        }
      }
    } catch (err) {
      setIsValid(false);
      setValidationError(err instanceof Error ? err.message : 'Invalid JSON');
    }
  };

  const validateAgainstSchema = (data: any, schema: any): string | null => {
    // Basic schema validation - can be enhanced with more complex validation
    if (schema.type && typeof data !== schema.type) {
      return `Expected type ${schema.type}, got ${typeof data}`;
    }

    if (schema.required && Array.isArray(schema.required)) {
      for (const field of schema.required) {
        if (!(field in data)) {
          return `Missing required field: ${field}`;
        }
      }
    }

    if (schema.properties && typeof data === 'object') {
      for (const [key, value] of Object.entries(data)) {
        if (schema.properties[key] && schema.properties[key].type) {
          if (typeof value !== schema.properties[key].type) {
            return `Field ${key} expected type ${schema.properties[key].type}, got ${typeof value}`;
          }
        }
      }
    }

    return null;
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setFormattedValue(newValue);
    onChange?.(newValue);
  };

  const formatJson = () => {
    try {
      const parsed = JSON.parse(formattedValue);
      const formatted = JSON.stringify(parsed, null, 2);
      setFormattedValue(formatted);
      onChange?.(formatted);
    } catch (err) {
      // If formatting fails, keep the current value
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(formattedValue);
    } catch (err) {
      console.error('Failed to copy JSON:', err);
    }
  };

  const downloadJson = () => {
    const blob = new Blob([formattedValue], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const clearJson = () => {
    setFormattedValue('');
    onChange?.('');
  };

  const applySuggestion = (suggestion: Record<string, any>) => {
    const jsonString = JSON.stringify(suggestion, null, 2);
    setFormattedValue(jsonString);
    onChange?.(jsonString);
    onAISuggestionApply?.(suggestion);
  };

  const toggleViewMode = () => {
    if (viewMode === 'raw') {
      if (isValid) {
        try {
          const parsed = JSON.parse(formattedValue);
          setViewMode('formatted');
        } catch {
          // Stay in raw mode if invalid
        }
      }
    } else {
      setViewMode('raw');
    }
  };

  const renderFormattedView = () => {
    if (!isValid || !formattedValue.trim()) return null;

    try {
      const parsed = JSON.parse(formattedValue);
      return (
        <div className="p-4 bg-gray-50 rounded font-mono text-sm overflow-auto">
          <pre>{JSON.stringify(parsed, null, 2)}</pre>
        </div>
      );
    } catch {
      return null;
    }
  };

  const lines = formattedValue.split('\\n');
  const lineCount = lines.length;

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
          <span className="text-xs text-gray-500">AI JSON Suggestions:</span>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {aiSuggestions.map((suggestion, index) => (
              <div key={index} className="flex items-start justify-between p-2 bg-blue-50 rounded border border-blue-200">
                <pre className="text-xs text-blue-800 font-mono flex-1 overflow-x-auto">
                  {JSON.stringify(suggestion, null, 2).slice(0, 100)}
                  {JSON.stringify(suggestion, null, 2).length > 100 ? '...' : ''}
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

      {/* Schema Information */}
      {schemaValidation && (
        <div className="p-2 bg-gray-100 rounded text-xs text-gray-600">
          <span className="font-medium">Schema: </span>
          {(schemaValidation as any).title || 'Validation enabled'}
        </div>
      )}

      {/* Editor Container */}
      <div className={`
        relative border rounded-lg overflow-hidden
        ${disabled ? 'opacity-50' : ''}
        ${error || (!isValid && formattedValue.trim()) ? 'border-red-500' : ''}
        ${success && isValid ? 'border-green-500' : 'border-gray-300'}
      `}>
        {/* Toolbar */}
        <div className="flex items-center justify-between px-3 py-2 bg-gray-50 border-b text-xs">
          <div className="flex items-center space-x-3">
            <div className="flex items-center gap-1">
              <Braces className="w-4 h-4" />
              <span className="font-medium">JSON</span>
            </div>
            <span>Lines: {lineCount}</span>
            <div className="flex items-center gap-1">
              <div className={`w-2 h-2 rounded-full ${
                isValid ? 'bg-green-500' : formattedValue.trim() ? 'bg-red-500' : 'bg-gray-300'
              }`} />
              <span>{isValid ? 'Valid' : formattedValue.trim() ? 'Invalid' : 'Empty'}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-1">
            <button
              onClick={toggleViewMode}
              disabled={!isValid || !formattedValue.trim()}
              className="p-1 hover:bg-gray-200 rounded disabled:opacity-50 disabled:cursor-not-allowed"
              title={viewMode === 'raw' ? 'Formatted view' : 'Raw view'}
            >
              {viewMode === 'raw' ? <Eye className="w-4 h-4" /> : <Code className="w-4 h-4" />}
            </button>
            
            <button
              onClick={formatJson}
              disabled={!formattedValue.trim() || !isValid || disabled || readOnly}
              className="p-1 hover:bg-gray-200 rounded disabled:opacity-50 disabled:cursor-not-allowed"
              title="Format JSON"
            >
              <Code className="w-4 h-4" />
            </button>
            
            <button
              onClick={copyToClipboard}
              disabled={!formattedValue || disabled}
              className="p-1 hover:bg-gray-200 rounded disabled:opacity-50 disabled:cursor-not-allowed"
              title="Copy JSON"
            >
              <Copy className="w-4 h-4" />
            </button>
            
            <button
              onClick={downloadJson}
              disabled={!formattedValue || disabled}
              className="p-1 hover:bg-gray-200 rounded disabled:opacity-50 disabled:cursor-not-allowed"
              title="Download JSON"
            >
              <Download className="w-4 h-4" />
            </button>
            
            <button
              onClick={clearJson}
              disabled={!formattedValue || disabled || readOnly}
              className="p-1 hover:bg-gray-200 rounded disabled:opacity-50 disabled:cursor-not-allowed"
              title="Clear JSON"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Editor */}
        {viewMode === 'raw' ? (
          <div className="flex">
            {/* Line Numbers */}
            {showLineNumbers && (
              <div
                className="select-none bg-gray-50 border-r border-gray-200 text-gray-500 font-mono text-sm leading-6"
                style={{ width: `${getLineNumbersWidth()}px` }}
              >
                {Array.from({ length: lineCount }, (_, i) => (
                  <div key={i + 1} className="px-2 text-right">
                    {i + 1}
                  </div>
                ))}
              </div>
            )}

            {/* JSON Input */}
            <textarea
              value={formattedValue}
              onChange={handleChange}
              placeholder={placeholder}
              disabled={disabled}
              readOnly={readOnly}
              spellCheck={false}
              className={`
                flex-1 p-3 font-mono text-sm leading-6 resize-none border-none outline-none
                bg-white text-gray-900 selection:bg-blue-100
              `}
              style={{
                minHeight: `${minHeight}px`,
                maxHeight: `${maxHeight}px`,
                paddingLeft: showLineNumbers ? '12px' : '16px'
              }}
            />
          </div>
        ) : (
          <div style={{ minHeight: `${minHeight}px`, maxHeight: `${maxHeight}px`, overflowY: 'auto' }}>
            {renderFormattedView()}
          </div>
        )}

        {/* Status Bar */}
        <div className="flex items-center justify-between px-3 py-1 bg-gray-50 border-t text-xs">
          <div className="flex items-center space-x-3">
            {!isValid && formattedValue.trim() && (
              <span className="text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {validationError}
              </span>
            )}
            
            {isValid && formattedValue.trim() && (
              <span className="text-green-500 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                Valid JSON
              </span>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <span>Characters: {formattedValue.length}</span>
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