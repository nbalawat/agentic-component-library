import React, { useState } from 'react';

export interface ConditionalRule {
  id: string;
  name: string;
  condition: {
    variable: string;
    operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains' | 'regex' | 'exists' | 'in_array';
    value: any;
    dataType: 'string' | 'number' | 'boolean' | 'array' | 'object';
  };
  action: {
    type: 'execute' | 'skip' | 'branch' | 'set_variable' | 'call_api' | 'custom';
    target?: string;
    parameters?: Record<string, any>;
  };
  isActive?: boolean;
  evaluationResult?: boolean;
}

export interface ConditionalGroup {
  id: string;
  name: string;
  operator: 'AND' | 'OR' | 'NOT';
  rules: ConditionalRule[];
  groups?: ConditionalGroup[];
  isActive?: boolean;
  evaluationResult?: boolean;
}

export interface ConditionalLogicProps {
  groups: ConditionalGroup[];
  variables?: Record<string, any>;
  onRuleUpdate?: (groupId: string, rule: ConditionalRule) => void;
  onGroupUpdate?: (group: ConditionalGroup) => void;
  onEvaluate?: (groupId?: string) => void;
  isEditable?: boolean;
  showEvaluationResults?: boolean;
  className?: string;
}

const operators = [
  { value: 'equals', label: 'Equals', symbol: '=' },
  { value: 'not_equals', label: 'Not Equals', symbol: '≠' },
  { value: 'greater_than', label: 'Greater Than', symbol: '>' },
  { value: 'less_than', label: 'Less Than', symbol: '<' },
  { value: 'contains', label: 'Contains', symbol: '∋' },
  { value: 'regex', label: 'Regex Match', symbol: '~' },
  { value: 'exists', label: 'Exists', symbol: '∃' },
  { value: 'in_array', label: 'In Array', symbol: '∈' }
];

const actionTypes = [
  { value: 'execute', label: 'Execute Action' },
  { value: 'skip', label: 'Skip Next Steps' },
  { value: 'branch', label: 'Branch to Path' },
  { value: 'set_variable', label: 'Set Variable' },
  { value: 'call_api', label: 'Call API' },
  { value: 'custom', label: 'Custom Action' }
];

const getOperatorSymbol = (operator: string) => {
  return operators.find(op => op.value === operator)?.symbol || operator;
};

const getEvaluationColor = (result?: boolean, isActive?: boolean) => {
  if (!isActive) return 'text-gray-400 bg-gray-100';
  if (result === undefined) return 'text-blue-600 bg-blue-100';
  return result ? 'text-green-600 bg-green-100' : 'text-red-600 bg-red-100';
};

