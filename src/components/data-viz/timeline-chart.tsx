interface TimelineEvent {
  id: string;
  timestamp: Date | string;
  title: string;
  description?: string;
  category?: string;
  status?: 'completed' | 'in-progress' | 'planned' | 'cancelled';
  value?: number;
  metadata?: any;
}

interface TimelineChartProps {
  events: TimelineEvent[];
  title?: string;
  height?: number;
  showValues?: boolean;
  groupBy?: 'day' | 'week' | 'month';
  className?: string;
}

export function TimelineChart({
  events,
  title,
  height = 300,
  showValues = false,
  groupBy = 'day',
  className = ''
}: TimelineChartProps) {
  const sortedEvents = [...events].sort((a, b) => {
    const dateA = new Date(a.timestamp);
    const dateB = new Date(b.timestamp);
    return dateA.getTime() - dateB.getTime();
  });

  const statusColors = {
    completed: '#10b981',
    'in-progress': '#3b82f6',
    planned: '#6b7280',
    cancelled: '#ef4444'
  };

  const categoryColors = [
    '#3b82f6', '#ef4444', '#10b981', '#f59e0b', 
    '#8b5cf6', '#06b6d4', '#84cc16', '#f97316'
  ];

  const getEventColor = (event: TimelineEvent) => {
    if (event.status) return statusColors[event.status];
    if (event.category) {
      const categories = [...new Set(events.map(e => e.category).filter(Boolean))];
      const index = categories.indexOf(event.category);
      return categoryColors[index % categoryColors.length];
    }
    return '#6b7280';
  };

  const formatDate = (date: Date) => {
    switch (groupBy) {
      case 'week':
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      case 'month':
        return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      default:
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  return (
    <div className={`bg-white border rounded-lg p-4 ${className}`}>
      {title && <h3 className="text-lg font-semibold mb-4">{title}</h3>}
      
      <div className="relative" style={{ height }}>
        {/* Timeline events */}
        <div className="space-y-4 overflow-y-auto" style={{ maxHeight: height - 40 }}>
          {sortedEvents.map((event, index) => {
            const isLeft = index % 2 === 0;
            const eventDate = new Date(event.timestamp);
            
            return (
              <div key={event.id} className={`flex items-center gap-4 ${isLeft ? '' : 'flex-row-reverse'}`}>
                {/* Content */}
                <div className={`flex-1 ${isLeft ? 'text-right pr-4' : 'text-left pl-4'}`}>
                  <div className={`inline-block p-3 rounded-lg border max-w-xs ${
                    isLeft ? 'mr-0 ml-auto' : 'ml-0 mr-auto'
                  }`} style={{ 
                    borderColor: getEventColor(event),
                    backgroundColor: `${getEventColor(event)}10`
                  }}>
                    <div className="font-medium text-sm">{event.title}</div>
                    {event.description && (
                      <div className="text-xs text-gray-600 mt-1">{event.description}</div>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <div className="text-xs text-gray-500">
                        {formatDate(eventDate)}
                      </div>
                      {event.category && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                          {event.category}
                        </span>
                      )}
                      {showValues && event.value !== undefined && (
                        <span className="text-xs font-medium">
                          {event.value}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Timeline dot */}
                <div className="flex flex-col items-center">
                  <div 
                    className="w-4 h-4 rounded-full border-2 border-white shadow-md z-10"
                    style={{ backgroundColor: getEventColor(event) }}
                  />
                  {index < sortedEvents.length - 1 && (
                    <div className="w-px h-8 bg-gray-300 mt-1" />
                  )}
                </div>

                {/* Spacer */}
                <div className="flex-1" />
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t">
          {Object.entries(statusColors).map(([status, color]) => {
            const hasStatus = events.some(e => e.status === status);
            if (!hasStatus) return null;
            
            return (
              <div key={status} className="flex items-center gap-1 text-xs">
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <span className="capitalize">{status.replace('-', ' ')}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}