import React, { useState, useEffect, useMemo } from 'react';

export interface ExecutionStep {
  id: string;
  workflowId: string;
  nodeId: string;
  name: string;
  type: 'start' | 'task' | 'decision' | 'parallel' | 'merge' | 'end';
  status: 'waiting' | 'running' | 'completed' | 'failed' | 'skipped' | 'paused';
  startTime?: Date;
  endTime?: Date;
  duration?: number; // in seconds
  progress?: number; // 0-100
  output?: any;
  error?: string;
  logs?: string[];
  resourceUsage?: {
    cpu?: number;
    memory?: number;
    tokens?: number;
  };
  dependencies?: string[];
  parallelGroup?: string;
}

export interface WorkflowExecution {
  id: string;
  workflowId: string;
  name: string;
  status: 'queued' | 'running' | 'completed' | 'failed' | 'paused' | 'cancelled';
  startTime?: Date;
  endTime?: Date;
  totalDuration?: number;
  steps: ExecutionStep[];
  currentStepId?: string;
  progress: number; // 0-100
  parallelBranches?: number;
  completedSteps: number;
  totalSteps: number;
  metadata?: Record<string, any>;
}

export interface WorkflowExecutorProps {
  execution: WorkflowExecution;
  onExecutionControl?: (action: 'pause' | 'resume' | 'cancel' | 'retry') => void;
  onStepAction?: (stepId: string, action: 'retry' | 'skip' | 'debug') => void;
  showLogs?: boolean;
  showResourceMetrics?: boolean;
  autoRefresh?: boolean;
  refreshInterval?: number; // in seconds
  maxLogLines?: number;
  className?: string;
}

const getStatusIcon = (status: ExecutionStep['status'] | WorkflowExecution['status']) => {
  switch (status) {
    case 'waiting':
      return '⏳';
    case 'running':
      return '▶️';
    case 'completed':
      return '✅';
    case 'failed':
      return '❌';
    case 'skipped':
      return '⏭️';
    case 'paused':
      return '⏸️';
    case 'cancelled':
      return '⛔';
    default:
      return '○';
  }
};

const getStatusColor = (status: ExecutionStep['status'] | WorkflowExecution['status']) => {
  switch (status) {
    case 'waiting':
      return 'text-yellow-600 bg-yellow-100';
    case 'running':
      return 'text-blue-600 bg-blue-100 animate-pulse';
    case 'completed':
      return 'text-green-600 bg-green-100';
    case 'failed':
      return 'text-red-600 bg-red-100';
    case 'skipped':
      return 'text-gray-600 bg-gray-100';
    case 'paused':
      return 'text-orange-600 bg-orange-100';
    case 'cancelled':
      return 'text-gray-600 bg-gray-100';
    default:
      return 'text-gray-600 bg-gray-100';
  }
};

