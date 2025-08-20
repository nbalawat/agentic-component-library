import React, { useState } from 'react';

// Import all process workflow components
import WorkflowBuilder, { WorkflowNode, WorkflowConnection } from '../components/process-workflow/workflow-builder';
import StepProgress, { ProgressStep } from '../components/process-workflow/step-progress';
import TaskQueue, { QueueTask } from '../components/process-workflow/task-queue';
import ProcessTimeline, { TimelineEvent, TimelineMilestone } from '../components/process-workflow/process-timeline';
import WorkflowExecutor, { WorkflowExecution, ExecutionStep } from '../components/process-workflow/workflow-executor';
import DecisionTree, { DecisionNode } from '../components/process-workflow/decision-tree';
import PipelineStatus, { Pipeline, PipelineStage } from '../components/process-workflow/pipeline-status';
import ApprovalWorkflow, { ApprovalWorkflow as ApprovalWorkflowType } from '../components/process-workflow/approval-workflow';
import BatchProcessor, { BatchJob } from '../components/process-workflow/batch-processor';
import StateMachine, { StateMachine as StateMachineType } from '../components/process-workflow/state-machine';
import ParallelTasks, { ParallelGroup } from '../components/process-workflow/parallel-tasks';
import ConditionalLogic, { ConditionalGroup } from '../components/process-workflow/conditional-logic';
import LoopController, { LoopController as LoopControllerType } from '../components/process-workflow/loop-controller';
import ErrorHandler, { ErrorHandler as ErrorHandlerType, ErrorInstance } from '../components/process-workflow/error-handler';
import WorkflowAnalytics, { WorkflowPerformanceData } from '../components/process-workflow/workflow-analytics';

