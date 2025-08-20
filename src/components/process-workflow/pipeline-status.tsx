import React, { useMemo } from 'react';

export interface PipelineStage {
  id: string;
  name: string;
  description?: string;
  status: 'pending' | 'running' | 'success' | 'failure' | 'skipped' | 'cancelled' | 'blocked';
  startTime?: Date;
  endTime?: Date;
  duration?: number;
  dependencies?: string[];
  parallelGroup?: string;
  jobs?: PipelineJob[];
  artifacts?: PipelineArtifact[];
  logs?: string[];
  metadata?: Record<string, any>;
}

export interface PipelineJob {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'success' | 'failure' | 'skipped' | 'cancelled';
  startTime?: Date;
  endTime?: Date;
  duration?: number;
  exitCode?: number;
  command?: string;
  logs?: string[];
}

export interface PipelineArtifact {
  id: string;
  name: string;
  type: 'file' | 'image' | 'report' | 'package' | 'deployment';
  size?: number;
  url?: string;
  createdAt: Date;
}

export interface Pipeline {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'success' | 'failure' | 'cancelled';
  trigger: 'manual' | 'push' | 'schedule' | 'api' | 'webhook';
  branch?: string;
  commit?: string;
  author?: string;
  startTime?: Date;
  endTime?: Date;
  totalDuration?: number;
  stages: PipelineStage[];
  environment?: string;
}

export interface PipelineStatusProps {
  pipeline: Pipeline;
  onStageAction?: (stageId: string, action: 'retry' | 'skip' | 'cancel' | 'approve') => void;
  onJobAction?: (stageId: string, jobId: string, action: 'retry' | 'cancel' | 'logs') => void;
  showJobs?: boolean;
  showArtifacts?: boolean;
  showLogs?: boolean;
  compact?: boolean;
  className?: string;
}

const getStatusIcon = (status: PipelineStage['status'] | Pipeline['status']) => {
  switch (status) {
    case 'pending':
      return '⏳';
    case 'running':
      return '▶️';
    case 'success':
      return '✅';
    case 'failure':
      return '❌';
    case 'skipped':
      return '⏭️';
    case 'cancelled':
      return '⛔';
    case 'blocked':
      return '🚫';
    default:
      return '○';
  }
};

const getStatusColor = (status: PipelineStage['status'] | Pipeline['status']) => {
  switch (status) {
    case 'pending':
      return 'text-yellow-600 bg-yellow-100 border-yellow-300';
    case 'running':
      return 'text-blue-600 bg-blue-100 border-blue-300 animate-pulse';
    case 'success':
      return 'text-green-600 bg-green-100 border-green-300';
    case 'failure':
      return 'text-red-600 bg-red-100 border-red-300';
    case 'skipped':
      return 'text-gray-600 bg-gray-100 border-gray-300';
    case 'cancelled':
      return 'text-orange-600 bg-orange-100 border-orange-300';
    case 'blocked':
      return 'text-purple-600 bg-purple-100 border-purple-300';
    default:
      return 'text-gray-600 bg-gray-100 border-gray-300';
  }
};

const getTriggerIcon = (trigger: Pipeline['trigger']) => {
  switch (trigger) {
    case 'manual':
      return '👤';
    case 'push':
      return '📤';
    case 'schedule':
      return '⏰';
    case 'api':
      return '🔗';
    case 'webhook':
      return '🪝';
    default:
      return '🚀';
  }
};

const formatDuration = (seconds: number) => {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
};

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
};