const formatDuration = (seconds: number) => {
  if (seconds < 60) return `${seconds.toFixed(1)}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${(seconds % 60).toFixed(1)}s`;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${minutes}m ${(seconds % 60).toFixed(1)}s`;
};

const formatResourceUsage = (usage?: ExecutionStep['resourceUsage']) => {
  if (!usage) return null;
  
  const parts = [];
  if (usage.cpu !== undefined) parts.push(`CPU: ${usage.cpu.toFixed(1)}%`);
  if (usage.memory !== undefined) parts.push(`RAM: ${(usage.memory / 1024 / 1024).toFixed(1)}MB`);
  if (usage.tokens !== undefined) parts.push(`Tokens: ${usage.tokens}`);
  
  return parts.join(', ');
};

export const WorkflowExecutor: React.FC<WorkflowExecutorProps> = ({
  execution,
  onExecutionControl,
  onStepAction,
  showLogs = true,
  showResourceMetrics = true,
  autoRefresh = true,
  refreshInterval = 5,
  maxLogLines = 100,
  className = ''
}) => {
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);
  const [logFilter, setLogFilter] = useState('');
  const [showAllLogs, setShowAllLogs] = useState(false);

  const currentStep = useMemo(() => {
    if (execution.currentStepId) {
      return execution.steps.find(step => step.id === execution.currentStepId);
    }
    return execution.steps.find(step => step.status === 'running');
  }, [execution]);

  const executionStats = useMemo(() => {
    const stats = {
      totalSteps: execution.totalSteps,
      completedSteps: execution.completedSteps,
      failedSteps: execution.steps.filter(s => s.status === 'failed').length,
      skippedSteps: execution.steps.filter(s => s.status === 'skipped').length,
      runningSteps: execution.steps.filter(s => s.status === 'running').length,
      avgDuration: 0,
      totalResourceUsage: {
        cpu: 0,
        memory: 0,
        tokens: 0
      }
    };

    const completedSteps = execution.steps.filter(s => s.status === 'completed' && s.duration);
    if (completedSteps.length > 0) {
      stats.avgDuration = completedSteps.reduce((sum, step) => sum + (step.duration || 0), 0) / completedSteps.length;
    }

    execution.steps.forEach(step => {
      if (step.resourceUsage) {
        stats.totalResourceUsage.cpu += step.resourceUsage.cpu || 0;
        stats.totalResourceUsage.memory += step.resourceUsage.memory || 0;
        stats.totalResourceUsage.tokens += step.resourceUsage.tokens || 0;
      }
    });

    return stats;
  }, [execution]);

  const filteredLogs = useMemo(() => {
    if (!selectedStepId) return [];
    
    const step = execution.steps.find(s => s.id === selectedStepId);
    if (!step?.logs) return [];

    const logs = showAllLogs ? step.logs : step.logs.slice(-maxLogLines);
    
    if (!logFilter) return logs;
    
    return logs.filter(log => 
      log.toLowerCase().includes(logFilter.toLowerCase())
    );
  }, [selectedStepId, execution.steps, logFilter, showAllLogs, maxLogLines]);

  // Auto refresh effect
  useEffect(() => {
    if (!autoRefresh || execution.status === 'completed' || execution.status === 'failed') {
      return;
    }

    const interval = setInterval(() => {
      // This would trigger a refresh in a real implementation
      console.log('Auto-refreshing execution status...');
    }, refreshInterval * 1000);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, execution.status]);

  const renderExecutionControls = () => {
    if (!onExecutionControl) return null;

    return (
      <div className="flex gap-2">
        {execution.status === 'running' && (
          <>
            <button
              onClick={() => onExecutionControl('pause')}
              className="px-3 py-1 text-xs bg-yellow-500 text-white rounded hover:bg-yellow-600"
            >
              ⏸️ Pause
            </button>
            <button
              onClick={() => onExecutionControl('cancel')}
              className="px-3 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600"
            >
              ⛔ Cancel
            </button>
          </>
        )}
        
        {execution.status === 'paused' && (
          <button
            onClick={() => onExecutionControl('resume')}
            className="px-3 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600"
          >
            ▶️ Resume
          </button>
        )}
        
        {(execution.status === 'failed' || execution.status === 'cancelled') && (
          <button
            onClick={() => onExecutionControl('retry')}
            className="px-3 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            🔄 Retry
          </button>
        )}
      </div>
    );
  };

  const renderStepActions = (step: ExecutionStep) => {
    if (!onStepAction) return null;

    const actions = [];

    if (step.status === 'failed') {
      actions.push(
        <button
          key="retry"
          onClick={() => onStepAction(step.id, 'retry')}
          className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          🔄
        </button>
      );
    }

    if (['waiting', 'failed'].includes(step.status)) {
      actions.push(
        <button
          key="skip"
          onClick={() => onStepAction(step.id, 'skip')}
          className="px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600"
        >
          ⏭️
        </button>
      );
    }

    actions.push(
      <button
        key="debug"
        onClick={() => onStepAction(step.id, 'debug')}
        className="px-2 py-1 text-xs bg-purple-500 text-white rounded hover:bg-purple-600"
        title="Debug step"
      >
        🐛
      </button>
    );

    return actions;
  };

  const renderStep = (step: ExecutionStep) => {
    const isSelected = selectedStepId === step.id;
    const isCurrent = execution.currentStepId === step.id;
    
    return (
      <div
        key={step.id}
        className={`border rounded-lg p-3 mb-2 cursor-pointer transition-all ${
          isCurrent ? 'ring-2 ring-blue-500 bg-blue-50' : ''
        } ${isSelected ? 'bg-gray-50' : ''} hover:bg-gray-50`}
        onClick={() => setSelectedStepId(step.id)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1">
            <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(step.status)}`}>
              {getStatusIcon(step.status)} {step.status}
            </span>
            
            <div className="flex-1">
              <h3 className="font-medium text-sm">{step.name}</h3>
              <div className="flex items-center gap-4 text-xs text-gray-600 mt-1">
                <span>Type: {step.type}</span>
                {step.duration && (
                  <span>Duration: {formatDuration(step.duration)}</span>
                )}
                {step.parallelGroup && (
                  <span>Parallel Group: {step.parallelGroup}</span>
                )}
              </div>
            </div>

            {/* Progress bar for running steps */}
            {step.status === 'running' && typeof step.progress === 'number' && (
              <div className="w-24">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${step.progress}%` }}
                  />
                </div>
                <span className="text-xs text-gray-600">{step.progress}%</span>
              </div>
            )}

            {/* Resource usage */}
            {showResourceMetrics && step.resourceUsage && (
              <div className="text-xs text-gray-600">
                {formatResourceUsage(step.resourceUsage)}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {renderStepActions(step)}
            <span className="text-gray-400">
              {isSelected ? '▼' : '▶'}
            </span>
          </div>
        </div>

        {/* Step details */}
        {isSelected && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            {step.error && (
              <div className="text-sm text-red-600 bg-red-50 p-2 rounded mb-2">
                <strong>Error:</strong> {step.error}
              </div>
            )}

            {step.output && (
              <div className="mb-2">
                <h4 className="text-sm font-medium text-gray-700 mb-1">Output:</h4>
                <pre className="text-xs bg-gray-100 p-2 rounded overflow-x-auto max-h-32">
                  {typeof step.output === 'string' ? step.output : JSON.stringify(step.output, null, 2)}
                </pre>
              </div>
            )}

            {step.dependencies && step.dependencies.length > 0 && (
              <div className="text-sm text-gray-600 mb-2">
                <strong>Dependencies:</strong> {step.dependencies.join(', ')}
              </div>
            )}

            {showLogs && step.logs && step.logs.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium text-gray-700">
                    Logs ({step.logs.length} lines)
                  </h4>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Filter logs..."
                      value={logFilter}
                      onChange={(e) => setLogFilter(e.target.value)}
                      className="px-2 py-1 text-xs border border-gray-300 rounded w-32"
                    />
                    <label className="flex items-center text-xs text-gray-600">
                      <input
                        type="checkbox"
                        checked={showAllLogs}
                        onChange={(e) => setShowAllLogs(e.target.checked)}
                        className="mr-1"
                      />
                      Show all
                    </label>
                  </div>
                </div>
                <div className="text-xs bg-gray-900 text-green-400 p-2 rounded max-h-48 overflow-y-auto font-mono">
                  {filteredLogs.length > 0 ? (
                    filteredLogs.map((log, index) => (
                      <div key={index} className="mb-1">
                        {log}
                      </div>
                    ))
                  ) : (
                    <div className="text-gray-500">No logs match the filter</div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`workflow-executor ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            {execution.name}
            <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(execution.status)}`}>
              {getStatusIcon(execution.status)} {execution.status}
            </span>
          </h2>
          <div className="text-sm text-gray-600 mt-1">
            Execution ID: {execution.id}
          </div>
        </div>
        {renderExecutionControls()}
      </div>

      {/* Overall progress */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">
            Overall Progress: {execution.completedSteps} of {execution.totalSteps} steps
          </span>
          <span className="text-sm text-gray-600">
            {execution.progress.toFixed(1)}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all duration-500 ${
              execution.status === 'running' ? 'bg-blue-600' :
              execution.status === 'completed' ? 'bg-green-600' :
              execution.status === 'failed' ? 'bg-red-600' :
              'bg-gray-600'
            }`}
            style={{ width: `${execution.progress}%` }}
          />
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 p-3 rounded-lg">
          <div className="text-xs text-blue-600 font-medium">Running</div>
          <div className="text-lg font-semibold text-blue-900">{executionStats.runningSteps}</div>
        </div>
        <div className="bg-green-50 p-3 rounded-lg">
          <div className="text-xs text-green-600 font-medium">Completed</div>
          <div className="text-lg font-semibold text-green-900">{executionStats.completedSteps}</div>
        </div>
        <div className="bg-red-50 p-3 rounded-lg">
          <div className="text-xs text-red-600 font-medium">Failed</div>
          <div className="text-lg font-semibold text-red-900">{executionStats.failedSteps}</div>
        </div>
        <div className="bg-gray-50 p-3 rounded-lg">
          <div className="text-xs text-gray-600 font-medium">Avg Duration</div>
          <div className="text-lg font-semibold text-gray-900">
            {formatDuration(executionStats.avgDuration)}
          </div>
        </div>
      </div>

      {/* Current step highlight */}
      {currentStep && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="font-medium text-blue-900 mb-1">Currently Executing</h3>
          <div className="text-sm text-blue-800">
            {currentStep.name} ({currentStep.type})
          </div>
          {typeof currentStep.progress === 'number' && (
            <div className="mt-2">
              <div className="w-full bg-blue-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${currentStep.progress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Execution timeline */}
      <div className="mb-4">
        <h3 className="font-medium text-gray-700 mb-3">Execution Steps</h3>
        <div className="space-y-2">
          {execution.steps.map(renderStep)}
        </div>
      </div>

      {/* Execution metadata */}
      {execution.metadata && (
        <div className="mt-6">
          <details className="border border-gray-200 rounded-lg">
            <summary className="p-3 cursor-pointer font-medium text-gray-700 hover:bg-gray-50">
              Execution Metadata
            </summary>
            <div className="p-3 border-t border-gray-200">
              <pre className="text-xs bg-gray-100 p-2 rounded overflow-x-auto">
                {JSON.stringify(execution.metadata, null, 2)}
              </pre>
            </div>
          </details>
        </div>
      )}
    </div>
  );
};

export default WorkflowExecutor;