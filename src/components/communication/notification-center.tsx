import React, { useState, useEffect } from 'react';
import { cn } from '../../ui/utils';
import { Button } from '../../ui/button';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'agent-action' | 'agent-update' | 'system';
  category?: 'message' | 'task' | 'alert' | 'update' | 'reminder';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  timestamp: string;
  read?: boolean;
  actionable?: boolean;
  actions?: {
    id: string;
    label: string;
    variant?: 'primary' | 'secondary' | 'destructive';
    handler: () => void;
  }[];
  metadata?: {
    source?: string;
    agentId?: string;
    taskId?: string;
    url?: string;
  };
  dismissible?: boolean;
  persistent?: boolean;
  expiresAt?: string;
}

export interface NotificationCenterProps {
  notifications: Notification[];
  onNotificationRead?: (id: string) => void;
  onNotificationDismiss?: (id: string) => void;
  onMarkAllAsRead?: () => void;
  onClearAll?: () => void;
  onFilterChange?: (filters: NotificationFilters) => void;
  maxVisible?: number;
  groupByCategory?: boolean;
  showTimestamps?: boolean;
  compactMode?: boolean;
  position?: 'left' | 'right' | 'center';
  className?: string;
}

export interface NotificationFilters {
  types?: Notification['type'][];
  categories?: Notification['category'][];
  priorities?: Notification['priority'][];
  read?: boolean;
  timeRange?: 'today' | 'week' | 'month' | 'all';
}

