import React, { useState, useMemo } from 'react';

export interface TimelineEvent {
  id: string;
  timestamp: Date;
  type: 'milestone' | 'task' | 'decision' | 'error' | 'warning' | 'info' | 'agent_action';
  title: string;
  description?: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'failed' | 'cancelled' | 'overdue';
  actor?: string; // Agent or system that performed the action
  duration?: number; // in seconds
  metadata?: Record<string, any>;
  relatedTaskId?: string;
  tags?: string[];
  impact?: 'low' | 'medium' | 'high' | 'critical';
  dependencies?: string[];
}

export interface TimelineMilestone {
  id: string;
  title: string;
  description?: string;
  targetDate: Date;
  actualDate?: Date;
  status: 'upcoming' | 'in_progress' | 'completed' | 'missed';
  progress?: number; // 0-100
  criticalPath?: boolean;
  dependencies?: string[];
}

export interface ProcessTimelineProps {
  events: TimelineEvent[];
  milestones?: TimelineMilestone[];
  onEventClick?: (event: TimelineEvent) => void;
  onMilestoneClick?: (milestone: TimelineMilestone) => void;
  startDate?: Date;
  endDate?: Date;
  zoomLevel?: 'hour' | 'day' | 'week' | 'month';
  showMilestones?: boolean;
  showEventTypes?: TimelineEvent['type'][];
  showLiveUpdates?: boolean;
  highlightCriticalPath?: boolean;
  groupBy?: 'none' | 'actor' | 'type' | 'day';
  className?: string;
}

const getEventIcon = (type: TimelineEvent['type']) => {
  switch (type) {
    case 'milestone':
      return '🏁';
    case 'task':
      return '⚡';
    case 'decision':
      return '❓';
    case 'error':
      return '❌';
    case 'warning':
      return '⚠️';
    case 'info':
      return 'ℹ️';
    case 'agent_action':
      return '🤖';
    default:
      return '○';
  }
};

const getEventColor = (type: TimelineEvent['type'], status: TimelineEvent['status']) => {
  if (status === 'failed' || status === 'cancelled') {
    return 'border-red-500 bg-red-50 text-red-700';
  }
  if (status === 'overdue') {
    return 'border-orange-500 bg-orange-50 text-orange-700';
  }
  if (status === 'in_progress') {
    return 'border-blue-500 bg-blue-50 text-blue-700 animate-pulse';
  }
  if (status === 'completed') {
    return 'border-green-500 bg-green-50 text-green-700';
  }

  switch (type) {
    case 'milestone':
      return 'border-purple-500 bg-purple-50 text-purple-700';
    case 'task':
      return 'border-blue-500 bg-blue-50 text-blue-700';
    case 'decision':
      return 'border-yellow-500 bg-yellow-50 text-yellow-700';
    case 'error':
      return 'border-red-500 bg-red-50 text-red-700';
    case 'warning':
      return 'border-orange-500 bg-orange-50 text-orange-700';
    case 'info':
      return 'border-gray-500 bg-gray-50 text-gray-700';
    case 'agent_action':
      return 'border-indigo-500 bg-indigo-50 text-indigo-700';
    default:
      return 'border-gray-500 bg-gray-50 text-gray-700';
  }
};

const getMilestoneColor = (status: TimelineMilestone['status']) => {
  switch (status) {
    case 'completed':
      return 'bg-green-500 border-green-600';
    case 'in_progress':
      return 'bg-blue-500 border-blue-600 animate-pulse';
    case 'missed':
      return 'bg-red-500 border-red-600';
    case 'upcoming':
      return 'bg-gray-300 border-gray-400';
    default:
      return 'bg-gray-300 border-gray-400';
  }
};

const formatTimelineDate = (date: Date, zoomLevel: ProcessTimelineProps['zoomLevel']) => {
  switch (zoomLevel) {
    case 'hour':
      return date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: false 
      });
    case 'day':
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit' 
      });
    case 'week':
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
    case 'month':
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        year: 'numeric' 
      });
    default:
      return date.toLocaleString();
  }
};

const formatDuration = (seconds: number) => {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
};

const getRelativeTime = (date: Date) => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  
  if (Math.abs(diffMins) < 1) return 'Now';
  if (diffMins > 0) {
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return `${Math.floor(diffMins / 1440)}d ago`;
  } else {
    if (Math.abs(diffMins) < 60) return `In ${Math.abs(diffMins)}m`;
    if (Math.abs(diffMins) < 1440) return `In ${Math.floor(Math.abs(diffMins) / 60)}h`;
    return `In ${Math.floor(Math.abs(diffMins) / 1440)}d`;
  }
};

export const ProcessTimeline: React.FC<ProcessTimelineProps> = ({
  events,
  milestones = [],
  onEventClick,
  onMilestoneClick,
  startDate,
  endDate,
  zoomLevel = 'day',
  showMilestones = true,
  showEventTypes = ['milestone', 'task', 'decision', 'error', 'warning', 'info', 'agent_action'],
  showLiveUpdates = true,
  highlightCriticalPath = false,
  groupBy: groupByProp = 'none',
  className = ''
}) => {
  const [selectedEvent, setSelectedEvent] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<'all' | '1h' | '24h' | '7d' | '30d'>('24h');
  const [groupBy, setGroupBy] = useState(groupByProp);

  const filteredEvents = useMemo(() => {
    let filtered = events.filter(event => showEventTypes.includes(event.type));
    
    // Apply time range filter
    const now = new Date();
    const cutoffTime = (() => {
      switch (timeRange) {
        case '1h': return new Date(now.getTime() - 60 * 60 * 1000);
        case '24h': return new Date(now.getTime() - 24 * 60 * 60 * 1000);
        case '7d': return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        case '30d': return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        default: return startDate || new Date(0);
      }
    })();
    
    filtered = filtered.filter(event => event.timestamp >= cutoffTime);
    
    if (endDate) {
      filtered = filtered.filter(event => event.timestamp <= endDate);
    }
    
    return filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }, [events, showEventTypes, timeRange, startDate, endDate]);

  const groupedEvents = useMemo(() => {
    if (groupBy === 'none') {
      return { 'Timeline': filteredEvents };
    }

    const grouped: Record<string, TimelineEvent[]> = {};
    
    filteredEvents.forEach(event => {
      let groupKey: string;
      
      switch (groupBy) {
        case 'actor':
          groupKey = event.actor || 'System';
          break;
        case 'type':
          groupKey = event.type.charAt(0).toUpperCase() + event.type.slice(1).replace('_', ' ');
          break;
        case 'day':
          groupKey = event.timestamp.toLocaleDateString('en-US', { 
            weekday: 'long',
            month: 'short', 
            day: 'numeric' 
          });
          break;
        default:
          groupKey = 'Timeline';
      }

      if (!grouped[groupKey]) {
        grouped[groupKey] = [];
      }
      grouped[groupKey].push(event);
    });

    return grouped;
  }, [filteredEvents, groupBy]);

  const visibleMilestones = useMemo(() => {
    if (!showMilestones) return [];
    
    return milestones.filter(milestone => {
      const milestoneDate = milestone.actualDate || milestone.targetDate;
      const now = new Date();
      const cutoffTime = (() => {
        switch (timeRange) {
          case '1h': return new Date(now.getTime() - 60 * 60 * 1000);
          case '24h': return new Date(now.getTime() - 24 * 60 * 60 * 1000);
          case '7d': return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          case '30d': return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          default: return startDate || new Date(0);
        }
      })();
      
      return milestoneDate >= cutoffTime && (!endDate || milestoneDate <= endDate);
    });
  }, [milestones, showMilestones, timeRange, startDate, endDate]);

  const renderEvent = (event: TimelineEvent) => {
    const isSelected = selectedEvent === event.id;
    const isLive = showLiveUpdates && event.status === 'in_progress';
    
    return (
      <div
        key={event.id}
        className={`relative pl-8 pb-6 cursor-pointer transition-all ${
          isSelected ? 'transform scale-105' : ''
        }`}
        onClick={() => {
          setSelectedEvent(event.id);
          onEventClick?.(event);
        }}
      >
        {/* Timeline dot */}
        <div className={`absolute left-0 top-1 w-4 h-4 rounded-full border-2 flex items-center justify-center
          ${getEventColor(event.type, event.status).split(' ').slice(0, 2).join(' ')}
          ${isLive ? 'animate-ping' : ''}
        `}>
          <span className="text-xs">{getEventIcon(event.type)}</span>
        </div>
        
        {/* Event content */}
        <div className={`border-l-2 border-gray-200 pl-6 ${isSelected ? 'bg-gray-50 p-2 rounded-r' : ''}`}>
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-medium text-sm">{event.title}</h3>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">
                {formatTimelineDate(event.timestamp, zoomLevel)}
              </span>
              <span className="text-xs text-gray-400">
                {getRelativeTime(event.timestamp)}
              </span>
            </div>
          </div>
          
          {event.description && (
            <p className="text-xs text-gray-600 mb-2">{event.description}</p>
          )}
          
          <div className="flex items-center gap-2 text-xs">
            {event.actor && (
              <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                {event.actor}
              </span>
            )}
            
            <span className={`px-2 py-1 rounded-full ${getEventColor(event.type, event.status)}`}>
              {event.status}
            </span>
            
            {event.duration && (
              <span className="text-gray-500">
                Duration: {formatDuration(event.duration)}
              </span>
            )}
            
            {event.impact && event.impact !== 'low' && (
              <span className={`px-2 py-1 rounded-full text-white text-xs ${
                event.impact === 'critical' ? 'bg-red-500' :
                event.impact === 'high' ? 'bg-orange-500' :
                'bg-yellow-500'
              }`}>
                {event.impact} impact
              </span>
            )}
          </div>
          
          {event.tags && event.tags.length > 0 && (
            <div className="flex gap-1 mt-2">
              {event.tags.map(tag => (
                <span key={tag} className="px-1 py-0.5 bg-gray-200 text-gray-600 rounded text-xs">
                  {tag}
                </span>
              ))}
            </div>
          )}
          
          {isSelected && event.metadata && (
            <details className="mt-2">
              <summary className="cursor-pointer text-xs text-gray-600 font-medium">
                Show Details
              </summary>
              <pre className="mt-1 text-xs bg-gray-100 p-2 rounded overflow-x-auto">
                {JSON.stringify(event.metadata, null, 2)}
              </pre>
            </details>
          )}
        </div>
      </div>
    );
  };

  const renderMilestone = (milestone: TimelineMilestone) => {
    const milestoneDate = milestone.actualDate || milestone.targetDate;
    const isOverdue = milestone.status === 'missed' || 
      (!milestone.actualDate && milestone.targetDate < new Date() && milestone.status !== 'completed');
    
    return (
      <div
        key={milestone.id}
        className={`relative pl-8 pb-6 cursor-pointer ${
          highlightCriticalPath && milestone.criticalPath ? 'bg-yellow-50 border-l-4 border-yellow-400' : ''
        }`}
        onClick={() => onMilestoneClick?.(milestone)}
      >
        {/* Milestone marker */}
        <div className={`absolute left-0 top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center
          ${getMilestoneColor(milestone.status)}
          ${milestone.status === 'in_progress' ? 'animate-pulse' : ''}
        `}>
          <span className="text-white text-xs">🏁</span>
        </div>
        
        {/* Milestone content */}
        <div className="border-l-2 border-gray-300 pl-6">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              {milestone.title}
              {milestone.criticalPath && highlightCriticalPath && (
                <span className="text-yellow-600 text-xs">Critical Path</span>
              )}
            </h3>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">
                {formatTimelineDate(milestoneDate, zoomLevel)}
              </span>
              {isOverdue && (
                <span className="text-xs text-red-600 font-medium">Overdue</span>
              )}
            </div>
          </div>
          
          {milestone.description && (
            <p className="text-xs text-gray-600 mb-2">{milestone.description}</p>
          )}
          
          {typeof milestone.progress === 'number' && milestone.status === 'in_progress' && (
            <div className="mb-2">
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span>Progress</span>
                <span>{milestone.progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${milestone.progress}%` }}
                />
              </div>
            </div>
          )}
          
          <span className={`inline-block px-2 py-1 rounded-full text-xs ${
            milestone.status === 'completed' ? 'bg-green-100 text-green-700' :
            milestone.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
            milestone.status === 'missed' ? 'bg-red-100 text-red-700' :
            'bg-gray-100 text-gray-700'
          }`}>
            {milestone.status.replace('_', ' ')}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className={`process-timeline ${className}`}>
      {/* Header with controls */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Process Timeline</h2>
        
        <div className="flex items-center gap-4">
          {/* Time range selector */}
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="px-3 py-1 border border-gray-300 rounded text-sm"
          >
            <option value="1h">Last Hour</option>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="all">All Time</option>
          </select>

          {/* Group by selector */}
          <select
            value={groupBy}
            onChange={(e) => setGroupBy(e.target.value as any)}
            className="px-3 py-1 border border-gray-300 rounded text-sm"
          >
            <option value="none">No Grouping</option>
            <option value="actor">Group by Actor</option>
            <option value="type">Group by Type</option>
            <option value="day">Group by Day</option>
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="flex gap-4 text-sm mb-6">
        <span className="px-2 py-1 bg-green-100 text-green-700 rounded">
          Completed: {filteredEvents.filter(e => e.status === 'completed').length}
        </span>
        <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">
          In Progress: {filteredEvents.filter(e => e.status === 'in_progress').length}
        </span>
        <span className="px-2 py-1 bg-red-100 text-red-700 rounded">
          Failed: {filteredEvents.filter(e => e.status === 'failed').length}
        </span>
        {visibleMilestones.length > 0 && (
          <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded">
            Milestones: {visibleMilestones.length}
          </span>
        )}
      </div>

      {/* Timeline content */}
      <div className="space-y-6">
        {/* Milestones */}
        {visibleMilestones.length > 0 && (
          <div>
            <h3 className="font-medium text-gray-700 mb-3 flex items-center gap-2">
              Milestones
              {highlightCriticalPath && (
                <span className="text-xs text-yellow-600">Critical Path Highlighted</span>
              )}
            </h3>
            <div className="space-y-0">
              {visibleMilestones.map(renderMilestone)}
            </div>
          </div>
        )}

        {/* Events */}
        {Object.entries(groupedEvents).map(([groupName, groupEvents]) => (
          <div key={groupName}>
            {groupBy !== 'none' && (
              <h3 className="font-medium text-gray-700 mb-3 pb-1 border-b border-gray-200">
                {groupName} ({groupEvents.length})
              </h3>
            )}
            <div className="space-y-0">
              {groupEvents.map(renderEvent)}
            </div>
          </div>
        ))}
      </div>

      {filteredEvents.length === 0 && visibleMilestones.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No events or milestones in the selected time range
        </div>
      )}
    </div>
  );
};

export default ProcessTimeline;