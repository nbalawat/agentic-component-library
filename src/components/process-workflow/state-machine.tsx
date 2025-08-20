import React, { useState, useMemo } from 'react';

export interface StateMachineState {
  id: string;
  name: string;
  type: 'initial' | 'intermediate' | 'final' | 'error';
  description?: string;
  isActive: boolean;
  entryActions?: string[];
  exitActions?: string[];
  metadata?: Record<string, any>;
  position: { x: number; y: number };
}

export interface StateMachineTransition {
  id: string;
  fromStateId: string;
  toStateId: string;
  event: string;
  condition?: string;
  action?: string;
  description?: string;
  isTriggered?: boolean;
}

export interface StateMachine {
  id: string;
  name: string;
  description?: string;
  states: StateMachineState[];
  transitions: StateMachineTransition[];
  currentStateId: string;
  context?: Record<string, any>;
  history: {
    timestamp: Date;
    fromStateId: string;
    toStateId: string;
    event: string;
    context?: Record<string, any>;
  }[];
}

export interface StateMachineProps {
  machine: StateMachine;
  onStateChange?: (stateId: string, event?: string) => void;
  onTransitionTrigger?: (transitionId: string) => void;
  onEditState?: (state: StateMachineState) => void;
  onEditTransition?: (transition: StateMachineTransition) => void;
  isEditable?: boolean;
  showHistory?: boolean;
  showContext?: boolean;
  className?: string;
}

const getStateColor = (type: StateMachineState['type'], isActive: boolean) => {
  const baseColors = {
    initial: 'border-green-500 bg-green-50',
    intermediate: 'border-blue-500 bg-blue-50',
    final: 'border-purple-500 bg-purple-50',
    error: 'border-red-500 bg-red-50'
  };
  
  const activeColors = {
    initial: 'border-green-600 bg-green-100 ring-2 ring-green-400',
    intermediate: 'border-blue-600 bg-blue-100 ring-2 ring-blue-400',
    final: 'border-purple-600 bg-purple-100 ring-2 ring-purple-400',
    error: 'border-red-600 bg-red-100 ring-2 ring-red-400'
  };
  
  return isActive ? activeColors[type] : baseColors[type];
};

const getStateIcon = (type: StateMachineState['type']) => {
  switch (type) {
    case 'initial': return '▶️';
    case 'intermediate': return '⚙️';
    case 'final': return '🏁';
    case 'error': return '❌';
    default: return '○';
  }
};

