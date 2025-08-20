import React, { useState, useMemo } from 'react';

export interface ApprovalStep {
  id: string;
  name: string;
  description?: string;
  type: 'individual' | 'any_of' | 'all_of' | 'majority' | 'custom';
  status: 'pending' | 'approved' | 'rejected' | 'skipped' | 'expired';
  approvers: {
    id: string;
    name: string;
    email?: string;
    role: string;
    required: boolean;
    status: 'pending' | 'approved' | 'rejected';
    approvedAt?: Date;
    comments?: string;
  }[];
  requiredApprovals: number;
  currentApprovals: number;
  deadline?: Date;
  escalation?: {
    afterHours: number;
    escalateTo: string[];
  };
  conditions?: {
    variable: string;
    operator: string;
    value: any;
  }[];
}

export interface ApprovalWorkflow {
  id: string;
  name: string;
  description?: string;
  status: 'draft' | 'active' | 'pending' | 'approved' | 'rejected' | 'cancelled';
  requestedBy: string;
  requestedAt: Date;
  completedAt?: Date;
  steps: ApprovalStep[];
  currentStepId?: string;
  metadata?: {
    resourceType: string;
    resourceId: string;
    changeDescription: string;
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
    businessJustification: string;
  };
}

export interface ApprovalWorkflowProps {
  workflow: ApprovalWorkflow;
  currentUserId?: string;
  onApprove?: (stepId: string, comments?: string) => void;
  onReject?: (stepId: string, comments: string) => void;
  onEscalate?: (stepId: string) => void;
  onWithdraw?: () => void;
  onSkip?: (stepId: string) => void;
  showHistory?: boolean;
  showComments?: boolean;
  allowBulkActions?: boolean;
  className?: string;
}

const getStatusIcon = (status: ApprovalStep['status'] | ApprovalWorkflow['status']) => {
  switch (status) {
    case 'pending':
      return '⏳';
    case 'approved':
      return '✅';
    case 'rejected':
      return '❌';
    case 'skipped':
      return '⏭️';
    case 'expired':
      return '⏰';
    case 'draft':
      return '📝';
    case 'active':
      return '🔄';
    case 'cancelled':
      return '⛔';
    default:
      return '○';
  }
};

const getStatusColor = (status: ApprovalStep['status'] | ApprovalWorkflow['status']) => {
  switch (status) {
    case 'pending':
      return 'text-yellow-600 bg-yellow-100 border-yellow-300';
    case 'approved':
      return 'text-green-600 bg-green-100 border-green-300';
    case 'rejected':
      return 'text-red-600 bg-red-100 border-red-300';
    case 'skipped':
      return 'text-gray-600 bg-gray-100 border-gray-300';
    case 'expired':
      return 'text-orange-600 bg-orange-100 border-orange-300';
    case 'draft':
      return 'text-blue-600 bg-blue-100 border-blue-300';
    case 'active':
      return 'text-purple-600 bg-purple-100 border-purple-300';
    case 'cancelled':
      return 'text-gray-600 bg-gray-100 border-gray-300';
    default:
      return 'text-gray-600 bg-gray-100 border-gray-300';
  }
};

const getRiskLevelColor = (level: string) => {
  switch (level) {
    case 'critical':
      return 'text-red-700 bg-red-100 border-red-300';
    case 'high':
      return 'text-orange-700 bg-orange-100 border-orange-300';
    case 'medium':
      return 'text-yellow-700 bg-yellow-100 border-yellow-300';
    case 'low':
      return 'text-green-700 bg-green-100 border-green-300';
    default:
      return 'text-gray-700 bg-gray-100 border-gray-300';
  }
};

const formatRelativeTime = (date: Date) => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  
  if (Math.abs(diffMins) < 1) return 'Just now';
  if (diffMins > 0) {
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return `${Math.floor(diffMins / 1440)}d ago`;
  } else {
    if (Math.abs(diffMins) < 60) return `In ${Math.abs(diffMins)}m`;
    if (Math.abs(diffMins) < 1440) return `In ${Math.floor(Math.abs(diffMins) / 60)}h`;
    return `In ${Math.floor(Math.abs(diffMins) / 1440)}d`;
  }
};

