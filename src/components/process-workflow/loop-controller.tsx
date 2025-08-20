import React, { useState } from 'react';

export interface LoopIteration {
  index: number;
  data: any;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
  startTime?: Date;
  endTime?: Date;
  duration?: number;
  result?: any;
  error?: string;
}

export interface LoopController {
  id: string;
  name: string;
  type: 'for' | 'while' | 'do_while' | 'for_each' | 'parallel_for_each';
  status: 'pending' | 'running' | 'completed' | 'failed' | 'paused' | 'cancelled';
  condition?: {
    variable: string;
    operator: string;
    value: any;
  };
  iterationData?: any[];
  currentIteration: number;
  totalIterations: number;
  maxIterations?: number;
  iterations: LoopIteration[];
  breakCondition?: {
    variable: string;
    operator: string;
    value: any;
  };
  continueCondition?: {
    variable: string;
    operator: string;
    value: any;
  };
  settings: {
    maxConcurrency?: number; // for parallel loops
    timeoutPerIteration?: number;
    retryFailedIterations: boolean;
    breakOnFirstError: boolean;
    collectResults: boolean;
  };
  metadata?: Record<string, any>;
}

export interface LoopControllerProps {
  loops: LoopController[];
  onLoopAction?: (loopId: string, action: 'start' | 'pause' | 'resume' | 'cancel' | 'step' | 'break') => void;
  onIterationAction?: (loopId: string, iteration: number, action: 'retry' | 'skip') => void;
  showIterationDetails?: boolean;
  maxVisibleIterations?: number;
  className?: string;
}

const getLoopIcon = (type: LoopController['type']) => {
  switch (type) {
    case 'for': return '🔄';
    case 'while': return '⭕';
    case 'do_while': return '🔁';
    case 'for_each': return '📋';
    case 'parallel_for_each': return '🔀';
    default: return '○';
  }
};

const getStatusIcon = (status: LoopController['status'] | LoopIteration['status']) => {
  switch (status) {
    case 'pending': return '⏳';
    case 'running': return '▶️';
    case 'completed': return '✅';
    case 'failed': return '❌';
    case 'paused': return '⏸️';
    case 'cancelled': return '⛔';
    case 'skipped': return '⏭️';
    default: return '○';
  }
};

const getStatusColor = (status: LoopController['status'] | LoopIteration['status']) => {
  switch (status) {
    case 'pending': return 'text-yellow-600 bg-yellow-100 border-yellow-300';
    case 'running': return 'text-blue-600 bg-blue-100 border-blue-300 animate-pulse';
    case 'completed': return 'text-green-600 bg-green-100 border-green-300';
    case 'failed': return 'text-red-600 bg-red-100 border-red-300';
    case 'paused': return 'text-orange-600 bg-orange-100 border-orange-300';
    case 'cancelled': return 'text-gray-600 bg-gray-100 border-gray-300';
    case 'skipped': return 'text-gray-600 bg-gray-100 border-gray-300';
    default: return 'text-gray-600 bg-gray-100 border-gray-300';
  }
};

const formatDuration = (seconds: number) => {
  if (seconds < 60) return `${seconds.toFixed(1)}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${(seconds % 60).toFixed(1)}s`;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
};

