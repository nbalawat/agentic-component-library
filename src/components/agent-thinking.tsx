import { useState, useEffect } from 'react';
import { Card } from '../ui/card';

interface ThinkingStep {
  id: string;
  description: string;
  status: 'pending' | 'active' | 'completed' | 'failed';
  confidence?: number;
}

interface AgentThinkingProps {
  steps?: ThinkingStep[];
  isThinking?: boolean;
  currentStep?: string;
  className?: string;
}

export function AgentThinking({ 
  steps = [], 
  isThinking = false, 
  currentStep,
  className = '' 
}: AgentThinkingProps) {
  const [dots, setDots] = useState('');

  useEffect(() => {
    if (!isThinking) return;
    const interval = setInterval(() => {
      setDots(prev => prev.length >= 3 ? '' : prev + '.');
    }, 500);
    return () => clearInterval(interval);
  }, [isThinking]);

  if (!isThinking && steps.length === 0) return null;

  return (
    <Card className={`p-4 ${className}`}>
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
        <span className="text-sm font-medium text-slate-700">
          Agent thinking{dots}
        </span>
      </div>
      
      {steps.length > 0 && (
        <div className="space-y-2">
          {steps.map((step) => (
            <div key={step.id} className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full border-2 ${
                step.status === 'completed' 
                  ? 'bg-green-500 border-green-500' 
                  : step.status === 'active'
                  ? 'bg-blue-500 border-blue-500 animate-pulse'
                  : step.status === 'failed'
                  ? 'bg-red-500 border-red-500'
                  : 'border-slate-300'
              }`} />
              
              <div className="flex-1">
                <span className={`text-sm ${
                  step.status === 'completed' 
                    ? 'text-slate-600' 
                    : step.status === 'active'
                    ? 'text-slate-900 font-medium'
                    : step.status === 'failed'
                    ? 'text-red-600'
                    : 'text-slate-500'
                }`}>
                  {step.description}
                </span>
                {step.confidence && (
                  <span className="ml-2 text-xs text-slate-500">
                    ({Math.round(step.confidence * 100)}%)
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}