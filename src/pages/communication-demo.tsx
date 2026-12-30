import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { cn } from '../ui/utils';
import {
  ChatInterface,
  NotificationCenter,
  AlertBanner,
  AlertBannerStack,
  ToastProvider,
  ToastNotification,
  useToast,
  useToastHelpers,
  MessageBubble,
  TypingIndicator,
  AgentTypingIndicator,
  VoiceRecorder,
  VideoCall,
  ScreenShare,
  FeedbackCollector
} from '../components/communication';
import type {
  ChatMessage,
  Notification,
  Toast,
  VideoCallParticipant,
  Annotation,
  FeedbackData
} from '../components/communication';
import { AgentMessage } from '../agent/types';

// Demo data
const sampleMessages: ChatMessage[] = [
  {
    id: '1',
    at: new Date(Date.now() - 300000).toISOString(),
    from: 'agent',
    text: 'Hello! I\'m your AI assistant. How can I help you today?',
    confidence: 0.95,
    actions: [
      { id: 'help', label: 'Get Help', intent: 'request-info' },
      { id: 'examples', label: 'Show Examples', intent: 'request-info' }
    ]
  },
  {
    id: '2',
    at: new Date(Date.now() - 240000).toISOString(),
    from: 'human',
    text: 'I need help with analyzing some data. Can you assist me?'
  },
  {
    id: '3',
    at: new Date(Date.now() - 180000).toISOString(),
    from: 'agent',
    text: 'Absolutely! I can help you analyze data. What type of data are you working with?',
    confidence: 0.88,
    attachments: [
      { id: 'att1', kind: 'doc', title: 'Data Analysis Guide.pdf', excerpt: 'Comprehensive guide for data analysis' }
    ]
  },
  {
    id: '4',
    at: new Date(Date.now() - 120000).toISOString(),
    from: 'human',
    text: 'I have sales data from the last quarter that needs analysis.',
    reactions: [
      { emoji: '👍', users: ['agent'], count: 1 }
    ]
  }
];

const sampleNotifications: Notification[] = [
  {
    id: '1',
    title: 'Agent Update',
    message: 'AI model has been updated with improved accuracy',
    type: 'agent-update',
    priority: 'medium',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    read: false,
    category: 'update',
    dismissible: true
  },
  {
    id: '2',
    title: 'Processing Complete',
    message: 'Your data analysis task has been completed successfully',
    type: 'success',
    priority: 'high',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    read: false,
    category: 'task',
    actions: [
      { id: 'view', label: 'View Results', variant: 'primary', handler: () => console.log('View results') },
      { id: 'download', label: 'Download', variant: 'secondary', handler: () => console.log('Download') }
    ]
  },
  {
    id: '3',
    title: 'System Maintenance',
    message: 'Scheduled maintenance will occur tonight from 2-4 AM EST',
    type: 'warning',
    priority: 'medium',
    timestamp: new Date(Date.now() - 900000).toISOString(),
    read: true,
    category: 'alert',
    dismissible: true
  }
];

const sampleVideoParticipants: VideoCallParticipant[] = [
  {
    id: 'user1',
    name: 'You',
    isAgent: false,
    isMuted: false,
    isCameraOff: false,
    connectionQuality: 'excellent'
  },
  {
    id: 'agent1',
    name: 'AI Assistant',
    isAgent: true,
    isMuted: false,
    isCameraOff: false,
    connectionQuality: 'good'
  },
  {
    id: 'user2',
    name: 'John Smith',
    isAgent: false,
    isMuted: true,
    isCameraOff: false,
    connectionQuality: 'fair'
  }
];

function DemoSection({ title, description, children, className = '' }: {
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-6', className)}>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
          {title}
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {description}
        </p>
      </div>
      {children}
    </div>
  );
}

function ToastDemo() {
  const { success, error, warning, info, loading, agentUpdate } = useToastHelpers();

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        <Button size="sm" onClick={() => success('Task completed successfully!')}>
          Success Toast
        </Button>
        <Button size="sm" onClick={() => error('Something went wrong')}>
          Error Toast
        </Button>
        <Button size="sm" onClick={() => warning('Please review your input')}>
          Warning Toast
        </Button>
        <Button size="sm" onClick={() => info('Here\'s some information')}>
          Info Toast
        </Button>
        <Button size="sm" onClick={() => loading('Processing your request...')}>
          Loading Toast
        </Button>
        <Button size="sm" onClick={() => agentUpdate('Agent model updated')}>
          Agent Update
        </Button>
      </div>
    </div>
  );
}