const ProcessWorkflowDemo = () => {
  const [activeTab, setActiveTab] = useState<string>('workflow-builder');

  // Sample data for each component
  const sampleWorkflow = {
    id: 'workflow-1',
    name: 'AI Agent Content Processing',
    nodes: [
      {
        id: 'start-1',
        type: 'start' as const,
        name: 'Start Process',
        position: { x: 50, y: 100 },
        data: {},
        status: 'completed' as const
      },
      {
        id: 'task-1',
        type: 'task' as const,
        name: 'Extract Content',
        position: { x: 200, y: 100 },
        data: { action: 'extract_content', parameters: { source: 'document' } },
        status: 'running' as const
      },
      {
        id: 'decision-1',
        type: 'decision' as const,
        name: 'Content Valid?',
        position: { x: 350, y: 100 },
        data: { condition: 'content.length > 0' },
        status: 'pending' as const
      },
      {
        id: 'end-1',
        type: 'end' as const,
        name: 'Complete',
        position: { x: 500, y: 100 },
        data: {},
        status: 'pending' as const
      }
    ] as WorkflowNode[],
    connections: [
      { id: 'conn-1', sourceId: 'start-1', targetId: 'task-1', label: 'begin' },
      { id: 'conn-2', sourceId: 'task-1', targetId: 'decision-1', label: 'process' },
      { id: 'conn-3', sourceId: 'decision-1', targetId: 'end-1', label: 'yes', condition: 'valid' }
    ] as WorkflowConnection[]
  };

  const sampleSteps: ProgressStep[] = [
    {
      id: 'step-1',
      title: 'Initialize Agent',
      status: 'completed',
      validationState: 'valid',
      estimatedDuration: 5,
      actualDuration: 4.2
    },
    {
      id: 'step-2', 
      title: 'Load Knowledge Base',
      status: 'active',
      validationState: 'validating',
      estimatedDuration: 15,
      dependencies: ['step-1']
    },
    {
      id: 'step-3',
      title: 'Process Request',
      status: 'pending',
      validationState: 'unknown',
      estimatedDuration: 30,
      dependencies: ['step-2']
    },
    {
      id: 'step-4',
      title: 'Generate Response',
      status: 'pending',
      validationState: 'unknown',
      estimatedDuration: 20,
      dependencies: ['step-3']
    }
  ];

  const sampleTasks: QueueTask[] = [
    {
      id: 'task-1',
      title: 'Process Document',
      type: 'llm_call',
      priority: 'high',
      status: 'running',
      queuedAt: new Date(Date.now() - 300000),
      progress: 65,
      assignedAgent: 'agent-1',
      estimatedDuration: 120
    },
    {
      id: 'task-2',
      title: 'API Integration',
      type: 'api_request',
      priority: 'medium',
      status: 'queued',
      queuedAt: new Date(Date.now() - 180000),
      assignedAgent: 'agent-2',
      estimatedDuration: 45
    },
    {
      id: 'task-3',
      title: 'Data Analysis',
      type: 'data_processing',
      priority: 'critical',
      status: 'failed',
      queuedAt: new Date(Date.now() - 600000),
      error: 'Connection timeout',
      retryCount: 2,
      maxRetries: 3
    }
  ];

  const sampleEvents: TimelineEvent[] = [
    {
      id: 'event-1',
      timestamp: new Date(Date.now() - 3600000),
      type: 'milestone',
      title: 'Workflow Started',
      status: 'completed',
      actor: 'system',
      duration: 2
    },
    {
      id: 'event-2',
      timestamp: new Date(Date.now() - 1800000),
      type: 'agent_action',
      title: 'LLM Processing',
      status: 'completed',
      actor: 'claude-3',
      duration: 45,
      metadata: { tokens: 2500 }
    },
    {
      id: 'event-3',
      timestamp: new Date(Date.now() - 300000),
      type: 'error',
      title: 'API Rate Limited',
      status: 'failed',
      actor: 'api-client',
      impact: 'medium'
    }
  ];

  const sampleMilestones: TimelineMilestone[] = [
    {
      id: 'milestone-1',
      title: 'Phase 1 Complete',
      targetDate: new Date(Date.now() - 3600000),
      actualDate: new Date(Date.now() - 3500000),
      status: 'completed',
      progress: 100
    },
    {
      id: 'milestone-2',
      title: 'Phase 2 Complete',
      targetDate: new Date(Date.now() + 3600000),
      status: 'in_progress',
      progress: 75,
      criticalPath: true
    }
  ];

  const sampleExecution: WorkflowExecution = {
    id: 'exec-1',
    workflowId: 'workflow-1',
    name: 'Content Processing Workflow',
    status: 'running',
    progress: 60,
    completedSteps: 3,
    totalSteps: 5,
    currentStepId: 'step-3',
    steps: [
      {
        id: 'step-1',
        workflowId: 'workflow-1',
        nodeId: 'start-1',
        name: 'Initialize',
        type: 'start',
        status: 'completed',
        duration: 2.5,
        startTime: new Date(Date.now() - 300000),
        endTime: new Date(Date.now() - 297500)
      },
      {
        id: 'step-2',
        workflowId: 'workflow-1', 
        nodeId: 'task-1',
        name: 'Process Content',
        type: 'task',
        status: 'completed',
        duration: 45.2,
        startTime: new Date(Date.now() - 295000),
        endTime: new Date(Date.now() - 249800),
        resourceUsage: { cpu: 85, memory: 1024000, tokens: 2500 }
      },
      {
        id: 'step-3',
        workflowId: 'workflow-1',
        nodeId: 'decision-1', 
        name: 'Validate Result',
        type: 'decision',
        status: 'running',
        progress: 80,
        startTime: new Date(Date.now() - 60000),
        logs: ['Starting validation...', 'Checking content format', 'Running quality checks']
      }
    ] as ExecutionStep[]
  };

  const sampleDecisionTree: DecisionNode = {
    id: 'root',
    question: 'Is user authenticated?',
    type: 'condition',
    condition: {
      variable: 'user.authenticated',
      operator: 'equals',
      value: true,
      dataType: 'boolean'
    },
    position: { x: 100, y: 100 },
    children: [
      {
        id: 'auth-success',
        question: 'Process Request',
        type: 'action',
        action: {
          type: 'llm_call',
          parameters: { model: 'claude-3', max_tokens: 1000 }
        },
        position: { x: 250, y: 50 }
      },
      {
        id: 'auth-fail',
        question: 'Request Login',
        type: 'output',
        position: { x: 250, y: 150 }
      }
    ]
  };

  const samplePipeline: Pipeline = {
    id: 'pipeline-1',
    name: 'AI Model Deployment',
    status: 'running',
    trigger: 'push',
    branch: 'main',
    commit: 'a1b2c3d4',
    author: 'developer@company.com',
    startTime: new Date(Date.now() - 900000),
    environment: 'production',
    stages: [
      {
        id: 'stage-1',
        name: 'Build',
        status: 'success',
        startTime: new Date(Date.now() - 900000),
        endTime: new Date(Date.now() - 780000),
        duration: 120,
        jobs: [
          {
            id: 'job-1',
            name: 'Install Dependencies',
            status: 'success',
            duration: 45,
            command: 'npm install'
          },
          {
            id: 'job-2',
            name: 'Build Application',
            status: 'success',
            duration: 75,
            command: 'npm run build'
          }
        ]
      },
      {
        id: 'stage-2',
        name: 'Test',
        status: 'running',
        startTime: new Date(Date.now() - 600000),
        jobs: [
          {
            id: 'job-3',
            name: 'Unit Tests',
            status: 'success',
            duration: 30
          },
          {
            id: 'job-4',
            name: 'Integration Tests',
            status: 'running'
          }
        ]
      }
    ] as PipelineStage[]
  };

  const sampleApprovalWorkflow: ApprovalWorkflowType = {
    id: 'approval-1',
    name: 'Model Deployment Approval',
    status: 'pending',
    requestedBy: 'john.doe@company.com',
    requestedAt: new Date(Date.now() - 3600000),
    steps: [
      {
        id: 'step-1',
        name: 'Technical Review',
        type: 'any_of',
        status: 'approved',
        requiredApprovals: 1,
        currentApprovals: 1,
        approvers: [
          {
            id: 'tech-lead',
            name: 'Alice Smith',
            email: 'alice@company.com',
            role: 'Tech Lead',
            required: true,
            status: 'approved',
            approvedAt: new Date(Date.now() - 1800000),
            comments: 'Code looks good, tests are passing.'
          }
        ]
      },
      {
        id: 'step-2',
        name: 'Security Review',
        type: 'individual',
        status: 'pending',
        requiredApprovals: 1,
        currentApprovals: 0,
        approvers: [
          {
            id: 'sec-team',
            name: 'Bob Johnson',
            email: 'bob@company.com',
            role: 'Security Engineer',
            required: true,
            status: 'pending'
          }
        ],
        deadline: new Date(Date.now() + 86400000)
      }
    ]
  };

  const sampleBatchJob: BatchJob = {
    id: 'batch-1',
    name: 'Document Processing Batch',
    status: 'running',
    totalItems: 1000,
    processedItems: 650,
    successfulItems: 620,
    failedItems: 25,
    skippedItems: 5,
    batchSize: 10,
    maxRetries: 3,
    parallelism: 4,
    throughput: 12.5,
    settings: {
      continueOnError: true,
      timeoutPerItem: 30,
      retryDelay: 5
    },
    processor: {
      type: 'llm_batch',
      config: { model: 'claude-3', temperature: 0.7 }
    },
    items: Array.from({ length: 20 }, (_, i) => ({
      id: `item-${i + 1}`,
      name: `Document ${i + 1}`,
      data: { text: `Sample document ${i + 1}` },
      status: i < 15 ? 'completed' : i < 18 ? 'running' : 'pending',
      progress: i < 15 ? 100 : i < 18 ? Math.random() * 100 : 0,
      duration: i < 15 ? Math.random() * 30 : undefined
    } as any))
  };

  const sampleStateMachine: StateMachineType = {
    id: 'state-machine-1',
    name: 'Agent Processing State Machine',
    currentStateId: 'processing',
    states: [
      {
        id: 'idle',
        name: 'Idle',
        type: 'initial',
        isActive: false,
        position: { x: 100, y: 100 }
      },
      {
        id: 'processing',
        name: 'Processing',
        type: 'intermediate',
        isActive: true,
        position: { x: 300, y: 100 },
        entryActions: ['log_start', 'initialize_context']
      },
      {
        id: 'completed',
        name: 'Completed',
        type: 'final',
        isActive: false,
        position: { x: 500, y: 100 }
      },
      {
        id: 'error',
        name: 'Error',
        type: 'error',
        isActive: false,
        position: { x: 300, y: 200 }
      }
    ],
    transitions: [
      {
        id: 'trans-1',
        fromStateId: 'idle',
        toStateId: 'processing',
        event: 'start_processing'
      },
      {
        id: 'trans-2',
        fromStateId: 'processing',
        toStateId: 'completed',
        event: 'finish_processing'
      },
      {
        id: 'trans-3',
        fromStateId: 'processing',
        toStateId: 'error',
        event: 'error_occurred'
      }
    ],
    history: [
      {
        timestamp: new Date(Date.now() - 300000),
        fromStateId: 'idle',
        toStateId: 'processing',
        event: 'start_processing'
      }
    ]
  };

  const sampleParallelGroups: ParallelGroup[] = [
    {
      id: 'group-1',
      name: 'Content Analysis Group',
      status: 'running',
      maxConcurrency: 3,
      currentConcurrency: 2,
      completionStrategy: 'all',
      failureStrategy: 'continue',
      settings: {
        retryCount: 2,
        retryDelayMs: 1000
      },
      tasks: [
        {
          id: 'task-1',
          name: 'Sentiment Analysis',
          status: 'completed',
          priority: 'high',
          duration: 25.5,
          assignedWorker: 'worker-1'
        },
        {
          id: 'task-2',
          name: 'Entity Extraction',
          status: 'running',
          priority: 'medium',
          progress: 75,
          assignedWorker: 'worker-2'
        },
        {
          id: 'task-3',
          name: 'Language Detection',
          status: 'pending',
          priority: 'low'
        }
      ]
    }
  ];

  const sampleConditionalGroups: ConditionalGroup[] = [
    {
      id: 'group-1',
      name: 'Content Validation Rules',
      operator: 'AND',
      isActive: true,
      evaluationResult: true,
      rules: [
        {
          id: 'rule-1',
          name: 'Content Length Check',
          condition: {
            variable: 'content.length',
            operator: 'greater_than',
            value: 100,
            dataType: 'number'
          },
          action: {
            type: 'execute',
            target: 'process_content'
          },
          isActive: true,
          evaluationResult: true
        },
        {
          id: 'rule-2',
          name: 'Language Check',
          condition: {
            variable: 'content.language',
            operator: 'equals',
            value: 'en',
            dataType: 'string'
          },
          action: {
            type: 'set_variable',
            parameters: { language_confirmed: true }
          },
          isActive: true,
          evaluationResult: true
        }
      ]
    }
  ];

  const sampleLoops: LoopControllerType[] = [
    {
      id: 'loop-1',
      name: 'Document Processing Loop',
      type: 'for_each',
      status: 'running',
      currentIteration: 3,
      totalIterations: 10,
      settings: {
        timeoutPerIteration: 60000,
        retryFailedIterations: true,
        breakOnFirstError: false,
        collectResults: true
      },
      iterations: Array.from({ length: 10 }, (_, i) => ({
        index: i,
        data: { documentId: i + 1 },
        status: i < 2 ? 'completed' : i === 2 ? 'running' : 'pending',
        duration: i < 2 ? Math.random() * 30 : undefined,
        progress: i === 2 ? 60 : undefined
      }))
    }
  ];

  const sampleErrorHandlers: ErrorHandlerType[] = [
    {
      id: 'handler-1',
      name: 'API Error Handler',
      status: 'active',
      errorPattern: {
        types: ['network', 'timeout'],
        severities: ['medium', 'high'],
        messagePattern: 'API.*timeout'
      },
      retryPolicy: {
        enabled: true,
        maxAttempts: 3,
        backoffStrategy: 'exponential',
        baseDelayMs: 1000,
        maxDelayMs: 10000,
        retryableErrors: ['timeout', 'rate_limit']
      },
      escalationRules: [
        {
          afterAttempts: 3,
          escalateTo: ['dev-team@company.com'],
          notificationMethod: 'email'
        }
      ],
      fallbackActions: [
        {
          type: 'alternative_path',
          parameters: { fallback_service: 'backup_api' }
        }
      ],
      handledErrors: [],
      metrics: {
        totalErrors: 45,
        resolvedErrors: 38,
        retriedErrors: 15,
        escalatedErrors: 2
      }
    }
  ];

  const sampleRecentErrors: ErrorInstance[] = [
    {
      id: 'error-1',
      timestamp: new Date(Date.now() - 300000),
      type: 'network',
      severity: 'high',
      message: 'API request timeout after 30 seconds',
      resolved: false,
      source: {
        component: 'APIClient',
        function: 'makeRequest',
        line: 45
      }
    },
    {
      id: 'error-2',
      timestamp: new Date(Date.now() - 600000),
      type: 'validation',
      severity: 'medium',
      message: 'Invalid input parameter: missing required field',
      resolved: true,
      resolvedAt: new Date(Date.now() - 300000),
      resolution: 'Added input validation middleware'
    }
  ];

  const sampleAnalyticsData: WorkflowPerformanceData[] = [
    {
      workflowId: 'workflow-1',
      workflowName: 'Content Processing',
      executions: {
        total: 1250,
        successful: 1180,
        failed: 45,
        cancelled: 25
      },
      performance: {
        avgDuration: 45.2,
        minDuration: 12.5,
        maxDuration: 180.3,
        p95Duration: 120.0
      },
      throughput: {
        execPerHour: 52.1,
        execPerDay: 1250
      },
      reliability: {
        successRate: 94.4,
        failureRate: 3.6,
        uptime: 99.2
      },
      resourceUsage: {
        avgCpu: 35.5,
        avgMemory: 2048000,
        avgTokens: 2500,
        cost: 125.50
      },
      trends: Array.from({ length: 24 }, (_, i) => ({
        timestamp: new Date(Date.now() - (23 - i) * 3600000),
        executions: Math.floor(Math.random() * 100) + 20,
        avgDuration: Math.random() * 60 + 30,
        successRate: Math.random() * 10 + 90
      }))
    }
  ];

  const components = [
    {
      id: 'workflow-builder',
      name: 'Workflow Builder',
      description: 'Visual workflow builder with drag & drop nodes',
      component: (
        <WorkflowBuilder
          workflow={sampleWorkflow}
          onWorkflowChange={(workflow) => console.log('Workflow changed:', workflow)}
          onNodeSelect={(node) => console.log('Node selected:', node)}
          onExecute={() => console.log('Execute workflow')}
          showGrid={true}
        />
      )
    },
    {
      id: 'step-progress',
      name: 'Step Progress',
      description: 'Multi-step progress indicator with validation states',
      component: (
        <StepProgress
          steps={sampleSteps}
          currentStep="step-2"
          orientation="horizontal"
          variant="detailed"
          showValidation={true}
          showTimings={true}
          onStepClick={(stepId) => console.log('Step clicked:', stepId)}
        />
      )
    },
    {
      id: 'task-queue',
      name: 'Task Queue',
      description: 'Task queue management with priority and status',
      component: (
        <TaskQueue
          tasks={sampleTasks}
          onTaskAction={(taskId, action) => console.log('Task action:', taskId, action)}
          maxConcurrentTasks={5}
          currentRunningTasks={2}
          groupBy="priority"
        />
      )
    },
    {
      id: 'process-timeline',
      name: 'Process Timeline',
      description: 'Interactive process timeline with milestones',
      component: (
        <ProcessTimeline
          events={sampleEvents}
          milestones={sampleMilestones}
          onEventClick={(event) => console.log('Event clicked:', event)}
          showMilestones={true}
          highlightCriticalPath={true}
        />
      )
    },
    {
      id: 'workflow-executor',
      name: 'Workflow Executor',
      description: 'Real-time workflow execution monitor',
      component: (
        <WorkflowExecutor
          execution={sampleExecution}
          onExecutionControl={(action) => console.log('Execution control:', action)}
          showResourceMetrics={true}
          showLogs={true}
        />
      )
    },
    {
      id: 'decision-tree',
      name: 'Decision Tree',
      description: 'Interactive decision tree with branching logic',
      component: (
        <DecisionTree
          rootNode={sampleDecisionTree}
          onNodeSelect={(node) => console.log('Decision node selected:', node)}
          executionPath={['root', 'auth-success']}
        />
      )
    },
    {
      id: 'pipeline-status',
      name: 'Pipeline Status',
      description: 'CI/CD style pipeline status display',
      component: (
        <PipelineStatus
          pipeline={samplePipeline}
          onStageAction={(stageId, action) => console.log('Stage action:', stageId, action)}
          showJobs={true}
          showArtifacts={true}
        />
      )
    },
    {
      id: 'approval-workflow',
      name: 'Approval Workflow',
      description: 'Multi-stage approval process component',
      component: (
        <ApprovalWorkflow
          workflow={sampleApprovalWorkflow}
          currentUserId="sec-team"
          onApprove={(stepId, comments) => console.log('Approved:', stepId, comments)}
          onReject={(stepId, reason) => console.log('Rejected:', stepId, reason)}
          showComments={true}
        />
      )
    },
    {
      id: 'batch-processor',
      name: 'Batch Processor',
      description: 'Batch job processing with progress tracking',
      component: (
        <BatchProcessor
          job={sampleBatchJob}
          onJobAction={(action) => console.log('Batch job action:', action)}
          showItemDetails={true}
        />
      )
    },
    {
      id: 'state-machine',
      name: 'State Machine',
      description: 'Visual state machine with transitions',
      component: (
        <StateMachine
          machine={sampleStateMachine}
          onStateChange={(stateId) => console.log('State changed to:', stateId)}
          onTransitionTrigger={(transitionId) => console.log('Transition triggered:', transitionId)}
          showHistory={true}
        />
      )
    },
    {
      id: 'parallel-tasks',
      name: 'Parallel Tasks',
      description: 'Parallel task execution monitor',
      component: (
        <ParallelTasks
          groups={sampleParallelGroups}
          onTaskAction={(groupId, taskId, action) => console.log('Parallel task action:', groupId, taskId, action)}
          showResourceUsage={true}
          maxWorkers={10}
          currentWorkers={5}
        />
      )
    },
    {
      id: 'conditional-logic',
      name: 'Conditional Logic',
      description: 'Visual conditional logic builder',
      component: (
        <ConditionalLogic
          groups={sampleConditionalGroups}
          variables={{ 'content.length': 150, 'content.language': 'en' }}
          onEvaluate={(groupId) => console.log('Evaluate group:', groupId)}
          showEvaluationResults={true}
        />
      )
    },
    {
      id: 'loop-controller',
      name: 'Loop Controller',
      description: 'Loop and iteration control component',
      component: (
        <LoopController
          loops={sampleLoops}
          onLoopAction={(loopId, action) => console.log('Loop action:', loopId, action)}
          showIterationDetails={true}
          maxVisibleIterations={5}
        />
      )
    },
    {
      id: 'error-handler',
      name: 'Error Handler',
      description: 'Error handling and retry logic display',
      component: (
        <ErrorHandler
          handlers={sampleErrorHandlers}
          recentErrors={sampleRecentErrors}
          onHandlerAction={(handlerId, action) => console.log('Handler action:', handlerId, action)}
          onErrorAction={(errorId, action) => console.log('Error action:', errorId, action)}
          showErrorDetails={true}
        />
      )
    },
    {
      id: 'workflow-analytics',
      name: 'Workflow Analytics',
      description: 'Workflow performance analytics dashboard',
      component: (
        <WorkflowAnalytics
          workflows={sampleAnalyticsData}
          timeRange="24h"
          onTimeRangeChange={(range) => console.log('Time range changed:', range)}
          showCosts={true}
          showResourceUsage={true}
        />
      )
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-900">Process & Workflow Components Demo</h1>
          <p className="text-sm text-gray-600 mt-1">
            Comprehensive showcase of 15 production-ready React TypeScript components for AI agent workflow management
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Tab Navigation */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 overflow-x-auto">
              {components.map((component) => (
                <button
                  key={component.id}
                  onClick={() => setActiveTab(component.id)}
                  className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === component.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {component.name}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Component Display */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          {(() => {
            const activeComponent = components.find(c => c.id === activeTab);
            if (!activeComponent) return null;
            
            return (
              <div>
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-2">
                    {activeComponent.name}
                  </h2>
                  <p className="text-gray-600">
                    {activeComponent.description}
                  </p>
                </div>
                
                <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                  {activeComponent.component}
                </div>
              </div>
            );
          })()}
        </div>

        {/* Component Features */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-3">🎯 Key Features</h3>
            <ul className="text-sm text-gray-600 space-y-2">
              <li>• Production-ready TypeScript components</li>
              <li>• Comprehensive error handling & validation</li>
              <li>• Real-time status updates & monitoring</li>
              <li>• Interactive controls & actions</li>
              <li>• Accessible design with WCAG compliance</li>
            </ul>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-3">🤖 AI Agent Focus</h3>
            <ul className="text-sm text-gray-600 space-y-2">
              <li>• Task orchestration & dependencies</li>
              <li>• LLM call monitoring & token tracking</li>
              <li>• Multi-agent workflow coordination</li>
              <li>• Performance metrics & analytics</li>
              <li>• Error recovery & retry mechanisms</li>
            </ul>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-3">🎨 Design System</h3>
            <ul className="text-sm text-gray-600 space-y-2">
              <li>• Consistent Tailwind CSS styling</li>
              <li>• Multiple size variants & themes</li>
              <li>• Responsive design patterns</li>
              <li>• Dark mode support ready</li>
              <li>• Customizable component props</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProcessWorkflowDemo;