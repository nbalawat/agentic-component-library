# Agent UI Component Library

Owned React 18 component library for agent products. The gallery opens on the 207-component catalog. Affect UI is a public behavior reference only; this repo does not depend on Affect UI packages.

## Quick Start

```bash
npm install
npm run dev
```

Visit `http://localhost:5173` to see the library gallery, the multi-agent run demo, the chat thread, the control room, and the 69 screens.

## Library

```tsx
import { AgentTree, nestAgents, formatCost } from './src';
```

- Catalog and specs: `docs/catalog.md`, `docs/specs/`
- Public API: `docs/api.md`
- Family notes: `docs/families.md`
- Screens: `docs/screens.md`

## Tests

```bash
npm run typecheck
npm test
npm run test:visual
```

## Existing demo components

## 📦 Components Overview

### Core AI Agent Components

#### `<AgentChat />`
Real-time chat interface with agent messages, confidence indicators, and risk assessments.
```tsx
import { AgentChat } from './components';
<AgentChat />
```

#### `<AgentConversation />`
Full-featured conversation component with message history, attachments, and suggested actions.
```tsx
import { AgentConversation } from './components';

const messages = [
  { id: '1', content: 'Hello!', sender: 'user', timestamp: new Date() },
  { id: '2', content: 'How can I help?', sender: 'agent', timestamp: new Date(), confidence: 0.95 }
];

<AgentConversation 
  messages={messages}
  onSendMessage={(msg) => console.log(msg)}
  onActionClick={(msgId, actionId) => console.log(msgId, actionId)}
/>
```

#### `<AgentThinking />`
Visual indicator showing agent's thinking process with step-by-step reasoning.
```tsx
import { AgentThinking } from './components';

const steps = [
  { id: '1', description: 'Analyzing document...', status: 'completed' },
  { id: '2', description: 'Extracting key data...', status: 'active' },
  { id: '3', description: 'Generating insights...', status: 'pending' }
];

<AgentThinking steps={steps} isThinking={true} />
```

#### `<AgentStatusBar />`
Status indicator for agent activity and progress.

#### `<AgentMetrics />`
Display key metrics and KPIs with confidence levels and trends.
```tsx
import { AgentMetrics } from './components';

const metrics = [
  { id: '1', label: 'Accuracy', value: 94.5, format: 'percentage', confidence: 0.9, trend: 'up' },
  { id: '2', label: 'Response Time', value: 1.2, format: 'time', trend: 'stable' }
];

<AgentMetrics metrics={metrics} layout="grid" columns={2} />
```

### UI Indicators & Feedback

#### `<ConfidenceIndicator />`
Visual representation of AI confidence levels.
```tsx
import { ConfidenceIndicator } from './components';
<ConfidenceIndicator confidence={0.85} size="md" showLabel={true} />
```

#### `<RiskIndicator />`
Risk level indicators with color coding.
```tsx
import { RiskIndicator } from './components';
<RiskIndicator risk="high" score={750} showScore={true} />
```

#### `<ReasoningPanel />`
Expandable panel showing AI reasoning steps and evidence.
```tsx
import { ReasoningPanel } from './components';

const steps = [
  {
    id: '1',
    title: 'Document Analysis',
    description: 'Analyzing uploaded financial documents',
    type: 'analysis',
    confidence: 0.92,
    evidence: ['bank_statement.pdf', 'tax_return.pdf']
  }
];

<ReasoningPanel steps={steps} isCollapsible={true} />
```

### Data Visualization

#### `<InsightChart />`
Flexible chart component for displaying agent insights and data.
```tsx
import { InsightChart } from './components';

const data = [
  { label: 'Risk Score', value: 750, confidence: 0.9, trend: 'up' },
  { label: 'Compliance', value: 85, confidence: 0.8, trend: 'stable' }
];

<InsightChart 
  data={data} 
  type="bar" 
  title="Risk Analysis"
  thresholds={{ low: 300, medium: 600, high: 800 }}
/>
```

### Process & Workflow

#### `<ProcessFlow />`
Visual workflow representation with status tracking.
```tsx
import { ProcessFlow } from './components';

const steps = [
  {
    id: '1',
    title: 'Data Collection',
    description: 'Gathering required documents',
    status: 'completed',
    duration: '2m 30s',
    confidence: 0.95
  },
  {
    id: '2',
    title: 'Analysis',
    description: 'Running risk assessment',
    status: 'active',
    canRetry: true,
    canSkip: false
  }
];

<ProcessFlow 
  steps={steps}
  orientation="vertical"
  onStepAction={(stepId, action) => console.log(stepId, action)}
/>
```

### Form & Input Components

- `<SearchInput />` - Enhanced search with filters
- `<InlineEditText />` - In-place text editing
- `<AwaitingInputPanel />` - Dynamic form generation for agent input requests

### Display & Content

- `<SuggestionList />` - AI-generated suggestions with actions
- `<EvidenceStack />` - Document and evidence display
- `<Timeline />` - Event timeline visualization
- `<SimpleTable />` - Data tables with sorting
- `<EmptyState />` - Placeholder states
- `<EntityTag />` - Tagged entities and labels
- `<KPI />` - Key performance indicators

### Layout & Structure

- `<AppShell />` - Application layout shell
- `<ResizableSplit />` - Resizable panel layouts
- `<Dock />` - Tabbed content areas
- `<Toolbar />` - Action toolbars
- `<Breadcrumbs />` - Navigation breadcrumbs

## 🎨 Theming

The component library supports multiple themes optimized for different use cases:

```html
<!-- Default theme -->
<html data-theme="default">

<!-- Financial/lending theme -->
<html data-theme="lending">

<!-- Fraud detection theme -->
<html data-theme="fraud">

<!-- Wealth management theme -->
<html data-theme="wealth">
```

## 🛠 Development

### Building Components

```bash
npm run build
```

### Type Checking

```bash
npm run typecheck
```

### Component Architecture

Components are organized into logical categories:
- **Core AI Components**: Agent-specific interactions
- **UI Indicators**: Confidence, risk, and status displays  
- **Data Visualization**: Charts and insights
- **Process Management**: Workflows and step tracking
- **Layout & Structure**: App shells and navigation

### Agent State Management

The library includes a Zustand-based state management system for agent interactions:

```tsx
import { useAgent } from './agent/store';

const MyComponent = () => {
  const { messages, state, progress } = useAgent();
  // Use agent state...
};
```

## 📄 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Add your components following existing patterns
4. Include TypeScript types and props documentation
5. Test your components thoroughly
6. Submit a pull request

## 🔗 Related

- Built with React 18 + TypeScript
- Styled with Tailwind CSS
- Uses Zustand for state management
- Includes Lucide React for icons