export function NotificationCenter({
  notifications = [],
  onNotificationRead,
  onNotificationDismiss,
  onMarkAllAsRead,
  onClearAll,
  onFilterChange,
  maxVisible = 50,
  groupByCategory = false,
  showTimestamps = true,
  compactMode = false,
  position = 'right',
  className = ''
}: NotificationCenterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [filters, setFilters] = useState<NotificationFilters>({});
  const [searchQuery, setSearchQuery] = useState('');

  const unreadCount = notifications.filter(n => !n.read).length;
  const urgentCount = notifications.filter(n => n.priority === 'urgent' && !n.read).length;

  // Filter notifications based on current filters
  const filteredNotifications = notifications.filter(notification => {
    // Text search
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = 
        notification.title.toLowerCase().includes(searchLower) ||
        notification.message.toLowerCase().includes(searchLower);
      if (!matchesSearch) return false;
    }

    // Type filter
    if (filters.types && filters.types.length > 0) {
      if (!filters.types.includes(notification.type)) return false;
    }

    // Category filter
    if (filters.categories && filters.categories.length > 0) {
      if (!notification.category || !filters.categories.includes(notification.category)) return false;
    }

    // Priority filter
    if (filters.priorities && filters.priorities.length > 0) {
      if (!filters.priorities.includes(notification.priority)) return false;
    }

    // Read status filter
    if (filters.read !== undefined) {
      if (notification.read !== filters.read) return false;
    }

    // Time range filter
    if (filters.timeRange && filters.timeRange !== 'all') {
      const now = new Date();
      const notificationDate = new Date(notification.timestamp);
      const daysDiff = Math.floor((now.getTime() - notificationDate.getTime()) / (1000 * 60 * 60 * 24));

      switch (filters.timeRange) {
        case 'today':
          if (daysDiff > 0) return false;
          break;
        case 'week':
          if (daysDiff > 7) return false;
          break;
        case 'month':
          if (daysDiff > 30) return false;
          break;
      }
    }

    return true;
  }).slice(0, maxVisible);

  // Group notifications by category if enabled
  const groupedNotifications = groupByCategory
    ? filteredNotifications.reduce((groups, notification) => {
        const category = notification.category || 'other';
        if (!groups[category]) groups[category] = [];
        groups[category].push(notification);
        return groups;
      }, {} as Record<string, Notification[]>)
    : { all: filteredNotifications };

  const handleFilterChange = (newFilters: Partial<NotificationFilters>) => {
    const updatedFilters = { ...filters, ...newFilters };
    setFilters(updatedFilters);
    onFilterChange?.(updatedFilters);
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read) {
      onNotificationRead?.(notification.id);
    }
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'success': return '✅';
      case 'warning': return '⚠️';
      case 'error': return '❌';
      case 'agent-action': return '🤖';
      case 'system': return '⚙️';
      default: return 'ℹ️';
    }
  };

  const getNotificationColor = (type: Notification['type'], priority: Notification['priority']) => {
    const base = {
      'info': 'border-l-blue-500 bg-blue-50 dark:bg-blue-900/20',
      'success': 'border-l-green-500 bg-green-50 dark:bg-green-900/20',
      'warning': 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-900/20',
      'error': 'border-l-red-500 bg-red-50 dark:bg-red-900/20',
      'agent-action': 'border-l-purple-500 bg-purple-50 dark:bg-purple-900/20',
      'agent-update': 'border-l-purple-500 bg-purple-50 dark:bg-purple-900/20',
      'system': 'border-l-gray-500 bg-gray-50 dark:bg-gray-900/20'
    }[type];

    if (priority === 'urgent') {
      return base + ' ring-2 ring-red-200 dark:ring-red-800';
    }

    return base;
  };

  const formatRelativeTime = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffMs = now.getTime() - time.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return time.toLocaleDateString();
  };

  const positionClasses = {
    left: 'left-0',
    right: 'right-0',
    center: 'left-1/2 transform -translate-x-1/2'
  };

  return (
    <div className={cn('relative', className)}>
      {/* Notification Bell */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'relative p-2',
          unreadCount > 0 && 'text-blue-600 dark:text-blue-400'
        )}
      >
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-3.5-3.5M9 3.5C9 1.567 10.567 0 12.5 0S16 1.567 16 3.5c0 .843-.267 1.615-.71 2.25L21 12l-5.5 5.5L9 11.5c-.443-.635-.71-1.407-.71-2.25zm6 13.5V20a2 2 0 11-4 0v-3" />
        </svg>
        
        {unreadCount > 0 && (
          <span className={cn(
            'absolute -top-1 -right-1 h-5 w-5 rounded-full text-xs font-medium flex items-center justify-center text-white',
            urgentCount > 0 ? 'bg-red-500 animate-pulse' : 'bg-blue-500'
          )}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </Button>

      {/* Notification Panel */}
      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className={cn(
            'absolute top-full mt-2 w-96 max-h-[600px] bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 overflow-hidden',
            positionClasses[position]
          )}>
            {/* Header */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Notifications ({unreadCount} unread)
                </h3>
                <div className="flex items-center space-x-2">
                  {unreadCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={onMarkAllAsRead}
                      className="text-xs"
                    >
                      Mark all read
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onClearAll}
                    className="text-xs text-red-600 dark:text-red-400"
                  >
                    Clear all
                  </Button>
                </div>
              </div>

              {/* Search */}
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notifications..."
                className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              />

              {/* Filters */}
              <div className="flex flex-wrap gap-2 mt-3">
                <select
                  onChange={(e) => handleFilterChange({ 
                    types: e.target.value ? [e.target.value as Notification['type']] : undefined 
                  })}
                  className="text-xs border border-gray-200 dark:border-gray-700 rounded px-2 py-1 bg-white dark:bg-gray-800"
                >
                  <option value="">All types</option>
                  <option value="info">Info</option>
                  <option value="success">Success</option>
                  <option value="warning">Warning</option>
                  <option value="error">Error</option>
                  <option value="agent-action">Agent</option>
                  <option value="system">System</option>
                </select>

                <select
                  onChange={(e) => handleFilterChange({ 
                    priorities: e.target.value ? [e.target.value as Notification['priority']] : undefined 
                  })}
                  className="text-xs border border-gray-200 dark:border-gray-700 rounded px-2 py-1 bg-white dark:bg-gray-800"
                >
                  <option value="">All priorities</option>
                  <option value="urgent">Urgent</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>

                <select
                  onChange={(e) => handleFilterChange({ 
                    read: e.target.value === 'read' ? true : e.target.value === 'unread' ? false : undefined 
                  })}
                  className="text-xs border border-gray-200 dark:border-gray-700 rounded px-2 py-1 bg-white dark:bg-gray-800"
                >
                  <option value="">Read status</option>
                  <option value="unread">Unread</option>
                  <option value="read">Read</option>
                </select>
              </div>
            </div>

            {/* Notifications List */}
            <div className="max-h-96 overflow-y-auto">
              {Object.entries(groupedNotifications).map(([category, categoryNotifications]) => (
                <div key={category}>
                  {groupByCategory && category !== 'all' && categoryNotifications.length > 0 && (
                    <div className="px-4 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide bg-gray-50 dark:bg-gray-800">
                      {category}
                    </div>
                  )}
                  
                  {categoryNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      onClick={() => handleNotificationClick(notification)}
                      className={cn(
                        'border-l-4 p-4 cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-800',
                        getNotificationColor(notification.type, notification.priority),
                        !notification.read && 'bg-blue-50 dark:bg-blue-900/10',
                        compactMode && 'py-2'
                      )}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3 flex-1 min-w-0">
                          <span className="text-lg flex-shrink-0">
                            {getNotificationIcon(notification.type)}
                          </span>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between">
                              <h4 className={cn(
                                'font-medium text-gray-900 dark:text-white truncate',
                                compactMode ? 'text-sm' : 'text-base',
                                !notification.read && 'font-semibold'
                              )}>
                                {notification.title}
                              </h4>
                              
                              {showTimestamps && (
                                <span className="text-xs text-gray-500 dark:text-gray-400 ml-2 flex-shrink-0">
                                  {formatRelativeTime(notification.timestamp)}
                                </span>
                              )}
                            </div>
                            
                            <p className={cn(
                              'text-gray-600 dark:text-gray-300 mt-1',
                              compactMode ? 'text-xs line-clamp-1' : 'text-sm line-clamp-2'
                            )}>
                              {notification.message}
                            </p>

                            {/* Priority indicator */}
                            {notification.priority === 'urgent' && (
                              <div className="flex items-center space-x-1 mt-2">
                                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                                <span className="text-xs text-red-600 dark:text-red-400 font-medium">
                                  URGENT
                                </span>
                              </div>
                            )}

                            {/* Actions */}
                            {notification.actions && notification.actions.length > 0 && (
                              <div className="flex flex-wrap gap-2 mt-3">
                                {notification.actions.map((action) => (
                                  <Button
                                    key={action.id}
                                    size="sm"
                                    variant={action.variant === 'primary' ? 'default' : action.variant === 'destructive' ? 'secondary' : 'ghost'}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      action.handler();
                                    }}
                                    className="h-7 px-3 text-xs"
                                  >
                                    {action.label}
                                  </Button>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Dismiss button */}
                        {notification.dismissible !== false && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              onNotificationDismiss?.(notification.id);
                            }}
                            className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 ml-2"
                          >
                            ×
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ))}

              {filteredNotifications.length === 0 && (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                  {notifications.length === 0 ? (
                    <>
                      <div className="text-4xl mb-2">🔔</div>
                      <p>No notifications yet</p>
                    </>
                  ) : (
                    <>
                      <div className="text-4xl mb-2">🔍</div>
                      <p>No notifications match your filters</p>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            {filteredNotifications.length > 0 && (
              <div className="p-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
                  Showing {filteredNotifications.length} of {notifications.length} notifications
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}