import React, { useState, useCallback, useRef } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { tomorrow, prism, vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { cn } from '../../ui/utils';
import { Button } from '../../ui/button';
import { 
  Copy, 
  Check, 
  Download, 
  Play, 
  Square, 
  RotateCcw, 
  Eye, 
  EyeOff, 
  Maximize, 
  Minimize,
  FileCode,
  Zap,
  MessageSquare,
  Settings,
  RefreshCw,
  Terminal,
  Code,
  GitBranch,
  Star,
  Share
} from 'lucide-react';

export interface CodeBlockProps {
  code: string;
  language?: string;
  className?: string;
  theme?: 'light' | 'dark' | 'vs-dark';
  showLineNumbers?: boolean;
  enableCopy?: boolean;
  enableDownload?: boolean;
  enableExecution?: boolean;
  enableFormatting?: boolean;
  enableCollapse?: boolean;
  enableFullscreen?: boolean;
  highlightLines?: number[];
  title?: string;
  filename?: string;
  maxHeight?: number;
  wrapLines?: boolean;
  showLanguage?: boolean;
  onExecute?: (code: string, language: string) => Promise<string>;
  onCopy?: (code: string) => void;
  onDownload?: (code: string, filename: string) => void;
  aiSuggestions?: boolean;
  onAiSuggestion?: (code: string) => Promise<string>;
  diffMode?: boolean;
  diffOldCode?: string;
  readOnly?: boolean;
  customStyle?: Record<string, any>;
}

interface ExecutionResult {
  output: string;
  error?: string;
  executionTime: number;
}

export function CodeBlock({
  code,
  language = 'javascript',
  className,
  theme = 'light',
  showLineNumbers = true,
  enableCopy = true,
  enableDownload = false,
  enableExecution = false,
  enableFormatting = false,
  enableCollapse = false,
  enableFullscreen = false,
  highlightLines = [],
  title,
  filename,
  maxHeight = 400,
  wrapLines = false,
  showLanguage = true,
  onExecute,
  onCopy,
  onDownload,
  aiSuggestions = false,
  onAiSuggestion,
  diffMode = false,
  diffOldCode,
  readOnly = true,
  customStyle = {}
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [formattedCode, setFormattedCode] = useState(code);
  const codeRef = useRef<HTMLDivElement>(null);

  // Get syntax highlighter style based on theme
  const getHighlighterStyle = () => {
    switch (theme) {
      case 'dark':
        return tomorrow;
      case 'vs-dark':
        return vscDarkPlus;
      default:
        return prism;
    }
  };

  // Handle copy functionality
  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      onCopy?.(code);
    } catch (error) {
      console.error('Failed to copy code:', error);
    }
  }, [code, onCopy]);

  // Handle download
  const handleDownload = useCallback(() => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const downloadFilename = filename || `code.${language}`;
    
    a.href = url;
    a.download = downloadFilename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    onDownload?.(code, downloadFilename);
  }, [code, filename, language, onDownload]);

  // Handle code execution
  const handleExecute = useCallback(async () => {
    if (!onExecute) return;
    
    setIsExecuting(true);
    const startTime = Date.now();
    
    try {
      const output = await onExecute(code, language);
      const executionTime = Date.now() - startTime;
      
      setExecutionResult({
        output,
        executionTime
      });
    } catch (error) {
      const executionTime = Date.now() - startTime;
      
      setExecutionResult({
        output: '',
        error: error instanceof Error ? error.message : 'Execution failed',
        executionTime
      });
    } finally {
      setIsExecuting(false);
    }
  }, [code, language, onExecute]);

  // Handle AI suggestions
  const handleAiSuggestion = useCallback(async () => {
    if (!onAiSuggestion) return;
    
    setIsAnalyzing(true);
    try {
      const suggestion = await onAiSuggestion(code);
      setAiSuggestion(suggestion);
    } catch (error) {
      console.error('AI suggestion failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  }, [code, onAiSuggestion]);

  // Handle code formatting
  const handleFormat = useCallback(async () => {
    // Simple formatting - in real app you'd use prettier or similar
    try {
      let formatted = code;
      
      // Basic JavaScript formatting
      if (language === 'javascript' || language === 'typescript') {
        formatted = code
          .replace(/;}/g, ';\\n}')
          .replace(/{/g, ' {\\n')
          .replace(/}/g, '\\n}')
          .replace(/,/g, ',\\n');
      }
      
      setFormattedCode(formatted);
    } catch (error) {
      console.error('Formatting failed:', error);
    }
  }, [code, language]);

  // Handle fullscreen toggle
  const handleFullscreen = useCallback(() => {
    setIsFullscreen(!isFullscreen);
  }, [isFullscreen]);

  // Get language icon
  const getLanguageIcon = () => {
    switch (language.toLowerCase()) {
      case 'javascript':
      case 'js':
        return '🟨';
      case 'typescript':
      case 'ts':
        return '🔷';
      case 'python':
      case 'py':
        return '🐍';
      case 'java':
        return '☕';
      case 'html':
        return '🌐';
      case 'css':
        return '🎨';
      case 'json':
        return '📄';
      case 'bash':
      case 'shell':
        return '💻';
      default:
        return '📝';
    }
  };

  // Custom line props for highlighting
  const getLineProps = (lineNumber: number) => ({
    style: highlightLines.includes(lineNumber) 
      ? { backgroundColor: 'rgba(255, 255, 0, 0.1)' }
      : undefined
  });

  return (
    <div className={cn(
      'border rounded-lg bg-white shadow-sm overflow-hidden',
      isFullscreen && 'fixed inset-0 z-50 rounded-none',
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b bg-muted/20">
        <div className="flex items-center gap-2">
          <FileCode className="h-4 w-4 text-muted-foreground" />
          {title && <span className="font-medium text-sm">{title}</span>}
          {filename && (
            <>
              {title && <span className="text-muted-foreground">•</span>}
              <span className="text-sm text-muted-foreground">{filename}</span>
            </>
          )}
          {showLanguage && (
            <>
              {(title || filename) && <span className="text-muted-foreground">•</span>}
              <span className="text-xs bg-muted px-2 py-1 rounded flex items-center gap-1">
                <span>{getLanguageIcon()}</span>
                {language.toUpperCase()}
              </span>
            </>
          )}
          {diffMode && (
            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
              DIFF
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          {enableCollapse && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsCollapsed(!isCollapsed)}
              title={isCollapsed ? 'Expand' : 'Collapse'}
            >
              {isCollapsed ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </Button>
          )}

          {enableFormatting && (
            <Button
              size="sm"
              variant="ghost"
              onClick={handleFormat}
              title="Format Code"
            >
              <Code className="h-4 w-4" />
            </Button>
          )}

          {aiSuggestions && (
            <Button
              size="sm"
              variant="ghost"
              onClick={handleAiSuggestion}
              disabled={isAnalyzing}
              title="AI Suggestions"
            >
              {isAnalyzing ? (
                <div className="animate-spin h-4 w-4 border-2 border-accent border-t-transparent rounded-full" />
              ) : (
                <Zap className="h-4 w-4" />
              )}
            </Button>
          )}

          {enableExecution && onExecute && (
            <Button
              size="sm"
              variant="ghost"
              onClick={handleExecute}
              disabled={isExecuting}
              title="Run Code"
            >
              {isExecuting ? (
                <div className="animate-spin h-4 w-4 border-2 border-accent border-t-transparent rounded-full" />
              ) : (
                <Play className="h-4 w-4" />
              )}
            </Button>
          )}

          {enableCopy && (
            <Button
              size="sm"
              variant="ghost"
              onClick={handleCopy}
              title="Copy Code"
            >
              {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            </Button>
          )}

          {enableDownload && (
            <Button
              size="sm"
              variant="ghost"
              onClick={handleDownload}
              title="Download"
            >
              <Download className="h-4 w-4" />
            </Button>
          )}

          {enableFullscreen && (
            <Button
              size="sm"
              variant="ghost"
              onClick={handleFullscreen}
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
            </Button>
          )}
        </div>
      </div>

      {/* Code content */}
      {!isCollapsed && (
        <div className="relative" ref={codeRef}>
          <div 
            className="overflow-auto"
            style={{ 
              maxHeight: isFullscreen ? 'calc(100vh - 120px)' : `${maxHeight}px`
            }}
          >
            <SyntaxHighlighter
              language={language}
              style={getHighlighterStyle()}
              showLineNumbers={showLineNumbers}
              wrapLines={wrapLines}
              wrapLongLines={wrapLines}
              lineProps={getLineProps}
              customStyle={{
                margin: 0,
                padding: '1rem',
                backgroundColor: 'transparent',
                fontSize: '14px',
                lineHeight: '1.5',
                ...customStyle
              }}
            >
              {formattedCode}
            </SyntaxHighlighter>
          </div>

          {/* AI Suggestion Panel */}
          {aiSuggestion && (
            <div className="absolute top-4 right-4 w-80 bg-white border rounded-lg shadow-lg p-3 z-10">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-sm flex items-center gap-1">
                  <Zap className="h-4 w-4 text-accent" />
                  AI Suggestion
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setAiSuggestion(null)}
                >
                  ×
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">{aiSuggestion}</p>
            </div>
          )}
        </div>
      )}

      {/* Execution Result */}
      {executionResult && (
        <div className="border-t">
          <div className="flex items-center justify-between p-3 bg-muted/10">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4" />
              <span className="text-sm font-medium">Output</span>
              <span className="text-xs text-muted-foreground">
                ({executionResult.executionTime}ms)
              </span>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setExecutionResult(null)}
            >
              ×
            </Button>
          </div>
          
          <div className="p-3 bg-black text-green-400 font-mono text-sm max-h-40 overflow-y-auto">
            {executionResult.error ? (
              <div className="text-red-400">
                Error: {executionResult.error}
              </div>
            ) : (
              <pre className="whitespace-pre-wrap">{executionResult.output}</pre>
            )}
          </div>
        </div>
      )}

      {/* Diff view for old code */}
      {diffMode && diffOldCode && (
        <div className="border-t">
          <div className="p-3 bg-muted/10">
            <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
              <GitBranch className="h-4 w-4" />
              Previous Version
            </h4>
            <div className="max-h-32 overflow-y-auto">
              <SyntaxHighlighter
                language={language}
                style={getHighlighterStyle()}
                showLineNumbers={false}
                customStyle={{
                  margin: 0,
                  padding: '0.5rem',
                  backgroundColor: 'rgba(255, 0, 0, 0.1)',
                  fontSize: '12px',
                  lineHeight: '1.4'
                }}
              >
                {diffOldCode}
              </SyntaxHighlighter>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between px-3 py-2 border-t bg-muted/10 text-sm text-muted-foreground">
        <div className="flex items-center gap-4">
          <span>{code.split('\n').length} lines</span>
          <span>{code.length} characters</span>
          {highlightLines.length > 0 && (
            <span>{highlightLines.length} highlighted</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {copied && (
            <span className="text-green-600">Copied!</span>
          )}
          {isExecuting && (
            <span>Executing...</span>
          )}
          {!readOnly && (
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 bg-green-500 rounded-full"></span>
              Editable
            </span>
          )}
        </div>
      </div>
    </div>
  );
}