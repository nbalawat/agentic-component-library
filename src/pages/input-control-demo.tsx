import { useState } from 'react';
import {
  RangeSlider,
  Switch,
  Checkbox,
  RadioGroup,
  Textarea,
  FileUploader,
  CodeEditor,
  JsonEditor,
  PromptInput,
  SearchInput,
  type RadioOption,
  type UploadedFile,
  type PromptTemplate,
  type SearchSuggestion
} from '../components/input-control';

export function InputControlDemo() {
  // Range Slider state
  const [rangeValue, setRangeValue] = useState<[number, number]>([20, 80]);

  // Switch state
  const [switchValue, setSwitchValue] = useState(false);

  // Checkbox state
  const [checkboxValue, setCheckboxValue] = useState(false);

  // Radio Group state
  const [radioValue, setRadioValue] = useState<string | number>('option1');

  // Textarea state
  const [textareaValue, setTextareaValue] = useState('');

  // File Uploader state
  const [files, setFiles] = useState<UploadedFile[]>([]);

  // Code Editor state
  const [codeValue, setCodeValue] = useState('console.log("Hello, World!");');

  // JSON Editor state
  const [jsonValue, setJsonValue] = useState('{\n  "name": "Agent Config",\n  "version": "1.0.0"\n}');

  // Prompt Input state
  const [promptValue, setPromptValue] = useState('');

  // Search Input state
  const [searchValue, setSearchValue] = useState('');

  // Sample data
  const radioOptions: RadioOption[] = [
    { value: 'option1', label: 'GPT-4', description: 'Most capable model' },
    { value: 'option2', label: 'GPT-3.5', description: 'Faster and more affordable' },
    { value: 'option3', label: 'Claude-3', description: 'Good for analysis' }
  ];

  const promptTemplates: PromptTemplate[] = [
    {
      id: '1',
      name: 'Data Analysis',
      category: 'Analytics',
      template: 'Analyze the following data and provide insights: {{data}}',
      description: 'Template for data analysis tasks'
    },
    {
      id: '2',
      name: 'Code Review',
      category: 'Development',
      template: 'Review this code for best practices and potential improvements: {{code}}',
      description: 'Template for code review tasks'
    }
  ];

  const searchSuggestions: SearchSuggestion[] = [
    { id: '1', text: 'machine learning', category: 'Popular' },
    { id: '2', text: 'artificial intelligence', category: 'Popular' },
    { id: '3', text: 'neural networks', category: 'Trending' }
  ];

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Input & Control Components Demo</h1>
        <p className="text-gray-600">Production-ready React TypeScript components for AI agent applications</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Range Slider */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h2 className="text-xl font-semibold mb-4">Range Slider</h2>
          <RangeSlider
            label="Temperature Range"
            value={rangeValue}
            onChange={setRangeValue}
            min={0}
            max={100}
            step={5}
            unitLabel="°F"
            showLabels
            showInputs
            aiSuggestions={[[25, 75], [30, 80]]}
            hint="Drag the handles to select a temperature range"
          />
        </div>

        {/* Switch */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h2 className="text-xl font-semibold mb-4">Switch</h2>
          <Switch
            label="Enable AI Assistant"
            description="Allow the AI to provide suggestions and recommendations"
            checked={switchValue}
            onChange={setSwitchValue}
            aiRecommendation={true}
            confidenceLevel={0.85}
            hint="Toggle to enable or disable AI assistance"
          />
        </div>

        {/* Checkbox */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h2 className="text-xl font-semibold mb-4">Checkbox</h2>
          <Checkbox
            label="Accept Terms and Conditions"
            description="I agree to the terms of service and privacy policy"
            checked={checkboxValue}
            onChange={(e) => setCheckboxValue(e.target.checked)}
            aiSuggestion={true}
            confidenceLevel={0.92}
            reasoning="Based on your previous interactions, you typically accept standard terms"
          />
        </div>

        {/* Radio Group */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h2 className="text-xl font-semibold mb-4">Radio Group</h2>
          <RadioGroup
            name="model-selection"
            label="Select AI Model"
            description="Choose the AI model for your task"
            options={radioOptions}
            value={radioValue}
            onChange={setRadioValue}
            aiSuggestion="option1"
            confidenceLevel={0.88}
            reasoning={{
              option1: "Best performance for complex tasks",
              option2: "Good balance of speed and capability"
            }}
          />
        </div>

        {/* Textarea */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h2 className="text-xl font-semibold mb-4">Textarea</h2>
          <Textarea
            label="Agent Instructions"
            placeholder="Describe what you want the AI agent to do..."
            value={textareaValue}
            onChange={(e) => setTextareaValue(e.target.value)}
            autoResize
            showCharCount
            showWordCount
            maxLength={500}
            aiSuggestions={[
              "Analyze the data and create a summary report",
              "Process the uploaded files and extract key information",
              "Generate recommendations based on the provided context"
            ]}
            quickActions
          />
        </div>

        {/* File Uploader */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h2 className="text-xl font-semibold mb-4">File Uploader</h2>
          <FileUploader
            label="Upload Documents"
            description="Upload files for the AI agent to process"
            multiple
            maxFiles={5}
            maxSize={5 * 1024 * 1024} // 5MB
            acceptedTypes={['image/*', '.pdf', '.txt', '.docx']}
            value={files}
            onChange={setFiles}
            showPreview
            aiSuggestions={{
              suggestedFiles: ['data.csv', 'report.pdf'],
              optimalFormats: ['PDF', 'CSV', 'TXT']
            }}
          />
        </div>

        {/* Code Editor */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Code Editor</h2>
          <CodeEditor
            label="JavaScript Code"
            value={codeValue}
            onChange={setCodeValue}
            language="javascript"
            showLineNumbers
            minHeight={200}
            aiSuggestions={[
              'function greetUser(name) {\n  return `Hello, ${name}!`;\n}',
              'const processData = async (data) => {\n  return data.map(item => item.value);\n};'
            ]}
            showSyntaxValidation
          />
        </div>

        {/* JSON Editor */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4">JSON Editor</h2>
          <JsonEditor
            label="Configuration JSON"
            value={jsonValue}
            onChange={setJsonValue}
            showLineNumbers
            autoFormat
            validateOnChange
            aiSuggestions={[
              { name: "Agent Config", version: "2.0.0", features: ["chat", "analysis"] },
              { model: "gpt-4", temperature: 0.7, maxTokens: 2000 }
            ]}
          />
        </div>

        {/* Prompt Input */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Prompt Input</h2>
          <PromptInput
            label="AI Prompt"
            placeholder="Enter your prompt for the AI agent..."
            value={promptValue}
            onChange={setPromptValue}
            onSubmit={(prompt) => alert(`Submitted: ${prompt}`)}
            templates={promptTemplates}
            recentPrompts={[
              "Analyze the sales data from Q4",
              "Generate a summary of user feedback",
              "Create a marketing strategy for the new product"
            ]}
            aiSuggestions={[
              "Based on the uploaded data, analyze trends and patterns",
              "Generate a comprehensive report with recommendations",
              "Identify key insights and actionable items"
            ]}
            showOptimizeButton
            enableVoiceInput
            showCharCount
            maxLength={2000}
          />
        </div>

        {/* Search Input */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4">Search Input</h2>
          <SearchInput
            label="Search Knowledge Base"
            placeholder="Search for documents, data, or insights..."
            value={searchValue}
            onChange={setSearchValue}
            suggestions={searchSuggestions}
            recentSearches={["machine learning algorithms", "data visualization", "API documentation"]}
            popularSearches={["getting started", "best practices", "troubleshooting"]}
            aiSuggestions={["natural language processing", "computer vision", "recommendation systems"]}
            filters={[
              {
                key: 'category',
                label: 'Category',
                type: 'multiselect',
                options: [
                  { value: 'docs', label: 'Documentation', count: 156 },
                  { value: 'tutorials', label: 'Tutorials', count: 89 },
                  { value: 'examples', label: 'Examples', count: 234 }
                ]
              },
              {
                key: 'date',
                label: 'Date Range',
                type: 'select',
                options: [
                  { value: 'today', label: 'Today' },
                  { value: 'week', label: 'This Week' },
                  { value: 'month', label: 'This Month' }
                ]
              }
            ]}
            showFilters
            smartComplete
            searchAnalytics={{
              totalResults: 1247,
              searchTime: 156,
              suggestions: 8
            }}
          />
        </div>
      </div>
    </div>
  );
}