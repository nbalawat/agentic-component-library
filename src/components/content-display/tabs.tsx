import React, { useState, useEffect, useRef, useMemo } from 'react';
import { cn } from '../../ui/utils';
import { Button } from '../../ui/button';
import { X, ChevronLeft, ChevronRight, Plus, Settings } from 'lucide-react';

export interface TabItem {
  id: string;
  label: string;
  content: React.ReactNode;
  disabled?: boolean;
  closable?: boolean;
  icon?: React.ComponentType<any>;
  badge?: string | number;
  lazy?: boolean;
}

export interface TabsProps {
  tabs: TabItem[];
  defaultTab?: string;
  activeTab?: string;
  onTabChange?: (tabId: string) => void;
  onTabClose?: (tabId: string) => void;
  onTabAdd?: () => void;
  className?: string;
  variant?: 'default' | 'pills' | 'underline' | 'cards';
  orientation?: 'horizontal' | 'vertical';
  scrollable?: boolean;
  closable?: boolean;
  addable?: boolean;
  persistState?: boolean;
  stateKey?: string;
  maxTabs?: number;
  tabListClassName?: string;
  tabContentClassName?: string;
}

export function Tabs({
  tabs,
  defaultTab,
  activeTab: controlledActiveTab,
  onTabChange,
  onTabClose,
  onTabAdd,
  className,
  variant = 'default',
  orientation = 'horizontal',
  scrollable = false,
  closable = false,
  addable = false,
  persistState = false,
  stateKey = 'tabs-state',
  maxTabs = 10,
  tabListClassName,
  tabContentClassName
}: TabsProps) {
  const [internalActiveTab, setInternalActiveTab] = useState<string>(() => {
    if (controlledActiveTab) return controlledActiveTab;
    if (persistState && stateKey) {
      const saved = localStorage.getItem(stateKey);
      if (saved && tabs.find(tab => tab.id === saved)) {
        return saved;
      }
    }
    return defaultTab || tabs[0]?.id || '';
  });

  const [loadedTabs, setLoadedTabs] = useState<Set<string>>(new Set([internalActiveTab]));
  const [scrollPosition, setScrollPosition] = useState(0);
  const tabListRef = useRef<HTMLDivElement>(null);
  const isControlled = controlledActiveTab !== undefined;
  const activeTab = isControlled ? controlledActiveTab : internalActiveTab;

  // Handle tab change
  const handleTabChange = (tabId: string) => {
    const tab = tabs.find(t => t.id === tabId);
    if (!tab || tab.disabled) return;

    if (!isControlled) {
      setInternalActiveTab(tabId);
    }

    // Load tab content if lazy
    if (tab.lazy) {
      setLoadedTabs(prev => new Set([...prev, tabId]));
    }

    // Persist state
    if (persistState && stateKey) {
      localStorage.setItem(stateKey, tabId);
    }

    onTabChange?.(tabId);
  };

  // Handle tab close
  const handleTabClose = (tabId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    
    if (tabs.length <= 1) return;

    const tabIndex = tabs.findIndex(t => t.id === tabId);
    let newActiveTab = activeTab;

    // If closing the active tab, switch to another tab
    if (tabId === activeTab) {
      if (tabIndex > 0) {
        newActiveTab = tabs[tabIndex - 1].id;
      } else if (tabIndex < tabs.length - 1) {
        newActiveTab = tabs[tabIndex + 1].id;
      }
      
      handleTabChange(newActiveTab);
    }

    onTabClose?.(tabId);
  };

  // Handle tab add
  const handleTabAdd = () => {
    if (tabs.length >= maxTabs) return;
    onTabAdd?.();
  };

  // Scroll controls
  const canScrollLeft = scrollPosition > 0;
  const canScrollRight = useMemo(() => {
    if (!tabListRef.current) return false;
    const { scrollWidth, clientWidth } = tabListRef.current;
    return scrollPosition < scrollWidth - clientWidth;
  }, [scrollPosition, tabs.length]);

  const handleScroll = (direction: 'left' | 'right') => {
    if (!tabListRef.current) return;
    
    const scrollAmount = 200;
    const newPosition = direction === 'left' 
      ? Math.max(0, scrollPosition - scrollAmount)
      : scrollPosition + scrollAmount;
    
    tabListRef.current.scrollTo({ left: newPosition, behavior: 'smooth' });
    setScrollPosition(newPosition);
  };

  // Update scroll position on scroll
  const handleScrollUpdate = () => {
    if (tabListRef.current) {
      setScrollPosition(tabListRef.current.scrollLeft);
    }
  };

  // Load current tab content if lazy
  useEffect(() => {
    const currentTab = tabs.find(t => t.id === activeTab);
    if (currentTab?.lazy && !loadedTabs.has(activeTab)) {
      setLoadedTabs(prev => new Set([...prev, activeTab]));
    }
  }, [activeTab, tabs, loadedTabs]);

  const getTabVariantClasses = (isActive: boolean, disabled: boolean) => {
    const baseClasses = cn(
      'relative flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors',
      'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent',
      disabled && 'opacity-50 cursor-not-allowed'
    );

    switch (variant) {
      case 'pills':
        return cn(
          baseClasses,
          'rounded-full',
          isActive 
            ? 'bg-accent text-white' 
            : 'hover:bg-muted text-muted-foreground hover:text-foreground'
        );
      
      case 'underline':
        return cn(
          baseClasses,
          'border-b-2 rounded-none',
          isActive
            ? 'border-accent text-accent'
            : 'border-transparent hover:border-muted-foreground text-muted-foreground hover:text-foreground'
        );
      
      case 'cards':
        return cn(
          baseClasses,
          'border rounded-t-lg -mb-px',
          isActive
            ? 'bg-white border-border border-b-white text-foreground'
            : 'bg-muted border-transparent hover:bg-muted/80 text-muted-foreground hover:text-foreground'
        );
      
      default:
        return cn(
          baseClasses,
          'rounded-md',
          isActive
            ? 'bg-accent/10 text-accent'
            : 'hover:bg-muted text-muted-foreground hover:text-foreground'
        );
    }
  };

  const currentTab = tabs.find(tab => tab.id === activeTab);
  const shouldRenderContent = (tab: TabItem) => {
    if (!tab.lazy) return true;
    return loadedTabs.has(tab.id);
  };

  return (
    <div className={cn(
      'flex',
      orientation === 'vertical' ? 'flex-row' : 'flex-col',
      className
    )}>
      {/* Tab List */}
      <div className={cn(
        'relative',
        orientation === 'vertical' ? 'flex-col w-48' : 'flex-row',
        tabListClassName
      )}>
        {/* Scroll buttons */}
        {scrollable && orientation === 'horizontal' && (canScrollLeft || canScrollRight) && (
          <>
            <Button
              size="sm"
              variant="ghost"
              className="absolute left-0 z-10 h-full bg-white/80 backdrop-blur-sm"
              onClick={() => handleScroll('left')}
              disabled={!canScrollLeft}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="absolute right-0 z-10 h-full bg-white/80 backdrop-blur-sm"
              onClick={() => handleScroll('right')}
              disabled={!canScrollRight}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </>
        )}

        {/* Tab buttons container */}
        <div
          ref={tabListRef}
          className={cn(
            'flex',
            orientation === 'vertical' ? 'flex-col' : 'flex-row',
            scrollable && orientation === 'horizontal' && 'overflow-x-auto scrollbar-hide',
            scrollable && 'px-8',
            variant === 'underline' && 'border-b',
            variant === 'cards' && 'bg-muted p-1 rounded-lg'
          )}
          onScroll={handleScrollUpdate}
          role="tablist"
          aria-orientation={orientation}
        >
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab;
            
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                aria-controls={`tabpanel-${tab.id}`}
                tabIndex={isActive ? 0 : -1}
                disabled={tab.disabled}
                className={getTabVariantClasses(isActive, !!tab.disabled)}
                onClick={() => handleTabChange(tab.id)}
              >
                {/* Icon */}
                {tab.icon && (
                  <tab.icon className="h-4 w-4 flex-shrink-0" />
                )}
                
                {/* Label */}
                <span className="whitespace-nowrap">{tab.label}</span>
                
                {/* Badge */}
                {tab.badge && (
                  <span className={cn(
                    'ml-1 px-1.5 py-0.5 text-xs rounded-full',
                    isActive ? 'bg-white/20' : 'bg-accent text-white'
                  )}>
                    {tab.badge}
                  </span>
                )}
                
                {/* Close button */}
                {(closable || tab.closable) && tabs.length > 1 && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="p-0.5 ml-1 -mr-1 hover:bg-red-100 hover:text-red-600"
                    onClick={(e) => handleTabClose(tab.id, e)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                )}
              </button>
            );
          })}
          
          {/* Add tab button */}
          {addable && tabs.length < maxTabs && (
            <Button
              size="sm"
              variant="ghost"
              className="px-2 py-2 ml-1"
              onClick={handleTabAdd}
            >
              <Plus className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Tab Content */}
      <div className={cn(
        'flex-1',
        orientation === 'vertical' ? 'ml-4' : 'mt-4',
        tabContentClassName
      )}>
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          const shouldRender = shouldRenderContent(tab);
          
          return (
            <div
              key={tab.id}
              id={`tabpanel-${tab.id}`}
              role="tabpanel"
              aria-labelledby={`tab-${tab.id}`}
              className={cn(
                'outline-none',
                !isActive && 'hidden'
              )}
              tabIndex={0}
            >
              {shouldRender ? tab.content : (
                <div className="flex items-center justify-center p-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
                  <span className="ml-2">Loading...</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}