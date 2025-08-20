import React, { useState, useMemo } from 'react';

export interface WorkflowMetric {
  name: string;
  value: number;
  unit: string;
  change?: {
    value: number;
    direction: 'up' | 'down' | 'stable';
    period: string;
  };
  status: 'good' | 'warning' | 'critical';
}

export interface WorkflowPerformanceData {
  workflowId: string;
  workflowName: string;
  executions: {
    total: number;
    successful: number;
    failed: number;
    cancelled: number;
  };
  performance: {
    avgDuration: number;
    minDuration: number;
    maxDuration: number;
    p95Duration: number;
  };
  throughput: {
    execPerHour: number;
    execPerDay: number;
  };
  reliability: {
    successRate: number;
    failureRate: number;
    uptime: number;
  };
  resourceUsage: {
    avgCpu: number;
    avgMemory: number;
    avgTokens: number;
    cost: number;
  };
  trends: {
    timestamp: Date;
    executions: number;
    avgDuration: number;
    successRate: number;
  }[];
}

export interface WorkflowAnalyticsProps {
  workflows: WorkflowPerformanceData[];
  timeRange: '1h' | '24h' | '7d' | '30d';
  onTimeRangeChange?: (range: '1h' | '24h' | '7d' | '30d') => void;
  refreshInterval?: number;
  showCosts?: boolean;
  showResourceUsage?: boolean;
  className?: string;
}

const formatDuration = (seconds: number) => {
  if (seconds < 60) return `${seconds.toFixed(1)}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${(seconds % 60).toFixed(1)}s`;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
};

