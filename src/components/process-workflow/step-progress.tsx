import React, { useMemo } from 'react';

export interface ProgressStep {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'active' | 'completed' | 'error' | 'warning' | 'skipped';
  validationState?: 'valid' | 'invalid' | 'validating' | 'unknown';
  estimatedDuration?: number; // in seconds
  actualDuration?: number; // in seconds
  errorMessage?: string;
  warningMessage?: string;
  metadata?: Record<string, any>;
  dependencies?: string[];
}

export interface StepProgressProps {
  steps: ProgressStep[];
  currentStep?: string;
  orientation?: 'horizontal' | 'vertical';
  variant?: 'default' | 'compact' | 'detailed';
  showValidation?: boolean;
  showTimings?: boolean;
  allowStepNavigation?: boolean;
  onStepClick?: (stepId: string) => void;
  onRetryStep?: (stepId: string) => void;
  onSkipStep?: (stepId: string) => void;
  className?: string;
}

const getStatusIcon = (status: ProgressStep['status']) => {
  switch (status) {
    case 'completed':
      return '✓';
    case 'error':
      return '✕';
    case 'warning':
      return '⚠';
    case 'active':
      return '⟳';
    case 'skipped':
      return '⤴';
    default:
      return '○';
  }
};

const getStatusColor = (status: ProgressStep['status']) => {
  switch (status) {
    case 'completed':
      return 'bg-green-500 text-white';
    case 'error':
      return 'bg-red-500 text-white';
    case 'warning':
      return 'bg-yellow-500 text-white';
    case 'active':
      return 'bg-blue-500 text-white animate-pulse';
    case 'skipped':
      return 'bg-gray-400 text-white';
    default:
      return 'bg-gray-300 text-gray-600';
  }
};

const getValidationIcon = (validationState?: ProgressStep['validationState']) => {
  switch (validationState) {
    case 'valid':
      return '✓';
    case 'invalid':
      return '✕';
    case 'validating':
      return '⟳';
    default:
      return '?';
  }
};

const getValidationColor = (validationState?: ProgressStep['validationState']) => {
  switch (validationState) {
    case 'valid':
      return 'text-green-600';
    case 'invalid':
      return 'text-red-600';
    case 'validating':
      return 'text-blue-600 animate-spin';
    default:
      return 'text-gray-400';
  }
};

const formatDuration = (seconds: number) => {
  if (seconds < 60) {
    return `${seconds}s`;
  } else if (seconds < 3600) {
    return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  } else {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  }
};

