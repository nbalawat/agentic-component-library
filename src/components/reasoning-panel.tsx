import { useState } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { ConfidenceIndicator } from './confidence-indicator';

interface ReasoningStep {
  id: string;
  title: string;
  description: string;
  evidence?: string[];
  confidence?: number;
  type: 'observation' | 'analysis' | 'inference' | 'conclusion';
}

interface ReasoningPanelProps {
  steps: ReasoningStep[];
  title?: string;
  isCollapsible?: boolean;
  className?: string;
}

export function ReasoningPanel({ 
  steps, 
  title = "Agent Reasoning",
  isCollapsible = true,
  className = '' 
}: ReasoningPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getStepIcon = (type: string) => {
    const icons: Record<string, string> = {
      observation: '👁️',
      analysis: '🔍',
      inference: '🧠',
      conclusion: '✅'
    };
    return icons[type] || '📝';
  };

  const getStepColor = (type: string) => {
    const colors: Record<string, string> = {
      observation: 'border-l-blue-400',
      analysis: 'border-l-purple-400',
      inference: 'border-l-orange-400',
      conclusion: 'border-l-green-400'
    };
    return colors[type] || 'border-l-slate-400';
  };

  return (
    <Card className={`${className}`}>
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-slate-900">{title}</h3>
          {isCollapsible && (
            <Button 
              variant="secondary" 
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? 'Hide' : 'Show'} Reasoning
            </Button>
          )}
        </div>
      </div>
      
      {(!isCollapsible || isExpanded) && (
        <div className="p-4 space-y-4">
          {steps.map((step, index) => (
            <div key={step.id} className={`pl-4 border-l-4 ${getStepColor(step.type)}`}>
              <div className="flex items-start gap-3">
                <span className="text-lg">{getStepIcon(step.type)}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium text-slate-800">{step.title}</h4>
                    {step.confidence && (
                      <ConfidenceIndicator 
                        confidence={step.confidence} 
                        size="sm"
                        showLabel={false}
                      />
                    )}
                  </div>
                  <p className="text-sm text-slate-600 mb-2">{step.description}</p>
                  
                  {step.evidence && step.evidence.length > 0 && (
                    <div className="text-xs text-slate-500">
                      <span className="font-medium">Evidence: </span>
                      <span>{step.evidence.join(', ')}</span>
                    </div>
                  )}
                </div>
                <span className="text-xs text-slate-400 font-mono">
                  {index + 1}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}