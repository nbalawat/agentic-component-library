import React, { useState } from 'react';
import { Button } from '../ui/button';
import {
  RichTextEditor,
  MarkdownRenderer,
  DocumentViewer,
  CodeBlock,
  DataGrid,
  CardLayout,
  MediaGallery,
  Accordion,
  Tabs,
  Carousel,
  Tooltip,
  Popover,
  Modal,
  Sidebar,
  Breadcrumb
} from '../components/content-display';
import type { 
  DataGridColumn, 
  CardData, 
  MediaItem, 
  AccordionItem, 
  TabItem, 
  CarouselItem, 
  SidebarItem, 
  BreadcrumbItem 
} from '../components/content-display';
import { 
  FileText, 
  Code, 
  Database, 
  Image, 
  List, 
  Play, 
  Zap,
  Home,
  Settings,
  Users,
  BarChart3,
  MessageSquare
} from 'lucide-react';

export function ContentDisplayDemo() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('rich-text');

  // Sample data for DataGrid
  const sampleData = [
    { id: 1, name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin', status: 'Active' },
    { id: 2, name: 'Bob Smith', email: 'bob@example.com', role: 'User', status: 'Active' },
    { id: 3, name: 'Carol Davis', email: 'carol@example.com', role: 'Editor', status: 'Inactive' },
  ];

  const sampleColumns: DataGridColumn[] = [
    { id: 'name', header: 'Name', accessor: 'name', sortable: true, searchable: true },
    { id: 'email', header: 'Email', accessor: 'email', sortable: true, searchable: true },
    { id: 'role', header: 'Role', accessor: 'role', sortable: true, filterable: true },
    { id: 'status', header: 'Status', accessor: 'status', sortable: true, filterable: true },
  ];

  // Sample data for Card Layout
  const sampleCards: CardData[] = [
    {
      id: '1',
      title: 'AI Model Training',
      content: 'Advanced neural network training with custom datasets and optimization techniques.',
      author: 'Dr. Sarah Chen',
      date: new Date('2024-01-15'),
      tags: ['AI', 'Machine Learning', 'Training'],
      category: 'Research',
      status: 'published',
      image: 'https://picsum.photos/300/200?random=20'
    },
    {
      id: '2',
      title: 'Data Visualization Dashboard',
      content: 'Interactive dashboards for real-time data analysis and business intelligence.',
      author: 'Mike Rodriguez',
      date: new Date('2024-01-10'),
      tags: ['Visualization', 'Analytics', 'Dashboard'],
      category: 'Development',
      status: 'draft',
      image: 'https://picsum.photos/300/200?random=21'
    },
    {
      id: '3',
      title: 'Cloud Infrastructure',
      content: 'Scalable cloud solutions for modern applications with microservices architecture.',
      author: 'Emily Watson',
      date: new Date('2024-01-20'),
      tags: ['Cloud', 'Infrastructure', 'DevOps'],
      category: 'Infrastructure',
      status: 'published',
      image: 'https://picsum.photos/300/200?random=55'
    },
  ];

  // Sample data for Media Gallery - using more reliable placeholder service
  const sampleMedia: MediaItem[] = [
    { 
      id: '1', 
      src: 'https://picsum.photos/400/300?random=1', 
      alt: 'AI Performance Chart', 
      type: 'image',
      thumbnail: 'https://picsum.photos/200/150?random=1'
    },
    { 
      id: '2', 
      src: 'https://picsum.photos/400/300?random=2', 
      alt: 'Data Flow Diagram', 
      type: 'image',
      thumbnail: 'https://picsum.photos/200/150?random=2'
    },
    { 
      id: '3', 
      src: 'https://picsum.photos/400/300?random=3', 
      alt: 'System Architecture', 
      type: 'image',
      thumbnail: 'https://picsum.photos/200/150?random=3'
    },
    { 
      id: '4', 
      src: 'https://picsum.photos/400/300?random=4', 
      alt: 'Analytics Dashboard', 
      type: 'image',
      thumbnail: 'https://picsum.photos/200/150?random=4'
    },
  ];

  // Sample data for Accordion
  const sampleAccordion: AccordionItem[] = [
    {
      id: '1',
      title: 'Getting Started with AI Agents',
      content: (
        <div>
          <p>AI agents are autonomous systems that can perceive their environment and take actions to achieve goals.</p>
          <ul className="mt-2 space-y-1">
            <li>• Define clear objectives</li>
            <li>• Design decision-making algorithms</li>
            <li>• Implement learning mechanisms</li>
          </ul>
        </div>
      )
    },
    {
      id: '2',
      title: 'Advanced Configuration',
      content: (
        <div>
          <p>Configure your AI agent with advanced settings for optimal performance.</p>
          <p className="mt-2">Includes neural network architecture, training parameters, and deployment options.</p>
        </div>
      )
    },
    {
      id: '3',
      title: 'Troubleshooting Guide',
      content: (
        <div>
          <p>Common issues and solutions for AI agent deployment:</p>
          <ul className="mt-2 space-y-1">
            <li>• Model convergence problems</li>
            <li>• Performance optimization</li>
            <li>• Data quality issues</li>
          </ul>
        </div>
      )
    },
  ];

  // Sample data for Tabs
  const sampleTabs: TabItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: Home,
      content: (
        <div className="p-4">
          <h3 className="text-lg font-semibold mb-2">AI Agent Overview</h3>
          <p>This dashboard provides comprehensive insights into your AI agent's performance and capabilities.</p>
        </div>
      )
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: BarChart3,
      badge: '12',
      content: (
        <div className="p-4">
          <h3 className="text-lg font-semibold mb-2">Performance Analytics</h3>
          <p>Detailed metrics and performance indicators for your AI models.</p>
        </div>
      )
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      content: (
        <div className="p-4">
          <h3 className="text-lg font-semibold mb-2">Agent Configuration</h3>
          <p>Configure your AI agent parameters and preferences.</p>
        </div>
      )
    },
  ];

  // Sample data for Carousel
  const sampleCarousel: CarouselItem[] = [
    {
      id: '1',
      content: (
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 h-64 flex items-center justify-center text-white">
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-2">AI-Powered Analytics</h3>
            <p>Advanced machine learning insights for your business</p>
          </div>
        </div>
      )
    },
    {
      id: '2',
      content: (
        <div className="bg-gradient-to-r from-green-500 to-teal-600 h-64 flex items-center justify-center text-white">
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-2">Real-time Processing</h3>
            <p>Process data streams with millisecond latency</p>
          </div>
        </div>
      )
    },
    {
      id: '3',
      content: (
        <div className="bg-gradient-to-r from-orange-500 to-red-600 h-64 flex items-center justify-center text-white">
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-2">Scalable Infrastructure</h3>
            <p>Auto-scaling cloud solutions for any workload</p>
          </div>
        </div>
      )
    },
  ];

  // Sample data for Sidebar
  const sampleSidebarItems: SidebarItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, badge: 5 },
    { 
      id: 'models', 
      label: 'AI Models', 
      icon: Zap,
      children: [
        { id: 'training', label: 'Training', icon: Play },
        { id: 'deployment', label: 'Deployment', icon: Settings },
      ]
    },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // Sample data for Breadcrumb
  const sampleBreadcrumb: BreadcrumbItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'current', label: 'AI Performance Report' },
  ];

  const sampleCode = `function trainAIModel(data, config) {
  const model = new NeuralNetwork(config);
  
  // Data preprocessing
  const processedData = preprocessData(data);
  
  // Training loop
  for (let epoch = 0; epoch < config.epochs; epoch++) {
    const loss = model.train(processedData);
    console.log(\`Epoch \${epoch + 1}: Loss = \${loss}\`);
    
    if (loss < config.targetLoss) {
      console.log('Training completed successfully!');
      break;
    }
  }
  
  return model;
}`;

  const sampleMarkdown = `# AI Agent Documentation

## Overview
This documentation covers the implementation and usage of our AI agent system.

### Key Features
- **Real-time Processing**: Sub-millisecond response times
- **Scalable Architecture**: Handle millions of requests
- **Advanced ML Models**: State-of-the-art neural networks

\`\`\`python
# Example: Creating an AI agent
agent = AIAgent(
    model="gpt-4",
    temperature=0.7,
    max_tokens=1000
)

response = agent.process("Analyze this data")
print(response.text)
\`\`\`

## Configuration
Configure your agent with the following parameters:

| Parameter | Type | Description |
|-----------|------|-------------|
| model | string | The AI model to use |
| temperature | float | Response creativity (0-1) |
| max_tokens | integer | Maximum response length |

> **Note**: Always test your configuration in a staging environment first.
`;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <Sidebar
        items={sampleSidebarItems}
        collapsed={sidebarCollapsed}
        onToggle={setSidebarCollapsed}
        className="flex-shrink-0"
      />

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        {/* Header with Breadcrumb */}
        <div className="bg-white border-b p-4">
          <Breadcrumb
            items={sampleBreadcrumb}
            aiSuggestions={[
              { id: 'model-training', label: 'Model Training', icon: Zap },
              { id: 'data-analysis', label: 'Data Analysis', icon: Database },
            ]}
            onAiSuggestion={(item) => console.log('AI suggestion:', item)}
          />
        </div>

        {/* Main Content Area */}
        <div className="h-full overflow-y-auto">
          <div className="p-6 space-y-8">
            {/* Page Title */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold mb-2">Content & Display Components Demo</h1>
              <p className="text-muted-foreground">
                Comprehensive showcase of all 15 AI-enhanced content display components
              </p>
            </div>

            {/* Component Showcase */}
            <Tabs
              tabs={[
                {
                  id: 'rich-text',
                  label: 'Rich Text Editor',
                  icon: FileText,
                  content: (
                    <div className="space-y-4">
                      <h2 className="text-xl font-semibold">Rich Text Editor with AI Assistance</h2>
                      <RichTextEditor
                        placeholder="Start writing your AI-enhanced content..."
                        height={400}
                        aiAssistanceEnabled={true}
                        showWordCount={true}
                        enableSpellcheck={true}
                        enableGrammarCheck={true}
                        onSave={(content) => console.log('Saved:', content)}
                        onAiSuggestion={(text, suggestion) => console.log('AI Suggestion:', suggestion)}
                      />
                    </div>
                  )
                },
                {
                  id: 'markdown',
                  label: 'Markdown Renderer',
                  icon: Code,
                  content: (
                    <div className="space-y-4">
                      <h2 className="text-xl font-semibold">Markdown Renderer with Syntax Highlighting</h2>
                      <MarkdownRenderer
                        content={sampleMarkdown}
                        showToc={true}
                        enableSearch={true}
                        enableCopy={true}
                        enableDownload={true}
                        aiEnhanced={true}
                        onAiAnalysis={async (content) => `AI Analysis: This documentation covers ${content.length} characters with ${content.split('\
').length} lines. The content is well-structured with clear headings and code examples.`}
                      />
                    </div>
                  )
                },
                {
                  id: 'data-grid',
                  label: 'Data Grid',
                  icon: Database,
                  content: (
                    <div className="space-y-4">
                      <h2 className="text-xl font-semibold">Advanced Data Grid with AI Analytics</h2>
                      <DataGrid
                        data={sampleData}
                        columns={sampleColumns}
                        enablePagination={true}
                        enableSearch={true}
                        enableFiltering={true}
                        enableSorting={true}
                        enableExport={true}
                        enableRowSelection={true}
                        aiEnabled={true}
                        title="User Management"
                        onRowSelect={(rows) => console.log('Selected:', rows)}
                        onAiAnalysis={async (data) => `AI Insights: Dataset contains ${data.length} records. Most common role is User (${data.filter(row => row.role === 'User').length} records). Activity rate: ${data.filter(row => row.status === 'Active').length}/${data.length} active users.`}
                      />
                    </div>
                  )
                },
                {
                  id: 'cards',
                  label: 'Card Layout',
                  content: (
                    <div className="space-y-4">
                      <h2 className="text-xl font-semibold">Flexible Card Layout with AI Recommendations</h2>
                      <CardLayout
                        cards={sampleCards}
                        layout="grid"
                        columns={3}
                        showImages={true}
                        showAuthor={true}
                        showDate={true}
                        showTags={true}
                        enableSearch={true}
                        enableFiltering={true}
                        enableSorting={true}
                        aiEnhanced={true}
                        onCardClick={(card) => console.log('Clicked:', card)}
                        onAiRecommendation={async (cards) => ['1', '3']} // Mock AI recommending specific cards
                      />
                    </div>
                  )
                },
                {
                  id: 'media',
                  label: 'Media Gallery',
                  icon: Image,
                  content: (
                    <div className="space-y-4">
                      <h2 className="text-xl font-semibold">Media Gallery with Lightbox</h2>
                      <MediaGallery
                        items={sampleMedia}
                        columns={4}
                      />
                    </div>
                  )
                },
                {
                  id: 'components',
                  label: 'Interactive Components',
                  content: (
                    <div className="space-y-8">
                      <div>
                        <h2 className="text-xl font-semibold mb-4">Code Block with Syntax Highlighting</h2>
                        <CodeBlock
                          code={sampleCode}
                          language="javascript"
                          title="AI Model Training Function"
                          filename="train-model.js"
                          enableCopy={true}
                          enableDownload={true}
                          enableExecution={true}
                          aiSuggestions={true}
                          showLineNumbers={true}
                          onExecute={async (code) => 'Model trained successfully! Final accuracy: 94.2%'}
                          onAiSuggestion={async (code) => 'AI Suggestion: Consider adding error handling for invalid data inputs and implementing early stopping to prevent overfitting.'}
                        />
                      </div>

                      <div>
                        <h2 className="text-xl font-semibold mb-4">Accordion with Search</h2>
                        <Accordion
                          items={sampleAccordion}
                          type="multiple"
                          enableSearch={true}
                        />
                      </div>

                      <div>
                        <h2 className="text-xl font-semibold mb-4">Nested Tabs with Icons</h2>
                        <Tabs
                          tabs={sampleTabs}
                          variant="pills"
                        />
                      </div>

                      <div>
                        <h2 className="text-xl font-semibold mb-4">Auto-playing Carousel</h2>
                        <Carousel
                          items={sampleCarousel}
                          autoPlay={true}
                          interval={4000}
                          showControls={true}
                          showIndicators={true}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <h3 className="font-semibold mb-2">Tooltip Example</h3>
                          <Tooltip
                            content={
                              <div>
                                <p className="font-medium">AI Agent Status</p>
                                <p className="text-sm">Currently processing 1,247 requests</p>
                                <p className="text-xs text-muted-foreground">Response time: 45ms</p>
                              </div>
                            }
                            position="top"
                            maxWidth={250}
                          >
                            <Button>Hover for AI Status</Button>
                          </Tooltip>
                        </div>

                        <div>
                          <h3 className="font-semibold mb-2">Popover Example</h3>
                          <Popover
                            trigger={<Button>Click for AI Options</Button>}
                            content={
                              <div className="space-y-2">
                                <h4 className="font-medium">AI Model Options</h4>
                                <div className="space-y-1">
                                  <button className="block w-full text-left px-2 py-1 hover:bg-muted rounded">GPT-4</button>
                                  <button className="block w-full text-left px-2 py-1 hover:bg-muted rounded">Claude-3</button>
                                  <button className="block w-full text-left px-2 py-1 hover:bg-muted rounded">PaLM-2</button>
                                </div>
                              </div>
                            }
                            position="bottom"
                          />
                        </div>

                        <div>
                          <h3 className="font-semibold mb-2">Modal Example</h3>
                          <Button onClick={() => setModalOpen(true)}>
                            Open AI Settings Modal
                          </Button>
                        </div>
                      </div>

                      <div>
                        <h2 className="text-xl font-semibold mb-4">Document Viewer</h2>
                        <DocumentViewer
                          src="/api/sample-document"
                          type="text"
                          title="AI Agent Configuration Guide"
                          author="System Documentation"
                          height={400}
                          showToolbar={true}
                          enableZoom={true}
                          enableSearch={true}
                          enableDownload={true}
                          enableFullscreen={true}
                          aiEnabled={true}
                          onAiAnalysis={async (content) => 'This document provides comprehensive configuration guidelines with 15 sections covering setup, deployment, and troubleshooting.'}
                        />
                      </div>
                    </div>
                  )
                },
              ]}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              variant="underline"
            />
          </div>
        </div>
      </div>

      {/* Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="AI Agent Settings"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setModalOpen(false)}>
              Save Settings
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Model Type</label>
            <select className="w-full border rounded-md px-3 py-2">
              <option>GPT-4 Turbo</option>
              <option>Claude-3 Opus</option>
              <option>Gemini Pro</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Temperature</label>
            <input type="range" min="0" max="1" step="0.1" className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Max Tokens</label>
            <input type="number" min="1" max="4000" defaultValue="2000" className="w-full border rounded-md px-3 py-2" />
          </div>
          <div className="flex items-center space-x-2">
            <input type="checkbox" id="streaming" />
            <label htmlFor="streaming" className="text-sm">Enable streaming responses</label>
          </div>
        </div>
      </Modal>
    </div>
  );
}
export default ContentDisplayDemo;
