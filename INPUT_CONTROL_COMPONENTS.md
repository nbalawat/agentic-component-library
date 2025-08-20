# Input & Control Components

This document provides an overview of the 10 new production-ready Input & Control components designed specifically for AI agent applications.

## Components Overview

### 1. RangeSlider (`range-slider.tsx`)
**Purpose**: Dual-handle range slider for selecting min/max values

**Key Features**:
- Dual thumb controls for range selection
- AI suggestions for optimal ranges
- Customizable marks and labels
- Keyboard navigation support
- Input controls for precise values

**AI Agent Props**:
- `aiSuggestions?: [number, number][]` - AI-recommended ranges
- `onAISuggestionApply?: (suggestion: [number, number]) => void`
- `unitLabel?: string` - Display unit (e.g., "°F", "%")

**Usage**:
```tsx
<RangeSlider
  value={[25, 75]}
  onChange={setRangeValue}
  min={0}
  max={100}
  unitLabel="°F"
  aiSuggestions={[[20, 80], [30, 70]]}
  showInputs
/>
```

### 2. Switch (`switch.tsx`)
**Purpose**: Toggle switch component with various sizes and states

**Key Features**:
- Multiple sizes (sm, md, lg)
- Different variants (default, success, warning, danger)
- AI recommendations with confidence levels
- Loading states
- Label positioning options

**AI Agent Props**:
- `aiRecommendation?: boolean` - AI suggested state
- `confidenceLevel?: number` - AI confidence (0-1)
- `onAIRecommendationApply?: () => void`

**Usage**:
```tsx
<Switch
  checked={enabled}
  onChange={setEnabled}
  label="Enable AI Assistant"
  aiRecommendation={true}
  confidenceLevel={0.85}
/>
```

### 3. Checkbox (`checkbox.tsx`)
**Purpose**: Enhanced checkbox with indeterminate state and custom styling

**Key Features**:
- Indeterminate state support
- Multiple sizes and variants
- AI suggestions with reasoning
- Custom styling options
- Accessibility compliant

**AI Agent Props**:
- `aiSuggestion?: boolean | 'indeterminate'`
- `confidenceLevel?: number`
- `reasoning?: string` - Explanation for AI suggestion

**Usage**:
```tsx
<Checkbox
  checked={agreed}
  onChange={(e) => setAgreed(e.target.checked)}
  label="Accept Terms"
  aiSuggestion={true}
  reasoning="Based on your previous interactions"
/>
```

### 4. RadioGroup (`radio-group.tsx`)
**Purpose**: Radio button group with flexible layouts

**Key Features**:
- Flexible layouts (vertical, horizontal, grid)
- Grouped options with descriptions
- AI suggestions with reasoning
- Keyboard navigation
- Icon support

**AI Agent Props**:
- `aiSuggestion?: string | number` - AI recommended option
- `reasoning?: Record<string | number, string>` - Per-option reasoning

**Usage**:
```tsx
<RadioGroup
  name="model"
  options={modelOptions}
  value={selectedModel}
  onChange={setSelectedModel}
  aiSuggestion="gpt-4"
  reasoning={{ "gpt-4": "Best for complex tasks" }}
/>
```

### 5. Textarea (`textarea.tsx`)
**Purpose**: Multi-line text input with auto-resize and character counting

**Key Features**:
- Auto-resize functionality
- Character/word counting
- Quick actions (copy, clear, expand)
- AI suggestions
- Full-screen modal mode

**AI Agent Props**:
- `aiSuggestions?: string[]` - AI-suggested text snippets
- `onAISuggestionApply?: (suggestion: string) => void`
- `quickActions?: boolean` - Show action buttons

**Usage**:
```tsx
<Textarea
  value={instructions}
  onChange={(e) => setInstructions(e.target.value)}
  autoResize
  showWordCount
  aiSuggestions={["Analyze the data...", "Generate a report..."]}
  quickActions
/>
```

### 6. FileUploader (`file-uploader.tsx`)
**Purpose**: Drag & drop file uploader with preview and validation

**Key Features**:
- Drag & drop support
- File type validation
- Preview generation
- Progress tracking
- AI format suggestions

**AI Agent Props**:
- `aiSuggestions?: { suggestedFiles?: string[]; optimalFormats?: string[] }`
- `enableAutoProcess?: boolean`
- `processingStatus?: 'idle' | 'processing' | 'complete' | 'error'`