function CommunicationDemo() {
  const [activeTab, setActiveTab] = useState('chat');
  const [messages, setMessages] = useState<ChatMessage[]>(sampleMessages);
  const [notifications, setNotifications] = useState<Notification[]>(sampleNotifications);
  const [showTyping, setShowTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isVideoCallActive, setIsVideoCallActive] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [alerts, setAlerts] = useState<Array<{
    id: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error' | 'maintenance' | 'announcement';
    severity: 'low' | 'medium' | 'high' | 'critical';
    dismissible: boolean;
    title?: string;
    actions?: { id: string; label: string; variant: 'link'; handler: () => void }[];
  }>>([
    {
      id: '1',
      message: 'System maintenance scheduled for tonight 2-4 AM EST',
      type: 'warning' as const,
      severity: 'medium' as const,
      dismissible: true,
      actions: [
        { id: 'learn-more', label: 'Learn More', variant: 'link' as const, handler: () => console.log('Learn more') }
      ]
    },
    {
      id: '2',
      message: 'New AI model deployed with 15% better accuracy!',
      type: 'success' as const,
      severity: 'high' as const,
      dismissible: true,
      title: 'Model Update'
    }
  ]);

  const tabs = [
    { id: 'chat', label: 'Chat Interface', icon: '💬' },
    { id: 'notifications', label: 'Notifications', icon: '🔔' },
    { id: 'alerts', label: 'Alerts & Toasts', icon: '⚠️' },
    { id: 'messages', label: 'Message Bubbles', icon: '💭' },
    { id: 'typing', label: 'Typing Indicators', icon: '💭' },
    { id: 'voice', label: 'Voice Recorder', icon: '🎤' },
    { id: 'video', label: 'Video Call', icon: '📹' },
    { id: 'screen', label: 'Screen Share', icon: '🖥️' },
    { id: 'feedback', label: 'Feedback', icon: '📝' }
  ];

  const handleSendMessage = (content: string, attachments?: File[]) => {
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      at: new Date().toISOString(),
      from: 'human',
      text: content
    };

    setMessages(prev => [...prev, newMessage]);

    // Simulate agent typing response
    setShowTyping(true);
    setTimeout(() => {
      setShowTyping(false);
      const agentResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        at: new Date().toISOString(),
        from: 'agent',
        text: `I received your message: "${content}". How can I help you further?`,
        confidence: 0.9
      };
      setMessages(prev => [...prev, agentResponse]);
    }, 2000);
  };

  const handleNotificationDismiss = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleFeedbackSubmit = async (feedback: FeedbackData) => {
    console.log('Feedback submitted:', feedback);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
  };

  const handleSentimentAnalysis = async (text: string) => {
    // Mock sentiment analysis
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const sentiment = text.toLowerCase().includes('great') || text.toLowerCase().includes('good') || text.toLowerCase().includes('love') 
      ? 'positive' 
      : text.toLowerCase().includes('bad') || text.toLowerCase().includes('terrible') || text.toLowerCase().includes('hate')
      ? 'negative'
      : 'neutral';
    
    return { sentiment: sentiment as 'positive' | 'negative' | 'neutral', confidence: 0.85 };
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'chat':
        return (
          <DemoSection
            title="Chat Interface"
            description="Real-time chat interface with AI agent conversations, message reactions, and file attachments"
          >
            <div className="h-96 border border-gray-200 dark:border-gray-700 rounded-lg">
              <ChatInterface
                messages={messages}
                currentUser="human"
                agentName="AI Assistant"
                agentStatus={showTyping ? 'typing' : 'online'}
                onSendMessage={handleSendMessage}
                onReaction={(messageId, emoji) => {
                  setMessages(prev => prev.map(m => 
                    m.id === messageId 
                      ? { ...m, reactions: [{ emoji, users: ['human'], count: 1 }] }
                      : m
                  ));
                }}
                allowAttachments
                allowVoice
                showTimestamps
                showStatus
              />
              {showTyping && (
                <div className="p-4">
                  <AgentTypingIndicator 
                    agentName="AI Assistant"
                    status="typing"
                  />
                </div>
              )}
            </div>
          </DemoSection>
        );

      case 'notifications':
        return (
          <DemoSection
            title="Notification Center"
            description="Centralized notification management system with filtering, search, and actions"
          >
            <div className="flex justify-center">
              <NotificationCenter
                notifications={notifications}
                onNotificationDismiss={handleNotificationDismiss}
                onNotificationRead={handleNotificationRead}
                onMarkAllAsRead={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                onClearAll={() => setNotifications([])}
                showTimestamps
                groupByCategory
              />
            </div>
          </DemoSection>
        );

      case 'alerts':
        return (
          <div className="space-y-6">
            <DemoSection
              title="Alert Banners"
              description="System-wide alert banners with different types and severity levels"
            >
              <div className="space-y-4">
                <AlertBannerStack
                  alerts={alerts}
                  onDismiss={(id) => setAlerts(prev => prev.filter(a => a.id !== id))}
                  position="top"
                />
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  <Button size="sm" onClick={() => setAlerts(prev => [...prev, {
                    id: Date.now().toString(),
                    message: 'This is an info alert',
                    type: 'info',
                    severity: 'low',
                    dismissible: true
                  }])}>
                    Add Info Alert
                  </Button>
                  <Button size="sm" onClick={() => setAlerts(prev => [...prev, {
                    id: Date.now().toString(),
                    message: 'Critical system error detected!',
                    type: 'error',
                    severity: 'critical',
                    dismissible: true,
                    title: 'Critical Error'
                  }])}>
                    Add Critical Alert
                  </Button>
                  <Button size="sm" onClick={() => setAlerts(prev => [...prev, {
                    id: Date.now().toString(),
                    message: 'Maintenance mode active',
                    type: 'maintenance',
                    severity: 'high',
                    dismissible: true
                  }])}>
                    Add Maintenance
                  </Button>
                  <Button size="sm" onClick={() => setAlerts([])}>
                    Clear All
                  </Button>
                </div>
              </div>
            </DemoSection>

            <DemoSection
              title="Toast Notifications"
              description="Toast notifications with various types and auto-dismiss functionality"
            >
              <ToastDemo />
            </DemoSection>
          </div>
        );

      case 'messages':
        return (
          <DemoSection
            title="Message Bubbles"
            description="Individual message bubbles with rich content, reactions, and editing capabilities"
          >
            <div className="space-y-4 max-w-2xl">
              {sampleMessages.map((message, index) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  isOwn={message.from === 'human'}
                  showAvatar
                  showTimestamp
                  showActions
                  onReaction={(messageId, emoji) => console.log('Reaction:', messageId, emoji)}
                  onEdit={(messageId, content) => console.log('Edit:', messageId, content)}
                  onDelete={(messageId) => console.log('Delete:', messageId)}
                  onAction={(actionId, messageId) => console.log('Action:', actionId, messageId)}
                />
              ))}
            </div>
          </DemoSection>
        );

      case 'typing':
        return (
          <DemoSection
            title="Typing Indicators"
            description="Real-time typing indicators with different animations and user displays"
          >
            <div className="space-y-6">
              <div>
                <h4 className="font-medium mb-3">User Typing Indicator</h4>
                <TypingIndicator
                  isTyping
                  users={[
                    { id: '1', name: 'John Smith' },
                    { id: '2', name: 'Sarah Wilson' }
                  ]}
                  variant="dots"
                  showAvatars
                  showNames
                />
              </div>

              <div>
                <h4 className="font-medium mb-3">Agent Typing Indicators</h4>
                <div className="space-y-3">
                  <AgentTypingIndicator
                    agentName="AI Assistant"
                    status="thinking"
                    estimatedTime={5}
                  />
                  <AgentTypingIndicator
                    agentName="Data Analyst AI"
                    status="processing"
                    progress={65}
                    showProgress
                  />
                  <AgentTypingIndicator
                    agentName="Creative AI"
                    status="generating"
                  />
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-3">Animation Variants</h4>
                <div className="grid grid-cols-2 gap-4">
                  {(['dots', 'wave', 'pulse', 'bars'] as const).map(variant => (
                    <div key={variant} className="p-3 border border-gray-200 dark:border-gray-700 rounded">
                      <div className="text-sm font-medium mb-2 capitalize">{variant}</div>
                      <TypingIndicator
                        isTyping
                        variant={variant}
                        showNames={false}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </DemoSection>
        );

      case 'voice':
        return (
          <DemoSection
            title="Voice Recorder"
            description="Voice message recording and playback with transcription capabilities"
          >
            <div className="space-y-6">
              <div>
                <h4 className="font-medium mb-3">Inline Voice Recorder</h4>
                <VoiceRecorder
                  variant="inline"
                  onRecordingComplete={(recording) => console.log('Recording complete:', recording)}
                  onTranscript={(transcript, confidence) => console.log('Transcript:', transcript, confidence)}
                  maxDuration={60}
                  autoTranscribe
                  allowPlayback
                  showWaveform
                  showTranscript
                />
              </div>

              <div>
                <h4 className="font-medium mb-3">Button Voice Recorder</h4>
                <div className="flex items-center space-x-4">
                  <VoiceRecorder
                    variant="button"
                    size="sm"
                    onRecordingComplete={(recording) => console.log('Small recording:', recording)}
                  />
                  <VoiceRecorder
                    variant="button"
                    size="md"
                    onRecordingComplete={(recording) => console.log('Medium recording:', recording)}
                  />
                  <VoiceRecorder
                    variant="button"
                    size="lg"
                    onRecordingComplete={(recording) => console.log('Large recording:', recording)}
                  />
                </div>
              </div>
            </div>
          </DemoSection>
        );

      case 'video':
        return (
          <DemoSection
            title="Video Call Interface"
            description="Video call interface with multiple participants, layouts, and controls"
          >
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <Button
                  onClick={() => setIsVideoCallActive(!isVideoCallActive)}
                  variant={isVideoCallActive ? 'secondary' : 'default'}
                >
                  {isVideoCallActive ? 'End Call' : 'Start Call'}
                </Button>
                {isVideoCallActive && (
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Call simulation active
                  </span>
                )}
              </div>
              
              <div className="h-96 border border-gray-200 dark:border-gray-700 rounded-lg">
                <VideoCall
                  participants={isVideoCallActive ? sampleVideoParticipants : []}
                  currentUserId="user1"
                  isConnected={isVideoCallActive}
                  isInitiator
                  layout="grid"
                  showControls
                  showParticipantsList
                  onToggleMute={() => console.log('Toggle mute')}
                  onToggleCamera={() => console.log('Toggle camera')}
                  onToggleScreenShare={() => console.log('Toggle screen share')}
                  onEndCall={() => setIsVideoCallActive(false)}
                  onInviteParticipant={() => console.log('Invite participant')}
                />
              </div>
            </div>
          </DemoSection>
        );

      case 'screen':
        return (
          <DemoSection
            title="Screen Share with Annotations"
            description="Screen sharing component with annotation tools and real-time collaboration"
          >
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <Button
                  onClick={() => setIsScreenSharing(!isScreenSharing)}
                  variant={isScreenSharing ? 'secondary' : 'default'}
                >
                  {isScreenSharing ? 'Stop Sharing' : 'Start Sharing'}
                </Button>
                {isScreenSharing && (
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Screen share simulation active
                  </span>
                )}
              </div>
              
              <div className="h-96 border border-gray-200 dark:border-gray-700 rounded-lg">
                <ScreenShare
                  isSharing={isScreenSharing}
                  currentUser="user1"
                  annotations={[]}
                  allowAnnotations
                  showControls
                  quality="medium"
                  onStartSharing={() => setIsScreenSharing(true)}
                  onStopSharing={() => setIsScreenSharing(false)}
                  onAddAnnotation={(annotation) => console.log('Add annotation:', annotation)}
                  onRemoveAnnotation={(id) => console.log('Remove annotation:', id)}
                  onClearAnnotations={() => console.log('Clear annotations')}
                />
              </div>
            </div>
          </DemoSection>
        );

      case 'feedback':
        return (
          <DemoSection
            title="Feedback Collector"
            description="User feedback collection with sentiment analysis and comprehensive form fields"
          >
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <Button onClick={() => setShowFeedback(!showFeedback)}>
                  {showFeedback ? 'Hide' : 'Show'} Feedback Form
                </Button>
              </div>

              {showFeedback && (
                <div className="max-w-md">
                  <FeedbackCollector
                    variant="inline"
                    onSubmit={handleFeedbackSubmit}
                    onSentimentAnalysis={handleSentimentAnalysis}
                    allowAttachments
                    allowContactInfo
                    showSentimentAnalysis
                    autoAnalyzeSentiment
                    agentContext={{
                      agentId: 'ai-assistant',
                      agentName: 'AI Assistant',
                      conversationId: 'demo-conversation'
                    }}
                    categories={['Bug Report', 'Feature Request', 'General Feedback', 'UI/UX', 'Performance']}
                    tags={['helpful', 'confusing', 'fast', 'slow', 'accurate', 'inaccurate']}
                  />
                </div>
              )}
            </div>
          </DemoSection>
        );

      default:
        return <div>Select a tab to view the demo</div>;
    }
  };

  return (
    <ToastProvider position="top-right">
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Communication Components Demo
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Comprehensive showcase of AI agent communication components including chat interfaces,
              notifications, video calls, screen sharing, and feedback collection.
            </p>
          </div>

          {/* Navigation */}
          <div className="mb-8">
            <div className="border-b border-gray-200 dark:border-gray-700">
              <nav className="flex space-x-1 overflow-x-auto">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      'flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors whitespace-nowrap',
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                    )}
                  >
                    <span>{tab.icon}</span>
                    <span>{tab.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Content */}
          <div className="space-y-8">
            {renderTabContent()}
          </div>

          {/* Footer */}
          <div className="mt-16 text-center text-gray-500 dark:text-gray-400">
            <p className="text-sm">
              This demo showcases production-ready communication components for AI agent applications.
              Each component includes comprehensive TypeScript interfaces, accessibility features,
              error handling, and responsive design.
            </p>
          </div>
        </div>
      </div>
    </ToastProvider>
  );
}

export default CommunicationDemo;