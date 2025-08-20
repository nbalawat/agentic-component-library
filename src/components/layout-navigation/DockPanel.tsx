import React, { useState } from 'react';
import { cn } from '../../ui/utils';

interface DockItem {
  id: string;
  title: string;
  content: React.ReactNode;
  icon?: string;
  closable?: boolean;
}

type DockPosition = 'left' | 'right' | 'bottom' | 'top';

interface DockPanelProps {
  items: DockItem[];
  position?: DockPosition;
  defaultSize?: number;
  minSize?: number;
  maxSize?: number;
  collapsible?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export const DockPanel: React.FC<DockPanelProps> = ({
  items,
  position = 'left',
  defaultSize = 300,
  minSize = 200,
  maxSize = 600,
  collapsible = true,
  className,
  children
}) => {
  const [activeItemId, setActiveItemId] = useState(items[0]?.id || '');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [size, setSize] = useState(defaultSize);
  const [isResizing, setIsResizing] = useState(false);

  const activeItem = items.find(item => item.id === activeItemId);
  const isHorizontal = position === 'left' || position === 'right';

  const handleItemClick = (itemId: string) => {
    if (activeItemId === itemId && collapsible) {
      setIsCollapsed(!isCollapsed);
    } else {
      setActiveItemId(itemId);
      setIsCollapsed(false);
    }
  };

  const handleRemoveItem = (itemId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    // In a real implementation, this would call an onRemoveItem prop
    console.log('Remove item:', itemId);
  };

  const dockPanelStyles = cn(
    "bg-white border flex-shrink-0 transition-all duration-200",
    isHorizontal ? "border-r" : "border-b",
    position === 'left' ? "order-first" : "",
    position === 'right' ? "order-last" : "",
    position === 'top' ? "order-first" : "",
    position === 'bottom' ? "order-last" : "",
    isCollapsed ? (isHorizontal ? "w-12" : "h-12") : ""
  );

  const contentStyles = cn(
    "flex",
    isHorizontal ? "flex-col" : "flex-row"
  );

  const tabsContainerStyles = cn(
    "flex bg-gray-50 border-b",
    isHorizontal ? "flex-col" : "flex-row"
  );

  const tabStyles = (itemId: string) => cn(
    "px-3 py-2 text-sm font-medium cursor-pointer flex items-center justify-between transition-colors",
    activeItemId === itemId ? "bg-white text-blue-600 border-r-2 border-blue-600" : "text-gray-600 hover:text-gray-800 hover:bg-gray-100",
    isHorizontal ? "border-b" : "border-r"
  );

  if (isCollapsed) {
    return (
      <div className={cn(dockPanelStyles, className)}>
        <div className={cn(
          "flex bg-gray-50",
          isHorizontal ? "flex-col" : "flex-row"
        )}>
          {items.map(item => (
            <button
              key={item.id}
              onClick={() => handleItemClick(item.id)}
              className="p-3 text-gray-600 hover:text-gray-800 hover:bg-gray-100 transition-colors"
              title={item.title}
            >
              {item.icon || '📄'}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex", isHorizontal ? "flex-row" : "flex-col", className)}>
      <div
        className={dockPanelStyles}
        style={{
          [isHorizontal ? 'width' : 'height']: `${size}px`
        }}
      >
        <div className={contentStyles}>
          {/* Tab Headers */}
          <div className={tabsContainerStyles}>
            {items.map(item => (
              <div
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={tabStyles(item.id)}
              >
                <div className="flex items-center space-x-2">
                  {item.icon && <span>{item.icon}</span>}
                  <span>{item.title}</span>
                </div>
                {item.closable && (
                  <button
                    onClick={(e) => handleRemoveItem(item.id, e)}
                    className="ml-2 text-gray-400 hover:text-red-600 focus:outline-none"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
            {collapsible && (
              <button
                onClick={() => setIsCollapsed(true)}
                className="px-2 py-2 text-gray-400 hover:text-gray-600 focus:outline-none"
                title="Collapse panel"
              >
                {position === 'left' ? '◀' : position === 'right' ? '▶' : position === 'top' ? '▲' : '▼'}
              </button>
            )}
          </div>
          
          {/* Tab Content */}
          <div className="flex-1 p-4 overflow-auto">
            {activeItem?.content || <div className="text-gray-500">No content selected</div>}
          </div>
        </div>
      </div>
      
      {/* Main Content Area */}
      {children && (
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      )}
    </div>
  );
};