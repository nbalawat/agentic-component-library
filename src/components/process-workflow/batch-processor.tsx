import React, { useState, useMemo } from 'react';

export interface BatchItem {
  id: string;
  name: string;
  data: any;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'retrying' | 'skipped';
  startTime?: Date;
  endTime?: Date;
  duration?: number;
  progress?: number; // 0-100
  result?: any;
  error?: string;
  retryCount?: number;
  metadata?: Record<string, any>;
}

export interface BatchJob {
  id: string;
  name: string;
  description?: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'paused' | 'cancelled';
  items: BatchItem[];
  totalItems: number;
  processedItems: number;
  successfulItems: number;
  failedItems: number;
  skippedItems: number;
  startTime?: Date;
  endTime?: Date;
  estimatedTimeRemaining?: number;
  throughput?: number; // items per second
  batchSize: number;
  maxRetries: number;
  parallelism: number;
  settings: {
    continueOnError: boolean;
    timeoutPerItem: number; // seconds
    retryDelay: number; // seconds
  };
  processor: {
    type: 'llm_batch' | 'api_batch' | 'data_transform' | 'file_process' | 'custom';
    config: Record<string, any>;
  };
}

export interface BatchProcessorProps {
  job: BatchJob;
  onJobAction?: (action: 'start' | 'pause' | 'resume' | 'cancel' | 'retry') => void;
  onItemAction?: (itemId: string, action: 'retry' | 'skip' | 'inspect') => void;
  onSettingsChange?: (settings: Partial<BatchJob['settings']>) => void;
  showItemDetails?: boolean;
  showLogs?: boolean;
  refreshInterval?: number;
  className?: string;
}