export const ConditionalLogic: React.FC<ConditionalLogicProps> = ({
  groups,
  variables = {},
  onRuleUpdate,
  onGroupUpdate,
  onEvaluate,
  isEditable = false,
  showEvaluationResults = true,
  className = ''
}) => {
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [selectedRuleId, setSelectedRuleId] = useState<string | null>(null);
  const [editingRule, setEditingRule] = useState<ConditionalRule | null>(null);

  const renderRuleEditor = () => {
    if (!editingRule) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <h3 className="text-lg font-semibold mb-4">Edit Rule</h3>
          
          {/* Rule name */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input
              type="text"
              defaultValue={editingRule.name}
              className="w-full px-3 py-2 border border-gray-300 rounded"
            />
          </div>

          {/* Condition */}
          <div className="mb-4">
            <h4 className="font-medium mb-2">Condition</h4>
            <div className="space-y-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Variable</label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded" defaultValue={editingRule.condition.variable}>
                  <option value="">Select variable...</option>
                  {Object.keys(variables).map(key => (
                    <option key={key} value={key}>{key}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Operator</label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded" defaultValue={editingRule.condition.operator}>
                  {operators.map(op => (
                    <option key={op.value} value={op.value}>{op.label} ({op.symbol})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Value</label>
                <input
                  type="text"
                  defaultValue={editingRule.condition.value}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                />
              </div>
            </div>
          </div>

          {/* Action */}
          <div className="mb-4">
            <h4 className="font-medium mb-2">Action</h4>
            <div className="space-y-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded" defaultValue={editingRule.action.type}>
                  {actionTypes.map(action => (
                    <option key={action.value} value={action.value}>{action.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Target/Parameters</label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  rows={3}
                  defaultValue={JSON.stringify(editingRule.action.parameters || {}, null, 2)}
                  placeholder="JSON parameters..."
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 justify-end">
            <button
              onClick={() => setEditingRule(null)}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                // Save logic would go here
                setEditingRule(null);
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

  const renderRule = (groupId: string, rule: ConditionalRule) => {
    const isSelected = selectedRuleId === rule.id;
    const variableValue = variables[rule.condition.variable];

    return (
      <div
        key={rule.id}
        className={`border rounded-lg p-3 cursor-pointer transition-all ${
          getEvaluationColor(rule.evaluationResult, rule.isActive)
        } ${isSelected ? 'ring-2 ring-blue-400' : ''} hover:shadow-sm`}
        onClick={() => setSelectedRuleId(isSelected ? null : rule.id)}
      >
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-medium text-sm">{rule.name}</h4>
          <div className="flex items-center gap-2">
            {showEvaluationResults && rule.evaluationResult !== undefined && (
              <span className={`px-2 py-1 rounded-full text-xs ${
                rule.evaluationResult ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}>
                {rule.evaluationResult ? '✓ True' : '✗ False'}
              </span>
            )}
            {isEditable && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingRule(rule);
                }}
                className="text-blue-600 hover:text-blue-800 text-sm"
              >
                ✏️
              </button>
            )}
          </div>
        </div>

        {/* Condition display */}
        <div className="text-sm space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-medium">IF</span>
            <code className="bg-gray-100 px-2 py-1 rounded text-xs">
              {rule.condition.variable}
            </code>
            <span className="font-medium">
              {getOperatorSymbol(rule.condition.operator)}
            </span>
            <code className="bg-gray-100 px-2 py-1 rounded text-xs">
              {String(rule.condition.value)}
            </code>
          </div>
          
          {/* Current variable value */}
          {variableValue !== undefined && (
            <div className="text-xs text-gray-600">
              Current value: <code className="bg-gray-100 px-1 py-0.5 rounded">
                {JSON.stringify(variableValue)}
              </code>
            </div>
          )}
        </div>

        {/* Action display */}
        <div className="mt-2 text-sm">
          <div className="flex items-center gap-2">
            <span className="font-medium">THEN</span>
            <span className="bg-blue-100 px-2 py-1 rounded text-xs">
              {actionTypes.find(a => a.value === rule.action.type)?.label}
            </span>
            {rule.action.target && (
              <code className="bg-gray-100 px-2 py-1 rounded text-xs">
                {rule.action.target}
              </code>
            )}
          </div>
        </div>

        {/* Expanded details */}
        {isSelected && rule.action.parameters && (
          <div className="mt-3 pt-3 border-t border-gray-300">
            <h5 className="text-sm font-medium text-gray-700 mb-1">Parameters:</h5>
            <pre className="text-xs bg-gray-100 p-2 rounded overflow-x-auto">
              {JSON.stringify(rule.action.parameters, null, 2)}
            </pre>
          </div>
        )}
      </div>
    );
  };

  const renderGroup = (group: ConditionalGroup, level: number = 0) => {
    const isSelected = selectedGroupId === group.id;
    const indent = level * 24;

    return (
      <div key={group.id} className="mb-4" style={{ marginLeft: `${indent}px` }}>
        {/* Group header */}
        <div 
          className={`border rounded-lg p-3 cursor-pointer transition-all ${
            getEvaluationColor(group.evaluationResult, group.isActive)
          } ${isSelected ? 'ring-2 ring-blue-400' : ''} hover:shadow-sm mb-2`}
          onClick={() => setSelectedGroupId(isSelected ? null : group.id)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button className="text-gray-400 hover:text-gray-600">
                {isSelected ? '▼' : '▶'}
              </button>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                group.operator === 'AND' ? 'bg-blue-100 text-blue-700' :
                group.operator === 'OR' ? 'bg-green-100 text-green-700' :
                'bg-red-100 text-red-700'
              }`}>
                {group.operator}
              </span>
              <h3 className="font-semibold">{group.name}</h3>
            </div>
            
            <div className="flex items-center gap-2">
              {showEvaluationResults && group.evaluationResult !== undefined && (
                <span className={`px-2 py-1 rounded-full text-xs ${
                  group.evaluationResult ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {group.evaluationResult ? '✓ True' : '✗ False'}
                </span>
              )}
              
              {onEvaluate && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEvaluate(group.id);
                  }}
                  className="px-3 py-1 bg-purple-500 text-white rounded hover:bg-purple-600 text-sm"
                >
                  🔄 Evaluate
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Group content (when expanded) */}
        {isSelected && (
          <div className="ml-6">
            {/* Rules */}
            {group.rules.length > 0 && (
              <div className="space-y-2 mb-4">
                <h4 className="font-medium text-gray-700">Rules ({group.rules.length})</h4>
                {group.rules.map(rule => renderRule(group.id, rule))}
              </div>
            )}

            {/* Nested groups */}
            {group.groups && group.groups.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium text-gray-700">Nested Groups ({group.groups.length})</h4>
                {group.groups.map(nestedGroup => renderGroup(nestedGroup, level + 1))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`conditional-logic ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold">Conditional Logic</h2>
          <p className="text-sm text-gray-600 mt-1">
            Manage conditional rules and logic groups for workflow automation
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          {onEvaluate && (
            <button
              onClick={() => onEvaluate()}
              className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
            >
              🔄 Evaluate All
            </button>
          )}
        </div>
      </div>

      {/* Variables display */}
      {Object.keys(variables).length > 0 && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium text-gray-700 mb-3">Available Variables</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {Object.entries(variables).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between p-2 bg-white rounded border">
                <span className="font-mono text-sm">{key}</span>
                <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                  {JSON.stringify(value)}
                </code>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Logic groups */}
      <div className="space-y-4">
        {groups.map(group => renderGroup(group))}
      </div>

      {/* Legend */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-medium text-gray-700 mb-3">Legend</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-blue-100 border border-blue-300"></div>
            <span>AND Logic</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-green-100 border border-green-300"></div>
            <span>OR Logic</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-red-100 border border-red-300"></div>
            <span>NOT Logic</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <span>Condition True</span>
          </div>
        </div>
      </div>

      {/* Empty state */}
      {groups.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No conditional logic groups defined
        </div>
      )}

      {renderRuleEditor()}
    </div>
  );
};

export default ConditionalLogic;