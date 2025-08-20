interface QueueItem {
  id: string;
  title: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  eta?: string;
}

interface QueueIndicatorProps {
  items: QueueItem[];
  maxVisible?: number;
  showCount?: boolean;
  compact?: boolean;
  className?: string;
}

export function QueueIndicator({ 
  items, 
  maxVisible = 3,
  showCount = true,
  compact = false,
  className = '' 
}: QueueIndicatorProps) {
  const priorityConfig = {
    low: { color: 'text-gray-500', bg: 'bg-gray-100', icon: '⚪' },
    medium: { color: 'text-blue-500', bg: 'bg-blue-100', icon: '🟡' },
    high: { color: 'text-orange-500', bg: 'bg-orange-100', icon: '🟠' },
    urgent: { color: 'text-red-500', bg: 'bg-red-100', icon: '🔴' }
  };

  const visibleItems = items.slice(0, maxVisible);
  const remainingCount = Math.max(0, items.length - maxVisible);

  if (compact) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <div className="flex items-center gap-1 text-sm">
          <span>📋</span>
          <span className="font-medium">{items.length}</span>
          <span className="text-gray-500">queued</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {showCount && (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span>📋</span>
          <span>Queue ({items.length} items)</span>
        </div>
      )}

      <div className="space-y-1">
        {visibleItems.map((item, index) => {
          const config = item.priority ? priorityConfig[item.priority] : priorityConfig.medium;
          
          return (
            <div 
              key={item.id}
              className={`flex items-center gap-2 p-2 rounded ${config.bg} ${config.color}`}
            >
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <span className="text-xs">{config.icon}</span>
                <span className="text-xs font-medium truncate">{item.title}</span>
              </div>
              
              {item.eta && (
                <span className="text-xs opacity-75">{item.eta}</span>
              )}
              
              <span className="text-xs opacity-50">#{index + 1}</span>
            </div>
          );
        })}

        {remainingCount > 0 && (
          <div className="flex items-center justify-center p-2 text-xs text-gray-500 bg-gray-50 rounded">
            +{remainingCount} more items
          </div>
        )}
      </div>
    </div>
  );
}