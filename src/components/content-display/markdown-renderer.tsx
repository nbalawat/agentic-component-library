import React, { useMemo, useState, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { tomorrow, prism } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { cn } from '../../ui/utils';
import { Button } from '../../ui/button';
import { 
  Copy, 
  Check, 
  Eye, 
  EyeOff, 
  Download, 
  Search, 
  ZoomIn, 
  ZoomOut, 
  RefreshCw, 
  Settings,
  ExternalLink,
  FileText,
  Hash,
  List,
  Bold,
  Italic
} from 'lucide-react';

export interface MarkdownRendererProps {
  content: string;
  className?: string;
  theme?: 'light' | 'dark';
  showToc?: boolean;
  enableSearch?: boolean;
  enableCopy?: boolean;
  enableDownload?: boolean;
  enableRawView?: boolean;
  onLinkClick?: (url: string) => void;
  onImageClick?: (src: string, alt?: string) => void;
  maxWidth?: number;
  fontSize?: 'sm' | 'base' | 'lg' | 'xl';
  lineHeight?: 'tight' | 'normal' | 'relaxed';
  codeBlockTheme?: 'light' | 'dark';
  showLineNumbers?: boolean;
  enableSyntaxHighlighting?: boolean;
  customRenderers?: Record<string, React.ComponentType<any>>;
  aiEnhanced?: boolean;
  onAiAnalysis?: (content: string) => Promise<string>;
}

interface TocItem {
  id: string;
  level: number;
  text: string;
  children: TocItem[];
}

export function MarkdownRenderer({
  content,
  className,
  theme = 'light',
  showToc = false,
  enableSearch = false,
  enableCopy = true,
  enableDownload = false,
  enableRawView = false,
  onLinkClick,
  onImageClick,
  maxWidth,
  fontSize = 'base',
  lineHeight = 'normal',
  codeBlockTheme = 'light',
  showLineNumbers = true,
  enableSyntaxHighlighting = true,
  customRenderers = {},
  aiEnhanced = false,
  onAiAnalysis
}: MarkdownRendererProps) {
  const [isRawView, setIsRawView] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedElement, setCopiedElement] = useState<string | null>(null);
  const [zoom, setZoom] = useState(100);
  const [tocItems, setTocItems] = useState<TocItem[]>([]);
  const [aiInsights, setAiInsights] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Generate table of contents
  const generateToc = useCallback((markdown: string): TocItem[] => {
    const lines = markdown.split('\n');
    const toc: TocItem[] = [];
    const stack: TocItem[] = [];

    lines.forEach((line, index) => {
      const match = line.match(/^(#{1,6})\s+(.+)$/);
      if (match) {
        const level = match[1].length;
        const text = match[2].trim();
        const id = `heading-${index}`;

        const item: TocItem = {
          id,
          level,
          text,
          children: []
        };

        while (stack.length > 0 && stack[stack.length - 1].level >= level) {
          stack.pop();
        }

        if (stack.length === 0) {
          toc.push(item);
        } else {
          stack[stack.length - 1].children.push(item);
        }

        stack.push(item);
      }
    });

    return toc;
  }, []);

  // Process content for search highlighting
  const processedContent = useMemo(() => {
    if (!searchTerm) return content;
    
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    return content.replace(regex, '**$1**');
  }, [content, searchTerm]);

  // Custom renderers
  const customComponents = useMemo(() => ({
    code: ({ node, inline, className, children, ...props }: any) => {
      const match = /language-(\w+)/.exec(className || '');
      const language = match ? match[1] : '';

      if (!inline && enableSyntaxHighlighting) {
        return (
          <div className="relative group">
            <SyntaxHighlighter
              style={codeBlockTheme === 'dark' ? tomorrow : prism}
              language={language}
              PreTag="div"
              showLineNumbers={showLineNumbers}
              className="rounded-md !bg-muted !text-foreground"
              {...props}
            >
              {String(children).replace(/\n$/, '')}
            </SyntaxHighlighter>
            {enableCopy && (
              <Button
                size="sm"
                variant="ghost"
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => copyToClipboard(String(children), `code-${language}`)}
              >
                {copiedElement === `code-${language}` ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            )}
          </div>
        );
      }

      return (
        <code className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono" {...props}>
          {children}
        </code>
      );
    },
    
    a: ({ href, children, ...props }: any) => (
      <button
        className="text-accent hover:underline cursor-pointer inline-flex items-center gap-1"
        onClick={() => onLinkClick?.(href)}
        {...props}
      >
        {children}
        <ExternalLink className="h-3 w-3" />
      </button>
    ),
    
    img: ({ src, alt, ...props }: any) => (
      <img
        src={src}
        alt={alt}
        className="rounded-lg cursor-pointer hover:opacity-90 transition-opacity max-w-full"
        onClick={() => onImageClick?.(src, alt)}
        {...props}
      />
    ),
    
    h1: ({ children, ...props }: any) => (
      <h1 className="text-3xl font-bold mt-8 mb-4 pb-2 border-b" {...props}>
        <span className="flex items-center gap-2">
          <Hash className="h-6 w-6 text-muted-foreground" />
          {children}
        </span>
      </h1>
    ),
    
    h2: ({ children, ...props }: any) => (
      <h2 className="text-2xl font-semibold mt-6 mb-3 pb-2 border-b border-muted" {...props}>
        <span className="flex items-center gap-2">
          <Hash className="h-5 w-5 text-muted-foreground" />
          {children}
        </span>
      </h2>
    ),
    
    h3: ({ children, ...props }: any) => (
      <h3 className="text-xl font-semibold mt-4 mb-2" {...props}>
        <span className="flex items-center gap-2">
          <Hash className="h-4 w-4 text-muted-foreground" />
          {children}
        </span>
      </h3>
    ),
    
    blockquote: ({ children, ...props }: any) => (
      <blockquote
        className="border-l-4 border-accent pl-4 py-2 my-4 bg-muted/30 rounded-r-lg italic"
        {...props}
      >
        {children}
      </blockquote>
    ),
    
    ul: ({ children, ...props }: any) => (
      <ul className="list-disc list-inside space-y-1 my-4" {...props}>
        {children}
      </ul>
    ),
    
    ol: ({ children, ...props }: any) => (
      <ol className="list-decimal list-inside space-y-1 my-4" {...props}>
        {children}
      </ol>
    ),
    
    table: ({ children, ...props }: any) => (
      <div className="overflow-x-auto my-4">
        <table className="min-w-full border-collapse border border-border rounded-lg" {...props}>
          {children}
        </table>
      </div>
    ),
    
    th: ({ children, ...props }: any) => (
      <th className="border border-border bg-muted px-4 py-2 text-left font-semibold" {...props}>
        {children}
      </th>
    ),
    
    td: ({ children, ...props }: any) => (
      <td className="border border-border px-4 py-2" {...props}>
        {children}
      </td>
    ),
    
    ...customRenderers
  }), [
    enableSyntaxHighlighting,
    codeBlockTheme,
    showLineNumbers,
    enableCopy,
    copiedElement,
    onLinkClick,
    onImageClick,
    customRenderers
  ]);

  const copyToClipboard = async (text: string, elementId: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedElement(elementId);
      setTimeout(() => setCopiedElement(null), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'document.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleAiAnalysis = async () => {
    if (!onAiAnalysis) return;
    
    setIsAnalyzing(true);
    try {
      const insights = await onAiAnalysis(content);
      setAiInsights(insights);
    } catch (error) {
      console.error('AI analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const renderTocItems = (items: TocItem[], depth = 0) => (
    <ul className={cn('space-y-1', depth > 0 && 'ml-4 mt-1')}>
      {items.map((item) => (
        <li key={item.id}>
          <button
            className="text-sm text-left hover:text-accent transition-colors w-full"
            onClick={() => {
              const element = document.getElementById(item.id);
              element?.scrollIntoView({ behavior: 'smooth' });
            }}
            style={{ paddingLeft: `${depth * 0.5}rem` }}
          >
            {item.text}
          </button>
          {item.children.length > 0 && renderTocItems(item.children, depth + 1)}
        </li>
      ))}
    </ul>
  );

  return (
    <div className={cn('bg-white rounded-lg shadow-sm border', className)}>
      {/* Toolbar */}
      <div className="flex items-center justify-between p-3 border-b bg-muted/20">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Markdown Document</span>
        </div>

        <div className="flex items-center gap-1">
          {enableSearch && (
            <div className="flex items-center gap-2 mr-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="text-sm border rounded px-2 py-1 w-32"
              />
            </div>
          )}

          <Button
            size="sm"
            variant="ghost"
            onClick={() => setZoom(Math.max(50, zoom - 10))}
            title="Zoom Out"
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          
          <span className="text-sm px-2">{zoom}%</span>
          
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setZoom(Math.min(200, zoom + 10))}
            title="Zoom In"
          >
            <ZoomIn className="h-4 w-4" />
          </Button>

          {aiEnhanced && (
            <Button
              size="sm"
              variant="ghost"
              onClick={handleAiAnalysis}
              disabled={isAnalyzing}
              title="AI Analysis"
            >
              {isAnalyzing ? (
                <div className="animate-spin h-4 w-4 border-2 border-accent border-t-transparent rounded-full" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
            </Button>
          )}

          {enableRawView && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsRawView(!isRawView)}
              title={isRawView ? 'Rendered View' : 'Raw View'}
            >
              {isRawView ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </Button>
          )}

          {enableCopy && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => copyToClipboard(content, 'full-content')}
              title="Copy Content"
            >
              {copiedElement === 'full-content' ? (
                <Check className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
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
        </div>
      </div>

      <div className="flex">
        {/* Table of Contents */}
        {showToc && (
          <div className="w-64 border-r bg-muted/10 p-4">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <List className="h-4 w-4" />
              Contents
            </h3>
            {renderTocItems(generateToc(content))}
          </div>
        )}

        {/* Content */}
        <div className="flex-1">
          {isRawView ? (
            <pre
              className="p-6 text-sm font-mono whitespace-pre-wrap"
              style={{
                fontSize: `${zoom}%`,
                maxWidth: maxWidth ? `${maxWidth}px` : undefined
              }}
            >
              {content}
            </pre>
          ) : (
            <div
              className={cn(
                'prose prose-slate max-w-none p-6',
                fontSize === 'sm' && 'prose-sm',
                fontSize === 'lg' && 'prose-lg',
                fontSize === 'xl' && 'prose-xl',
                lineHeight === 'tight' && 'prose-tight',
                lineHeight === 'relaxed' && 'prose-relaxed',
                theme === 'dark' && 'prose-invert'
              )}
              style={{
                fontSize: `${zoom}%`,
                maxWidth: maxWidth ? `${maxWidth}px` : undefined
              }}
            >
              <ReactMarkdown components={customComponents}>
                {processedContent}
              </ReactMarkdown>
            </div>
          )}

          {/* AI Insights Panel */}
          {aiInsights && (
            <div className="mx-6 mb-6 p-4 bg-accent/10 border border-accent/20 rounded-lg">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <RefreshCw className="h-4 w-4" />
                AI Insights
              </h3>
              <p className="text-sm">{aiInsights}</p>
            </div>
          )}
        </div>
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between px-3 py-2 border-t bg-muted/10 text-sm text-muted-foreground">
        <div className="flex items-center gap-4">
          <span>{content.length} characters</span>
          <span>{content.split(/\s+/).filter(word => word.length > 0).length} words</span>
          <span>{content.split('\n').length} lines</span>
        </div>

        <div className="flex items-center gap-2">
          {searchTerm && (
            <span>
              Search: "{searchTerm}" ({(processedContent.match(/\*\*.*?\*\*/g) || []).length} matches)
            </span>
          )}
          <span>Zoom: {zoom}%</span>
        </div>
      </div>
    </div>
  );
}