import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../ui/utils';

interface SplitPanelProps {
  leftPanel: React.ReactNode;
  rightPanel: React.ReactNode;
  initialLeftWidth?: number;
  minLeftWidth?: number;
  maxLeftWidth?: number;
  direction?: 'horizontal' | 'vertical';
  className?: string;
  resizable?: boolean;
}

export const SplitPanel: React.FC<SplitPanelProps> = ({
  leftPanel,
  rightPanel,
  initialLeftWidth = 300,
  minLeftWidth = 200,
  maxLeftWidth = 600,
  direction = 'horizontal',
  className,
  resizable = true
}) => {
  const [leftWidth, setLeftWidth] = useState(initialLeftWidth);
  const [isResizing, setIsResizing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const resizerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing || !containerRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      let newWidth;

      if (direction === 'horizontal') {
        newWidth = e.clientX - containerRect.left;
      } else {
        newWidth = e.clientY - containerRect.top;
      }

      newWidth = Math.max(minLeftWidth, Math.min(maxLeftWidth, newWidth));
      setLeftWidth(newWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, direction, minLeftWidth, maxLeftWidth]);

  const handleResizerMouseDown = () => {
    if (resizable) {
      setIsResizing(true);
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "flex overflow-hidden",
        direction === 'horizontal' ? "flex-row h-full" : "flex-col w-full",
        className
      )}
    >
      <div
        className="bg-white border-r flex-shrink-0 overflow-auto"
        style={{
          [direction === 'horizontal' ? 'width' : 'height']: `${leftWidth}px`
        }}
      >
        {leftPanel}
      </div>
      {resizable && (
        <div
          ref={resizerRef}
          onMouseDown={handleResizerMouseDown}
          className={cn(
            "bg-gray-200 hover:bg-blue-300 cursor-ew-resize flex-shrink-0 transition-colors",
            direction === 'horizontal' ? "w-1 cursor-ew-resize" : "h-1 cursor-ns-resize",
            isResizing ? "bg-blue-400" : ""
          )}
        />
      )}
      <div className="flex-1 bg-gray-50 overflow-auto">
        {rightPanel}
      </div>
    </div>
  );
};