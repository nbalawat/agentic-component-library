import React, { useState } from 'react';
import { cn } from '../../ui/utils';

interface Tab {
  id: string;
  label: string;
  content: React.ReactNode;
  closable?: boolean;
  disabled?: boolean;
  badge?: string | number;
}

interface TabContainerProps {
  tabs: Tab[];
  activeTabId?: string;
  onTabChange?: (tabId: string) => void;
  onTabClose?: (tabId: string) => void;
  className?: string;
  variant?: 'default' | 'pills' | 'underline';
}

export const TabContainer: React.FC<TabContainerProps> = ({
  tabs,
  activeTabId,
  onTabChange,
  onTabClose,
  className,
  variant = 'default'
}) => {
  const [internalActiveTab, setInternalActiveTab] = useState(tabs[0]?.id || '');
  const currentActiveTab = activeTabId || internalActiveTab;

  const handleTabClick = (tabId: string, disabled?: boolean) => {
    if (disabled) return;
    if (activeTabId === undefined) {
      setInternalActiveTab(tabId);
    }
    onTabChange?.(tabId);
  };

  const handleTabClose = (tabId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onTabClose?.(tabId);
  };

  const activeTab = tabs.find(tab => tab.id === currentActiveTab);

  const getTabStyles = (isActive: boolean, disabled?: boolean) => {
    const baseStyles = "px-4 py-2 text-sm font-medium transition-colors cursor-pointer flex items-center space-x-2";
    
    if (variant === 'pills') {
      return cn(
        baseStyles,
        "rounded-full",
        isActive ? "bg-blue-100 text-blue-700" : "text-gray-600 hover:text-gray-800",
        disabled ? "opacity-50 cursor-not-allowed" : ""
      );
    }
    
    if (variant === 'underline') {
      return cn(
        baseStyles,
        "border-b-2",
        isActive ? "border-blue-500 text-blue-600" : "border-transparent text-gray-600 hover:text-gray-800",
        disabled ? "opacity-50 cursor-not-allowed" : ""
      );
    }
    
    return cn(
      baseStyles,
      "border-b-2 border-r border-l border-t rounded-t-md",
      isActive 
        ? "border-gray-300 border-b-white bg-white text-gray-800 -mb-px" 
        : "border-transparent text-gray-600 hover:text-gray-800",
      disabled ? "opacity-50 cursor-not-allowed" : ""
    );
  };

  return (
    <div className={cn("w-full", className)}>
      {/* Tab Headers */}
      <div className={cn(
        "flex",
        variant === 'default' ? "border-b border-gray-300" : "",
        variant === 'pills' ? "space-x-2 mb-4" : "",
        variant === 'underline' ? "space-x-6" : ""
      )}>
        {tabs.map(tab => {
          const isActive = tab.id === currentActiveTab;
          return (
            <div
              key={tab.id}
              onClick={() => handleTabClick(tab.id, tab.disabled)}
              className={getTabStyles(isActive, tab.disabled)}
            >
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-full">
                  {tab.badge}
                </span>
              )}
              {tab.closable && (
                <button
                  onClick={(e) => handleTabClose(tab.id, e)}
                  className="ml-2 text-gray-400 hover:text-gray-600 focus:outline-none"
                >
                  ×
                </button>
              )}
            </div>
          );
        })}
      </div>
      
      {/* Tab Content */}
      <div className={cn(
        "mt-4",
        variant === 'default' ? "border border-gray-300 border-t-0 rounded-b-md p-4 bg-white" : ""
      )}>
        {activeTab?.content || <div className="text-gray-500">No content available</div>}
      </div>
    </div>
  );
};