import React, { useState } from 'react';
import { cn } from '../../ui/utils';

interface GridItem {
  id: string;
  content: React.ReactNode;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
  maxW?: number;
  maxH?: number;
  static?: boolean;
}

interface GridLayoutProps {
  items: GridItem[];
  cols?: number;
  rowHeight?: number;
  gap?: number;
  draggable?: boolean;
  resizable?: boolean;
  className?: string;
  onLayoutChange?: (items: GridItem[]) => void;
}

export const GridLayout: React.FC<GridLayoutProps> = ({
  items,
  cols = 12,
  rowHeight = 60,
  gap = 10,
  draggable = false,
  resizable = false,
  className,
  onLayoutChange
}) => {
  const [gridItems, setGridItems] = useState(items);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);

  const calculatePosition = (item: GridItem) => {
    const colWidth = (100 - (gap * (cols - 1))) / cols;
    const left = item.x * (colWidth + gap);
    const top = item.y * (rowHeight + gap);
    const width = item.w * colWidth + (item.w - 1) * gap;
    const height = item.h * rowHeight + (item.h - 1) * gap;

    return {
      position: 'absolute' as const,
      left: `${left}%`,
      top: `${top}px`,
      width: `${width}%`,
      height: `${height}px`,
      transition: draggedItem === item.id ? 'none' : 'all 0.2s ease'
    };
  };

  const handleDragStart = (itemId: string) => {
    if (!draggable) return;
    setDraggedItem(itemId);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
    onLayoutChange?.(gridItems);
  };

  const getGridHeight = () => {
    const maxY = Math.max(...gridItems.map(item => item.y + item.h));
    return maxY * (rowHeight + gap);
  };

  return (
    <div 
      className={cn("relative w-full", className)}
      style={{ height: `${getGridHeight()}px` }}
    >
      {gridItems.map(item => (
        <div
          key={item.id}
          style={calculatePosition(item)}
          className={cn(
            "bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden",
            draggable && !item.static ? "cursor-move" : "",
            draggedItem === item.id ? "z-10 shadow-lg" : ""
          )}
          draggable={draggable && !item.static}
          onDragStart={() => handleDragStart(item.id)}
          onDragEnd={handleDragEnd}
        >
          {/* Header */}
          <div className="bg-gray-50 px-3 py-2 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {draggable && !item.static && (
                <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
              )}
              <span className="text-sm font-medium text-gray-700">Item {item.id}</span>
            </div>
            {resizable && !item.static && (
              <div className="text-gray-400 cursor-se-resize">
                ⤢
              </div>
            )}
          </div>
          
          {/* Content */}
          <div className="p-3 h-full overflow-auto">
            {item.content}
          </div>
        </div>
      ))}
    </div>
  );
};

// Preset layouts for common scenarios
export const createDashboardLayout = (): GridItem[] => [
  { id: '1', content: <div>Header</div>, x: 0, y: 0, w: 12, h: 1 },
  { id: '2', content: <div>Sidebar</div>, x: 0, y: 1, w: 2, h: 4 },
  { id: '3', content: <div>Main Content</div>, x: 2, y: 1, w: 7, h: 4 },
  { id: '4', content: <div>Widget</div>, x: 9, y: 1, w: 3, h: 2 },
  { id: '5', content: <div>Status</div>, x: 9, y: 3, w: 3, h: 2 }
];

export const createAgentWorkspaceLayout = (): GridItem[] => [
  { id: 'chat', content: <div>Chat Interface</div>, x: 0, y: 0, w: 6, h: 3 },
  { id: 'status', content: <div>Agent Status</div>, x: 6, y: 0, w: 3, h: 1 },
  { id: 'tools', content: <div>Available Tools</div>, x: 9, y: 0, w: 3, h: 1 },
  { id: 'context', content: <div>Context Window</div>, x: 6, y: 1, w: 6, h: 2 },
  { id: 'history', content: <div>Conversation History</div>, x: 0, y: 3, w: 4, h: 2 },
  { id: 'metrics', content: <div>Performance Metrics</div>, x: 4, y: 3, w: 4, h: 2 },
  { id: 'logs', content: <div>System Logs</div>, x: 8, y: 3, w: 4, h: 2 }
];