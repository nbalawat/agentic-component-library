import React, { useState } from 'react';

export interface ErrorInstance {
  id: string;
  timestamp: Date;
  type: 'system' | 'user' | 'network' | 'validation' | 'timeout' | 'resource' | 'business_logic';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  stackTrace?: string;
  context?: Record<string, any>;
  source?: {
    component: string;
    function: string;
    line?: number;
  };
  resolved: boolean;
  resolvedAt?: Date;
  resolution?: string;
}

export interface RetryPolicy {
  enabled: boolean;
  maxAttempts: number;
  backoffStrategy: 'fixed' | 'exponential' | 'linear';
  baseDelayMs: number;
  maxDelayMs: number;
  retryableErrors: string[];
}

export interface ErrorHandler {
  id: string;
  name: string;
  description?: string;
  status: 'active' | 'inactive' | 'error';
  errorPattern: {
    types: ErrorInstance['type'][];
    severities: ErrorInstance['severity'][];
    messagePattern?: string;
    sourcePattern?: string;
  };
  retryPolicy: RetryPolicy;
  escalationRules: {
    afterAttempts: number;
    escalateTo: string[];
    notificationMethod: 'email' | 'slack' | 'webhook' | 'sms';
  }[];
  fallbackActions: {
    type: 'ignore' | 'default_value' | 'alternative_path' | 'graceful_degradation' | 'circuit_breaker';
    parameters?: Record<string, any>;
  }[];
  handledErrors: ErrorInstance[];
  metrics: {
    totalErrors: number;
    resolvedErrors: number;
    retriedErrors: number;
    escalatedErrors: number;
  };
}

export interface ErrorHandlerProps {
  handlers: ErrorHandler[];
  recentErrors: ErrorInstance[];
  onHandlerAction?: (handlerId: string, action: 'activate' | 'deactivate' | 'test' | 'reset') => void;
  onErrorAction?: (errorId: string, action: 'retry' | 'resolve' | 'escalate' | 'ignore') => void;
  onRetryPolicyUpdate?: (handlerId: string, policy: RetryPolicy) => void;
  showErrorDetails?: boolean;
  maxVisibleErrors?: number;
  className?: string;
}

const getErrorTypeIcon = (type: ErrorInstance['type']) => {
  switch (type) {
    case 'system': return '🖥️';
    case 'user': return '👤';
    case 'network': return '🌐';
    case 'validation': return '✅';
    case 'timeout': return '⏰';
    case 'resource': return '📊';
    case 'business_logic': return '💼';
    default: return '⚠️';
  }
};

const getSeverityColor = (severity: ErrorInstance['severity']) => {
  switch (severity) {
    case 'critical': return 'bg-red-600 text-white';
    case 'high': return 'bg-red-500 text-white';
    case 'medium': return 'bg-yellow-500 text-white';
    case 'low': return 'bg-blue-500 text-white';
    default: return 'bg-gray-500 text-white';
  }
};

const getHandlerStatusColor = (status: ErrorHandler['status']) => {
  switch (status) {
    case 'active': return 'text-green-600 bg-green-100 border-green-300';
    case 'inactive': return 'text-gray-600 bg-gray-100 border-gray-300';
    case 'error': return 'text-red-600 bg-red-100 border-red-300';
    default: return 'text-gray-600 bg-gray-100 border-gray-300';
  }
};

