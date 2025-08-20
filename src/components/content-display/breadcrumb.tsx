import React, { useState } from 'react';
import { cn } from '../../ui/utils';
import { Button } from '../../ui/button';
import { ChevronRight, Home, Zap, MoreHorizontal } from 'lucide-react';

export interface BreadcrumbItem {
  id: string;
  label: string;
  href?: string;
  onClick?: () => void;
  icon?: React.ComponentType<any>;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  separator?: React.ReactNode;
  maxItems?: number;
  className?: string;
  aiSuggestions?: BreadcrumbItem[];
  onAiSuggestion?: (item: BreadcrumbItem) => void;
  showHome?: boolean;
}

export function Breadcrumb({
  items,
  separator = <ChevronRight className="h-4 w-4 text-muted-foreground" />,
  maxItems = 5,
  className,
  aiSuggestions = [],
  onAiSuggestion,
  showHome = true
}: BreadcrumbProps) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  // Always show first item (usually home), last item (current), and collapse middle if needed
  const getDisplayItems = () => {
    if (items.length <= maxItems) {
      return items;
    }
    
    const first = items[0];
    const last = items[items.length - 1];
    const middle = items.slice(1, items.length - 1);
    
    if (middle.length <= maxItems - 2) {
      return items;
    }
    
    // Show collapsed version
    return [
      first,
      {
        id: 'collapsed',
        label: '...',
        onClick: () => {}
      },
      ...middle.slice(-(maxItems - 3)),
      last
    ];
  };

  const displayItems = getDisplayItems();

  return (
    <nav className={cn('flex items-center space-x-1', className)} aria-label="Breadcrumb">
      {showHome && (
        <>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => window.location.href = '/'}
            className="p-2"
          >
            <Home className="h-4 w-4" />
          </Button>
          {displayItems.length > 0 && (
            <span className="text-muted-foreground">{separator}</span>
          )}
        </>
      )}
      
      {displayItems.map((item, index) => {
        const isLast = index === displayItems.length - 1;
        const isCollapsed = item.id === 'collapsed';
        
        return (
          <React.Fragment key={item.id}>
            <div className="flex items-center">
              {isCollapsed ? (
                <Button
                  size="sm"
                  variant="ghost"
                  className="p-2 text-muted-foreground hover:text-foreground"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={item.onClick}
                  className={cn(
                    'px-2 py-1 text-sm transition-colors',
                    isLast 
                      ? 'text-foreground font-medium cursor-default hover:bg-transparent' 
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                  disabled={isLast}
                >
                  <div className="flex items-center gap-1">
                    {item.icon && <item.icon className="h-4 w-4" />}
                    <span>{item.label}</span>
                  </div>
                </Button>
              )}
            </div>
            
            {!isLast && (
              <span className="text-muted-foreground">{separator}</span>
            )}
          </React.Fragment>
        );
      })}
      
      {/* AI Suggestions */}
      {aiSuggestions.length > 0 && (
        <div className="relative">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowSuggestions(!showSuggestions)}
            className="p-2 ml-2 text-accent hover:bg-accent/10"
            title="AI Path Suggestions"
          >
            <Zap className="h-4 w-4" />
          </Button>
          
          {showSuggestions && (
            <div className="absolute top-full right-0 mt-1 bg-white border rounded-lg shadow-lg p-2 min-w-48 z-10">
              <div className="text-xs font-medium text-muted-foreground mb-2">
                AI Suggested Paths
              </div>
              <div className="space-y-1">
                {aiSuggestions.map((suggestion) => (
                  <button
                    key={suggestion.id}
                    onClick={() => {
                      onAiSuggestion?.(suggestion);
                      setShowSuggestions(false);
                    }}
                    className="w-full text-left px-2 py-1 text-sm hover:bg-muted/50 rounded flex items-center gap-2"
                  >
                    {suggestion.icon && <suggestion.icon className="h-3 w-3" />}
                    <span>{suggestion.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}