import React, { useState } from 'react';
import { cn } from '../../ui/utils';

interface NavigationItem {
  id: string;
  label: string;
  icon?: string;
  href?: string;
  onClick?: () => void;
  children?: NavigationItem[];
  badge?: string | number;
  active?: boolean;
}

interface NavigationMenuProps {
  items: NavigationItem[];
  orientation?: 'horizontal' | 'vertical';
  collapsed?: boolean;
  className?: string;
  onItemClick?: (item: NavigationItem) => void;
}

export const NavigationMenu: React.FC<NavigationMenuProps> = ({
  items,
  orientation = 'vertical',
  collapsed = false,
  className,
  onItemClick
}) => {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const toggleExpanded = (itemId: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
  };

  const renderItem = (item: NavigationItem, depth = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.has(item.id);
    const isActive = item.active;

    return (
      <div key={item.id}>
        <button
          onClick={() => {
            if (hasChildren) {
              toggleExpanded(item.id);
            }
            if (item.onClick) {
              item.onClick();
            }
            onItemClick?.(item);
          }}
          className={cn(
            "w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors",
            orientation === 'horizontal' ? "inline-flex" : "flex",
            isActive ? "bg-blue-100 text-blue-700" : "text-gray-700 hover:bg-gray-100",
            collapsed && orientation === 'vertical' ? "px-2" : "",
            depth > 0 ? `ml-${depth * 4}` : ""
          )}
        >
          <div className="flex items-center space-x-2">
            {item.icon && (
              <span className="text-lg">{item.icon}</span>
            )}
            {!collapsed && (
              <span className={cn(orientation === 'horizontal' ? "ml-2" : "")}>
                {item.label}
              </span>
            )}
            {item.badge && !collapsed && (
              <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">
                {item.badge}
              </span>
            )}
          </div>
          {hasChildren && !collapsed && (
            <span className={cn(
              "transform transition-transform",
              isExpanded ? "rotate-90" : ""
            )}>
              ▶
            </span>
          )}
        </button>
        {hasChildren && isExpanded && !collapsed && (
          <div className={cn(
            "mt-1 space-y-1",
            orientation === 'vertical' ? "pl-4" : ""
          )}>
            {item.children?.map(child => renderItem(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <nav className={cn(
      "space-y-1",
      orientation === 'horizontal' ? "flex space-x-4 space-y-0" : "",
      className
    )}>
      {items.map(item => renderItem(item))}
    </nav>
  );
};