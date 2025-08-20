import React, { useState } from 'react';
import { cn } from '../../ui/utils';
import { Button } from '../../ui/button';
import { ChevronLeft, ChevronRight, Menu, X } from 'lucide-react';

export interface SidebarItem {
  id: string;
  label: string;
  icon?: React.ComponentType<any>;
  href?: string;
  onClick?: () => void;
  children?: SidebarItem[];
  badge?: string | number;
}

export interface SidebarProps {
  items: SidebarItem[];
  collapsed?: boolean;
  onToggle?: (collapsed: boolean) => void;
  position?: 'left' | 'right';
  className?: string;
  width?: number;
  collapsedWidth?: number;
}

export function Sidebar({
  items,
  collapsed: controlledCollapsed,
  onToggle,
  position = 'left',
  className,
  width = 256,
  collapsedWidth = 64
}: SidebarProps) {
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  
  const isControlled = controlledCollapsed !== undefined;
  const collapsed = isControlled ? controlledCollapsed : internalCollapsed;

  const toggleSidebar = () => {
    const newCollapsed = !collapsed;
    if (!isControlled) {
      setInternalCollapsed(newCollapsed);
    }
    onToggle?.(newCollapsed);
  };

  const toggleItem = (id: string) => {
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const renderItem = (item: SidebarItem, depth = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.has(item.id);

    return (
      <div key={item.id}>
        <div
          className={cn(
            'flex items-center gap-3 px-3 py-2 rounded-md cursor-pointer transition-colors hover:bg-muted/50',
            depth > 0 && 'ml-4'
          )}
          onClick={() => {
            if (hasChildren) {
              toggleItem(item.id);
            } else {
              item.onClick?.();
            }
          }}
        >
          {item.icon && (
            <item.icon className="h-5 w-5 flex-shrink-0" />
          )}
          
          {!collapsed && (
            <>
              <span className="flex-1 truncate">{item.label}</span>
              
              {item.badge && (
                <span className="bg-accent text-white px-2 py-1 rounded-full text-xs">
                  {item.badge}
                </span>
              )}
              
              {hasChildren && (
                <ChevronRight
                  className={cn(
                    'h-4 w-4 transition-transform',
                    isExpanded && 'transform rotate-90'
                  )}
                />
              )}
            </>
          )}
        </div>
        
        {hasChildren && isExpanded && !collapsed && (
          <div className="ml-2 mt-1 space-y-1">
            {item.children!.map(child => renderItem(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className={cn(
        'bg-white border-r flex flex-col transition-all duration-300 ease-in-out',
        position === 'right' && 'border-l border-r-0',
        className
      )}
      style={{
        width: collapsed ? collapsedWidth : width
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        {!collapsed && (
          <h2 className="font-semibold truncate">Navigation</h2>
        )}
        
        <Button
          size="sm"
          variant="ghost"
          onClick={toggleSidebar}
          className={cn(
            'p-2',
            collapsed && 'mx-auto'
          )}
        >
          {collapsed ? (
            position === 'left' ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />
          ) : (
            position === 'left' ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Navigation Items */}
      <div className="flex-1 p-3 space-y-1 overflow-y-auto">
        {items.map(item => renderItem(item))}
      </div>

      {/* Footer */}
      <div className="p-3 border-t">
        {!collapsed && (
          <div className="text-xs text-muted-foreground text-center">
            AI Agent Dashboard
          </div>
        )}
      </div>
    </div>
  );
}