const formatNumber = (num: number, precision: number = 1) => {
  if (num >= 1e9) return `${(num / 1e9).toFixed(precision)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(precision)}M`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(precision)}K`;
  return num.toFixed(precision);
};

const getMetricStatusColor = (status: WorkflowMetric['status']) => {
  switch (status) {
    case 'good': return 'text-green-600 bg-green-100';
    case 'warning': return 'text-yellow-600 bg-yellow-100';
    case 'critical': return 'text-red-600 bg-red-100';
    default: return 'text-gray-600 bg-gray-100';
  }
};

const getTrendIcon = (direction: 'up' | 'down' | 'stable') => {
  switch (direction) {
    case 'up': return '↗️';
    case 'down': return '↘️';
    case 'stable': return '➡️';
    default: return '➡️';
  }
};

export const WorkflowAnalytics: React.FC<WorkflowAnalyticsProps> = ({
  workflows,
  timeRange,
  onTimeRangeChange,
  refreshInterval = 30,
  showCosts = true,
  showResourceUsage = true,
  className = ''
}) => {
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string | null>(null);
  const [selectedMetric, setSelectedMetric] = useState<'executions' | 'duration' | 'success_rate'>('executions');
  const [viewMode, setViewMode] = useState<'overview' | 'detailed' | 'trends'>('overview');

  const overallMetrics = useMemo(() => {
    const totals = workflows.reduce(
      (acc, workflow) => ({
        executions: acc.executions + workflow.executions.total,
        successful: acc.successful + workflow.executions.successful,
        failed: acc.failed + workflow.executions.failed,
        totalDuration: acc.totalDuration + (workflow.performance.avgDuration * workflow.executions.total),
        totalCost: acc.totalCost + workflow.resourceUsage.cost,
        totalTokens: acc.totalTokens + workflow.resourceUsage.avgTokens
      }),
      { executions: 0, successful: 0, failed: 0, totalDuration: 0, totalCost: 0, totalTokens: 0 }
    );

    const avgDuration = totals.executions > 0 ? totals.totalDuration / totals.executions : 0;
    const successRate = totals.executions > 0 ? (totals.successful / totals.executions) * 100 : 0;
    const failureRate = totals.executions > 0 ? (totals.failed / totals.executions) * 100 : 0;

    const metrics: WorkflowMetric[] = [
      {
        name: 'Total Executions',
        value: totals.executions,
        unit: 'runs',
        status: totals.executions > 0 ? 'good' : 'warning',
        change: { value: 15, direction: 'up', period: timeRange }
      },
      {
        name: 'Success Rate',
        value: successRate,
        unit: '%',
        status: successRate >= 95 ? 'good' : successRate >= 85 ? 'warning' : 'critical',
        change: { value: 2.3, direction: 'up', period: timeRange }
      },
      {
        name: 'Avg Duration',
        value: avgDuration,
        unit: 's',
        status: avgDuration < 30 ? 'good' : avgDuration < 60 ? 'warning' : 'critical',
        change: { value: 8.5, direction: 'down', period: timeRange }
      },
      {
        name: 'Failure Rate',
        value: failureRate,
        unit: '%',
        status: failureRate < 5 ? 'good' : failureRate < 15 ? 'warning' : 'critical',
        change: { value: 1.2, direction: 'down', period: timeRange }
      }
    ];

    if (showCosts) {
      metrics.push({
        name: 'Total Cost',
        value: totals.totalCost,
        unit: '$',
        status: totals.totalCost < 100 ? 'good' : totals.totalCost < 500 ? 'warning' : 'critical',
        change: { value: 12, direction: 'up', period: timeRange }
      });
    }

    return metrics;
  }, [workflows, timeRange, showCosts]);

  const topPerformers = useMemo(() => {
    return [...workflows]
      .sort((a, b) => b.reliability.successRate - a.reliability.successRate)
      .slice(0, 5);
  }, [workflows]);

  const bottomPerformers = useMemo(() => {
    return [...workflows]
      .sort((a, b) => a.reliability.successRate - b.reliability.successRate)
      .slice(0, 5);
  }, [workflows]);

  const renderMetricCard = (metric: WorkflowMetric) => {
    return (
      <div key={metric.name} className={`p-4 rounded-lg border ${getMetricStatusColor(metric.status)}`}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-medium text-sm">{metric.name}</h3>
          {metric.change && (
            <div className="flex items-center gap-1 text-xs">
              <span>{getTrendIcon(metric.change.direction)}</span>
              <span className={metric.change.direction === 'up' ? 'text-green-600' : 
                             metric.change.direction === 'down' ? 'text-red-600' : 'text-gray-600'}>
                {metric.change.value}%
              </span>
            </div>
          )}
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold">
            {metric.unit === '$' ? '$' : ''}
            {formatNumber(metric.value, metric.unit === '%' ? 1 : 0)}
            {metric.unit !== '$' && metric.unit !== 's' ? metric.unit : ''}
            {metric.unit === 's' ? formatDuration(metric.value).replace(/\..+/, '') : ''}
          </span>
        </div>
        {metric.change && (
          <p className="text-xs text-gray-600 mt-1">
            vs {metric.change.period}
          </p>
        )}
      </div>
    );
  };

  const renderWorkflowRow = (workflow: WorkflowPerformanceData) => {
    const isSelected = selectedWorkflowId === workflow.workflowId;
    
    return (
      <div
        key={workflow.workflowId}
        className={`border rounded-lg p-4 cursor-pointer transition-all ${
          isSelected ? 'ring-2 ring-blue-400 bg-blue-50' : 'bg-white'
        } hover:shadow-sm`}
        onClick={() => setSelectedWorkflowId(isSelected ? null : workflow.workflowId)}
      >
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-semibold text-lg">{workflow.workflowName}</h3>
            <p className="text-sm text-gray-600">ID: {workflow.workflowId}</p>
          </div>
          <div className="text-right">
            <div className={`px-3 py-1 rounded-full text-sm ${
              workflow.reliability.successRate >= 95 ? 'bg-green-100 text-green-700' :
              workflow.reliability.successRate >= 85 ? 'bg-yellow-100 text-yellow-700' :
              'bg-red-100 text-red-700'
            }`}>
              {workflow.reliability.successRate.toFixed(1)}% Success
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
          <div className="text-center">
            <div className="text-lg font-semibold text-blue-600">{workflow.executions.total}</div>
            <div className="text-xs text-gray-600">Total Runs</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-green-600">{workflow.executions.successful}</div>
            <div className="text-xs text-gray-600">Successful</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-purple-600">
              {formatDuration(workflow.performance.avgDuration)}
            </div>
            <div className="text-xs text-gray-600">Avg Duration</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-orange-600">
              {workflow.throughput.execPerHour.toFixed(1)}/hr
            </div>
            <div className="text-xs text-gray-600">Throughput</div>
          </div>
        </div>

        {/* Expanded details */}
        {isSelected && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Performance metrics */}
              <div>
                <h4 className="font-medium text-gray-700 mb-3">Performance Metrics</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Min Duration:</span>
                    <span>{formatDuration(workflow.performance.minDuration)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Max Duration:</span>
                    <span>{formatDuration(workflow.performance.maxDuration)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>95th Percentile:</span>
                    <span>{formatDuration(workflow.performance.p95Duration)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Executions/Day:</span>
                    <span>{workflow.throughput.execPerDay.toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Uptime:</span>
                    <span>{workflow.reliability.uptime.toFixed(1)}%</span>
                  </div>
                </div>
              </div>

              {/* Resource usage */}
              {showResourceUsage && (
                <div>
                  <h4 className="font-medium text-gray-700 mb-3">Resource Usage</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Avg CPU:</span>
                      <span>{workflow.resourceUsage.avgCpu.toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Avg Memory:</span>
                      <span>{(workflow.resourceUsage.avgMemory / 1024 / 1024).toFixed(0)}MB</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Avg Tokens:</span>
                      <span>{formatNumber(workflow.resourceUsage.avgTokens)}</span>
                    </div>
                    {showCosts && (
                      <div className="flex justify-between">
                        <span>Total Cost:</span>
                        <span>${workflow.resourceUsage.cost.toFixed(2)}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Simple trend chart */}
            {workflow.trends.length > 0 && (
              <div className="mt-6">
                <h4 className="font-medium text-gray-700 mb-3">Trend ({selectedMetric.replace('_', ' ')})</h4>
                <div className="h-20 flex items-end justify-between bg-gray-50 p-2 rounded">
                  {workflow.trends.slice(-10).map((point, index) => {
                    const value = selectedMetric === 'executions' ? point.executions :
                                  selectedMetric === 'duration' ? point.avgDuration :
                                  point.successRate;
                    const maxValue = Math.max(...workflow.trends.map(p => 
                      selectedMetric === 'executions' ? p.executions :
                      selectedMetric === 'duration' ? p.avgDuration :
                      p.successRate
                    ));
                    const height = maxValue > 0 ? (value / maxValue) * 60 : 0;
                    
                    return (
                      <div
                        key={index}
                        className="bg-blue-500 rounded-t w-2"
                        style={{ height: `${height}px` }}
                        title={`${point.timestamp.toLocaleString()}: ${value}`}
                      />
                    );
                  })}
                </div>
                <div className="flex justify-between mt-2">
                  <button
                    onClick={() => setSelectedMetric('executions')}
                    className={`px-2 py-1 text-xs rounded ${
                      selectedMetric === 'executions' ? 'bg-blue-500 text-white' : 'bg-gray-200'
                    }`}
                  >
                    Executions
                  </button>
                  <button
                    onClick={() => setSelectedMetric('duration')}
                    className={`px-2 py-1 text-xs rounded ${
                      selectedMetric === 'duration' ? 'bg-blue-500 text-white' : 'bg-gray-200'
                    }`}
                  >
                    Duration
                  </button>
                  <button
                    onClick={() => setSelectedMetric('success_rate')}
                    className={`px-2 py-1 text-xs rounded ${
                      selectedMetric === 'success_rate' ? 'bg-blue-500 text-white' : 'bg-gray-200'
                    }`}
                  >
                    Success Rate
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`workflow-analytics ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold">Workflow Analytics</h2>
          <p className="text-sm text-gray-600 mt-1">
            Performance insights for {workflows.length} workflows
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
              <option value="overview">Overview</option>
              <option value="detailed">Detailed</option>
              <option value="trends">Trends</option>
            </select>
          </div>
          
          {/* Time range selector */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Period:</span>
            <select
              value={timeRange}
              onChange={(e) => onTimeRangeChange?.(e.target.value as any)}
              className="px-3 py-1 border border-gray-300 rounded text-sm"
            >
              <option value="1h">Last Hour</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
          </div>
        </div>
      </div>

      {/* Overall metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        {overallMetrics.map(renderMetricCard)}
      </div>

      {/* Top and bottom performers */}
      {viewMode === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="p-4 bg-green-50 rounded-lg">
            <h3 className="font-medium text-green-800 mb-3">Top Performers</h3>
            <div className="space-y-2">
              {topPerformers.map(workflow => (
                <div key={workflow.workflowId} className="flex items-center justify-between">
                  <span className="text-sm truncate">{workflow.workflowName}</span>
                  <span className="text-sm font-medium text-green-700">
                    {workflow.reliability.successRate.toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="p-4 bg-red-50 rounded-lg">
            <h3 className="font-medium text-red-800 mb-3">Needs Attention</h3>
            <div className="space-y-2">
              {bottomPerformers.map(workflow => (
                <div key={workflow.workflowId} className="flex items-center justify-between">
                  <span className="text-sm truncate">{workflow.workflowName}</span>
                  <span className="text-sm font-medium text-red-700">
                    {workflow.reliability.successRate.toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Workflows list */}
      <div>
        <h3 className="font-medium text-gray-700 mb-3">
          All Workflows ({workflows.length})
        </h3>
        <div className="space-y-3">
          {workflows.map(renderWorkflowRow)}
        </div>
      </div>

      {/* Auto-refresh indicator */}
      {refreshInterval > 0 && (
        <div className="mt-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center gap-2 text-blue-700">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
            <span className="text-sm">Auto-refreshing every {refreshInterval} seconds</span>
          </div>
        </div>
      )}

      {/* Empty state */}
      {workflows.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No workflow data available for the selected time range
        </div>
      )}
    </div>
  );
};

export default WorkflowAnalytics;