const formatTimestamp = (date: Date) => {
  return date.toLocaleString();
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

export const ErrorHandler: React.FC<ErrorHandlerProps> = ({
  handlers,
  recentErrors,
  onHandlerAction,
  onErrorAction,
  onRetryPolicyUpdate,
  showErrorDetails = true,
  maxVisibleErrors = 20,
  className = ''
}) => {
  const [selectedHandlerId, setSelectedHandlerId] = useState<string | null>(null);
  const [selectedErrorId, setSelectedErrorId] = useState<string | null>(null);
  const [showRetryPolicyEditor, setShowRetryPolicyEditor] = useState<string | null>(null);
  const [errorFilter, setErrorFilter] = useState<'all' | 'unresolved' | 'critical'>('all');

  const filteredErrors = recentErrors
    .filter(error => {
      switch (errorFilter) {
        case 'unresolved': return !error.resolved;
        case 'critical': return error.severity === 'critical';
        default: return true;
      }
    })
    .slice(0, maxVisibleErrors);

  const overallStats = {
    totalHandlers: handlers.length,
    activeHandlers: handlers.filter(h => h.status === 'active').length,
    totalErrors: handlers.reduce((sum, h) => sum + h.metrics.totalErrors, 0),
    resolvedErrors: handlers.reduce((sum, h) => sum + h.metrics.resolvedErrors, 0),
    criticalErrors: recentErrors.filter(e => e.severity === 'critical' && !e.resolved).length,
    resolutionRate: 0
  };
  
  if (overallStats.totalErrors > 0) {
    overallStats.resolutionRate = (overallStats.resolvedErrors / overallStats.totalErrors) * 100;
  }

  const renderRetryPolicyEditor = (handler: ErrorHandler) => {
    if (showRetryPolicyEditor !== handler.id) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <h3 className="text-lg font-semibold mb-4">Edit Retry Policy</h3>
          
          <div className="space-y-4">
            <div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  defaultChecked={handler.retryPolicy.enabled}
                  className="mr-2"
                />
                <span className="text-sm font-medium">Enable Retry Policy</span>
              </label>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max Attempts
              </label>
              <input
                type="number"
                defaultValue={handler.retryPolicy.maxAttempts}
                className="w-full px-3 py-2 border border-gray-300 rounded"
                min="1"
                max="10"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Backoff Strategy
              </label>
              <select 
                defaultValue={handler.retryPolicy.backoffStrategy}
                className="w-full px-3 py-2 border border-gray-300 rounded"
              >
                <option value="fixed">Fixed Delay</option>
                <option value="exponential">Exponential Backoff</option>
                <option value="linear">Linear Backoff</option>
              </select>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Base Delay (ms)
                </label>
                <input
                  type="number"
                  defaultValue={handler.retryPolicy.baseDelayMs}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  min="100"
                  max="60000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Delay (ms)
                </label>
                <input
                  type="number"
                  defaultValue={handler.retryPolicy.maxDelayMs}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  min="1000"
                  max="300000"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 justify-end mt-6">
            <button
              onClick={() => setShowRetryPolicyEditor(null)}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                // Save logic would go here
                setShowRetryPolicyEditor(null);
              }}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderErrorActions = (error: ErrorInstance) => {
    if (!onErrorAction) return null;

    const actions = [];

    if (!error.resolved) {
      actions.push(
        <button
          key="retry"
          onClick={() => onErrorAction(error.id, 'retry')}
          className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          🔄 Retry
        </button>
      );
      
      actions.push(
        <button
          key="resolve"
          onClick={() => onErrorAction(error.id, 'resolve')}
          className="px-2 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600"
        >
          ✅ Resolve
        </button>
      );
      
      actions.push(
        <button
          key="escalate"
          onClick={() => onErrorAction(error.id, 'escalate')}
          className="px-2 py-1 text-xs bg-orange-500 text-white rounded hover:bg-orange-600"
        >
          ⚠️ Escalate
        </button>
      );
      
      actions.push(
        <button
          key="ignore"
          onClick={() => onErrorAction(error.id, 'ignore')}
          className="px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600"
        >
          🙄 Ignore
        </button>
      );
    }

    return actions;
  };

  const renderHandlerActions = (handler: ErrorHandler) => {
    if (!onHandlerAction) return null;

    return (
      <div className="flex gap-1">
        {handler.status === 'inactive' && (
          <button
            onClick={() => onHandlerAction(handler.id, 'activate')}
            className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 text-sm"
          >
            ▶️ Activate
          </button>
        )}
        
        {handler.status === 'active' && (
          <button
            onClick={() => onHandlerAction(handler.id, 'deactivate')}
            className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600 text-sm"
          >
            ⏸️ Deactivate
          </button>
        )}
        
        <button
          onClick={() => onHandlerAction(handler.id, 'test')}
          className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
        >
          🧪 Test
        </button>
        
        <button
          onClick={() => onHandlerAction(handler.id, 'reset')}
          className="px-3 py-1 bg-purple-500 text-white rounded hover:bg-purple-600 text-sm"
        >
          🔄 Reset
        </button>
      </div>
    );
  };

  const renderError = (error: ErrorInstance) => {
    const isSelected = selectedErrorId === error.id;
    
    return (
      <div
        key={error.id}
        className={`border rounded-lg p-3 cursor-pointer transition-all ${
          error.resolved ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'
        } ${isSelected ? 'ring-2 ring-blue-400' : ''} hover:shadow-sm`}
        onClick={() => setSelectedErrorId(isSelected ? null : error.id)}
      >
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-start gap-3">
            <span className="text-lg">{getErrorTypeIcon(error.type)}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className={`px-2 py-1 rounded-full text-xs ${getSeverityColor(error.severity)}`}>
                  {error.severity.toUpperCase()}
                </span>
                <span className="text-xs text-gray-500">
                  {formatRelativeTime(error.timestamp)}
                </span>
                {error.resolved && (
                  <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">
                    ✅ Resolved
                  </span>
                )}
              </div>
              <h4 className="font-medium text-sm leading-tight">{error.message}</h4>
              {error.source && (
                <p className="text-xs text-gray-600 mt-1">
                  {error.source.component} → {error.source.function}
                  {error.source.line && `:${error.source.line}`}
                </p>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-1">
            {renderErrorActions(error)}
          </div>
        </div>

        {/* Expanded details */}
        {isSelected && (
          <div className="mt-3 pt-3 border-t border-gray-300">
            <div className="space-y-3">
              <div>
                <h5 className="text-sm font-medium text-gray-700 mb-1">Timestamp:</h5>
                <p className="text-sm">{formatTimestamp(error.timestamp)}</p>
              </div>
              
              {error.stackTrace && (
                <div>
                  <h5 className="text-sm font-medium text-gray-700 mb-1">Stack Trace:</h5>
                  <pre className="text-xs bg-gray-100 p-2 rounded overflow-x-auto max-h-32">
                    {error.stackTrace}
                  </pre>
                </div>
              )}
              
              {error.context && Object.keys(error.context).length > 0 && (
                <div>
                  <h5 className="text-sm font-medium text-gray-700 mb-1">Context:</h5>
                  <pre className="text-xs bg-gray-100 p-2 rounded overflow-x-auto max-h-32">
                    {JSON.stringify(error.context, null, 2)}
                  </pre>
                </div>
              )}
              
              {error.resolved && error.resolution && (
                <div>
                  <h5 className="text-sm font-medium text-gray-700 mb-1">Resolution:</h5>
                  <p className="text-sm">{error.resolution}</p>
                  {error.resolvedAt && (
                    <p className="text-xs text-gray-600 mt-1">
                      Resolved at: {formatTimestamp(error.resolvedAt)}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderHandler = (handler: ErrorHandler) => {
    const isSelected = selectedHandlerId === handler.id;
    
    return (
      <div key={handler.id} className="border border-gray-200 rounded-lg p-4 mb-4">
        {/* Handler header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSelectedHandlerId(isSelected ? null : handler.id)}
              className="text-gray-400 hover:text-gray-600"
            >
              {isSelected ? '▼' : '▶'}
            </button>
            <span className={`px-3 py-1 rounded-full text-sm ${getHandlerStatusColor(handler.status)}`}>
              {handler.status.toUpperCase()}
            </span>
            <div>
              <h3 className="font-semibold text-lg">{handler.name}</h3>
              {handler.description && (
                <p className="text-sm text-gray-600">{handler.description}</p>
              )}
            </div>
          </div>
          
          {renderHandlerActions(handler)}
        </div>

        {/* Handler metrics */}
        <div className="grid grid-cols-4 gap-4 mb-3">
          <div className="text-center">
            <div className="text-lg font-semibold text-gray-900">{handler.metrics.totalErrors}</div>
            <div className="text-xs text-gray-600">Total Errors</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-green-600">{handler.metrics.resolvedErrors}</div>
            <div className="text-xs text-gray-600">Resolved</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-blue-600">{handler.metrics.retriedErrors}</div>
            <div className="text-xs text-gray-600">Retried</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-orange-600">{handler.metrics.escalatedErrors}</div>
            <div className="text-xs text-gray-600">Escalated</div>
          </div>
        </div>

        {/* Handler details (when expanded) */}
        {isSelected && (
          <div className="space-y-4">
            {/* Error pattern */}
            <div className="p-3 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-700 mb-2">Error Pattern</h4>
              <div className="text-sm space-y-1">
                <div><strong>Types:</strong> {handler.errorPattern.types.join(', ')}</div>
                <div><strong>Severities:</strong> {handler.errorPattern.severities.join(', ')}</div>
                {handler.errorPattern.messagePattern && (
                  <div><strong>Message Pattern:</strong> <code className="bg-white px-1 py-0.5 rounded text-xs">{handler.errorPattern.messagePattern}</code></div>
                )}
                {handler.errorPattern.sourcePattern && (
                  <div><strong>Source Pattern:</strong> <code className="bg-white px-1 py-0.5 rounded text-xs">{handler.errorPattern.sourcePattern}</code></div>
                )}
              </div>
            </div>

            {/* Retry policy */}
            <div className="p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-700">Retry Policy</h4>
                <button
                  onClick={() => setShowRetryPolicyEditor(handler.id)}
                  className="text-blue-600 hover:text-blue-800 text-sm"
                >
                  ✏️ Edit
                </button>
              </div>
              <div className="text-sm space-y-1">
                <div><strong>Enabled:</strong> {handler.retryPolicy.enabled ? 'Yes' : 'No'}</div>
                <div><strong>Max Attempts:</strong> {handler.retryPolicy.maxAttempts}</div>
                <div><strong>Strategy:</strong> {handler.retryPolicy.backoffStrategy}</div>
                <div><strong>Base Delay:</strong> {handler.retryPolicy.baseDelayMs}ms</div>
                <div><strong>Max Delay:</strong> {handler.retryPolicy.maxDelayMs}ms</div>
              </div>
            </div>

            {/* Escalation rules */}
            {handler.escalationRules.length > 0 && (
              <div className="p-3 bg-yellow-50 rounded-lg">
                <h4 className="font-medium text-gray-700 mb-2">Escalation Rules</h4>
                <div className="space-y-2">
                  {handler.escalationRules.map((rule, index) => (
                    <div key={index} className="text-sm p-2 bg-white rounded border">
                      <div>After <strong>{rule.afterAttempts}</strong> attempts, escalate to: <strong>{rule.escalateTo.join(', ')}</strong></div>
                      <div className="text-xs text-gray-600">Method: {rule.notificationMethod}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Fallback actions */}
            {handler.fallbackActions.length > 0 && (
              <div className="p-3 bg-purple-50 rounded-lg">
                <h4 className="font-medium text-gray-700 mb-2">Fallback Actions</h4>
                <div className="space-y-1">
                  {handler.fallbackActions.map((action, index) => (
                    <div key={index} className="text-sm">
                      <strong>{action.type.replace('_', ' ')}</strong>
                      {action.parameters && Object.keys(action.parameters).length > 0 && (
                        <code className="ml-2 bg-white px-1 py-0.5 rounded text-xs">
                          {JSON.stringify(action.parameters)}
                        </code>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        
        {renderRetryPolicyEditor(handler)}
      </div>
    );
  };

  return (
    <div className={`error-handler ${className}`}>
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">Error Handler</h2>
        <p className="text-sm text-gray-600">
          Managing {overallStats.totalHandlers} error handlers with {overallStats.resolutionRate.toFixed(1)}% resolution rate
        </p>
      </div>

      {/* Overall statistics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-blue-50 p-3 rounded-lg">
          <div className="text-xs text-blue-600 font-medium">Active Handlers</div>
          <div className="text-lg font-semibold text-blue-900">{overallStats.activeHandlers}</div>
        </div>
        <div className="bg-gray-50 p-3 rounded-lg">
          <div className="text-xs text-gray-600 font-medium">Total Errors</div>
          <div className="text-lg font-semibold text-gray-900">{overallStats.totalErrors}</div>
        </div>
        <div className="bg-green-50 p-3 rounded-lg">
          <div className="text-xs text-green-600 font-medium">Resolved</div>
          <div className="text-lg font-semibold text-green-900">{overallStats.resolvedErrors}</div>
        </div>
        <div className="bg-red-50 p-3 rounded-lg">
          <div className="text-xs text-red-600 font-medium">Critical</div>
          <div className="text-lg font-semibold text-red-900">{overallStats.criticalErrors}</div>
        </div>
        <div className="bg-purple-50 p-3 rounded-lg">
          <div className="text-xs text-purple-600 font-medium">Resolution Rate</div>
          <div className="text-lg font-semibold text-purple-900">{overallStats.resolutionRate.toFixed(1)}%</div>
        </div>
      </div>

      {/* Error handlers */}
      <div className="mb-6">
        <h3 className="font-medium text-gray-700 mb-3">Error Handlers ({handlers.length})</h3>
        <div className="space-y-4">
          {handlers.map(renderHandler)}
        </div>
      </div>

      {/* Recent errors */}
      {showErrorDetails && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium text-gray-700">Recent Errors ({recentErrors.length})</h3>
            <select
              value={errorFilter}
              onChange={(e) => setErrorFilter(e.target.value as any)}
              className="px-3 py-1 border border-gray-300 rounded text-sm"
            >
              <option value="all">All Errors</option>
              <option value="unresolved">Unresolved Only</option>
              <option value="critical">Critical Only</option>
            </select>
          </div>
          
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredErrors.map(renderError)}
          </div>
          
          {filteredErrors.length === 0 && (
            <div className="text-center py-4 text-gray-500">
              No errors match the current filter
            </div>
          )}
        </div>
      )}

      {/* Empty states */}
      {handlers.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No error handlers configured
        </div>
      )}
    </div>
  );
};

export default ErrorHandler;