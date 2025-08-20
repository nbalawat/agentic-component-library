import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../ui/utils';
import { Button } from '../../ui/button';

export interface Annotation {
  id: string;
  type: 'arrow' | 'circle' | 'rectangle' | 'text' | 'highlight' | 'freehand';
  x: number;
  y: number;
  width?: number;
  height?: number;
  text?: string;
  color: string;
  strokeWidth: number;
  author: string;
  timestamp: string;
  points?: { x: number; y: number }[]; // For freehand drawing
}

export interface ScreenShareProps {
  isSharing?: boolean;
  isViewOnly?: boolean;
  streamUrl?: string;
  annotations?: Annotation[];
  currentUser: string;
  onStartSharing?: () => void;
  onStopSharing?: () => void;
  onAddAnnotation?: (annotation: Omit<Annotation, 'id' | 'author' | 'timestamp'>) => void;
  onRemoveAnnotation?: (annotationId: string) => void;
  onClearAnnotations?: () => void;
  allowAnnotations?: boolean;
  showControls?: boolean;
  showParticipants?: boolean;
  quality?: 'low' | 'medium' | 'high';
  className?: string;
}

type AnnotationTool = Annotation['type'] | 'pointer' | 'eraser';

export function ScreenShare({
  isSharing = false,
  isViewOnly = false,
  streamUrl,
  annotations = [],
  currentUser,
  onStartSharing,
  onStopSharing,
  onAddAnnotation,
  onRemoveAnnotation,
  onClearAnnotations,
  allowAnnotations = true,
  showControls = true,
  showParticipants = false,
  quality = 'medium',
  className = ''
}: ScreenShareProps) {
  const [selectedTool, setSelectedTool] = useState<AnnotationTool>('pointer');
  const [currentColor, setCurrentColor] = useState('#FF0000');
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentAnnotation, setCurrentAnnotation] = useState<Partial<Annotation> | null>(null);
  const [showAnnotationPanel, setShowAnnotationPanel] = useState(false);
  const [shareQuality, setShareQuality] = useState(quality);
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const [showCursor, setShowCursor] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const streamRef = useRef<HTMLVideoElement>(null);

  const colors = [
    '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF',
    '#FFA500', '#800080', '#008000', '#000000', '#FFFFFF', '#808080'
  ];

  const tools = [
    { type: 'pointer' as AnnotationTool, icon: '👆', label: 'Pointer' },
    { type: 'arrow' as AnnotationTool, icon: '↗️', label: 'Arrow' },
    { type: 'circle' as AnnotationTool, icon: '⭕', label: 'Circle' },
    { type: 'rectangle' as AnnotationTool, icon: '▭', label: 'Rectangle' },
    { type: 'text' as AnnotationTool, icon: '📝', label: 'Text' },
    { type: 'highlight' as AnnotationTool, icon: '🖍️', label: 'Highlight' },
    { type: 'freehand' as AnnotationTool, icon: '✏️', label: 'Freehand' },
    { type: 'eraser' as AnnotationTool, icon: '🧽', label: 'Eraser' }
  ];

  // Initialize canvas
  useEffect(() => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }
    }
  }, []);

  // Redraw annotations when they change
  useEffect(() => {
    drawAnnotations();
  }, [annotations]);

  const drawAnnotations = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw each annotation
    annotations.forEach(annotation => {
      ctx.strokeStyle = annotation.color;
      ctx.lineWidth = annotation.strokeWidth;
      ctx.fillStyle = annotation.color;

      switch (annotation.type) {
        case 'arrow':
          drawArrow(ctx, annotation);
          break;
        case 'circle':
          ctx.beginPath();
          ctx.arc(annotation.x + (annotation.width || 0) / 2, annotation.y + (annotation.height || 0) / 2, (annotation.width || 0) / 2, 0, 2 * Math.PI);
          ctx.stroke();
          break;
        case 'rectangle':
          ctx.beginPath();
          ctx.rect(annotation.x, annotation.y, annotation.width || 0, annotation.height || 0);
          ctx.stroke();
          break;
        case 'text':
          ctx.font = '16px Arial';
          ctx.fillText(annotation.text || '', annotation.x, annotation.y);
          break;
        case 'highlight':
          ctx.globalAlpha = 0.3;
          ctx.fillRect(annotation.x, annotation.y, annotation.width || 0, annotation.height || 0);
          ctx.globalAlpha = 1;
          break;
        case 'freehand':
          if (annotation.points && annotation.points.length > 1) {
            ctx.beginPath();
            ctx.moveTo(annotation.points[0].x, annotation.points[0].y);
            annotation.points.forEach(point => {
              ctx.lineTo(point.x, point.y);
            });
            ctx.stroke();
          }
          break;
      }
    });
  };

  const drawArrow = (ctx: CanvasRenderingContext2D, annotation: Annotation) => {
    const startX = annotation.x;
    const startY = annotation.y;
    const endX = annotation.x + (annotation.width || 0);
    const endY = annotation.y + (annotation.height || 0);
    
    const headLength = 15;
    const angle = Math.atan2(endY - startY, endX - startX);

    // Draw line
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Draw arrowhead
    ctx.beginPath();
    ctx.moveTo(endX, endY);
    ctx.lineTo(
      endX - headLength * Math.cos(angle - Math.PI / 6),
      endY - headLength * Math.sin(angle - Math.PI / 6)
    );
    ctx.moveTo(endX, endY);
    ctx.lineTo(
      endX - headLength * Math.cos(angle + Math.PI / 6),
      endY - headLength * Math.sin(angle + Math.PI / 6)
    );
    ctx.stroke();
  };

  const getCanvasCoordinates = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!allowAnnotations || selectedTool === 'pointer') return;

    const coords = getCanvasCoordinates(e);
    setIsDrawing(true);
    setCursorPosition(coords);

    if (selectedTool === 'eraser') {
      // Find annotation to remove
      const annotationToRemove = annotations.find(ann => {
        return coords.x >= ann.x && coords.x <= ann.x + (ann.width || 0) &&
               coords.y >= ann.y && coords.y <= ann.y + (ann.height || 0);
      });
      if (annotationToRemove) {
        onRemoveAnnotation?.(annotationToRemove.id);
      }
      return;
    }

    const newAnnotation: Partial<Annotation> = {
      type: selectedTool as Annotation['type'],
      x: coords.x,
      y: coords.y,
      color: currentColor,
      strokeWidth: strokeWidth
    };

    if (selectedTool === 'freehand') {
      newAnnotation.points = [coords];
    }

    setCurrentAnnotation(newAnnotation);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getCanvasCoordinates(e);
    setCursorPosition(coords);
    setShowCursor(true);

    if (!isDrawing || !currentAnnotation) return;

    const updatedAnnotation = { ...currentAnnotation };

    if (selectedTool === 'freehand') {
      updatedAnnotation.points = [...(updatedAnnotation.points || []), coords];
    } else {
      updatedAnnotation.width = coords.x - updatedAnnotation.x!;
      updatedAnnotation.height = coords.y - updatedAnnotation.y!;
    }

    setCurrentAnnotation(updatedAnnotation);

    // Preview drawing
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      drawAnnotations();
      
      // Draw current annotation preview
      ctx.strokeStyle = currentColor;
      ctx.lineWidth = strokeWidth;
      ctx.fillStyle = currentColor;

      switch (selectedTool) {
        case 'arrow':
          drawArrow(ctx, updatedAnnotation as Annotation);
          break;
        case 'circle':
          ctx.beginPath();
          ctx.arc(updatedAnnotation.x! + updatedAnnotation.width! / 2, updatedAnnotation.y! + updatedAnnotation.height! / 2, Math.abs(updatedAnnotation.width!) / 2, 0, 2 * Math.PI);
          ctx.stroke();
          break;
        case 'rectangle':
          ctx.beginPath();
          ctx.rect(updatedAnnotation.x!, updatedAnnotation.y!, updatedAnnotation.width!, updatedAnnotation.height!);
          ctx.stroke();
          break;
        case 'freehand':
          if (updatedAnnotation.points && updatedAnnotation.points.length > 1) {
            ctx.beginPath();
            ctx.moveTo(updatedAnnotation.points[0].x, updatedAnnotation.points[0].y);
            updatedAnnotation.points.forEach(point => {
              ctx.lineTo(point.x, point.y);
            });
            ctx.stroke();
          }
          break;
      }
    }
  };

  const handleMouseUp = () => {
    if (!isDrawing || !currentAnnotation) return;

    if (selectedTool === 'text') {
      const text = prompt('Enter text:');
      if (text) {
        onAddAnnotation?.({
          ...currentAnnotation,
          text
        } as Omit<Annotation, 'id' | 'author' | 'timestamp'>);
      }
    } else {
      onAddAnnotation?.(currentAnnotation as Omit<Annotation, 'id' | 'author' | 'timestamp'>);
    }

    setIsDrawing(false);
    setCurrentAnnotation(null);
  };

  const handleMouseLeave = () => {
    setShowCursor(false);
    if (isDrawing) {
      handleMouseUp();
    }
  };

  const handleStartSharing = async () => {
    try {
      // In a real implementation, you would capture the screen here
      onStartSharing?.();
    } catch (error) {
      console.error('Error starting screen share:', error);
    }
  };

  return (
    <div className={cn('flex flex-col h-full bg-gray-100 dark:bg-gray-900 rounded-lg overflow-hidden', className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3">
          <div className={cn(
            'w-3 h-3 rounded-full',
            isSharing ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
          )} />
          <h3 className="font-semibold text-gray-900 dark:text-white">
            {isSharing ? 'Screen Sharing Active' : 'Screen Share'}
          </h3>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            Quality: {shareQuality}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <select
            value={shareQuality}
            onChange={(e) => setShareQuality(e.target.value as typeof quality)}
            className="text-sm border border-gray-200 dark:border-gray-700 rounded px-2 py-1 bg-white dark:bg-gray-800"
          >
            <option value="low">Low (720p)</option>
            <option value="medium">Medium (1080p)</option>
            <option value="high">High (4K)</option>
          </select>

          {allowAnnotations && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowAnnotationPanel(!showAnnotationPanel)}
              className="text-gray-500 dark:text-gray-400"
            >
              🎨
            </Button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 relative">
        {isSharing ? (
          <div className="relative w-full h-full bg-black">
            {/* Screen stream placeholder */}
            <div className="absolute inset-0 flex items-center justify-center text-white">
              <div className="text-center">
                <div className="text-6xl mb-4">🖥️</div>
                <p className="text-xl">Screen sharing in progress</p>
                <p className="text-gray-400 mt-2">Real screen content would appear here</p>
              </div>
            </div>

            {/* Annotation Canvas */}
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full cursor-crosshair"
              width={1920}
              height={1080}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseLeave}
              style={{
                cursor: selectedTool === 'pointer' ? 'default' : 'crosshair'
              }}
            />

            {/* Custom cursor for annotation tools */}
            {showCursor && selectedTool !== 'pointer' && (
              <div
                className="absolute pointer-events-none z-10"
                style={{
                  left: `${cursorPosition.x}px`,
                  top: `${cursorPosition.y}px`,
                  transform: 'translate(-50%, -50%)'
                }}
              >
                <div
                  className="w-4 h-4 rounded-full border-2 border-white"
                  style={{ backgroundColor: currentColor }}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
            <div className="text-center">
              <div className="text-6xl mb-4">🖥️</div>
              <p className="text-xl mb-4">Ready to share your screen</p>
              {!isViewOnly && (
                <Button onClick={handleStartSharing} size="lg">
                  Start Sharing
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      {showControls && (
        <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {isSharing ? (
                <Button
                  onClick={onStopSharing}
                  variant="secondary"
                  className="bg-red-500 hover:bg-red-600 text-white"
                >
                  Stop Sharing
                </Button>
              ) : (
                !isViewOnly && (
                  <Button onClick={handleStartSharing}>
                    Start Sharing
                  </Button>
                )
              )}

              {allowAnnotations && annotations.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClearAnnotations}
                  className="text-red-600 dark:text-red-400"
                >
                  Clear Annotations
                </Button>
              )}
            </div>

            <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
              <span>Annotations: {annotations.length}</span>
              {isSharing && <span>• Viewers can annotate</span>}
            </div>
          </div>
        </div>
      )}

      {/* Annotation Panel */}
      {showAnnotationPanel && allowAnnotations && (
        <div className="absolute right-4 top-16 w-64 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-4">
          <h4 className="font-medium mb-3">Annotation Tools</h4>

          {/* Tool Selection */}
          <div className="grid grid-cols-4 gap-1 mb-3">
            {tools.map((tool) => (
              <Button
                key={tool.type}
                size="sm"
                variant={selectedTool === tool.type ? 'default' : 'ghost'}
                onClick={() => setSelectedTool(tool.type)}
                className="h-8 w-8 p-0"
                title={tool.label}
              >
                {tool.icon}
              </Button>
            ))}
          </div>

          {/* Color Selection */}
          <div className="mb-3">
            <label className="text-sm font-medium block mb-1">Color</label>
            <div className="grid grid-cols-6 gap-1">
              {colors.map((color) => (
                <button
                  key={color}
                  onClick={() => setCurrentColor(color)}
                  className={cn(
                    'w-6 h-6 rounded border-2',
                    currentColor === color ? 'border-gray-400' : 'border-transparent'
                  )}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          {/* Stroke Width */}
          <div className="mb-3">
            <label className="text-sm font-medium block mb-1">
              Stroke Width: {strokeWidth}px
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={strokeWidth}
              onChange={(e) => setStrokeWidth(parseInt(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="text-xs text-gray-500 dark:text-gray-400">
            Selected: {tools.find(t => t.type === selectedTool)?.label}
          </div>
        </div>
      )}
    </div>
  );
}