export const StateMachine: React.FC<StateMachineProps> = ({
  machine,
  onStateChange,
  onTransitionTrigger,
  onEditState,
  onEditTransition,
  isEditable = false,
  showHistory = true,
  showContext = true,
  className = ''
}) => {
  const [selectedStateId, setSelectedStateId] = useState<string | null>(null);
  const [selectedTransitionId, setSelectedTransitionId] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const currentState = useMemo(() => {
    return machine.states.find(state => state.id === machine.currentStateId);
  }, [machine.states, machine.currentStateId]);

  const availableTransitions = useMemo(() => {
    return machine.transitions.filter(transition => 
      transition.fromStateId === machine.currentStateId
    );
  }, [machine.transitions, machine.currentStateId]);

  const renderTransition = (transition: StateMachineTransition) => {
    const fromState = machine.states.find(s => s.id === transition.fromStateId);
    const toState = machine.states.find(s => s.id === transition.toStateId);
    
    if (!fromState || !toState) return null;

    const fromPos = {
      x: fromState.position.x * scale + pan.x + 60,
      y: fromState.position.y * scale + pan.y + 30
    };
    
    const toPos = {
      x: toState.position.x * scale + pan.x + 60,
      y: toState.position.y * scale + pan.y + 30
    };

    const isAvailable = availableTransitions.some(t => t.id === transition.id);
    const isSelected = selectedTransitionId === transition.id;

    return (
      <g key={transition.id}>
        <line
          x1={fromPos.x}
          y1={fromPos.y}
          x2={toPos.x}
          y2={toPos.y}
          stroke={isAvailable ? '#3b82f6' : isSelected ? '#f59e0b' : '#6b7280'}
          strokeWidth={isSelected ? '3' : isAvailable ? '2' : '1'}
          markerEnd="url(#arrowhead)"
          className="cursor-pointer"
          onClick={() => {
            setSelectedTransitionId(transition.id);
            if (onTransitionTrigger && isAvailable) {
              onTransitionTrigger(transition.id);
            }
          }}
        />
        
        {/* Transition label */}
        <text
          x={(fromPos.x + toPos.x) / 2}
          y={(fromPos.y + toPos.y) / 2 - 5}
          textAnchor="middle"
          className="fill-gray-700 text-xs font-medium cursor-pointer"
          onClick={() => setSelectedTransitionId(transition.id)}
        >
          {transition.event}
        </text>
        
        {transition.condition && (
          <text
            x={(fromPos.x + toPos.x) / 2}
            y={(fromPos.y + toPos.y) / 2 + 10}
            textAnchor="middle"
            className="fill-gray-500 text-xs"
          >
            [{transition.condition}]
          </text>
        )}
      </g>
    );
  };

  const renderState = (state: StateMachineState) => {
    const isSelected = selectedStateId === state.id;
    const isActive = state.isActive;
    
    return (
      <div
        key={state.id}
        className={`absolute cursor-pointer select-none ${
          getStateColor(state.type, isActive)
        } ${isSelected ? 'ring-4 ring-yellow-400' : ''} 
        border-2 rounded-lg p-3 min-w-24 text-center transition-all duration-200 hover:shadow-lg`}
        style={{
          left: state.position.x * scale + pan.x,
          top: state.position.y * scale + pan.y,
          transform: `scale(${scale})`
        }}
        onClick={() => {
          setSelectedStateId(state.id);
          if (onStateChange && !isActive) {
            onStateChange(state.id);
          }
        }}
        onDoubleClick={() => {
          if (isEditable && onEditState) {
            onEditState(state);
          }
        }}
      >
        <div className="flex items-center justify-center gap-2 mb-1">
          <span className="text-lg">{getStateIcon(state.type)}</span>
          {isActive && (
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          )}
        </div>
        
        <h3 className="font-semibold text-sm leading-tight">{state.name}</h3>
        
        {state.description && (
          <p className="text-xs text-gray-600 mt-1 leading-tight">
            {state.description}
          </p>
        )}
        
        {/* Entry/Exit actions indicator */}
        {(state.entryActions?.length || state.exitActions?.length) && (
          <div className="flex justify-center gap-1 mt-1">
            {state.entryActions?.length && (
              <span className="w-1 h-1 bg-green-500 rounded-full" title="Has entry actions"></span>
            )}
            {state.exitActions?.length && (
              <span className="w-1 h-1 bg-red-500 rounded-full" title="Has exit actions"></span>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`state-machine ${className}`}>
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h2 className="text-lg font-semibold">{machine.name}</h2>
            {machine.description && (
              <p className="text-sm text-gray-600 mt-1">{machine.description}</p>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            {/* Zoom controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setScale(Math.max(0.5, scale - 0.1))}
                className="px-2 py-1 text-xs bg-gray-200 rounded hover:bg-gray-300"
              >
                -
              </button>
              <span className="text-xs">{Math.round(scale * 100)}%</span>
              <button
                onClick={() => setScale(Math.min(2, scale + 0.1))}
                className="px-2 py-1 text-xs bg-gray-200 rounded hover:bg-gray-300"
              >
                +
              </button>
            </div>
          </div>
        </div>
        
        {/* Current state info */}
        {currentState && (
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <span>{getStateIcon(currentState.type)}</span>
              <span className="font-medium">Current State: {currentState.name}</span>
            </div>
            {currentState.description && (
              <p className="text-sm text-blue-700">{currentState.description}</p>
            )}
          </div>
        )}
      </div>

      {/* Available transitions */}
      {availableTransitions.length > 0 && (
        <div className="mb-4">
          <h3 className="font-medium text-gray-700 mb-2">Available Transitions</h3>
          <div className="flex flex-wrap gap-2">
            {availableTransitions.map(transition => {
              const toState = machine.states.find(s => s.id === transition.toStateId);
              return (
                <button
                  key={transition.id}
                  onClick={() => {
                    if (onTransitionTrigger) {
                      onTransitionTrigger(transition.id);
                    }
                  }}
                  className="px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
                  title={transition.description}
                >
                  {transition.event} → {toState?.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* State machine visualization */}
      <div className="relative border border-gray-300 rounded-lg overflow-hidden bg-gray-50" style={{ height: '400px' }}>
        {/* SVG for transitions */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <defs>
            <marker
              id="arrowhead"
              markerWidth="10"
              markerHeight="7"
              refX="9"
              refY="3.5"
              orient="auto"
            >
              <polygon
                points="0 0, 10 3.5, 0 7"
                fill="#6b7280"
              />
            </marker>
          </defs>
          {machine.transitions.map(renderTransition)}
        </svg>

        {/* States */}
        <div className="relative w-full h-full">
          {machine.states.map(renderState)}
        </div>
      </div>

      {/* Legend */}
      <div className="flex gap-6 mt-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded border-2 border-green-500 bg-green-50"></div>
          <span>Initial State</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded border-2 border-blue-500 bg-blue-50"></div>
          <span>Intermediate State</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded border-2 border-purple-500 bg-purple-50"></div>
          <span>Final State</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded border-2 border-red-500 bg-red-50"></div>
          <span>Error State</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span>Active State</span>
        </div>
      </div>

      {/* Context display */}
      {showContext && machine.context && Object.keys(machine.context).length > 0 && (
        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium text-gray-700 mb-2">Context</h3>
          <pre className="text-xs bg-gray-100 p-2 rounded overflow-x-auto">
            {JSON.stringify(machine.context, null, 2)}
          </pre>
        </div>
      )}

      {/* Selected state details */}
      {selectedStateId && (
        <div className="mt-4 p-4 bg-white border border-gray-200 rounded-lg">
          <h3 className="font-medium mb-2">State Details</h3>
          {(() => {
            const selectedState = machine.states.find(s => s.id === selectedStateId);
            if (!selectedState) return null;
            
            return (
              <div className="space-y-2 text-sm">
                <div><strong>Name:</strong> {selectedState.name}</div>
                <div><strong>Type:</strong> {selectedState.type}</div>
                <div><strong>Active:</strong> {selectedState.isActive ? 'Yes' : 'No'}</div>
                {selectedState.description && (
                  <div><strong>Description:</strong> {selectedState.description}</div>
                )}
                {selectedState.entryActions && selectedState.entryActions.length > 0 && (
                  <div>
                    <strong>Entry Actions:</strong>
                    <ul className="list-disc list-inside ml-4">
                      {selectedState.entryActions.map((action, index) => (
                        <li key={index}>{action}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {selectedState.exitActions && selectedState.exitActions.length > 0 && (
                  <div>
                    <strong>Exit Actions:</strong>
                    <ul className="list-disc list-inside ml-4">
                      {selectedState.exitActions.map((action, index) => (
                        <li key={index}>{action}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {selectedState.metadata && (
                  <details>
                    <summary className="cursor-pointer font-medium">Metadata</summary>
                    <pre className="text-xs bg-gray-100 p-2 rounded overflow-x-auto mt-1">
                      {JSON.stringify(selectedState.metadata, null, 2)}
                    </pre>
                  </details>
                )}
              </div>
            );
          })()} 
        </div>
      )}

      {/* Selected transition details */}
      {selectedTransitionId && (
        <div className="mt-4 p-4 bg-white border border-gray-200 rounded-lg">
          <h3 className="font-medium mb-2">Transition Details</h3>
          {(() => {
            const selectedTransition = machine.transitions.find(t => t.id === selectedTransitionId);
            if (!selectedTransition) return null;
            
            const fromState = machine.states.find(s => s.id === selectedTransition.fromStateId);
            const toState = machine.states.find(s => s.id === selectedTransition.toStateId);
            
            return (
              <div className="space-y-2 text-sm">
                <div><strong>Event:</strong> {selectedTransition.event}</div>
                <div><strong>From:</strong> {fromState?.name}</div>
                <div><strong>To:</strong> {toState?.name}</div>
                {selectedTransition.condition && (
                  <div><strong>Condition:</strong> {selectedTransition.condition}</div>
                )}
                {selectedTransition.action && (
                  <div><strong>Action:</strong> {selectedTransition.action}</div>
                )}
                {selectedTransition.description && (
                  <div><strong>Description:</strong> {selectedTransition.description}</div>
                )}
              </div>
            );
          })()} 
        </div>
      )}

      {/* History */}
      {showHistory && machine.history.length > 0 && (
        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium text-gray-700 mb-3">State History</h3>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {machine.history.slice(-10).reverse().map((entry, index) => {
              const fromState = machine.states.find(s => s.id === entry.fromStateId);
              const toState = machine.states.find(s => s.id === entry.toStateId);
              
              return (
                <div key={index} className="text-xs p-2 bg-white rounded border">
                  <div className="flex items-center justify-between">
                    <span>
                      <strong>{entry.event}</strong>: {fromState?.name} → {toState?.name}
                    </span>
                    <span className="text-gray-500">
                      {entry.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default StateMachine;