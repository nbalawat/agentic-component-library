import React, { useState, useMemo } from 'react';

export interface ParallelTask {
  id: string;
  name: string;
  description?: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  startTime?: Date;
  endTime?: Date;
  duration?: number;
  progress?: number;
  result?: any;
  error?: string;
  dependencies?: string[];
  priority: 'low' | 'medium' | 'high' | 'critical';
  assignedWorker?: string;
  estimatedDuration?: number;
  resourceUsage?: {
    cpu?: number;
    memory?: number;
  };
  metadata?: Record<string, any>;
}

export interface ParallelGroup {
  id: string;
  name: string;
  description?: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  tasks: ParallelTask[];
  startTime?: Date;
  endTime?: Date;
  maxConcurrency: number;
  currentConcurrency: number;
  completionStrategy: 'all' | 'any' | 'majority' | 'custom';
  customCompletionCount?: number;
  failureStrategy: 'fail_fast' | 'continue' | 'custom';
  settings: {
    timeoutMs?: number;
    retryCount: number;
    retryDelayMs: number;
  };
}

export interface ParallelTasksProps {
  groups: ParallelGroup[];
  onTaskAction?: (groupId: string, taskId: string, action: 'start' | 'pause' | 'cancel' | 'retry') => void;
  onGroupAction?: (groupId: string, action: 'start' | 'pause' | 'cancel' | 'retry') => void;
  showResourceUsage?: boolean;
  showDependencyGraph?: boolean;
  maxWorkers?: number;
  currentWorkers?: number;
  className?: string;
}

const getStatusIcon = (status: ParallelTask['status'] | ParallelGroup['status']) => {
  switch (status) {
    case 'pending': return '⏳';
    case 'running': return '⚙️';
    case 'completed': return '✅';
    case 'failed': return '❌';
    case 'cancelled': return '⛔';
    default: return '○';
  }
};

const getStatusColor = (status: ParallelTask['status'] | ParallelGroup['status']) => {
  switch (status) {
    case 'pending': return 'text-yellow-600 bg-yellow-100 border-yellow-300';
    case 'running': return 'text-blue-600 bg-blue-100 border-blue-300 animate-pulse';
    case 'completed': return 'text-green-600 bg-green-100 border-green-300';
    case 'failed': return 'text-red-600 bg-red-100 border-red-300';
    case 'cancelled': return 'text-gray-600 bg-gray-100 border-gray-300';
    default: return 'text-gray-600 bg-gray-100 border-gray-300';
  }
};

const getPriorityColor = (priority: ParallelTask['priority']) => {
  switch (priority) {
    case 'critical': return 'bg-red-500 text-white';
    case 'high': return 'bg-orange-500 text-white';
    case 'medium': return 'bg-yellow-500 text-white';
    case 'low': return 'bg-blue-500 text-white';
    default: return 'bg-gray-500 text-white';
  }
};

const formatDuration = (seconds: number) => {
  if (seconds < 60) return `${seconds.toFixed(1)}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${(seconds % 60).toFixed(1)}s`;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
};

