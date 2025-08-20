import React, { useState, useCallback } from 'react';

export interface DecisionNode {
  id: string;
  question: string;
  type: 'condition' | 'action' | 'output';
  condition?: {
    variable: string;
    operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains' | 'regex';
    value: any;
    dataType: 'string' | 'number' | 'boolean' | 'array' | 'object';
  };
  action?: {
    type: 'llm_call' | 'api_request' | 'data_transform' | 'custom';
    parameters: Record<string, any>;
  };
  children?: DecisionNode[];
  parent?: string;
  position: { x: number; y: number };
  metadata?: Record<string, any>;
}

export interface DecisionTreeProps {
  rootNode: DecisionNode;
  onNodeUpdate?: (node: DecisionNode) => void;
  onNodeAdd?: (parentId: string, nodeType: DecisionNode['type']) => void;
  onNodeDelete?: (nodeId: string) => void;
  onNodeSelect?: (node: DecisionNode) => void;
  isEditable?: boolean;
  executionPath?: string[]; // IDs of nodes in current execution path
  evaluationResults?: Record<string, any>; // Results of condition evaluations
  className?: string;
}

const getNodeColor = (type: DecisionNode['type']) => {
  switch (type) {
    case 'condition':
      return 'bg-yellow-100 border-yellow-500 text-yellow-800';
    case 'action':
      return 'bg-blue-100 border-blue-500 text-blue-800';
    case 'output':
      return 'bg-green-100 border-green-500 text-green-800';
    default:
      return 'bg-gray-100 border-gray-500 text-gray-800';
  }
};

const getNodeIcon = (type: DecisionNode['type']) => {
  switch (type) {
    case 'condition':
      return '❓';
    case 'action':
      return '⚡';
    case 'output':
      return '📤';
    default:
      return '○';
  }
};

const getOperatorSymbol = (operator: string) => {
  switch (operator) {
    case 'equals': return '=';
    case 'not_equals': return '≠';
    case 'greater_than': return '>';
    case 'less_than': return '<';
    case 'contains': return '∋';
    case 'regex': return '~';
    default: return operator;
  }
};

