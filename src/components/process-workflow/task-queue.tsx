import React, { useState, useMemo } from 'react';

export interface QueueTask {
  id: string;
  title: string;
  description?: string;
  type: 'llm_call' | 'api_request' | 'data_processing' | 'file_operation' | 'workflow' | 'custom';
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'queued' | 'running' | 'completed' | 'failed' | 'paused' | 'cancelled';
  estimatedDuration?: number; // in seconds
  actualDuration?: number; // in seconds
  progress?: number; // 0-100
  queuedAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  error?: string;
  result?: any;
  dependencies?: string[];
  tags?: string[];
  assignedAgent?: string;
  retryCount?: number;
  maxRetries?: number;
  metadata?: Record<string, any>;
}

export interface TaskQueueProps {
  tasks: QueueTask[];
  onTaskAction?: (taskId: string, action: 'pause' | 'resume' | 'cancel' | 'retry' | 'prioritize') => void;
  onTaskSelect?: (task: QueueTask) => void;
  maxConcurrentTasks?: number;
  currentRunningTasks?: number;
  showCompletedTasks?: boolean;
  groupBy?: 'none' | 'priority' | 'status' | 'type' | 'agent';
  sortBy?: 'priority' | 'queuedAt' | 'estimatedDuration' | 'progress';
  filterBy?: {
    status?: QueueTask['status'][];
    priority?: QueueTask['priority'][];
    type?: QueueTask['type'][];
    agent?: string[];
  };
  className?: string;
}

const getPriorityIcon = (priority: QueueTask['priority']) => {
  switch (priority) {
    case 'critical':
      return '🔥';
    case 'high':
      return '⬆️';
    case 'medium':
      return '➡️';
    case 'low':
      return '⬇️';
    default:
      return '○';
  }
};

const getPriorityColor = (priority: QueueTask['priority']) => {
  switch (priority) {
    case 'critical':
      return 'text-red-600 bg-red-50 border-red-200';
    case 'high':
      return 'text-orange-600 bg-orange-50 border-orange-200';
    case 'medium':
      return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    case 'low':
      return 'text-blue-600 bg-blue-50 border-blue-200';
    default:
      return 'text-gray-600 bg-gray-50 border-gray-200';
  }
};

const getStatusIcon = (status: QueueTask['status']) => {
  switch (status) {
    case 'running':
      return '⚡';
    case 'completed':
      return '✅';
    case 'failed':
      return '❌';
    case 'paused':
      return '⏸️';
    case 'cancelled':
      return '⛔';
    case 'queued':
      return '⏳';
    default:
      return '○';
  }
};

const getStatusColor = (status: QueueTask['status']) => {
  switch (status) {
    case 'running':
      return 'text-blue-600 bg-blue-100';
    case 'completed':
      return 'text-green-600 bg-green-100';
    case 'failed':
      return 'text-red-600 bg-red-100';
    case 'paused':
      return 'text-yellow-600 bg-yellow-100';
    case 'cancelled':
      return 'text-gray-600 bg-gray-100';
    case 'queued':
      return 'text-purple-600 bg-purple-100';
    default:
      return 'text-gray-600 bg-gray-100';
  }
};

const getTypeIcon = (type: QueueTask['type']) => {
  switch (type) {
    case 'llm_call':
      return '🤖';
    case 'api_request':
      return '🌐';
    case 'data_processing':
      return '⚙️';
    case 'file_operation':
      return '📁';
    case 'workflow':
      return '🔄';
    case 'custom':
      return '⭐';
    default:
      return '○';
  }
};

const formatDuration = (seconds: number) => {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
};

const formatRelativeTime = (date: Date) => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
  return `${Math.floor(diffMins / 1440)}d ago`;
};

export const TaskQueue: React.FC<TaskQueueProps> = ({
  tasks,
  onTaskAction,
  onTaskSelect,
  maxConcurrentTasks = 5,
  currentRunningTasks = 0,
  showCompletedTasks = true,
  groupBy = 'none',
  sortBy = 'priority',
  filterBy,
  className = ''
}) => {
  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set());
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  const filteredTasks = useMemo(() => {
    let filtered = tasks;

    // Apply filters
    if (filterBy) {
      if (filterBy.status && filterBy.status.length > 0) {
        filtered = filtered.filter(task => filterBy.status!.includes(task.status));
      }
      if (filterBy.priority && filterBy.priority.length > 0) {
        filtered = filtered.filter(task => filterBy.priority!.includes(task.priority));
      }
      if (filterBy.type && filterBy.type.length > 0) {
        filtered = filtered.filter(task => filterBy.type!.includes(task.type));
      }
      if (filterBy.agent && filterBy.agent.length > 0) {
        filtered = filtered.filter(task => 
          task.assignedAgent && filterBy.agent!.includes(task.assignedAgent)
        );
      }
    }

    // Show/hide completed tasks
    if (!showCompletedTasks) {
      filtered = filtered.filter(task => task.status !== 'completed');
    }

    // Sort tasks
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'priority':
          const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case 'queuedAt':
          return b.queuedAt.getTime() - a.queuedAt.getTime();
        case 'estimatedDuration':
          return (a.estimatedDuration || 0) - (b.estimatedDuration || 0);
        case 'progress':
          return (b.progress || 0) - (a.progress || 0);
        default:
          return 0;
      }
    });

    return filtered;
  }, [tasks, filterBy, showCompletedTasks, sortBy]);

  const groupedTasks = useMemo(() => {
    if (groupBy === 'none') {
      return { 'All Tasks': filteredTasks };
    }

    const grouped: Record<string, QueueTask[]> = {};
    
    filteredTasks.forEach(task => {
      let groupKey: string;
      
      switch (groupBy) {
        case 'priority':
          groupKey = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);
          break;
        case 'status':
          groupKey = task.status.charAt(0).toUpperCase() + task.status.slice(1);
          break;
        case 'type':
          groupKey = task.type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
          break;
        case 'agent':
          groupKey = task.assignedAgent || 'Unassigned';
          break;
        default:
          groupKey = 'All Tasks';
      }

      if (!grouped[groupKey]) {
        grouped[groupKey] = [];
      }
      grouped[groupKey].push(task);
    });

    return grouped;
  }, [filteredTasks, groupBy]);

  const queueStats = useMemo(() => {
    const stats = {
      total: tasks.length,
      queued: tasks.filter(t => t.status === 'queued').length,
      running: tasks.filter(t => t.status === 'running').length,
      completed: tasks.filter(t => t.status === 'completed').length,
      failed: tasks.filter(t => t.status === 'failed').length,
      paused: tasks.filter(t => t.status === 'paused').length,
    };
    
    return stats;
  }, [tasks]);

  const toggleTaskExpansion = (taskId: string) => {
    setExpandedTasks(prev => {
      const newSet = new Set(prev);
      if (newSet.has(taskId)) {
        newSet.delete(taskId);
      } else {
        newSet.add(taskId);
      }
      return newSet;
    });
  };

  const renderTaskActions = (task: QueueTask) => {
    const actions = [];
    
    if (task.status === 'running' && onTaskAction) {
      actions.push(
        <button
          key="pause"
          onClick={() => onTaskAction(task.id, 'pause')}
          className="px-2 py-1 text-xs bg-yellow-500 text-white rounded hover:bg-yellow-600"
          title="Pause task"
        >
          ⏸️
        </button>
      );
    }
    
    if (task.status === 'paused' && onTaskAction) {
      actions.push(
        <button
          key="resume"
          onClick={() => onTaskAction(task.id, 'resume')}
          className="px-2 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600"
          title="Resume task"
        >
          ▶️
        </button>
      );
    }
    
    if (['queued', 'running', 'paused'].includes(task.status) && onTaskAction) {
      actions.push(
        <button
          key="cancel"
          onClick={() => onTaskAction(task.id, 'cancel')}
          className="px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600"
          title="Cancel task"
        >
          ⛔
        </button>
      );
    }
    
    if (task.status === 'failed' && onTaskAction) {
      const canRetry = !task.maxRetries || (task.retryCount || 0) < task.maxRetries;
      if (canRetry) {
        actions.push(
          <button
            key="retry"
            onClick={() => onTaskAction(task.id, 'retry')}
            className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
            title="Retry task"
          >
            🔄
          </button>
        );
      }
    }
    
    if (task.priority !== 'critical' && ['queued'].includes(task.status) && onTaskAction) {
      actions.push(
        <button
          key="prioritize"
          onClick={() => onTaskAction(task.id, 'prioritize')}
          className="px-2 py-1 text-xs bg-purple-500 text-white rounded hover:bg-purple-600"
          title="Increase priority"
        >
          ⬆️
        </button>
      );
    }

    return actions;
  };

  const renderTask = (task: QueueTask) => {
    const isExpanded = expandedTasks.has(task.id);
    
    return (
      <div
        key={task.id}
        className={`border rounded-lg p-3 mb-2 cursor-pointer transition-all ${
          getPriorityColor(task.priority)
        } hover:shadow-md`}
        onClick={() => onTaskSelect?.(task)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {/* Type and status indicators */}
            <div className="flex items-center gap-1">
              <span className="text-lg" title={`Type: ${task.type}`}>
                {getTypeIcon(task.type)}
              </span>
              <span 
                className={`px-2 py-1 rounded-full text-xs ${getStatusColor(task.status)}`}
                title={`Status: ${task.status}`}
              >
                {getStatusIcon(task.status)} {task.status}
              </span>
              <span className="text-lg" title={`Priority: ${task.priority}`}>
                {getPriorityIcon(task.priority)}
              </span>
            </div>

            {/* Task info */}
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-sm truncate">{task.title}</h3>
              <div className="flex items-center gap-4 text-xs text-gray-600 mt-1">
                <span>Queued {formatRelativeTime(task.queuedAt)}</span>
                {task.assignedAgent && (
                  <span>Agent: {task.assignedAgent}</span>
                )}
                {task.estimatedDuration && (
                  <span>Est: {formatDuration(task.estimatedDuration)}</span>
                )}
                {task.actualDuration && (
                  <span>Actual: {formatDuration(task.actualDuration)}</span>
                )}
              </div>
            </div>

            {/* Progress bar */}
            {typeof task.progress === 'number' && task.status === 'running' && (
              <div className="w-24">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${task.progress}%` }}
                  />
                </div>
                <span className="text-xs text-gray-600">{task.progress}%</span>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {renderTaskActions(task)}
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleTaskExpansion(task.id);
              }}
              className="p-1 text-gray-400 hover:text-gray-600"
            >
              {isExpanded ? '▼' : '▶'}
            </button>
          </div>
        </div>

        {/* Expanded details */}
        {isExpanded && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            {task.description && (
              <p className="text-sm text-gray-700 mb-2">{task.description}</p>
            )}
            
            {task.error && (
              <div className="text-sm text-red-600 bg-red-50 p-2 rounded mb-2">
                <strong>Error:</strong> {task.error}
              </div>
            )}
            
            {task.dependencies && task.dependencies.length > 0 && (
              <div className="text-sm text-gray-600 mb-2">
                <strong>Dependencies:</strong> {task.dependencies.join(', ')}
              </div>
            )}
            
            {task.tags && task.tags.length > 0 && (
              <div className="flex gap-1 mb-2">
                {task.tags.map(tag => (
                  <span key={tag} className="px-2 py-1 bg-gray-200 text-gray-700 rounded-full text-xs">
                    {tag}
                  </span>
                ))}
              </div>
            )}
            
            {task.metadata && (
              <details className="text-xs text-gray-600">
                <summary className="cursor-pointer font-medium">Metadata</summary>
                <pre className="mt-1 bg-gray-100 p-2 rounded overflow-x-auto">
                  {JSON.stringify(task.metadata, null, 2)}
                </pre>
              </details>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`task-queue ${className}`}>
      {/* Header with stats */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold">Task Queue</h2>
          <div className="text-sm text-gray-600">
            Running: {currentRunningTasks}/{maxConcurrentTasks}
          </div>
        </div>
        
        {/* Statistics */}
        <div className="flex gap-4 text-sm">
          <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded">
            Queued: {queueStats.queued}
          </span>
          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">
            Running: {queueStats.running}
          </span>
          <span className="px-2 py-1 bg-green-100 text-green-700 rounded">
            Completed: {queueStats.completed}
          </span>
          <span className="px-2 py-1 bg-red-100 text-red-700 rounded">
            Failed: {queueStats.failed}
          </span>
          {queueStats.paused > 0 && (
            <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded">
              Paused: {queueStats.paused}
            </span>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4 mb-4">
        <select
          value={groupBy}
          onChange={(e) => setSelectedFilter(e.target.value)}
          className="px-3 py-1 border border-gray-300 rounded text-sm"
        >
          <option value="none">No Grouping</option>
          <option value="priority">Group by Priority</option>
          <option value="status">Group by Status</option>
          <option value="type">Group by Type</option>
          <option value="agent">Group by Agent</option>
        </select>
      </div>

      {/* Task groups */}
      <div className="space-y-4">
        {Object.entries(groupedTasks).map(([groupName, groupTasks]) => (
          <div key={groupName}>
            {groupBy !== 'none' && (
              <h3 className="font-medium text-gray-700 mb-2 pb-1 border-b border-gray-200">
                {groupName} ({groupTasks.length})
              </h3>
            )}
            <div className="space-y-2">
              {groupTasks.map(renderTask)}
            </div>
          </div>
        ))}
      </div>

      {filteredTasks.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No tasks in queue
        </div>
      )}
    </div>
  );
};

export default TaskQueue;