export const ParallelTasks: React.FC<ParallelTasksProps> = ({
  groups,
  onTaskAction,
  onGroupAction,
  showResourceUsage = true,
  showDependencyGraph = false,
  maxWorkers = 10,
  currentWorkers = 0,
  className = ''
}) => {
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'grid' | 'timeline'>('list');

  const overallStats = useMemo(() => {
    const allTasks = groups.flatMap(group => group.tasks);
    return {
      totalTasks: allTasks.length,
      runningTasks: allTasks.filter(t => t.status === 'running').length,
      completedTasks: allTasks.filter(t => t.status === 'completed').length,
      failedTasks: allTasks.filter(t => t.status === 'failed').length,
      pendingTasks: allTasks.filter(t => t.status === 'pending').length,
      totalGroups: groups.length,
      runningGroups: groups.filter(g => g.status === 'running').length,
      completedGroups: groups.filter(g => g.status === 'completed').length,
      totalConcurrency: groups.reduce((sum, group) => sum + group.currentConcurrency, 0),
      maxConcurrency: groups.reduce((sum, group) => sum + group.maxConcurrency, 0)
    };
  }, [groups]);

  const renderTaskActions = (groupId: string, task: ParallelTask) => {
    if (!onTaskAction) return null;

    const actions = [];

    if (task.status === 'pending') {
      actions.push(
        <button
          key="start"
          onClick={() => onTaskAction(groupId, task.id, 'start')}
          className="px-2 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600"
        >
          ▶️
        </button>
      );
    }

    if (task.status === 'running') {
      actions.push(
        <button
          key="pause"
          onClick={() => onTaskAction(groupId, task.id, 'pause')}
          className="px-2 py-1 text-xs bg-yellow-500 text-white rounded hover:bg-yellow-600"
        >
          ⏸️
        </button>
      );
    }

    if (['running', 'pending'].includes(task.status)) {
      actions.push(
        <button
          key="cancel"
          onClick={() => onTaskAction(groupId, task.id, 'cancel')}
          className="px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600"
        >
          ⛔
        </button>
      );
    }

    if (task.status === 'failed') {
      actions.push(
        <button
          key="retry"
          onClick={() => onTaskAction(groupId, task.id, 'retry')}
          className="px-2 py-1 text-xs bg-purple-500 text-white rounded hover:bg-purple-600"
        >
          🔄
        </button>
      );
    }

    return actions;
  };

  const renderGroupActions = (group: ParallelGroup) => {
    if (!onGroupAction) return null;

    return (
      <div className="flex gap-1">
        {group.status === 'pending' && (
          <button
            onClick={() => onGroupAction(group.id, 'start')}
            className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 text-sm"
          >
            ▶️ Start Group
          </button>
        )}
        
        {group.status === 'running' && (
          <>
            <button
              onClick={() => onGroupAction(group.id, 'pause')}
              className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600 text-sm"
            >
              ⏸️ Pause
            </button>
            <button
              onClick={() => onGroupAction(group.id, 'cancel')}
              className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
            >
              ⛔ Cancel
            </button>
          </>
        )}
        
        {(group.status === 'failed' || group.status === 'cancelled') && (
          <button
            onClick={() => onGroupAction(group.id, 'retry')}
            className="px-3 py-1 bg-purple-500 text-white rounded hover:bg-purple-600 text-sm"
          >
            🔄 Retry
          </button>
        )}
      </div>
    );
  };

  const renderTask = (groupId: string, task: ParallelTask) => {
    const isSelected = selectedTaskId === task.id;
    
    return (
      <div
        key={task.id}
        className={`border rounded-lg p-3 cursor-pointer transition-all ${
          getStatusColor(task.status)
        } ${isSelected ? 'ring-2 ring-blue-400' : ''} hover:shadow-sm`}
        onClick={() => setSelectedTaskId(isSelected ? null : task.id)}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-sm">{getStatusIcon(task.status)}</span>
            <span className={`px-2 py-1 rounded-full text-xs ${getPriorityColor(task.priority)}`}>
              {task.priority}
            </span>
            <h4 className="font-medium text-sm">{task.name}</h4>
          </div>
          
          <div className="flex items-center gap-1">
            {renderTaskActions(groupId, task)}
          </div>
        </div>

        <div className="text-xs text-gray-600 space-y-1">
          {task.assignedWorker && (
            <div>Worker: {task.assignedWorker}</div>
          )}
          {task.duration && (
            <div>Duration: {formatDuration(task.duration)}</div>
          )}
          {task.estimatedDuration && !task.duration && (
            <div>Est. Duration: {formatDuration(task.estimatedDuration)}</div>
          )}
          {task.dependencies && task.dependencies.length > 0 && (
            <div>Dependencies: {task.dependencies.join(', ')}</div>
          )}
        </div>

        {/* Progress bar */}
        {task.status === 'running' && typeof task.progress === 'number' && (
          <div className="mt-2">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${task.progress}%` }}
              />
            </div>
            <div className="text-xs text-gray-600 mt-1">{task.progress}%</div>
          </div>
        )}

        {/* Resource usage */}
        {showResourceUsage && task.resourceUsage && (
          <div className="mt-2 flex gap-4 text-xs text-gray-600">
            {task.resourceUsage.cpu !== undefined && (
              <span>CPU: {task.resourceUsage.cpu.toFixed(1)}%</span>
            )}
            {task.resourceUsage.memory !== undefined && (
              <span>RAM: {(task.resourceUsage.memory / 1024 / 1024).toFixed(1)}MB</span>
            )}
          </div>
        )}

        {/* Error message */}
        {task.error && (
          <div className="mt-2 text-xs text-red-600 bg-red-50 p-1 rounded">
            Error: {task.error}
          </div>
        )}

        {/* Expanded details */}
        {isSelected && (
          <div className="mt-3 pt-3 border-t border-gray-300">
            {task.description && (
              <p className="text-sm text-gray-700 mb-2">{task.description}</p>
            )}
            
            {task.result && (
              <div className="mb-2">
                <h5 className="text-sm font-medium text-gray-700 mb-1">Result:</h5>
                <pre className="text-xs bg-gray-100 p-2 rounded overflow-x-auto max-h-32">
                  {typeof task.result === 'string' ? task.result : JSON.stringify(task.result, null, 2)}
                </pre>
              </div>
            )}
            
            {task.metadata && Object.keys(task.metadata).length > 0 && (
              <details>
                <summary className="text-sm font-medium text-gray-700 cursor-pointer">Metadata</summary>
                <pre className="text-xs bg-gray-100 p-2 rounded overflow-x-auto mt-1">
                  {JSON.stringify(task.metadata, null, 2)}
                </pre>
              </details>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderGroup = (group: ParallelGroup) => {
    const isSelected = selectedGroupId === group.id;
    const groupStats = {
      completed: group.tasks.filter(t => t.status === 'completed').length,
      running: group.tasks.filter(t => t.status === 'running').length,
      failed: group.tasks.filter(t => t.status === 'failed').length,
      pending: group.tasks.filter(t => t.status === 'pending').length,
      progress: group.tasks.length > 0 ? 
        (group.tasks.filter(t => t.status === 'completed').length / group.tasks.length) * 100 : 0
    };

    return (
      <div key={group.id} className="border border-gray-200 rounded-lg p-4 mb-4">
        {/* Group header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSelectedGroupId(isSelected ? null : group.id)}
              className="text-gray-400 hover:text-gray-600"
            >
              {isSelected ? '▼' : '▶'}
            </button>
            <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(group.status)}`}>
              {getStatusIcon(group.status)} {group.status}
            </span>
            <div>
              <h3 className="font-semibold text-lg">{group.name}</h3>
              {group.description && (
                <p className="text-sm text-gray-600">{group.description}</p>
              )}
            </div>
          </div>
          
          {renderGroupActions(group)}
        </div>

        {/* Group stats */}
        <div className="flex items-center gap-6 text-sm mb-3">
          <span>Tasks: {group.tasks.length}</span>
          <span>Concurrency: {group.currentConcurrency}/{group.maxConcurrency}</span>
          <span>Strategy: {group.completionStrategy}</span>
          <span>Progress: {groupStats.progress.toFixed(1)}%</span>
        </div>

        {/* Group progress bar */}
        <div className="mb-3">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-500 ${
                group.status === 'running' ? 'bg-blue-600' :
                group.status === 'completed' ? 'bg-green-600' :
                group.status === 'failed' ? 'bg-red-600' :
                'bg-gray-600'
              }`}
              style={{ width: `${groupStats.progress}%` }}
            />
          </div>
        </div>

        {/* Task stats */}
        <div className="grid grid-cols-4 gap-4 mb-3">
          <div className="text-center">
            <div className="text-lg font-semibold text-green-600">{groupStats.completed}</div>
            <div className="text-xs text-gray-600">Completed</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-blue-600">{groupStats.running}</div>
            <div className="text-xs text-gray-600">Running</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-red-600">{groupStats.failed}</div>
            <div className="text-xs text-gray-600">Failed</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-yellow-600">{groupStats.pending}</div>
            <div className="text-xs text-gray-600">Pending</div>
          </div>
        </div>

        {/* Tasks (when expanded) */}
        {isSelected && (
          <div className="space-y-2">
            <h4 className="font-medium text-gray-700">Tasks ({group.tasks.length})</h4>
            <div className={`grid gap-2 ${
              viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'
            }`}>
              {group.tasks.map(task => renderTask(group.id, task))}
            </div>
          </div>
        )}

        {/* Group settings */}
        {isSelected && (
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-700 mb-2">Group Settings</h4>
            <div className="text-sm space-y-1">
              <div><strong>Max Concurrency:</strong> {group.maxConcurrency}</div>
              <div><strong>Completion Strategy:</strong> {group.completionStrategy}</div>
              {group.customCompletionCount && (
                <div><strong>Custom Completion Count:</strong> {group.customCompletionCount}</div>
              )}
              <div><strong>Failure Strategy:</strong> {group.failureStrategy}</div>
              <div><strong>Retry Count:</strong> {group.settings.retryCount}</div>
              <div><strong>Retry Delay:</strong> {group.settings.retryDelayMs}ms</div>
              {group.settings.timeoutMs && (
                <div><strong>Timeout:</strong> {group.settings.timeoutMs}ms</div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`parallel-tasks ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold">Parallel Tasks</h2>
          <p className="text-sm text-gray-600 mt-1">
            Managing {overallStats.totalTasks} tasks across {overallStats.totalGroups} groups
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          {/* View mode selector */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">View:</span>
            <select
              value={viewMode}
              onChange={(e) => setViewMode(e.target.value as any)}
              className="px-3 py-1 border border-gray-300 rounded text-sm"
            >
              <option value="list">List</option>
              <option value="grid">Grid</option>
              <option value="timeline">Timeline</option>
            </select>
          </div>
        </div>
      </div>

      {/* Overall statistics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-blue-50 p-3 rounded-lg">
          <div className="text-xs text-blue-600 font-medium">Running Tasks</div>
          <div className="text-lg font-semibold text-blue-900">{overallStats.runningTasks}</div>
        </div>
        <div className="bg-green-50 p-3 rounded-lg">
          <div className="text-xs text-green-600 font-medium">Completed</div>
          <div className="text-lg font-semibold text-green-900">{overallStats.completedTasks}</div>
        </div>
        <div className="bg-red-50 p-3 rounded-lg">
          <div className="text-xs text-red-600 font-medium">Failed</div>
          <div className="text-lg font-semibold text-red-900">{overallStats.failedTasks}</div>
        </div>
        <div className="bg-yellow-50 p-3 rounded-lg">
          <div className="text-xs text-yellow-600 font-medium">Pending</div>
          <div className="text-lg font-semibold text-yellow-900">{overallStats.pendingTasks}</div>
        </div>
        <div className="bg-purple-50 p-3 rounded-lg">
          <div className="text-xs text-purple-600 font-medium">Workers</div>
          <div className="text-lg font-semibold text-purple-900">{currentWorkers}/{maxWorkers}</div>
        </div>
      </div>

      {/* Concurrency overview */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-medium text-gray-700 mb-2">Concurrency Overview</h3>
        <div className="text-sm space-y-2">
          <div className="flex justify-between">
            <span>Total Concurrency Usage:</span>
            <span>{overallStats.totalConcurrency} / {overallStats.maxConcurrency}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ 
                width: `${overallStats.maxConcurrency > 0 ? (overallStats.totalConcurrency / overallStats.maxConcurrency) * 100 : 0}%` 
              }}
            />
          </div>
        </div>
      </div>

      {/* Groups */}
      <div className="space-y-4">
        {groups.map(renderGroup)}
      </div>

      {/* Empty state */}
      {groups.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No parallel task groups defined
        </div>
      )}
    </div>
  );
};

export default ParallelTasks;