const getStatusIcon = (status: BatchItem['status'] | BatchJob['status']) => {
  switch (status) {
    case 'pending':
      return '⏳';
    case 'processing':
    case 'running':
      return '⚙️';
    case 'completed':
      return '✅';
    case 'failed':
      return '❌';
    case 'retrying':
      return '🔄';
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

const getStatusColor = (status: BatchItem['status'] | BatchJob['status']) => {
  switch (status) {
    case 'pending':
      return 'text-yellow-600 bg-yellow-100';
    case 'processing':
    case 'running':
      return 'text-blue-600 bg-blue-100 animate-pulse';
    case 'completed':
      return 'text-green-600 bg-green-100';
    case 'failed':
      return 'text-red-600 bg-red-100';
    case 'retrying':
      return 'text-orange-600 bg-orange-100';
    case 'skipped':
      return 'text-gray-600 bg-gray-100';
    case 'paused':
      return 'text-yellow-600 bg-yellow-100';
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
  return `${hours}h ${minutes}m`;
};

const formatThroughput = (itemsPerSecond: number) => {
  if (itemsPerSecond < 1) return `${(itemsPerSecond * 60).toFixed(1)}/min`;
  return `${itemsPerSecond.toFixed(1)}/sec`;
};

export const BatchProcessor: React.FC<BatchProcessorProps> = ({
  job,
  onJobAction,
  onItemAction,
  onSettingsChange,
  showItemDetails = true,
  showLogs = false,
  refreshInterval = 5,
  className = ''
}) => {
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<BatchItem['status'] | 'all'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'status' | 'duration' | 'progress'>('name');
  const [showSettings, setShowSettings] = useState(false);

  const jobStats = useMemo(() => {
    const stats = {
      progress: (job.processedItems / job.totalItems) * 100,
      successRate: job.processedItems > 0 ? (job.successfulItems / job.processedItems) * 100 : 0,
      failureRate: job.processedItems > 0 ? (job.failedItems / job.processedItems) * 100 : 0,
      avgDuration: 0,
      estimatedCompletion: null as Date | null
    };

    const completedItems = job.items.filter(item => item.status === 'completed' && item.duration);
    if (completedItems.length > 0) {
      stats.avgDuration = completedItems.reduce((sum, item) => sum + (item.duration || 0), 0) / completedItems.length;
    }

    if (job.throughput && job.throughput > 0) {
      const remainingItems = job.totalItems - job.processedItems;
      const estimatedSeconds = remainingItems / job.throughput;
      stats.estimatedCompletion = new Date(Date.now() + estimatedSeconds * 1000);
    }

    return stats;
  }, [job]);

  const filteredItems = useMemo(() => {
    let filtered = job.items;
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(item => item.status === filterStatus);
    }

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'status':
          return a.status.localeCompare(b.status);
        case 'duration':
          return (b.duration || 0) - (a.duration || 0);
        case 'progress':
          return (b.progress || 0) - (a.progress || 0);
        default:
          return 0;
      }
    });

    return filtered;
  }, [job.items, filterStatus, sortBy]);

  const renderJobControls = () => {
    if (!onJobAction) return null;

    return (
      <div className="flex gap-2">
        {job.status === 'pending' && (
          <button
            onClick={() => onJobAction('start')}
            className="px-3 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          >
            ▶️ Start
          </button>
        )}
        
        {job.status === 'running' && (
          <>
            <button
              onClick={() => onJobAction('pause')}
              className="px-3 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
            >
              ⏸️ Pause
            </button>
            <button
              onClick={() => onJobAction('cancel')}
              className="px-3 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              ⛔ Cancel
            </button>
          </>
        )}
        
        {job.status === 'paused' && (
          <button
            onClick={() => onJobAction('resume')}
            className="px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            ▶️ Resume
          </button>
        )}
        
        {(job.status === 'failed' || job.status === 'cancelled') && (
          <button
            onClick={() => onJobAction('retry')}
            className="px-3 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
          >
            🔄 Retry Failed
          </button>
        )}
      </div>
    );
  };

  const renderItemActions = (item: BatchItem) => {
    if (!onItemAction) return null;

    const actions = [];

    if (item.status === 'failed') {
      actions.push(
        <button
          key="retry"
          onClick={() => onItemAction(item.id, 'retry')}
          className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          🔄
        </button>
      );
    }

    if (['pending', 'failed'].includes(item.status)) {
      actions.push(
        <button
          key="skip"
          onClick={() => onItemAction(item.id, 'skip')}
          className="px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600"
        >
          ⏭️
        </button>
      );
    }

    actions.push(
      <button
        key="inspect"
        onClick={() => onItemAction(item.id, 'inspect')}
        className="px-2 py-1 text-xs bg-purple-500 text-white rounded hover:bg-purple-600"
      >
        🔍
      </button>
    );

    return actions;
  };

  const renderItem = (item: BatchItem) => {
    const isSelected = selectedItemId === item.id;
    
    return (
      <div
        key={item.id}
        className={`border rounded-lg p-3 cursor-pointer transition-all ${
          getStatusColor(item.status)
        } ${isSelected ? 'ring-2 ring-blue-400' : ''} hover:bg-opacity-80`}
        onClick={() => setSelectedItemId(isSelected ? null : item.id)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(item.status)}`}>
              {getStatusIcon(item.status)}
            </span>
            
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-sm truncate">{item.name}</h4>
              <div className="flex items-center gap-4 text-xs text-gray-600 mt-1">
                {item.duration && (
                  <span>Duration: {formatDuration(item.duration)}</span>
                )}
                {item.retryCount && item.retryCount > 0 && (
                  <span>Retries: {item.retryCount}</span>
                )}
              </div>
            </div>

            {/* Progress bar */}
            {item.status === 'processing' && typeof item.progress === 'number' && (
              <div className="w-20">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
                <span className="text-xs text-gray-600">{item.progress}%</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {renderItemActions(item)}
            <span className="text-gray-400 text-xs">
              {isSelected ? '▼' : '▶'}
            </span>
          </div>
        </div>

        {/* Item details */}
        {isSelected && (
          <div className="mt-3 pt-3 border-t border-gray-300">
            {item.error && (
              <div className="text-sm text-red-600 bg-red-50 p-2 rounded mb-2">
                <strong>Error:</strong> {item.error}
              </div>
            )}

            {item.result && (
              <div className="mb-2">
                <h5 className="text-sm font-medium text-gray-700 mb-1">Result:</h5>
                <pre className="text-xs bg-gray-100 p-2 rounded overflow-x-auto max-h-32">
                  {typeof item.result === 'string' ? item.result : JSON.stringify(item.result, null, 2)}
                </pre>
              </div>
            )}

            {item.metadata && Object.keys(item.metadata).length > 0 && (
              <details>
                <summary className="text-sm font-medium text-gray-700 cursor-pointer">Metadata</summary>
                <pre className="text-xs bg-gray-100 p-2 rounded overflow-x-auto mt-1">
                  {JSON.stringify(item.metadata, null, 2)}
                </pre>
              </details>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`batch-processor ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold">{job.name}</h2>
          <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(job.status)}`}>
            {getStatusIcon(job.status)} {job.status}
          </span>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="px-3 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
          >
            ⚙️ Settings
          </button>
          {renderJobControls()}
        </div>
      </div>

      {/* Job description */}
      {job.description && (
        <p className="text-gray-600 mb-4">{job.description}</p>
      )}

      {/* Overall progress */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium">
            Progress: {job.processedItems} of {job.totalItems} items processed
          </span>
          <span className="text-sm text-gray-600">
            {jobStats.progress.toFixed(1)}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all duration-500 ${
              job.status === 'running' ? 'bg-blue-600' :
              job.status === 'completed' ? 'bg-green-600' :
              job.status === 'failed' ? 'bg-red-600' :
              'bg-gray-600'
            }`}
            style={{ width: `${jobStats.progress}%` }}
          />
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-green-50 p-3 rounded-lg">
          <div className="text-xs text-green-600 font-medium">Success</div>
          <div className="text-lg font-semibold text-green-900">{job.successfulItems}</div>
          <div className="text-xs text-green-600">{jobStats.successRate.toFixed(1)}%</div>
        </div>
        <div className="bg-red-50 p-3 rounded-lg">
          <div className="text-xs text-red-600 font-medium">Failed</div>
          <div className="text-lg font-semibold text-red-900">{job.failedItems}</div>
          <div className="text-xs text-red-600">{jobStats.failureRate.toFixed(1)}%</div>
        </div>
        <div className="bg-gray-50 p-3 rounded-lg">
          <div className="text-xs text-gray-600 font-medium">Skipped</div>
          <div className="text-lg font-semibold text-gray-900">{job.skippedItems}</div>
        </div>
        <div className="bg-blue-50 p-3 rounded-lg">
          <div className="text-xs text-blue-600 font-medium">Throughput</div>
          <div className="text-lg font-semibold text-blue-900">
            {job.throughput ? formatThroughput(job.throughput) : 'N/A'}
          </div>
        </div>
        <div className="bg-purple-50 p-3 rounded-lg">
          <div className="text-xs text-purple-600 font-medium">ETA</div>
          <div className="text-sm font-semibold text-purple-900">
            {jobStats.estimatedCompletion 
              ? jobStats.estimatedCompletion.toLocaleTimeString()
              : 'N/A'
            }
          </div>
        </div>
      </div>

      {/* Settings panel */}
      {showSettings && onSettingsChange && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg border">
          <h3 className="font-medium mb-3">Batch Settings</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Batch Size
              </label>
              <input
                type="number"
                value={job.batchSize}
                onChange={(e) => onSettingsChange({ batchSize: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                min="1"
                max="1000"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Parallelism
              </label>
              <input
                type="number"
                value={job.parallelism}
                onChange={(e) => onSettingsChange({ parallelism: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                min="1"
                max="20"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max Retries
              </label>
              <input
                type="number"
                value={job.maxRetries}
                onChange={(e) => onSettingsChange({ maxRetries: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                min="0"
                max="10"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Timeout (seconds)
              </label>
              <input
                type="number"
                value={job.settings.timeoutPerItem}
                onChange={(e) => onSettingsChange({ 
                  settings: { ...job.settings, timeoutPerItem: parseInt(e.target.value) }
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                min="1"
                max="3600"
              />
            </div>
          </div>
          
          <div className="flex items-center mt-3">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={job.settings.continueOnError}
                onChange={(e) => onSettingsChange({
                  settings: { ...job.settings, continueOnError: e.target.checked }
                })}
                className="mr-2"
              />
              <span className="text-sm text-gray-700">Continue processing on errors</span>
            </label>
          </div>
        </div>
      )}

      {/* Filters and controls */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-700">Filter:</span>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-3 py-1 border border-gray-300 rounded text-sm"
          >
            <option value="all">All ({job.items.length})</option>
            <option value="pending">Pending ({job.items.filter(i => i.status === 'pending').length})</option>
            <option value="processing">Processing ({job.items.filter(i => i.status === 'processing').length})</option>
            <option value="completed">Completed ({job.items.filter(i => i.status === 'completed').length})</option>
            <option value="failed">Failed ({job.items.filter(i => i.status === 'failed').length})</option>
            <option value="skipped">Skipped ({job.items.filter(i => i.status === 'skipped').length})</option>
          </select>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-700">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-1 border border-gray-300 rounded text-sm"
          >
            <option value="name">Name</option>
            <option value="status">Status</option>
            <option value="duration">Duration</option>
            <option value="progress">Progress</option>
          </select>
        </div>
      </div>

      {/* Items list */}
      {showItemDetails && (
        <div>
          <h3 className="font-medium text-gray-700 mb-3">
            Items ({filteredItems.length})
          </h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredItems.map(renderItem)}
          </div>
        </div>
      )}

      {/* Processor info */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-medium text-gray-700 mb-2">Processor Configuration</h3>
        <div className="text-sm space-y-1">
          <div><strong>Type:</strong> {job.processor.type}</div>
          <div><strong>Batch Size:</strong> {job.batchSize}</div>
          <div><strong>Parallelism:</strong> {job.parallelism}</div>
          <div><strong>Max Retries:</strong> {job.maxRetries}</div>
          {Object.keys(job.processor.config).length > 0 && (
            <details className="mt-2">
              <summary className="cursor-pointer font-medium">Processor Config</summary>
              <pre className="text-xs bg-gray-100 p-2 rounded overflow-x-auto mt-1">
                {JSON.stringify(job.processor.config, null, 2)}
              </pre>
            </details>
          )}
        </div>
      </div>
    </div>
  );
};

export default BatchProcessor;