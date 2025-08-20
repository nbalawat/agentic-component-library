import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../ui/utils';

interface WindowProps {
  id: string;
  title: string;
  content: React.ReactNode;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  minWidth?: number;
  minHeight?: number;
  resizable?: boolean;
  movable?: boolean;
  closable?: boolean;
  maximizable?: boolean;
  minimizable?: boolean;
}

interface WindowState extends WindowProps {
  zIndex: number;
  isMaximized: boolean;
  isMinimized: boolean;
  prevBounds?: { x: number; y: number; width: number; height: number };
}

interface WindowManagerProps {
  windows: WindowProps[];
  onWindowClose?: (windowId: string) => void;
  onWindowUpdate?: (windowId: string, updates: Partial<WindowProps>) => void;
  className?: string;
}

export const WindowManager: React.FC<WindowManagerProps> = ({
  windows,
  onWindowClose,
  onWindowUpdate,
  className
}) => {
  const [windowStates, setWindowStates] = useState<WindowState[]>(() =>
    windows.map((window, index) => ({
      ...window,
      x: window.x || 100 + index * 30,
      y: window.y || 100 + index * 30,
      width: window.width || 400,
      height: window.height || 300,
      zIndex: index + 1,
      isMaximized: false,
      isMinimized: false
    }))
  );
  const [dragState, setDragState] = useState<{
    windowId: string;
    isDragging: boolean;
    startX: number;
    startY: number;
    startWindowX: number;
    startWindowY: number;
  } | null>(null);
  const [nextZIndex, setNextZIndex] = useState(windows.length + 1);

  const bringToFront = (windowId: string) => {
    setWindowStates(prev => prev.map(window => 
      window.id === windowId 
        ? { ...window, zIndex: nextZIndex }
        : window
    ));
    setNextZIndex(prev => prev + 1);
  };

  const handleMouseDown = (windowId: string, e: React.MouseEvent) => {
    const window = windowStates.find(w => w.id === windowId);
    if (!window?.movable) return;

    bringToFront(windowId);
    
    setDragState({
      windowId,
      isDragging: true,
      startX: e.clientX,
      startY: e.clientY,
      startWindowX: window.x || 0,
      startWindowY: window.y || 0
    });
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!dragState?.isDragging) return;

      const deltaX = e.clientX - dragState.startX;
      const deltaY = e.clientY - dragState.startY;

      setWindowStates(prev => prev.map(window => 
        window.id === dragState.windowId
          ? {
              ...window,
              x: dragState.startWindowX + deltaX,
              y: dragState.startWindowY + deltaY
            }
          : window
      ));
    };

    const handleMouseUp = () => {
      if (dragState) {
        const window = windowStates.find(w => w.id === dragState.windowId);
        if (window) {
          onWindowUpdate?.(dragState.windowId, { x: window.x, y: window.y });
        }
      }
      setDragState(null);
    };

    if (dragState?.isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragState, windowStates, onWindowUpdate]);

  const handleClose = (windowId: string) => {
    setWindowStates(prev => prev.filter(window => window.id !== windowId));
    onWindowClose?.(windowId);
  };

  const handleMaximize = (windowId: string) => {
    setWindowStates(prev => prev.map(window => {
      if (window.id !== windowId) return window;
      
      if (window.isMaximized) {
        return {
          ...window,
          isMaximized: false,
          x: window.prevBounds?.x || window.x,
          y: window.prevBounds?.y || window.y,
          width: window.prevBounds?.width || window.width,
          height: window.prevBounds?.height || window.height,
          prevBounds: undefined
        };
      } else {
        return {
          ...window,
          isMaximized: true,
          prevBounds: { x: window.x || 0, y: window.y || 0, width: window.width || 400, height: window.height || 300 },
          x: 0,
          y: 0,
          width: window.parentElement?.clientWidth || window.width,
          height: window.parentElement?.clientHeight || window.height
        };
      }
    }));
  };

  const handleMinimize = (windowId: string) => {
    setWindowStates(prev => prev.map(window => 
      window.id === windowId 
        ? { ...window, isMinimized: !window.isMinimized }
        : window
    ));
  };

  return (
    <div className={cn("relative w-full h-full overflow-hidden", className)}>
      {windowStates.map(window => {
        if (window.isMinimized) return null;
        
        return (
          <div
            key={window.id}
            className={cn(
              "absolute bg-white border border-gray-300 rounded-lg shadow-lg overflow-hidden",
              window.isMaximized ? "!top-0 !left-0 !w-full !h-full" : ""
            )}
            style={{
              left: window.x,
              top: window.y,
              width: window.width,
              height: window.height,
              zIndex: window.zIndex,
              minWidth: window.minWidth || 200,
              minHeight: window.minHeight || 150
            }}
            onMouseDown={() => bringToFront(window.id)}
          >
            {/* Window Header */}
            <div
              className={cn(
                "flex items-center justify-between px-3 py-2 bg-gray-50 border-b border-gray-200 cursor-move select-none",
                !window.movable && "cursor-default"
              )}
              onMouseDown={(e) => handleMouseDown(window.id, e)}
            >
              <span className="text-sm font-medium text-gray-700 truncate">
                {window.title}
              </span>
              
              <div className="flex items-center space-x-2">
                {window.minimizable && (
                  <button
                    onClick={() => handleMinimize(window.id)}
                    className="w-3 h-3 bg-yellow-400 rounded-full hover:bg-yellow-500 transition-colors"
                    title="Minimize"
                  />
                )}
                {window.maximizable && (
                  <button
                    onClick={() => handleMaximize(window.id)}
                    className="w-3 h-3 bg-green-400 rounded-full hover:bg-green-500 transition-colors"
                    title={window.isMaximized ? "Restore" : "Maximize"}
                  />
                )}
                {window.closable && (
                  <button
                    onClick={() => handleClose(window.id)}
                    className="w-3 h-3 bg-red-400 rounded-full hover:bg-red-500 transition-colors"
                    title="Close"
                  />
                )}
              </div>
            </div>
            
            {/* Window Content */}
            <div className="h-full overflow-auto" style={{ height: 'calc(100% - 40px)' }}>
              {window.content}
            </div>
          </div>
        );
      })}
      
      {/* Taskbar for minimized windows */}
      <div className="absolute bottom-0 left-0 right-0 bg-gray-100 border-t border-gray-200 p-2 flex space-x-2">
        {windowStates.filter(w => w.isMinimized).map(window => (
          <button
            key={window.id}
            onClick={() => handleMinimize(window.id)}
            className="px-3 py-1 bg-white border border-gray-300 rounded text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            {window.title}
          </button>
        ))}
      </div>
    </div>
  );
};

// Utility function to create a new window
export const createWindow = (props: Omit<WindowProps, 'id'>): WindowProps => ({
  id: Math.random().toString(36).substr(2, 9),
  movable: true,
  resizable: true,
  closable: true,
  maximizable: true,
  minimizable: true,
  ...props
});