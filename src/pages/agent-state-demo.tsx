import { useState } from 'react';
import { Card } from '../ui/card';
import {
  AgentAvatar,
  StatusBadge,
  ThinkingIndicator,
  ProgressBar,
  LoadingSpinner,
  Heartbeat,
  AgentMood,
  CapabilityIndicator,
  ResponseTime,
  AccuracyMeter,
  ActivityPulse,
  ErrorIndicator,
  WarningIndicator,
  SuccessIndicator,
  AgentHealth,
  ConnectionStatus,
  ProcessingStatus,
  QueueIndicator,
  AgentTemperature,
  ModelIndicator
} from '../components/agent-state';

export function AgentStateDemo() {
  const [temperature, setTemperature] = useState(0.7);
  const [showSuccess, setShowSuccess] = useState(true);

  const capabilities = [
    { name: 'Text Analysis', enabled: true, level: 'expert' as const, icon: '📝' },
    { name: 'Code Generation', enabled: true, level: 'advanced' as const, icon: '💻' },
    { name: 'Image Recognition', enabled: false, level: 'basic' as const, icon: '👁️' },
    { name: 'Voice Synthesis', enabled: true, level: 'basic' as const, icon: '🎤' }
  ];

  const healthMetrics = [
    { name: 'CPU Usage', status: 'healthy' as const, value: '45%', description: 'Normal load' },
    { name: 'Memory', status: 'warning' as const, value: '78%', description: 'High usage' },
    { name: 'API Rate Limit', status: 'healthy' as const, value: '234/1000', description: 'Well within limits' },
    { name: 'Response Time', status: 'critical' as const, value: '2.3s', description: 'Above threshold' }
  ];

  const queueItems = [
    { id: '1', title: 'Analyze financial report', priority: 'high' as const, eta: '2m' },
    { id: '2', title: 'Generate code summary', priority: 'medium' as const, eta: '5m' },
    { id: '3', title: 'Process image batch', priority: 'low' as const, eta: '10m' },
    { id: '4', title: 'Review compliance docs', priority: 'urgent' as const, eta: '30s' }
  ];

  const model = {
    name: 'GPT-4',
    version: '0314',
    provider: 'OpenAI',
    capabilities: ['Text Generation', 'Code Analysis', 'Reasoning'],
    parameters: '175B parameters',
    isActive: true
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🤖 Agent State & Feedback Components
          </h1>
          <p className="text-lg text-gray-600">
            20 specialized components for displaying AI agent status and feedback
          </p>
        </div>

        {/* Avatar & Identity */}
        <Card className="p-6">
          <h2 className="text-2xl font-semibold mb-4">Avatar & Identity</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center space-y-2">
              <AgentAvatar name="GPT" status="thinking" size="lg" />
              <p className="text-sm text-gray-600">Thinking</p>
            </div>
            <div className="text-center space-y-2">
              <AgentAvatar name="Claude" status="online" size="lg" />
              <p className="text-sm text-gray-600">Online</p>
            </div>
            <div className="text-center space-y-2">
              <AgentAvatar name="Bard" status="busy" size="lg" />
              <p className="text-sm text-gray-600">Busy</p>
            </div>
            <div className="text-center space-y-2">
              <AgentAvatar name="AI" status="offline" size="lg" />
              <p className="text-sm text-gray-600">Offline</p>
            </div>
          </div>
        </Card>

        {/* Status & Badges */}
        <Card className="p-6">
          <h2 className="text-2xl font-semibold mb-4">Status & Badges</h2>
          <div className="flex flex-wrap gap-4">
            <StatusBadge status="success" label="Processing Complete" />
            <StatusBadge status="warning" label="Rate Limited" pulse />
            <StatusBadge status="error" label="Connection Failed" />
            <StatusBadge status="info" label="New Model Available" />
            <StatusBadge status="neutral" label="Idle" size="lg" />
          </div>
        </Card>

        {/* Activity Indicators */}
        <Card className="p-6">
          <h2 className="text-2xl font-semibold mb-4">Activity Indicators</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center space-y-3">
              <ThinkingIndicator type="dots" text="Processing..." />
              <p className="text-sm text-gray-600">Dots Animation</p>
            </div>
            <div className="text-center space-y-3">
              <LoadingSpinner type="circle" size="lg" color="blue" />
              <p className="text-sm text-gray-600">Circle Spinner</p>
            </div>
            <div className="text-center space-y-3">
              <ActivityPulse intensity="high" color="green" />
              <p className="text-sm text-gray-600">Activity Pulse</p>
            </div>
            <div className="text-center space-y-3">
              <Heartbeat rate="fast" color="red" />
              <p className="text-sm text-gray-600">Heartbeat</p>
            </div>
          </div>
        </Card>

        {/* Mood & Personality */}
        <Card className="p-6">
          <h2 className="text-2xl font-semibold mb-4">Agent Mood & Personality</h2>
          <div className="flex flex-wrap gap-4 justify-center">
            <AgentMood mood="happy" size="lg" />
            <AgentMood mood="focused" size="lg" />
            <AgentMood mood="confused" size="lg" />
            <AgentMood mood="excited" size="lg" />
            <AgentMood mood="calm" size="lg" />
            <AgentMood mood="thinking" size="lg" />
            <AgentMood mood="tired" size="lg" />
          </div>
        </Card>

        {/* Progress & Performance */}
        <Card className="p-6">
          <h2 className="text-2xl font-semibold mb-4">Progress & Performance</h2>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <ProgressBar 
                  progress={73} 
                  label="Task Completion" 
                  color="blue" 
                  animated 
                />
              </div>
              <div>
                <AccuracyMeter accuracy={0.87} size="md" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ResponseTime 
                currentTime={245} 
                averageTime={180} 
                showTrend 
                trend="up" 
              />
              <div className="flex justify-center">
                <AgentTemperature 
                  temperature={temperature}
                  interactive
                  onChange={setTemperature}
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Capabilities */}
        <Card className="p-6">
          <h2 className="text-2xl font-semibold mb-4">Agent Capabilities</h2>
          <CapabilityIndicator capabilities={capabilities} layout="grid" />
        </Card>

        {/* Alerts & Notifications */}
        <Card className="p-6">
          <h2 className="text-2xl font-semibold mb-4">Alerts & Notifications</h2>
          <div className="space-y-4">
            <ErrorIndicator 
              message="Failed to connect to external API. Retrying in 30 seconds..." 
              type="critical"
              dismissible
            />
            <WarningIndicator 
              message="Token usage is approaching monthly limit (85% used)" 
              type="caution"
              dismissible
            />
            {showSuccess && (
              <SuccessIndicator 
                message="Model updated successfully to GPT-4 Turbo" 
                temporary
                duration={5000}
                onTimeout={() => setShowSuccess(false)}
              />
            )}
          </div>
        </Card>

        {/* System Health */}
        <Card className="p-6">
          <h2 className="text-2xl font-semibold mb-4">System Health & Status</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AgentHealth metrics={healthMetrics} />
            <div className="space-y-4">
              <ConnectionStatus 
                status="connected" 
                quality="excellent" 
                latency={45}
                showDetails 
              />
              <ProcessingStatus 
                currentTask="Analyzing customer feedback batch #47"
                progress={34}
                eta="2m 15s"
                throughput="12 items/sec"
                stage="Sentiment Analysis"
              />
            </div>
          </div>
        </Card>

        {/* Queue & Tasks */}
        <Card className="p-6">
          <h2 className="text-2xl font-semibold mb-4">Task Queue</h2>
          <QueueIndicator items={queueItems} maxVisible={3} />
        </Card>

        {/* Model Information */}
        <Card className="p-6">
          <h2 className="text-2xl font-semibold mb-4">AI Model Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ModelIndicator model={model} showDetails />
            <div className="flex flex-wrap gap-2 items-start">
              <ModelIndicator model={{name: 'Claude-3', provider: 'Anthropic', isActive: false}} compact />
              <ModelIndicator model={{name: 'Gemini', provider: 'Google', isActive: false}} compact />
              <ModelIndicator model={{name: 'LLaMA-2', provider: 'Meta', isActive: false}} compact />
            </div>
          </div>
        </Card>

        {/* Interactive Demo */}
        <Card className="p-6 bg-gradient-to-br from-blue-50 to-purple-50">
          <h2 className="text-2xl font-semibold mb-4">🎮 Interactive Demo</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center space-y-4">
              <h3 className="font-medium">Agent State</h3>
              <AgentAvatar name="Demo" status="thinking" size="xl" />
              <div className="space-y-2">
                <ActivityPulse intensity="medium" color="blue" />
                <ThinkingIndicator type="wave" text="Analyzing..." />
              </div>
            </div>
            <div className="space-y-4">
              <h3 className="font-medium">Progress</h3>
              <ProgressBar progress={65} label="Analysis Progress" color="purple" animated />
              <ResponseTime currentTime={156} averageTime={200} showTrend trend="down" />
              <StatusBadge status="info" label="Deep Learning Mode" pulse />
            </div>
            <div className="space-y-4">
              <h3 className="font-medium">Performance</h3>
              <div className="flex justify-center">
                <AccuracyMeter accuracy={0.94} size="lg" />
              </div>
              <div className="text-center">
                <AgentMood mood="focused" size="lg" />
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}