**Usage**:
```tsx
<FileUploader
  multiple
  acceptedTypes={['image/*', '.pdf']}
  value={files}
  onChange={setFiles}
  aiSuggestions={{
    optimalFormats: ['PDF', 'CSV', 'JSON']
  }}
/>
```

### 7. CodeEditor (`code-editor.tsx`)
**Purpose**: Simple code editor with syntax highlighting (basic)

**Key Features**:
- Multiple language support
- Line numbers
- Basic syntax validation
- AI code suggestions
- Copy/download functionality
- Light/dark themes

**AI Agent Props**:
- `aiSuggestions?: string[]` - AI-suggested code snippets
- `syntaxErrors?: { line: number; message: string }[]`
- `showSyntaxValidation?: boolean`

**Usage**:
```tsx
<CodeEditor
  value={code}
  onChange={setCode}
  language="javascript"
  showLineNumbers
  aiSuggestions={["console.log('Hello');", "function main() {...}"]}
/>
```

### 8. JsonEditor (`json-editor.tsx`)
**Purpose**: JSON editor with validation and formatting

**Key Features**:
- Real-time JSON validation
- Auto-formatting
- Schema validation support
- Raw/formatted view toggle
- AI JSON suggestions

**AI Agent Props**:
- `aiSuggestions?: Record<string, any>[]` - AI-suggested JSON structures
- `schemaValidation?: object` - JSON schema for validation

**Usage**:
```tsx
<JsonEditor
  value={jsonConfig}
  onChange={setJsonConfig}
  autoFormat
  validateOnChange
  aiSuggestions={[
    { model: "gpt-4", temperature: 0.7 }
  ]}
/>
```

### 9. PromptInput (`prompt-input.tsx`)
**Purpose**: Special input for AI prompts with suggestions and templates

**Key Features**:
- Template system with categories
- Recent prompts history
- AI suggestions
- Voice input support
- Prompt optimization
- Context variable substitution

**AI Agent Props**:
- `templates?: PromptTemplate[]` - Predefined prompt templates
- `aiSuggestions?: string[]` - AI-suggested prompts
- `showOptimizeButton?: boolean` - Show AI optimization
- `contextVariables?: Record<string, string>` - Variables for templates

**Usage**:
```tsx
<PromptInput
  value={prompt}
  onChange={setPrompt}
  templates={promptTemplates}
  aiSuggestions={["Analyze the data and...", "Generate insights..."]}
  showOptimizeButton
  enableVoiceInput
/>
```

### 10. SearchInput (`search-input.tsx`)
**Purpose**: Enhanced search input with autocomplete and filters

**Key Features**:
- Real-time suggestions
- Recent/popular searches
- Advanced filtering
- AI-powered suggestions
- Search analytics
- Debounced search

**AI Agent Props**:
- `aiSuggestions?: string[]` - AI-suggested search terms
- `contextualSuggestions?: SearchSuggestion[]` - Context-aware suggestions
- `smartComplete?: boolean` - Enable AI-powered autocomplete

**Usage**:
```tsx
<SearchInput
  value={searchTerm}
  onChange={setSearchTerm}
  suggestions={suggestions}
  filters={searchFilters}
  aiSuggestions={["machine learning", "data analysis"]}
  showFilters
/>
```

## Design Principles

### Consistent API
All components follow consistent patterns:
- Standard props: `label`, `error`, `hint`, `disabled`, `className`
- Size variants: `sm`, `md`, `lg`
- Accessibility: ARIA attributes, keyboard navigation
- TypeScript: Full type safety with proper interfaces

### AI-First Design
Components include AI-specific features:
- Suggestion systems with confidence levels
- Reasoning display for transparency
- Context-aware recommendations
- Optimization capabilities

### Accessibility
- ARIA labels and roles
- Keyboard navigation support
- Screen reader compatibility
- Focus management
- High contrast support

### Styling
- Tailwind CSS for consistent styling
- Responsive design
- Dark/light theme support (where applicable)
- Consistent color palette
- Proper spacing and typography

## Usage Examples

See `/src/pages/input-control-demo.tsx` for comprehensive usage examples of all components.

## Development Notes

- All components are built with React 18+ and TypeScript
- Uses Tailwind CSS for styling
- Lucide React for icons
- No external dependencies for core functionality
- Follows React best practices with proper hooks usage
- Optimized for performance with proper memoization where needed

## Future Enhancements

Potential improvements for future versions:
- Advanced syntax highlighting for CodeEditor
- Real-time collaboration features
- More AI integration points
- Additional theme options
- Plugin system for extensibility
- Performance optimizations
- Enhanced accessibility features