export const DecisionTree: React.FC<DecisionTreeProps> = ({
  rootNode,
  onNodeUpdate,
  onNodeAdd,
  onNodeDelete,
  onNodeSelect,
  isEditable = false,
  executionPath = [],
  evaluationResults = {},
  className = ''
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [draggedNode, setDraggedNode] = useState<DecisionNode | null>(null);

  const isNodeInExecutionPath = (nodeId: string) => {
    return executionPath.includes(nodeId);
  };

  const getNodeEvaluationResult = (nodeId: string) => {
    return evaluationResults[nodeId];
  };

  const handleNodeClick = useCallback((node: DecisionNode) => {
    setSelectedNodeId(node.id);
    onNodeSelect?.(node);
  }, [onNodeSelect]);

  const handleNodeEdit = useCallback((node: DecisionNode) => {
    if (!isEditable) return;
    setEditingNodeId(node.id);
  }, [isEditable]);

  const handleAddChild = useCallback((parentNode: DecisionNode, childType: DecisionNode['type']) => {
    if (!isEditable || !onNodeAdd) return;
    onNodeAdd(parentNode.id, childType);
  }, [isEditable, onNodeAdd]);

  const handleDeleteNode = useCallback((nodeId: string) => {
    if (!isEditable || !onNodeDelete) return;
    onNodeDelete(nodeId);
  }, [isEditable, onNodeDelete]);

  const renderNodeEditor = (node: DecisionNode) => {
    if (editingNodeId !== node.id) return null;

    return (
      <div className="absolute top-full left-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg p-4 z-20 min-w-80">
        <h3 className="font-medium mb-3">Edit {node.type} Node</h3>
        
        {/* Question/Name */}
        <div className="mb-3">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {node.type === 'condition' ? 'Question' : 'Name'}
          </label>
          <input
            type="text"
            defaultValue={node.question}
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
            placeholder={`Enter ${node.type} ${node.type === 'condition' ? 'question' : 'name'}...`}
          />
        </div>

        {/* Condition-specific fields */}
        {node.type === 'condition' && (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Variable</label>
              <input
                type="text"
                defaultValue={node.condition?.variable || ''}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                placeholder="variable.name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Operator</label>
              <select 
                defaultValue={node.condition?.operator || 'equals'}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
              >
                <option value="equals">Equals</option>
                <option value="not_equals">Not Equals</option>
                <option value="greater_than">Greater Than</option>
                <option value="less_than">Less Than</option>
                <option value="contains">Contains</option>
                <option value="regex">Regex Match</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Value</label>
              <input
                type="text"
                defaultValue={node.condition?.value || ''}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                placeholder="comparison value"
              />
            </div>
          </div>
        )}

        {/* Action-specific fields */}
        {node.type === 'action' && (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Action Type</label>
              <select 
                defaultValue={node.action?.type || 'llm_call'}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
              >
                <option value="llm_call">LLM Call</option>
                <option value="api_request">API Request</option>
                <option value="data_transform">Data Transform</option>
                <option value="custom">Custom Action</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Parameters (JSON)</label>
              <textarea
                defaultValue={JSON.stringify(node.action?.parameters || {}, null, 2)}
                className="w-full px-3 py-2 border border-gray-300 rounded text-sm h-24"
                placeholder='{"param1": "value1"}'
              />
            </div>
          </div>
        )}

        <div className="flex gap-2 mt-4">
          <button
            onClick={() => {
              // Save logic would go here
              setEditingNodeId(null);
            }}
            className="px-3 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
          >
            Save
          </button>
          <button
            onClick={() => setEditingNodeId(null)}
            className="px-3 py-2 bg-gray-500 text-white rounded text-sm hover:bg-gray-600"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  };

  const renderNode = (node: DecisionNode, level: number = 0) => {
    const isSelected = selectedNodeId === node.id;
    const isInPath = isNodeInExecutionPath(node.id);
    const evaluationResult = getNodeEvaluationResult(node.id);
    const hasChildren = node.children && node.children.length > 0;

    return (
      <div key={node.id} className="relative">
        {/* Node */}
        <div
          className={`relative border-2 rounded-lg p-3 cursor-pointer transition-all max-w-sm ${
            getNodeColor(node.type)
          } ${
            isSelected ? 'ring-2 ring-blue-400' : ''
          } ${
            isInPath ? 'ring-2 ring-green-400 shadow-lg' : ''
          } hover:shadow-md`}
          onClick={() => handleNodeClick(node)}
          onDoubleClick={() => handleNodeEdit(node)}
        >
          {/* Node content */}
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-2 flex-1">
              <span className="text-lg flex-shrink-0">{getNodeIcon(node.type)}</span>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-sm leading-tight break-words">{node.question}</h3>
                
                {/* Condition details */}
                {node.type === 'condition' && node.condition && (
                  <div className="text-xs mt-1 opacity-75">
                    {node.condition.variable} {getOperatorSymbol(node.condition.operator)} {String(node.condition.value)}
                  </div>
                )}
                
                {/* Action details */}
                {node.type === 'action' && node.action && (
                  <div className="text-xs mt-1 opacity-75">
                    {node.action.type.replace('_', ' ')}
                  </div>
                )}

                {/* Evaluation result */}
                {evaluationResult !== undefined && (
                  <div className={`text-xs mt-1 px-2 py-1 rounded ${
                    evaluationResult ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
                  }`}>
                    Result: {String(evaluationResult)}
                  </div>
                )}
              </div>
            </div>

            {/* Node actions */}
            {isEditable && (
              <div className="flex flex-col gap-1 ml-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNodeEdit(node);
                  }}
                  className="text-xs text-blue-600 hover:text-blue-800"
                  title="Edit node"
                >
                  ✏️
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteNode(node.id);
                  }}
                  className="text-xs text-red-600 hover:text-red-800"
                  title="Delete node"
                >
                  🗑️
                </button>
              </div>
            )}
          </div>

          {/* Add child buttons */}
          {isEditable && node.type !== 'output' && (
            <div className="flex gap-1 mt-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleAddChild(node, 'condition');
                }}
                className="px-2 py-1 text-xs bg-yellow-500 text-white rounded hover:bg-yellow-600"
              >
                + Condition
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleAddChild(node, 'action');
                }}
                className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                + Action
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleAddChild(node, 'output');
                }}
                className="px-2 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600"
              >
                + Output
              </button>
            </div>
          )}

          {renderNodeEditor(node)}
        </div>

        {/* Children */}
        {hasChildren && (
          <div className="ml-8 mt-4 space-y-4">
            {/* Connection line */}
            <div className="absolute left-4 top-12 w-0.5 bg-gray-300" 
                 style={{ height: 'calc(100% - 3rem)' }} />
            
            {node.children!.map((child, index) => (
              <div key={child.id} className="relative">
                {/* Horizontal connector */}
                <div className="absolute -left-8 top-4 w-8 h-0.5 bg-gray-300" />
                
                {/* Branch label for conditions */}
                {node.type === 'condition' && (
                  <div className="absolute -left-16 top-3 text-xs text-gray-600 bg-white px-1 rounded">
                    {index === 0 ? 'Yes' : 'No'}
                  </div>
                )}
                
                {renderNode(child, level + 1)}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`decision-tree p-4 ${className}`}>
      {/* Header */}
      <div className="mb-4">
        <h2 className="text-lg font-semibold mb-2">Decision Tree</h2>
        {executionPath.length > 0 && (
          <div className="text-sm text-gray-600">
            Execution Path: {executionPath.length} nodes traversed
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex gap-4 mb-6 text-xs">
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 rounded bg-yellow-100 border border-yellow-500"></div>
          <span>Condition</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 rounded bg-blue-100 border border-blue-500"></div>
          <span>Action</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 rounded bg-green-100 border border-green-500"></div>
          <span>Output</span>
        </div>
        {executionPath.length > 0 && (
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 rounded bg-white border-2 border-green-400"></div>
            <span>In Execution Path</span>
          </div>
        )}
      </div>

      {/* Tree visualization */}
      <div className="overflow-auto">
        {renderNode(rootNode)}
      </div>

      {/* Selected node details */}
      {selectedNodeId && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium mb-2">Node Details</h3>
          {(() => {
            const findNode = (node: DecisionNode, id: string): DecisionNode | null => {
              if (node.id === id) return node;
              if (node.children) {
                for (const child of node.children) {
                  const found = findNode(child, id);
                  if (found) return found;
                }
              }
              return null;
            };
            
            const selectedNode = findNode(rootNode, selectedNodeId);
            if (!selectedNode) return <div>Node not found</div>;
            
            return (
              <div className="text-sm space-y-2">
                <div><strong>ID:</strong> {selectedNode.id}</div>
                <div><strong>Type:</strong> {selectedNode.type}</div>
                <div><strong>Question:</strong> {selectedNode.question}</div>
                {selectedNode.condition && (
                  <div><strong>Condition:</strong> {JSON.stringify(selectedNode.condition, null, 2)}</div>
                )}
                {selectedNode.action && (
                  <div><strong>Action:</strong> {JSON.stringify(selectedNode.action, null, 2)}</div>
                )}
                {selectedNode.metadata && (
                  <div><strong>Metadata:</strong>
                    <pre className="mt-1 text-xs bg-gray-100 p-2 rounded overflow-x-auto">
                      {JSON.stringify(selectedNode.metadata, null, 2)}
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

export default DecisionTree;