export const StepProgress: React.FC<StepProgressProps> = ({
  steps,
  currentStep,
  orientation = 'horizontal',
  variant = 'default',
  showValidation = false,
  showTimings = false,
  allowStepNavigation = false,
  onStepClick,
  onRetryStep,
  onSkipStep,
  className = ''
}) => {
  const progressPercentage = useMemo(() => {
    const completedSteps = steps.filter(step => step.status === 'completed').length;
    return (completedSteps / steps.length) * 100;
  }, [steps]);

  const currentStepIndex = useMemo(() => {
    return steps.findIndex(step => step.id === currentStep);
  }, [steps, currentStep]);

  const canNavigateToStep = (step: ProgressStep, index: number) => {
    if (!allowStepNavigation) return false;
    
    // Can navigate to completed steps or steps without dependencies
    if (step.status === 'completed') return true;
    if (!step.dependencies || step.dependencies.length === 0) return true;
    
    // Check if all dependencies are completed
    return step.dependencies.every(depId => {
      const depStep = steps.find(s => s.id === depId);
      return depStep?.status === 'completed';
    });
  };

  const renderStepContent = (step: ProgressStep, index: number) => {
    const isClickable = canNavigateToStep(step, index);
    
    return (
      <div
        key={step.id}
        className={`${isClickable ? 'cursor-pointer' : 'cursor-default'}`}
        onClick={() => {
          if (isClickable && onStepClick) {
            onStepClick(step.id);
          }
        }}
      >
        <div className="flex items-center gap-2">
          {/* Step indicator */}
          <div className={`
            w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
            ${getStatusColor(step.status)}
            ${isClickable ? 'hover:scale-110 transition-transform' : ''}
          `}>
            {variant === 'compact' ? index + 1 : getStatusIcon(step.status)}
          </div>

          {/* Step content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className={`font-medium text-sm ${
                step.status === 'error' ? 'text-red-700' :
                step.status === 'warning' ? 'text-yellow-700' :
                step.status === 'completed' ? 'text-green-700' :
                step.status === 'active' ? 'text-blue-700' :
                'text-gray-700'
              }`}>
                {step.title}
              </h3>

              {/* Validation indicator */}
              {showValidation && step.validationState && (
                <span className={`text-xs ${getValidationColor(step.validationState)}`}>
                  {getValidationIcon(step.validationState)}
                </span>
              )}

              {/* Timing information */}
              {showTimings && (step.estimatedDuration || step.actualDuration) && (
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  {step.actualDuration && (
                    <span>Actual: {formatDuration(step.actualDuration)}</span>
                  )}
                  {step.estimatedDuration && !step.actualDuration && (
                    <span>Est: {formatDuration(step.estimatedDuration)}</span>
                  )}
                </div>
              )}
            </div>

            {/* Description */}
            {variant === 'detailed' && step.description && (
              <p className="text-xs text-gray-600 mt-1">{step.description}</p>
            )}

            {/* Error/Warning messages */}
            {step.errorMessage && (
              <div className="text-xs text-red-600 mt-1 bg-red-50 p-1 rounded">
                {step.errorMessage}
              </div>
            )}
            {step.warningMessage && (
              <div className="text-xs text-yellow-600 mt-1 bg-yellow-50 p-1 rounded">
                {step.warningMessage}
              </div>
            )}

            {/* Action buttons */}
            {(step.status === 'error' || step.status === 'warning') && (
              <div className="flex gap-1 mt-2">
                {onRetryStep && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRetryStep(step.id);
                    }}
                    className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
                  >
                    Retry
                  </button>
                )}
                {onSkipStep && step.status !== 'error' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSkipStep(step.id);
                    }}
                    className="px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600"
                  >
                    Skip
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderConnector = (index: number) => {
    if (index === steps.length - 1) return null;

    const currentStatus = steps[index].status;
    const nextStatus = steps[index + 1].status;
    
    const connectorColor = 
      currentStatus === 'completed' ? 'bg-green-500' :
      currentStatus === 'active' || nextStatus === 'active' ? 'bg-blue-500' :
      'bg-gray-300';

    if (orientation === 'horizontal') {
      return (
        <div key={`connector-${index}`} className="flex items-center">
          <div className={`h-0.5 w-8 ${connectorColor}`} />
        </div>
      );
    } else {
      return (
        <div key={`connector-${index}`} className="flex justify-center">
          <div className={`w-0.5 h-6 ${connectorColor}`} />
        </div>
      );
    }
  };

  return (
    <div className={`step-progress ${className}`}>
      {/* Overall progress bar */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">
            Progress: {steps.filter(s => s.status === 'completed').length} of {steps.length} steps
          </span>
          <span className="text-sm text-gray-500">
            {Math.round(progressPercentage)}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300 ease-in-out"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* Steps */}
      <div className={`
        ${orientation === 'horizontal' 
          ? 'flex items-center justify-between gap-2 overflow-x-auto' 
          : 'space-y-3'
        }
      `}>
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            <div className={orientation === 'horizontal' ? 'flex-shrink-0' : ''}>
              {renderStepContent(step, index)}
            </div>
            {renderConnector(index)}
          </React.Fragment>
        ))}
      </div>

      {/* Current step details */}
      {currentStep && variant === 'detailed' && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          {(() => {
            const current = steps.find(s => s.id === currentStep);
            if (!current) return null;
            
            return (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">
                  Current Step: {current.title}
                </h4>
                {current.description && (
                  <p className="text-sm text-gray-600 mb-2">{current.description}</p>
                )}
                {current.metadata && (
                  <div className="text-xs text-gray-500">
                    <pre className="whitespace-pre-wrap">
                      {JSON.stringify(current.metadata, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};

export default StepProgress;