export const LoopController: React.FC<LoopControllerProps> = ({
  loops,
  onLoopAction,
  onIterationAction,
  showIterationDetails = true,
  maxVisibleIterations = 10,
  className = ''
}) => {
  const [selectedLoopId, setSelectedLoopId] = useState<string | null>(null);
  const [selectedIteration, setSelectedIteration] = useState<number | null>(null);
  const [showAllIterations, setShowAllIterations] = useState<Record<string, boolean>>({});

  const renderLoopActions = (loop: LoopController) => {
    if (!onLoopAction) return null;

    return (
      <div className="flex gap-1">
        {loop.status === 'pending' && (
          <button
            onClick={() => onLoopAction(loop.id, 'start')}
            className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 text-sm"
          >
            ▶️ Start
          </button>
        )}
        
        {loop.status === 'running' && (
          <>
            <button
              onClick={() => onLoopAction(loop.id, 'pause')}
              className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600 text-sm"
            >
              ⏸️ Pause
            </button>
            <button
              onClick={() => onLoopAction(loop.id, 'step')}
              className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
            >
              👾 Step
            </button>
            <button
              onClick={() => onLoopAction(loop.id, 'break')}
              className="px-3 py-1 bg-orange-500 text-white rounded hover:bg-orange-600 text-sm"
            >
              ⏹️ Break
            </button>
            <button
              onClick={() => onLoopAction(loop.id, 'cancel')}
              className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
            >
              ⛔ Cancel
            </button>
          </>
        )}
        
        {loop.status === 'paused' && (
          <button
            onClick={() => onLoopAction(loop.id, 'resume')}
            className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 text-sm"
          >
            ▶️ Resume
          </button>
        )}
      </div>
    );
  };

  const renderIterationActions = (loopId: string, iteration: LoopIteration) => {
    if (!onIterationAction) return null;

    const actions = [];

    if (iteration.status === 'failed') {
      actions.push(
        <button
          key="retry"
          onClick={() => onIterationAction(loopId, iteration.index, 'retry')}
          className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          🔄
        </button>
      );
    }

    if (['pending', 'failed'].includes(iteration.status)) {
      actions.push(
        <button
          key="skip"
          onClick={() => onIterationAction(loopId, iteration.index, 'skip')}
          className="px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600"
        >
          ⏭️
        </button>
      );
    }

    return actions;
  };

  const renderIteration = (loopId: string, iteration: LoopIteration) => {
    const isSelected = selectedIteration === iteration.index;
    
    return (
      <div
        key={iteration.index}
        className={`border rounded p-2 cursor-pointer transition-all text-sm ${
          getStatusColor(iteration.status)
        } ${isSelected ? 'ring-2 ring-blue-400' : ''} hover:shadow-sm`}
        onClick={() => setSelectedIteration(isSelected ? null : iteration.index)}
      >
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <span className="text-xs">{getStatusIcon(iteration.status)}</span>
            <span className="font-medium">Iteration {iteration.index}</span>
          </div>
          
          <div className="flex items-center gap-1">
            {renderIterationActions(loopId, iteration)}
          </div>
        </div>

        <div className="text-xs text-gray-600 space-y-1">
          {iteration.duration && (
            <div>Duration: {formatDuration(iteration.duration)}</div>
          )}
        </div>

        {/* Iteration data preview */}
        {iteration.data !== undefined && (
          <div className="mt-1">
            <code className="text-xs bg-gray-100 px-1 py-0.5 rounded">
              {typeof iteration.data === 'object' 
                ? JSON.stringify(iteration.data).slice(0, 50) + (JSON.stringify(iteration.data).length > 50 ? '...' : '')
                : String(iteration.data).slice(0, 50)
              }
            </code>
          </div>
        )}

        {/* Error message */}
        {iteration.error && (
          <div className="mt-1 text-xs text-red-600 bg-red-50 p-1 rounded">
            Error: {iteration.error}
          </div>
        )}

        {/* Expanded details */}
        {isSelected && (
          <div className="mt-2 pt-2 border-t border-gray-300">
            {iteration.data !== undefined && (
              <div className="mb-2">
                <h5 className="text-xs font-medium text-gray-700 mb-1">Input Data:</h5>
                <pre className="text-xs bg-gray-100 p-2 rounded overflow-x-auto max-h-20">
                  {JSON.stringify(iteration.data, null, 2)}
                </pre>
              </div>
            )}
            
            {iteration.result !== undefined && (
              <div className="mb-2">
                <h5 className="text-xs font-medium text-gray-700 mb-1">Result:</h5>
                <pre className="text-xs bg-gray-100 p-2 rounded overflow-x-auto max-h-20">
                  {typeof iteration.result === 'string' 
                    ? iteration.result 
                    : JSON.stringify(iteration.result, null, 2)
                  }
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderLoop = (loop: LoopController) => {
    const isSelected = selectedLoopId === loop.id;
    const loopStats = {
      completed: loop.iterations.filter(i => i.status === 'completed').length,
      running: loop.iterations.filter(i => i.status === 'running').length,
      failed: loop.iterations.filter(i => i.status === 'failed').length,
      pending: loop.iterations.filter(i => i.status === 'pending').length,
      progress: loop.totalIterations > 0 ? (loop.currentIteration / loop.totalIterations) * 100 : 0
    };

    const showAll = showAllIterations[loop.id];
    const visibleIterations = showAll 
      ? loop.iterations 
      : loop.iterations.slice(0, maxVisibleIterations);

    return (
      <div key={loop.id} className="border border-gray-200 rounded-lg p-4 mb-4">
        {/* Loop header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSelectedLoopId(isSelected ? null : loop.id)}
              className="text-gray-400 hover:text-gray-600"
            >
              {isSelected ? '▼' : '▶'}
            </button>
            <span className="text-lg">{getLoopIcon(loop.type)}</span>
            <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(loop.status)}`}>
              {getStatusIcon(loop.status)} {loop.status}
            </span>
            <div>
              <h3 className="font-semibold text-lg">{loop.name}</h3>
              <p className="text-sm text-gray-600">Type: {loop.type.replace('_', ' ')}</p>
            </div>
          </div>
          
          {renderLoopActions(loop)}
        </div>

        {/* Loop progress */}
        <div className="mb-3">
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm font-medium">
              Progress: {loop.currentIteration} of {loop.totalIterations || '∞'} iterations
            </span>
            <span className="text-sm text-gray-600">
              {loopStats.progress.toFixed(1)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-500 ${
                loop.status === 'running' ? 'bg-blue-600' :
                loop.status === 'completed' ? 'bg-green-600' :
                loop.status === 'failed' ? 'bg-red-600' :
                'bg-gray-600'
              }`}
              style={{ width: `${Math.min(loopStats.progress, 100)}%` }}
            />
          </div>
        </div>

        {/* Loop condition */}
        {loop.condition && (
          <div className="mb-3 p-2 bg-blue-50 border border-blue-200 rounded">
            <div className="text-sm">
              <span className="font-medium">Condition:</span>{' '}
              <code className="bg-white px-2 py-1 rounded text-xs">
                {loop.condition.variable} {loop.condition.operator} {String(loop.condition.value)}
              </code>
            </div>
          </div>
        )}

        {/* Iteration stats */}
        <div className="grid grid-cols-4 gap-4 mb-3">
          <div className="text-center">
            <div className="text-lg font-semibold text-green-600">{loopStats.completed}</div>
            <div className="text-xs text-gray-600">Completed</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-blue-600">{loopStats.running}</div>
            <div className="text-xs text-gray-600">Running</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-red-600">{loopStats.failed}</div>
            <div className="text-xs text-gray-600">Failed</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-yellow-600">{loopStats.pending}</div>
            <div className="text-xs text-gray-600">Pending</div>
          </div>
        </div>

        {/* Iterations (when expanded) */}
        {isSelected && showIterationDetails && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-gray-700">Iterations ({loop.iterations.length})</h4>
              {loop.iterations.length > maxVisibleIterations && (
                <button
                  onClick={() => setShowAllIterations(prev => ({ ...prev, [loop.id]: !showAll }))}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  {showAll ? 'Show less' : `Show all ${loop.iterations.length}`}
                </button>
              )}
            </div>
            
            <div className="grid gap-2">
              {visibleIterations.map(iteration => renderIteration(loop.id, iteration))}
            </div>
            
            {!showAll && loop.iterations.length > maxVisibleIterations && (
              <div className="text-center text-sm text-gray-600">
                ... and {loop.iterations.length - maxVisibleIterations} more iterations
              </div>
            )}
          </div>
        )}

        {/* Loop settings */}
        {isSelected && (
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-700 mb-2">Loop Settings</h4>
            <div className="text-sm space-y-1">
              <div><strong>Type:</strong> {loop.type}</div>
              {loop.maxIterations && (
                <div><strong>Max Iterations:</strong> {loop.maxIterations}</div>
              )}
              {loop.settings.maxConcurrency && (
                <div><strong>Max Concurrency:</strong> {loop.settings.maxConcurrency}</div>
              )}
              {loop.settings.timeoutPerIteration && (
                <div><strong>Timeout per Iteration:</strong> {loop.settings.timeoutPerIteration}ms</div>
              )}
              <div><strong>Retry Failed:</strong> {loop.settings.retryFailedIterations ? 'Yes' : 'No'}</div>
              <div><strong>Break on Error:</strong> {loop.settings.breakOnFirstError ? 'Yes' : 'No'}</div>
              <div><strong>Collect Results:</strong> {loop.settings.collectResults ? 'Yes' : 'No'}</div>
              
              {/* Break/Continue conditions */}
              {loop.breakCondition && (
                <div>
                  <strong>Break Condition:</strong>{' '}
                  <code className="bg-white px-1 py-0.5 rounded text-xs">
                    {loop.breakCondition.variable} {loop.breakCondition.operator} {String(loop.breakCondition.value)}
                  </code>
                </div>
              )}
              {loop.continueCondition && (
                <div>
                  <strong>Continue Condition:</strong>{' '}
                  <code className="bg-white px-1 py-0.5 rounded text-xs">
                    {loop.continueCondition.variable} {loop.continueCondition.operator} {String(loop.continueCondition.value)}
                  </code>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  const overallStats = {
    totalLoops: loops.length,
    runningLoops: loops.filter(l => l.status === 'running').length,
    completedLoops: loops.filter(l => l.status === 'completed').length,
    failedLoops: loops.filter(l => l.status === 'failed').length,
    totalIterations: loops.reduce((sum, loop) => sum + loop.totalIterations, 0),
    completedIterations: loops.reduce((sum, loop) => 
      sum + loop.iterations.filter(i => i.status === 'completed').length, 0
    )
  };

  return (
    <div className={`loop-controller ${className}`}>
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">Loop Controller</h2>
        <p className="text-sm text-gray-600">
          Managing {overallStats.totalLoops} loops with {overallStats.totalIterations} total iterations
        </p>
      </div>

      {/* Overall statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 p-3 rounded-lg">
          <div className="text-xs text-blue-600 font-medium">Running Loops</div>
          <div className="text-lg font-semibold text-blue-900">{overallStats.runningLoops}</div>
        </div>
        <div className="bg-green-50 p-3 rounded-lg">
          <div className="text-xs text-green-600 font-medium">Completed</div>
          <div className="text-lg font-semibold text-green-900">{overallStats.completedLoops}</div>
        </div>
        <div className="bg-red-50 p-3 rounded-lg">
          <div className="text-xs text-red-600 font-medium">Failed</div>
          <div className="text-lg font-semibold text-red-900">{overallStats.failedLoops}</div>
        </div>
        <div className="bg-purple-50 p-3 rounded-lg">
          <div className="text-xs text-purple-600 font-medium">Iterations</div>
          <div className="text-lg font-semibold text-purple-900">
            {overallStats.completedIterations}/{overallStats.totalIterations}
          </div>
        </div>
      </div>

      {/* Loops */}
      <div className="space-y-4">
        {loops.map(renderLoop)}
      </div>

      {/* Empty state */}
      {loops.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No loop controllers defined
        </div>
      )}
    </div>
  );
};

export default LoopController;