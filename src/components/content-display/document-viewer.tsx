import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { cn } from '../../ui/utils';
import { Button } from '../../ui/button';
import { 
  FileText, 
  Image, 
  FileType, 
  Download, 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  Search, 
  ChevronLeft, 
  ChevronRight,
  Maximize,
  Minimize,
  RefreshCw,
  Eye,
  EyeOff,
  Settings,
  Copy,
  Share,
  Bookmark,
  MessageSquare,
  Tag,
  Clock,
  User,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

export interface DocumentViewerProps {
  src: string;
  type?: 'pdf' | 'image' | 'text' | 'markdown' | 'auto';
  className?: string;
  height?: number;
  width?: number;
  showToolbar?: boolean;
  enableZoom?: boolean;
  enableRotation?: boolean;
  enableSearch?: boolean;
  enableDownload?: boolean;
  enableFullscreen?: boolean;
  enableAnnotations?: boolean;
  enableBookmarks?: boolean;
  onError?: (error: Error) => void;
  onLoad?: () => void;
  onPageChange?: (page: number) => void;
  title?: string;
  author?: string;
  metadata?: Record<string, any>;
  aiEnabled?: boolean;
  onAiAnalysis?: (content: string) => Promise<string>;
}

interface Annotation {
  id: string;
  type: 'highlight' | 'comment' | 'bookmark';
  page?: number;
  position: { x: number; y: number; width?: number; height?: number };
  content: string;
  author: string;
  timestamp: Date;
  color?: string;
}

interface Bookmark {
  id: string;
  title: string;
  page: number;
  timestamp: Date;
}

export function DocumentViewer({
  src,
  type = 'auto',
  className,
  height = 600,
  width,
  showToolbar = true,
  enableZoom = true,
  enableRotation = false,
  enableSearch = true,
  enableDownload = true,
  enableFullscreen = true,
  enableAnnotations = false,
  enableBookmarks = false,
  onError,
  onLoad,
  onPageChange,
  title,
  author,
  metadata,
  aiEnabled = false,
  onAiAnalysis
}: DocumentViewerProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<number[]>([]);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [selectedAnnotation, setSelectedAnnotation] = useState<string | null>(null);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [contentText, setContentText] = useState('');

  // Detect file type from src
  const detectedType = useMemo(() => {
    if (type !== 'auto') return type;
    
    const extension = src.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf':
        return 'pdf';
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
      case 'webp':
        return 'image';
      case 'txt':
        return 'text';
      case 'md':
        return 'markdown';
      default:
        return 'text';
    }
  }, [src, type]);

  // Load document content
  useEffect(() => {
    const loadDocument = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        if (detectedType === 'text' || detectedType === 'markdown') {
          const response = await fetch(src);
          if (!response.ok) throw new Error('Failed to load document');
          const text = await response.text();
          setContentText(text);
          setTotalPages(1);
        } else if (detectedType === 'pdf') {
          // PDF loading would require pdf.js or similar
          setTotalPages(10); // Mock for demo
        }
        
        onLoad?.();
      } catch (err) {
        const error = err as Error;
        setError(error);
        onError?.(error);
      } finally {
        setIsLoading(false);
      }
    };

    loadDocument();
  }, [src, detectedType, onLoad, onError]);

  // Handle zoom
  const handleZoom = useCallback((direction: 'in' | 'out' | 'reset') => {
    setZoom(prev => {
      switch (direction) {
        case 'in':
          return Math.min(300, prev + 25);
        case 'out':
          return Math.max(25, prev - 25);
        case 'reset':
          return 100;
        default:
          return prev;
      }
    });
  }, []);

  // Handle rotation
  const handleRotate = useCallback(() => {
    setRotation(prev => (prev + 90) % 360);
  }, []);

  // Handle page navigation
  const handlePageChange = useCallback((direction: 'prev' | 'next' | number) => {
    setCurrentPage(prev => {
      let newPage: number;
      if (typeof direction === 'number') {
        newPage = direction;
      } else {
        newPage = direction === 'prev' ? prev - 1 : prev + 1;
      }
      
      newPage = Math.max(1, Math.min(totalPages, newPage));
      onPageChange?.(newPage);
      return newPage;
    });
  }, [totalPages, onPageChange]);

  // Handle search
  const handleSearch = useCallback((term: string) => {
    setSearchTerm(term);
    if (!term || !contentText) {
      setSearchResults([]);
      return;
    }

    // Simple search implementation
    const matches: number[] = [];
    const regex = new RegExp(term, 'gi');
    let match;
    while ((match = regex.exec(contentText)) !== null) {
      matches.push(match.index);
    }
    setSearchResults(matches);
  }, [contentText]);

  // Handle annotations
  const addAnnotation = useCallback((annotation: Omit<Annotation, 'id' | 'timestamp'>) => {
    const newAnnotation: Annotation = {
      ...annotation,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date()
    };
    setAnnotations(prev => [...prev, newAnnotation]);
  }, []);

  const deleteAnnotation = useCallback((id: string) => {
    setAnnotations(prev => prev.filter(a => a.id !== id));
    if (selectedAnnotation === id) {
      setSelectedAnnotation(null);
    }
  }, [selectedAnnotation]);

  // Handle bookmarks
  const addBookmark = useCallback((title: string) => {
    const bookmark: Bookmark = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      page: currentPage,
      timestamp: new Date()
    };
    setBookmarks(prev => [...prev, bookmark]);
  }, [currentPage]);

  const deleteBookmark = useCallback((id: string) => {
    setBookmarks(prev => prev.filter(b => b.id !== id));
  }, []);

  // Handle AI analysis
  const handleAiAnalysis = useCallback(async () => {
    if (!onAiAnalysis || !contentText) return;
    
    setIsAnalyzing(true);
    try {
      const analysis = await onAiAnalysis(contentText);
      setAiAnalysis(analysis);
    } catch (error) {
      console.error('AI analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  }, [onAiAnalysis, contentText]);

  // Handle download
  const handleDownload = useCallback(() => {
    const link = document.createElement('a');
    link.href = src;
    link.download = title || 'document';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [src, title]);

  // Handle fullscreen
  const handleFullscreen = useCallback(() => {
    setIsFullscreen(!isFullscreen);
  }, [isFullscreen]);

  // Render document content based on type
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
          <span className="ml-2">Loading document...</span>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-center p-8">
          <AlertTriangle className="h-12 w-12 text-red-500 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Failed to Load Document</h3>
          <p className="text-muted-foreground mb-4">{error.message}</p>
          <Button onClick={() => window.location.reload()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </div>
      );
    }

    const contentStyle = {
      transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
      transformOrigin: 'center center'
    };

    switch (detectedType) {
      case 'image':
        return (
          <div className="flex items-center justify-center h-full p-4">
            <img
              src={src}
              alt={title || 'Document image'}
              style={contentStyle}
              className="max-w-full max-h-full object-contain"
              onLoad={() => setIsLoading(false)}
              onError={(e) => setError(new Error('Failed to load image'))}
            />
          </div>
        );

      case 'pdf':
        return (
          <div className="h-full bg-gray-100 flex items-center justify-center">
            <div className="bg-white shadow-lg p-8 rounded" style={contentStyle}>
              <p className="text-center text-muted-foreground mb-4">
                PDF Viewer (Page {currentPage} of {totalPages})
              </p>
              <p className="text-sm text-muted-foreground">
                PDF viewing requires additional libraries like pdf.js
              </p>
            </div>
          </div>
        );

      case 'text':
      case 'markdown':
        return (
          <div className="h-full p-6 overflow-auto">
            <div style={contentStyle}>
              <pre className="whitespace-pre-wrap text-sm font-mono leading-relaxed">
                {contentText}
              </pre>
            </div>
          </div>
        );

      default:
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <FileType className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Unsupported file type: {detectedType}</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className={cn(
      'bg-white border rounded-lg shadow-sm flex flex-col',
      isFullscreen && 'fixed inset-0 z-50 rounded-none',
      className
    )}>
      {/* Header */}
      {showToolbar && (
        <div className="flex items-center justify-between p-3 border-b bg-muted/20">
          <div className="flex items-center gap-2">
            {detectedType === 'pdf' && <FileText className="h-4 w-4" />}
            {detectedType === 'image' && <Image className="h-4 w-4" />}
            {(detectedType === 'text' || detectedType === 'markdown') && <FileType className="h-4 w-4" />}
            <span className="font-medium text-sm">{title || 'Document'}</span>
            {author && <span className="text-sm text-muted-foreground">• by {author}</span>}
          </div>

          <div className="flex items-center gap-1">
            {enableSearch && (
              <div className="flex items-center gap-2 mr-2">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="text-sm border rounded px-2 py-1 w-32"
                />
                {searchResults.length > 0 && (
                  <span className="text-xs text-muted-foreground">
                    {searchResults.length} results
                  </span>
                )}
              </div>
            )}

            {enableZoom && (
              <>
                <Button size="sm" variant="ghost" onClick={() => handleZoom('out')}>
                  <ZoomOut className="h-4 w-4" />
                </Button>
                <span className="text-sm px-2 min-w-16 text-center">{zoom}%</span>
                <Button size="sm" variant="ghost" onClick={() => handleZoom('in')}>
                  <ZoomIn className="h-4 w-4" />
                </Button>
              </>
            )}

            {enableRotation && (
              <Button size="sm" variant="ghost" onClick={handleRotate}>
                <RotateCw className="h-4 w-4" />
              </Button>
            )}

            {totalPages > 1 && (
              <>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  onClick={() => handlePageChange('prev')}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm px-2">
                  {currentPage} / {totalPages}
                </span>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  onClick={() => handlePageChange('next')}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </>
            )}

            {aiEnabled && (
              <Button
                size="sm"
                variant="ghost"
                onClick={handleAiAnalysis}
                disabled={isAnalyzing}
              >
                {isAnalyzing ? (
                  <div className="animate-spin h-4 w-4 border-2 border-accent border-t-transparent rounded-full" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
              </Button>
            )}

            {enableAnnotations && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowAnnotations(!showAnnotations)}
              >
                <MessageSquare className="h-4 w-4" />
              </Button>
            )}

            {enableBookmarks && (
              <Button size="sm" variant="ghost" onClick={() => addBookmark(`Page ${currentPage}`)}>
                <Bookmark className="h-4 w-4" />
              </Button>
            )}

            {enableDownload && (
              <Button size="sm" variant="ghost" onClick={handleDownload}>
                <Download className="h-4 w-4" />
              </Button>
            )}

            {enableFullscreen && (
              <Button size="sm" variant="ghost" onClick={handleFullscreen}>
                {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
              </Button>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden" style={{ height: isFullscreen ? undefined : height }}>
        {/* Sidebar for annotations and bookmarks */}
        {(enableAnnotations || enableBookmarks) && showAnnotations && (
          <div className="w-64 border-r bg-muted/10 p-3 overflow-y-auto">
            {enableBookmarks && bookmarks.length > 0 && (
              <div className="mb-4">
                <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                  <Bookmark className="h-4 w-4" />
                  Bookmarks
                </h4>
                <div className="space-y-1">
                  {bookmarks.map((bookmark) => (
                    <div
                      key={bookmark.id}
                      className="flex items-center justify-between p-2 rounded bg-white text-sm"
                    >
                      <button
                        onClick={() => handlePageChange(bookmark.page)}
                        className="flex-1 text-left hover:text-accent"
                      >
                        {bookmark.title}
                      </button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteBookmark(bookmark.id)}
                      >
                        ×
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {enableAnnotations && annotations.length > 0 && (
              <div>
                <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Annotations
                </h4>
                <div className="space-y-2">
                  {annotations.map((annotation) => (
                    <div
                      key={annotation.id}
                      className={cn(
                        "p-2 rounded border text-sm cursor-pointer transition-colors",
                        selectedAnnotation === annotation.id ? 'bg-accent/20 border-accent' : 'bg-white hover:bg-muted/20'
                      )}
                      onClick={() => setSelectedAnnotation(annotation.id)}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium">{annotation.type}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteAnnotation(annotation.id);
                          }}
                        >
                          ×
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground mb-1">{annotation.content}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <User className="h-3 w-3" />
                        <span>{annotation.author}</span>
                        <Clock className="h-3 w-3" />
                        <span>{annotation.timestamp.toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Main content area */}
        <div className="flex-1 relative">
          {renderContent()}

          {/* AI Analysis Panel */}
          {aiAnalysis && (
            <div className="absolute bottom-4 right-4 w-80 bg-white border rounded-lg shadow-lg p-3 z-10">
              <div className="flex items-center gap-2 mb-3">
                <RefreshCw className="h-4 w-4 text-accent" />
                <span className="font-medium text-sm">AI Analysis</span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setAiAnalysis(null)}
                  className="ml-auto"
                >
                  ×
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">{aiAnalysis}</p>
            </div>
          )}
        </div>
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between px-3 py-2 border-t bg-muted/10 text-sm text-muted-foreground">
        <div className="flex items-center gap-4">
          <span>Type: {detectedType.toUpperCase()}</span>
          {metadata && Object.keys(metadata).length > 0 && (
            <span>Size: {metadata.size || 'Unknown'}</span>
          )}
          <span>Zoom: {zoom}%</span>
        </div>

        <div className="flex items-center gap-2">
          {annotations.length > 0 && (
            <span>{annotations.length} annotation{annotations.length > 1 ? 's' : ''}</span>
          )}
          {bookmarks.length > 0 && (
            <span>{bookmarks.length} bookmark{bookmarks.length > 1 ? 's' : ''}</span>
          )}
          <CheckCircle className="h-4 w-4 text-green-500" />
          <span>Ready</span>
        </div>
      </div>
    </div>
  );
}