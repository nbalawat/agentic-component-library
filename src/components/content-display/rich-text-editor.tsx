import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Editor } from '@monaco-editor/react';
import { Button } from '../../ui/button';
import { cn } from '../../ui/utils';
import { 
  Bold, 
  Italic, 
  Underline, 
  List, 
  ListOrdered, 
  Quote, 
  Code, 
  Link, 
  Image, 
  Wand2, 
  Save, 
  Undo, 
  Redo,
  Eye,
  EyeOff,
  Zap,
  MessageSquare,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

export interface RichTextEditorProps {
  value?: string;
  onChange?: (value: string) => void;
  onSave?: (value: string) => void;
  placeholder?: string;
  className?: string;
  height?: number;
  readOnly?: boolean;
  aiAssistanceEnabled?: boolean;
  onAiSuggestion?: (text: string, suggestion: string) => void;
  aiSuggestions?: string[];
  theme?: 'light' | 'dark';
  autoSave?: boolean;
  autoSaveInterval?: number;
  maxLength?: number;
  showWordCount?: boolean;
  enableSpellcheck?: boolean;
  enableGrammarCheck?: boolean;
  collaborationMode?: boolean;
  userId?: string;
}

interface AiSuggestion {
  id: string;
  text: string;
  type: 'grammar' | 'style' | 'completion' | 'enhancement';
  confidence: number;
  position: { start: number; end: number };
}

interface CollaboratorCursor {
  userId: string;
  userName: string;
  position: number;
  color: string;
}

export function RichTextEditor({
  value = '',
  onChange,
  onSave,
  placeholder = 'Start typing...',
  className,
  height = 400,
  readOnly = false,
  aiAssistanceEnabled = true,
  onAiSuggestion,
  aiSuggestions = [],
  theme = 'light',
  autoSave = false,
  autoSaveInterval = 30000,
  maxLength,
  showWordCount = true,
  enableSpellcheck = true,
  enableGrammarCheck = true,
  collaborationMode = false,
  userId
}: RichTextEditorProps) {
  const [content, setContent] = useState(value);
  const [isPreview, setIsPreview] = useState(false);
  const [aiSuggestionsData, setAiSuggestionsData] = useState<AiSuggestion[]>([]);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [characterCount, setCharacterCount] = useState(0);
  const [collaborators, setCollaborators] = useState<CollaboratorCursor[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const editorRef = useRef<any>(null);
  const autoSaveRef = useRef<NodeJS.Timeout>();

  // Word and character counting
  const updateCounts = useCallback((text: string) => {
    setWordCount(text.trim() === '' ? 0 : text.trim().split(/\s+/).length);
    setCharacterCount(text.length);
  }, []);

  // Auto-save functionality
  useEffect(() => {
    if (autoSave && content !== value) {
      if (autoSaveRef.current) {
        clearTimeout(autoSaveRef.current);
      }
      
      autoSaveRef.current = setTimeout(() => {
        handleSave();
      }, autoSaveInterval);
    }

    return () => {
      if (autoSaveRef.current) {
        clearTimeout(autoSaveRef.current);
      }
    };
  }, [content, autoSave, autoSaveInterval, value]);

  useEffect(() => {
    updateCounts(content);
  }, [content, updateCounts]);

  // AI assistance simulation
  const generateAiSuggestions = useCallback(async (text: string) => {
    if (!aiAssistanceEnabled || text.length < 10) return;

    setIsAiThinking(true);
    
    // Simulate AI processing
    setTimeout(() => {
      const suggestions: AiSuggestion[] = [
        {
          id: '1',
          text: 'Consider using more specific language here',
          type: 'style',
          confidence: 0.8,
          position: { start: 0, end: 10 }
        },
        {
          id: '2', 
          text: 'This sentence could be more concise',
          type: 'enhancement',
          confidence: 0.9,
          position: { start: 20, end: 50 }
        }
      ];
      
      setAiSuggestionsData(suggestions);
      setIsAiThinking(false);
    }, 1500);
  }, [aiAssistanceEnabled]);

  const handleContentChange = (newValue: string | undefined) => {
    const value = newValue || '';
    setContent(value);
    onChange?.(value);
    
    // Trigger AI suggestions after a delay
    if (aiAssistanceEnabled) {
      setTimeout(() => generateAiSuggestions(value), 1000);
    }
  };

  const handleSave = async () => {
    if (!onSave) return;
    
    setIsSaving(true);
    try {
      await onSave(content);
      setLastSaved(new Date());
    } catch (error) {
      console.error('Save failed:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const insertFormatting = (before: string, after: string = '') => {
    const editor = editorRef.current;
    if (!editor) return;

    const selection = editor.getSelection();
    const selectedText = editor.getModel()?.getValueInRange(selection);
    const newText = `${before}${selectedText || ''}${after}`;
    
    editor.executeEdits('', [
      {
        range: selection,
        text: newText
      }
    ]);
  };

  const applySuggestion = (suggestion: AiSuggestion) => {
    onAiSuggestion?.(content, suggestion.text);
    setAiSuggestionsData(prev => prev.filter(s => s.id !== suggestion.id));
  };

  const dismissSuggestion = (suggestionId: string) => {
    setAiSuggestionsData(prev => prev.filter(s => s.id !== suggestionId));
  };

  return (
    <div className={cn('border rounded-lg bg-white shadow-sm', className)}>
      {/* Toolbar */}
      <div className="flex items-center justify-between p-3 border-b bg-muted/20">
        <div className="flex items-center gap-1">
          {/* Formatting buttons */}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => insertFormatting('**', '**')}
            title="Bold"
          >
            <Bold className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => insertFormatting('*', '*')}
            title="Italic"
          >
            <Italic className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => insertFormatting('_', '_')}
            title="Underline"
          >
            <Underline className="h-4 w-4" />
          </Button>
          
          <div className="w-px h-6 bg-border mx-1" />
          
          <Button
            size="sm"
            variant="ghost"
            onClick={() => insertFormatting('\n- ')}
            title="Bullet List"
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => insertFormatting('\n1. ')}
            title="Numbered List"
          >
            <ListOrdered className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => insertFormatting('\n> ')}
            title="Quote"
          >
            <Quote className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => insertFormatting('`', '`')}
            title="Inline Code"
          >
            <Code className="h-4 w-4" />
          </Button>
          
          <div className="w-px h-6 bg-border mx-1" />
          
          <Button
            size="sm"
            variant="ghost"
            onClick={() => insertFormatting('[', '](url)')}
            title="Link"
          >
            <Link className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => insertFormatting('![alt](', ')')}
            title="Image"
          >
            <Image className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          {/* AI assistance toggle */}
          {aiAssistanceEnabled && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => generateAiSuggestions(content)}
              disabled={isAiThinking}
              title="AI Writing Assistant"
            >
              {isAiThinking ? (
                <div className="animate-spin h-4 w-4 border-2 border-accent border-t-transparent rounded-full" />
              ) : (
                <Wand2 className="h-4 w-4" />
              )}
            </Button>
          )}
          
          {/* Preview toggle */}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setIsPreview(!isPreview)}
            title={isPreview ? 'Edit Mode' : 'Preview Mode'}
          >
            {isPreview ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </Button>
          
          {/* Save button */}
          {onSave && (
            <Button
              size="sm"
              onClick={handleSave}
              disabled={isSaving}
              title="Save"
            >
              {isSaving ? (
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
              ) : (
                <Save className="h-4 w-4" />
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Editor/Preview area */}
      <div className="relative">
        {isPreview ? (
          <div 
            className="p-4 min-h-[400px] prose max-w-none"
            style={{ height }}
          >
            {content || (
              <div className="text-muted-foreground italic">Nothing to preview</div>
            )}
          </div>
        ) : (
          <Editor
            height={height}
            defaultLanguage="markdown"
            theme={theme === 'dark' ? 'vs-dark' : 'light'}
            value={content}
            onChange={handleContentChange}
            onMount={(editor) => {
              editorRef.current = editor;
            }}
            options={{
              readOnly,
              wordWrap: 'on',
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              fontSize: 14,
              lineHeight: 1.6,
              padding: { top: 16, bottom: 16 },
              suggest: {
                showKeywords: true,
                showSnippets: true,
              },
              quickSuggestions: {
                other: true,
                comments: true,
                strings: true,
              },
            }}
          />
        )}

        {/* AI Suggestions Panel */}
        {aiAssistanceEnabled && aiSuggestionsData.length > 0 && (
          <div className="absolute top-4 right-4 w-80 bg-white border rounded-lg shadow-lg p-3 z-10">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="h-4 w-4 text-accent" />
              <span className="font-medium text-sm">AI Suggestions</span>
            </div>
            <div className="space-y-2">
              {aiSuggestionsData.map((suggestion) => (
                <div
                  key={suggestion.id}
                  className="p-2 bg-muted/20 rounded border-l-4 border-l-accent"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <p className="text-sm">{suggestion.text}</p>
                    <span className={cn(
                      'px-1.5 py-0.5 text-xs rounded',
                      suggestion.type === 'grammar' && 'bg-red-100 text-red-800',
                      suggestion.type === 'style' && 'bg-blue-100 text-blue-800',
                      suggestion.type === 'completion' && 'bg-green-100 text-green-800',
                      suggestion.type === 'enhancement' && 'bg-purple-100 text-purple-800'
                    )}>
                      {suggestion.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      onClick={() => applySuggestion(suggestion)}
                    >
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Apply
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => dismissSuggestion(suggestion.id)}
                    >
                      Dismiss
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between px-3 py-2 border-t bg-muted/10 text-sm text-muted-foreground">
        <div className="flex items-center gap-4">
          {showWordCount && (
            <span>
              {wordCount} words • {characterCount} characters
              {maxLength && ` / ${maxLength}`}
            </span>
          )}
          
          {collaborationMode && collaborators.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1">
                <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
                {collaborators.length} collaborator{collaborators.length > 1 ? 's' : ''}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          {lastSaved && (
            <span>
              Saved {lastSaved.toLocaleTimeString()}
            </span>
          )}
          
          {autoSave && (
            <span className="flex items-center gap-1">
              <div className="h-2 w-2 bg-accent rounded-full animate-pulse" />
              Auto-save enabled
            </span>
          )}

          {(enableSpellcheck || enableGrammarCheck) && (
            <span className="flex items-center gap-1">
              <CheckCircle className="h-3 w-3 text-green-500" />
              Checks enabled
            </span>
          )}
        </div>
      </div>
    </div>
  );
}