export const ApprovalWorkflow: React.FC<ApprovalWorkflowProps> = ({
  workflow,
  currentUserId,
  onApprove,
  onReject,
  onEscalate,
  onWithdraw,
  onSkip,
  showHistory = true,
  showComments = true,
  allowBulkActions = false,
  className = ''
}) => {
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);
  const [approvalComment, setApprovalComment] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showRejectionModal, setShowRejectionModal] = useState(false);

  const workflowStats = useMemo(() => {
    const stats = {
      totalSteps: workflow.steps.length,
      approvedSteps: workflow.steps.filter(s => s.status === 'approved').length,
      rejectedSteps: workflow.steps.filter(s => s.status === 'rejected').length,
      pendingSteps: workflow.steps.filter(s => s.status === 'pending').length,
      totalApprovers: workflow.steps.reduce((sum, step) => sum + step.approvers.length, 0),
      progress: 0
    };
    
    const completedSteps = workflow.steps.filter(s => 
      ['approved', 'rejected', 'skipped'].includes(s.status)
    ).length;
    
    stats.progress = stats.totalSteps > 0 ? (completedSteps / stats.totalSteps) * 100 : 0;
    
    return stats;
  }, [workflow]);

  const currentStep = useMemo(() => {
    if (workflow.currentStepId) {
      return workflow.steps.find(step => step.id === workflow.currentStepId);
    }
    return workflow.steps.find(step => step.status === 'pending');
  }, [workflow]);

  const userCanApprove = (step: ApprovalStep) => {
    if (!currentUserId) return false;
    const approver = step.approvers.find(a => a.id === currentUserId);
    return approver && approver.status === 'pending';
  };

  const isStepExpired = (step: ApprovalStep) => {
    return step.deadline && new Date() > step.deadline && step.status === 'pending';
  };

  const getStepRequirementText = (step: ApprovalStep) => {
    switch (step.type) {
      case 'individual':
        return 'Individual approval required';
      case 'any_of':
        return 'Any one approval required';
      case 'all_of':
        return 'All approvals required';
      case 'majority':
        return 'Majority approval required';
      case 'custom':
        return `${step.requiredApprovals} of ${step.approvers.length} approvals required`;
      default:
        return 'Approval required';
    }
  };

  const handleApprove = (stepId: string) => {
    if (onApprove) {
      onApprove(stepId, approvalComment);
      setApprovalComment('');
      setShowApprovalModal(false);
    }
  };

  const handleReject = (stepId: string) => {
    if (onReject && rejectionReason.trim()) {
      onReject(stepId, rejectionReason);
      setRejectionReason('');
      setShowRejectionModal(false);
    }
  };

  const renderApprover = (stepId: string, approver: ApprovalStep['approvers'][0]) => {
    const canApprove = currentUserId === approver.id && approver.status === 'pending';
    
    return (
      <div
        key={approver.id}
        className={`p-3 border rounded-lg ${getStatusColor(approver.status)} ${
          canApprove ? 'ring-2 ring-blue-400' : ''
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-sm">{getStatusIcon(approver.status)}</span>
            <div>
              <h4 className="font-medium text-sm">{approver.name}</h4>
              <p className="text-xs text-gray-600">{approver.role}</p>
            </div>
            {approver.required && (
              <span className="px-2 py-1 bg-red-100 text-red-600 text-xs rounded-full">
                Required
              </span>
            )}
          </div>
          
          {canApprove && (
            <div className="flex gap-1">
              <button
                onClick={() => {
                  setSelectedStepId(stepId);
                  setShowApprovalModal(true);
                }}
                className="px-3 py-1 bg-green-500 text-white text-xs rounded hover:bg-green-600"
              >
                ✅ Approve
              </button>
              <button
                onClick={() => {
                  setSelectedStepId(stepId);
                  setShowRejectionModal(true);
                }}
                className="px-3 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600"
              >
                ❌ Reject
              </button>
            </div>
          )}
        </div>
        
        {approver.approvedAt && (
          <div className="text-xs text-gray-600 mb-1">
            {approver.status === 'approved' ? 'Approved' : 'Rejected'} {formatRelativeTime(approver.approvedAt)}
          </div>
        )}
        
        {showComments && approver.comments && (
          <div className="text-xs bg-white bg-opacity-50 p-2 rounded mt-2">
            "{approver.comments}"
          </div>
        )}
      </div>
    );
  };

  const renderStep = (step: ApprovalStep, index: number) => {
    const isSelected = selectedStepId === step.id;
    const isCurrent = workflow.currentStepId === step.id;
    const expired = isStepExpired(step);
    const canUserApprove = userCanApprove(step);

    return (
      <div
        key={step.id}
        className={`border-2 rounded-lg p-4 ${getStatusColor(step.status)} ${
          isCurrent ? 'ring-2 ring-blue-400' : ''
        } ${expired ? 'ring-2 ring-red-400' : ''}`}
      >
        {/* Step header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <span className="text-xl">{getStatusIcon(step.status)}</span>
            <div>
              <h3 className="font-semibold text-lg">{step.name}</h3>
              {step.description && (
                <p className="text-sm text-gray-600 mt-1">{step.description}</p>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {expired && (
              <span className="px-2 py-1 bg-red-100 text-red-600 text-xs rounded-full">
                Expired
              </span>
            )}
            {isCurrent && (
              <span className="px-2 py-1 bg-blue-100 text-blue-600 text-xs rounded-full">
                Current
              </span>
            )}
          </div>
        </div>

        {/* Step metadata */}
        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
          <span>{getStepRequirementText(step)}</span>
          <span>Progress: {step.currentApprovals}/{step.requiredApprovals}</span>
          {step.deadline && (
            <span>Deadline: {step.deadline.toLocaleDateString()}</span>
          )}
        </div>

        {/* Progress bar */}
        <div className="mb-4">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                step.status === 'approved' ? 'bg-green-600' :
                step.status === 'rejected' ? 'bg-red-600' :
                'bg-blue-600'
              }`}
              style={{ 
                width: `${step.requiredApprovals > 0 ? (step.currentApprovals / step.requiredApprovals) * 100 : 0}%` 
              }}
            />
          </div>
        </div>

        {/* Approvers */}
        <div className="space-y-2">
          <h4 className="font-medium text-sm text-gray-700">
            Approvers ({step.approvers.length})
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {step.approvers.map(approver => renderApprover(step.id, approver))}
          </div>
        </div>

        {/* Step actions */}
        {canUserApprove && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800 mb-2">
              Your approval is required for this step.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setSelectedStepId(step.id);
                  setShowApprovalModal(true);
                }}
                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
              >
                ✅ Approve
              </button>
              <button
                onClick={() => {
                  setSelectedStepId(step.id);
                  setShowRejectionModal(true);
                }}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
              >
                ❌ Reject
              </button>
            </div>
          </div>
        )}

        {/* Escalation info */}
        {step.escalation && step.status === 'pending' && (
          <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded text-sm">
            <span className="text-yellow-700">
              ⚡ Will escalate after {step.escalation.afterHours} hours to: {step.escalation.escalateTo.join(', ')}
            </span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`approval-workflow ${className}`}>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-semibold">{workflow.name}</h2>
            <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(workflow.status)}`}>
              {getStatusIcon(workflow.status)} {workflow.status}
            </span>
          </div>
          
          {onWithdraw && workflow.status === 'pending' && currentUserId === workflow.requestedBy && (
            <button
              onClick={onWithdraw}
              className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              Withdraw Request
            </button>
          )}
        </div>

        {workflow.description && (
          <p className="text-gray-600 mb-3">{workflow.description}</p>
        )}

        {/* Request metadata */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Requested by:</span>
            <div className="font-medium">{workflow.requestedBy}</div>
          </div>
          <div>
            <span className="text-gray-600">Requested at:</span>
            <div className="font-medium">{workflow.requestedAt.toLocaleDateString()}</div>
          </div>
          {workflow.metadata?.riskLevel && (
            <div>
              <span className="text-gray-600">Risk Level:</span>
              <div className={`inline-block px-2 py-1 rounded-full text-xs ${getRiskLevelColor(workflow.metadata.riskLevel)}`}>
                {workflow.metadata.riskLevel.toUpperCase()}
              </div>
            </div>
          )}
          {workflow.completedAt && (
            <div>
              <span className="text-gray-600">Completed:</span>
              <div className="font-medium">{workflow.completedAt.toLocaleDateString()}</div>
            </div>
          )}
        </div>

        {/* Overall progress */}
        <div className="mt-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium">
              Overall Progress: {workflowStats.approvedSteps} of {workflowStats.totalSteps} steps approved
            </span>
            <span className="text-sm text-gray-600">
              {workflowStats.progress.toFixed(1)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className={`h-3 rounded-full transition-all duration-500 ${
                workflow.status === 'approved' ? 'bg-green-600' :
                workflow.status === 'rejected' ? 'bg-red-600' :
                workflow.status === 'pending' ? 'bg-blue-600' :
                'bg-gray-600'
              }`}
              style={{ width: `${workflowStats.progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Workflow metadata */}
      {workflow.metadata && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium mb-3">Request Details</h3>
          <div className="space-y-2 text-sm">
            {workflow.metadata.resourceType && (
              <div><strong>Resource:</strong> {workflow.metadata.resourceType} ({workflow.metadata.resourceId})</div>
            )}
            {workflow.metadata.changeDescription && (
              <div><strong>Change:</strong> {workflow.metadata.changeDescription}</div>
            )}
            {workflow.metadata.businessJustification && (
              <div><strong>Justification:</strong> {workflow.metadata.businessJustification}</div>
            )}
          </div>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-green-50 p-3 rounded-lg">
          <div className="text-xs text-green-600 font-medium">Approved</div>
          <div className="text-lg font-semibold text-green-900">{workflowStats.approvedSteps}</div>
        </div>
        <div className="bg-red-50 p-3 rounded-lg">
          <div className="text-xs text-red-600 font-medium">Rejected</div>
          <div className="text-lg font-semibold text-red-900">{workflowStats.rejectedSteps}</div>
        </div>
        <div className="bg-yellow-50 p-3 rounded-lg">
          <div className="text-xs text-yellow-600 font-medium">Pending</div>
          <div className="text-lg font-semibold text-yellow-900">{workflowStats.pendingSteps}</div>
        </div>
        <div className="bg-gray-50 p-3 rounded-lg">
          <div className="text-xs text-gray-600 font-medium">Approvers</div>
          <div className="text-lg font-semibold text-gray-900">{workflowStats.totalApprovers}</div>
        </div>
      </div>

      {/* Current step highlight */}
      {currentStep && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="font-medium text-blue-900 mb-2">Current Step</h3>
          <div className="text-blue-800">
            {currentStep.name} - {getStepRequirementText(currentStep)}
          </div>
          {currentStep.deadline && (
            <div className="text-sm text-blue-700 mt-1">
              Deadline: {currentStep.deadline.toLocaleDateString()} ({formatRelativeTime(currentStep.deadline)})
            </div>
          )}
        </div>
      )}

      {/* Approval steps */}
      <div className="space-y-4">
        <h3 className="font-medium text-gray-700">Approval Steps</h3>
        {workflow.steps.map((step, index) => renderStep(step, index))}
      </div>

      {/* Approval Modal */}
      {showApprovalModal && selectedStepId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Approve Step</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Comments (optional)
              </label>
              <textarea
                value={approvalComment}
                onChange={(e) => setApprovalComment(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg"
                rows={3}
                placeholder="Add any comments about your approval..."
              />
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowApprovalModal(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleApprove(selectedStepId)}
                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
              >
                ✅ Approve
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {showRejectionModal && selectedStepId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Reject Step</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for rejection *
              </label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg"
                rows={3}
                placeholder="Please provide a reason for rejection..."
                required
              />
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowRejectionModal(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleReject(selectedStepId)}
                disabled={!rejectionReason.trim()}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                ❌ Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprovalWorkflow;