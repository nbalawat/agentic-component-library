interface ProcessingStatusProps {
  currentTask?: string;
  progress?: number; // 0-100
  eta?: string; // estimated time remaining
  throughput?: string; // items/sec
  stage?: string;
  animated?: boolean;
  className?: string;
}

export function ProcessingStatus({ 
  currentTask = 'Processing...', 
  progress,
  eta,
  throughput,
  stage,
  animated = true,
  className = '' 
}: ProcessingStatusProps) {
  return (
    <div className={`bg-blue-50 border border-blue-200 rounded-lg p-3 space-y-2 ${className}`}>
      <div className="flex items-center gap-2">
        <div className={`w-3 h-3 bg-blue-500 rounded-full ${animated ? 'animate-pulse' : ''}`} />
        <span className="text-sm font-medium text-blue-800">
          {currentTask}
        </span>
      </div>

      {stage && (
        <div className="text-xs text-blue-600 pl-5">
          Stage: {stage}
        </div>
      )}

      {progress !== undefined && (
        <div className="space-y-1 pl-5">
          <div className="flex justify-between text-xs text-blue-600">
            <span>Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-blue-200 rounded-full h-1.5">
            <div 
              className="bg-blue-500 h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(Math.max(progress, 0), 100)}%` }}
            />
          </div>
        </div>
      )}

      {(eta || throughput) && (
        <div className="flex justify-between text-xs text-blue-600 pl-5">
          {eta && <span>ETA: {eta}</span>}
          {throughput && <span>Rate: {throughput}</span>}
        </div>
      )}
    </div>
  );
}