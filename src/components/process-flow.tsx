import { Card } from '../ui/card';
import { Button } from '../ui/button';

interface FlowStep {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'active' | 'completed' | 'failed' | 'skipped';
  duration?: string;
  confidence?: number;
  dependencies?: string[];
  canRetry?: boolean;
  canSkip?: boolean;
}

interface ProcessFlowProps {
  steps: FlowStep[];
  title?: string;
  orientation?: 'horizontal' | 'vertical';
  onStepAction?: (stepId: string, action: 'retry' | 'skip' | 'details') => void;
  className?: string;
}

export function ProcessFlow({ 
  steps, 
  title = "Process Flow",
  orientation = 'vertical',
  onStepAction,
  className = '' 
}: ProcessFlowProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 border-green-300 text-green-800';
      case 'active': return 'bg-blue-100 border-blue-300 text-blue-800';
      case 'failed': return 'bg-red-100 border-red-300 text-red-800';
      case 'skipped': return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      default: return 'bg-slate-100 border-slate-300 text-slate-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return '✅';
      case 'active': return '🔄';
      case 'failed': return '❌';
      case 'skipped': return '⏭️';
      default: return '⏳';
    }
  };

  const getConnectorColor = (currentStatus: string, nextStatus?: string) => {
    if (currentStatus === 'completed') return 'bg-green-300';
    if (currentStatus === 'active') return 'bg-blue-300';
    if (currentStatus === 'failed') return 'bg-red-300';
    return 'bg-slate-200';
  };

  const renderVerticalFlow = () => (
    <div className="space-y-4">
      {steps.map((step, index) => (
        <div key={step.id} className="flex items-start gap-4">
          {/* Step indicator */}
          <div className="flex flex-col items-center">
            <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-lg ${getStatusColor(step.status)}`}>
              {step.status === 'active' ? (
                <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse" />
              ) : (
                getStatusIcon(step.status)
              )}
            </div>
            
            {/* Connector line */}
            {index < steps.length - 1 && (
              <div className={`w-0.5 h-8 mt-2 ${getConnectorColor(step.status, steps[index + 1]?.status)}`} />
            )}
          </div>

          {/* Step content */}
          <div className="flex-1 pb-4">
            <Card className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-900 mb-1">{step.title}</h4>
                  {step.description && (
                    <p className="text-sm text-slate-600 mb-2">{step.description}</p>
                  )}
                  
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    {step.duration && <span>Duration: {step.duration}</span>}
                    {step.confidence && <span>Confidence: {Math.round(step.confidence * 100)}%</span>}
                    {step.dependencies && step.dependencies.length > 0 && (
                      <span>Depends on: {step.dependencies.join(', ')}</span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                {onStepAction && (step.canRetry || step.canSkip || step.status === 'failed') && (
                  <div className="flex gap-2 ml-4">
                    {step.status === 'failed' && step.canRetry && (
                      <Button 
                        size="sm" 
                        variant="secondary"
                        onClick={() => onStepAction(step.id, 'retry')}
                      >
                        Retry
                      </Button>
                    )}
                    {step.status === 'pending' && step.canSkip && (
                      <Button 
                        size="sm" 
                        variant="secondary"
                        onClick={() => onStepAction(step.id, 'skip')}
                      >
                        Skip
                      </Button>
                    )}
                    <Button 
                      size="sm" 
                      variant="secondary"
                      onClick={() => onStepAction(step.id, 'details')}
                    >
                      Details
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      ))}
    </div>
  );

  const renderHorizontalFlow = () => (
    <div className="flex items-center gap-4 overflow-x-auto pb-4">
      {steps.map((step, index) => (
        <div key={step.id} className="flex items-center gap-4">
          <Card className="p-4 min-w-48">
            <div className="text-center">
              <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm mx-auto mb-2 ${getStatusColor(step.status)}`}>
                {getStatusIcon(step.status)}
              </div>
              <h4 className="font-semibold text-slate-900 text-sm mb-1">{step.title}</h4>
              {step.description && (
                <p className="text-xs text-slate-600 mb-2">{step.description}</p>
              )}
              
              <div className="text-xs text-slate-500">
                {step.duration && <div>Duration: {step.duration}</div>}
                {step.confidence && <div>Confidence: {Math.round(step.confidence * 100)}%</div>}
              </div>

              {onStepAction && (step.canRetry || step.canSkip || step.status === 'failed') && (
                <div className="flex gap-1 mt-2 justify-center">
                  {step.status === 'failed' && step.canRetry && (
                    <Button 
                      size="sm" 
                      variant="secondary"
                      onClick={() => onStepAction(step.id, 'retry')}
                    >
                      Retry
                    </Button>
                  )}
                  {step.status === 'pending' && step.canSkip && (
                    <Button 
                      size="sm" 
                      variant="secondary"
                      onClick={() => onStepAction(step.id, 'skip')}
                    >
                      Skip
                    </Button>
                  )}
                </div>
              )}
            </div>
          </Card>

          {/* Connector arrow */}
          {index < steps.length - 1 && (
            <div className={`w-8 h-0.5 ${getConnectorColor(step.status, steps[index + 1]?.status)}`} />
          )}
        </div>
      ))}
    </div>
  );

  return (
    <Card className={className}>
      <div className="p-4 border-b">
        <h3 className="font-semibold text-slate-900">{title}</h3>
        <div className="text-sm text-slate-500 mt-1">
          {steps.filter(s => s.status === 'completed').length} of {steps.length} steps completed
        </div>
      </div>
      
      <div className="p-4">
        {orientation === 'vertical' ? renderVerticalFlow() : renderHorizontalFlow()}
      </div>
    </Card>
  );
}