export const PipelineStatus: React.FC<PipelineStatusProps> = ({
  pipeline,
  onStageAction,
  onJobAction,
  showJobs = true,
  showArtifacts = true,
  showLogs = false,
  compact = false,
  className = ''
}) => {
  const pipelineStats = useMemo(() => {
    const stats = {
      totalStages: pipeline.stages.length,
      successStages: pipeline.stages.filter(s => s.status === 'success').length,
      failedStages: pipeline.stages.filter(s => s.status === 'failure').length,
      runningStages: pipeline.stages.filter(s => s.status === 'running').length,
      totalJobs: pipeline.stages.reduce((sum, stage) => sum + (stage.jobs?.length || 0), 0),
      totalArtifacts: pipeline.stages.reduce((sum, stage) => sum + (stage.artifacts?.length || 0), 0),
      progress: 0
    };
    
    const completedStages = pipeline.stages.filter(s => 
      ['success', 'failure', 'skipped', 'cancelled'].includes(s.status)
    ).length;
    
    stats.progress = (completedStages / stats.totalStages) * 100;
    
    return stats;
  }, [pipeline]);

  const renderStageActions = (stage: PipelineStage) => {
    if (!onStageAction) return null;

    const actions = [];

    if (stage.status === 'failure') {
      actions.push(
        <button
          key="retry"
          onClick={() => onStageAction(stage.id, 'retry')}
          className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
          title="Retry stage"
        >
          🔄
        </button>
      );
    }

    if (['pending', 'blocked'].includes(stage.status)) {
      actions.push(
        <button
          key="skip"
          onClick={() => onStageAction(stage.id, 'skip')}
          className="px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600"
          title="Skip stage"
        >
          ⏭️
        </button>
      );
    }

    if (['running', 'pending'].includes(stage.status)) {
      actions.push(
        <button
          key="cancel"
          onClick={() => onStageAction(stage.id, 'cancel')}
          className="px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600"
          title="Cancel stage"
        >
          ⛔
        </button>
      );
    }

    if (stage.status === 'blocked') {
      actions.push(
        <button
          key="approve"
          onClick={() => onStageAction(stage.id, 'approve')}
          className="px-2 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600"
          title="Approve stage"
        >
          ✅
        </button>
      );
    }

    return actions;
  };

  const renderJob = (stageId: string, job: PipelineJob) => {
    return (
      <div
        key={job.id}
        className={`p-2 border rounded text-xs ${getStatusColor(job.status)}`}
      >
        <div className="flex items-center justify-between mb-1">
          <span className="font-medium flex items-center gap-1">
            {getStatusIcon(job.status)} {job.name}
          </span>
          {onJobAction && (
            <div className="flex gap-1">
              {job.status === 'failure' && (
                <button
                  onClick={() => onJobAction(stageId, job.id, 'retry')}
                  className="text-blue-600 hover:text-blue-800"
                  title="Retry job"
                >
                  🔄
                </button>
              )}
              {['running', 'pending'].includes(job.status) && (
                <button
                  onClick={() => onJobAction(stageId, job.id, 'cancel')}
                  className="text-red-600 hover:text-red-800"
                  title="Cancel job"
                >
                  ⛔
                </button>
              )}
              <button
                onClick={() => onJobAction(stageId, job.id, 'logs')}
                className="text-gray-600 hover:text-gray-800"
                title="View logs"
              >
                📋
              </button>
            </div>
          )}
        </div>
        <div className="flex items-center gap-4 text-xs opacity-75">
          {job.duration && (
            <span>Duration: {formatDuration(job.duration)}</span>
          )}
          {job.exitCode !== undefined && (
            <span>Exit: {job.exitCode}</span>
          )}
          {job.command && (
            <span className="truncate">Command: {job.command}</span>
          )}
        </div>
      </div>
    );
  };

  const renderArtifacts = (artifacts: PipelineArtifact[]) => {
    if (!artifacts || artifacts.length === 0) return null;

    return (
      <div className="mt-2">
        <h4 className="text-xs font-medium text-gray-700 mb-1">Artifacts ({artifacts.length})</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
          {artifacts.map(artifact => (
            <div key={artifact.id} className="flex items-center justify-between p-2 bg-gray-50 rounded text-xs">
              <div className="flex items-center gap-2">
                <span>
                  {artifact.type === 'file' ? '📄' :
                   artifact.type === 'image' ? '🖼️' :
                   artifact.type === 'report' ? '📊' :
                   artifact.type === 'package' ? '📦' :
                   artifact.type === 'deployment' ? '🚀' : '📎'}
                </span>
                <span className="truncate">{artifact.name}</span>
              </div>
              <div className="flex items-center gap-2">
                {artifact.size && (
                  <span className="text-gray-600">{formatFileSize(artifact.size)}</span>
                )}
                {artifact.url && (
                  <a
                    href={artifact.url}
                    className="text-blue-600 hover:text-blue-800"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Download artifact"
                  >
                    ⬇️
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderStage = (stage: PipelineStage, index: number) => {
    const isLast = index === pipeline.stages.length - 1;
    const hasJobs = stage.jobs && stage.jobs.length > 0;
    const hasArtifacts = stage.artifacts && stage.artifacts.length > 0;

    return (
      <div key={stage.id} className="relative">
        {/* Stage container */}
        <div className={`border-2 rounded-lg p-4 ${getStatusColor(stage.status)}`}>
          {/* Stage header */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-lg">{getStatusIcon(stage.status)}</span>
              <div>
                <h3 className="font-semibold text-sm">{stage.name}</h3>
                {!compact && stage.description && (
                  <p className="text-xs opacity-75 mt-1">{stage.description}</p>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {renderStageActions(stage)}
            </div>
          </div>

          {/* Stage metadata */}
          {!compact && (
            <div className="flex items-center gap-4 text-xs opacity-75 mb-2">
              {stage.duration && (
                <span>Duration: {formatDuration(stage.duration)}</span>
              )}
              {stage.startTime && (
                <span>Started: {stage.startTime.toLocaleTimeString()}</span>
              )}
              {stage.parallelGroup && (
                <span>Group: {stage.parallelGroup}</span>
              )}
            </div>
          )}

          {/* Jobs */}
          {showJobs && hasJobs && (
            <div className="mt-3">
              <h4 className="text-xs font-medium text-gray-700 mb-2">
                Jobs ({stage.jobs!.length})
              </h4>
              <div className="space-y-1">
                {stage.jobs!.map(job => renderJob(stage.id, job))}
              </div>
            </div>
          )}

          {/* Artifacts */}
          {showArtifacts && hasArtifacts && renderArtifacts(stage.artifacts!)}

          {/* Logs */}
          {showLogs && stage.logs && stage.logs.length > 0 && (
            <details className="mt-3">
              <summary className="cursor-pointer text-xs font-medium text-gray-700">
                Logs ({stage.logs.length} lines)
              </summary>
              <div className="mt-2 p-2 bg-gray-900 text-green-400 rounded text-xs max-h-32 overflow-y-auto font-mono">
                {stage.logs.slice(-50).map((log, index) => (
                  <div key={index}>{log}</div>
                ))}
              </div>
            </details>
          )}
        </div>

        {/* Connector to next stage */}
        {!isLast && (
          <div className="flex justify-center my-2">
            <div className="w-0.5 h-6 bg-gray-300"></div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`pipeline-status ${className}`}>
      {/* Pipeline header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold">{pipeline.name}</h2>
            <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(pipeline.status)}`}>
              {getStatusIcon(pipeline.status)} {pipeline.status}
            </span>
          </div>
          <div className="text-sm text-gray-600">
            Pipeline #{pipeline.id.slice(-8)}
          </div>
        </div>

        {/* Pipeline metadata */}
        <div className="flex items-center gap-6 text-sm text-gray-600">
          <span className="flex items-center gap-1">
            {getTriggerIcon(pipeline.trigger)} {pipeline.trigger}
          </span>
          {pipeline.branch && (
            <span>🌿 {pipeline.branch}</span>
          )}
          {pipeline.commit && (
            <span>📝 {pipeline.commit.slice(0, 8)}</span>
          )}
          {pipeline.author && (
            <span>👤 {pipeline.author}</span>
          )}
          {pipeline.environment && (
            <span>🌍 {pipeline.environment}</span>
          )}
        </div>

        {/* Overall progress */}
        <div className="mt-3">
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm font-medium">
              Progress: {pipelineStats.successStages} of {pipelineStats.totalStages} stages completed
            </span>
            <span className="text-sm text-gray-600">
              {pipelineStats.progress.toFixed(1)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-500 ${
                pipeline.status === 'running' ? 'bg-blue-600' :
                pipeline.status === 'success' ? 'bg-green-600' :
                pipeline.status === 'failure' ? 'bg-red-600' :
                'bg-gray-600'
              }`}
              style={{ width: `${pipelineStats.progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-green-50 p-3 rounded-lg">
          <div className="text-xs text-green-600 font-medium">Success</div>
          <div className="text-lg font-semibold text-green-900">{pipelineStats.successStages}</div>
        </div>
        <div className="bg-red-50 p-3 rounded-lg">
          <div className="text-xs text-red-600 font-medium">Failed</div>
          <div className="text-lg font-semibold text-red-900">{pipelineStats.failedStages}</div>
        </div>
        <div className="bg-blue-50 p-3 rounded-lg">
          <div className="text-xs text-blue-600 font-medium">Running</div>
          <div className="text-lg font-semibold text-blue-900">{pipelineStats.runningStages}</div>
        </div>
        <div className="bg-gray-50 p-3 rounded-lg">
          <div className="text-xs text-gray-600 font-medium">Duration</div>
          <div className="text-lg font-semibold text-gray-900">
            {pipeline.totalDuration ? formatDuration(pipeline.totalDuration) : 'N/A'}
          </div>
        </div>
      </div>

      {/* Stages */}
      <div className="space-y-4">
        <h3 className="font-medium text-gray-700">Pipeline Stages</h3>
        {pipeline.stages.map((stage, index) => renderStage(stage, index))}
      </div>

      {/* Summary stats */}
      {(pipelineStats.totalJobs > 0 || pipelineStats.totalArtifacts > 0) && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium text-gray-700 mb-2">Pipeline Summary</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            {pipelineStats.totalJobs > 0 && (
              <div>Total Jobs: <span className="font-medium">{pipelineStats.totalJobs}</span></div>
            )}
            {pipelineStats.totalArtifacts > 0 && (
              <div>Total Artifacts: <span className="font-medium">{pipelineStats.totalArtifacts}</span></div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PipelineStatus;