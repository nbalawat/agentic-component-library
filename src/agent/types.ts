export type Evidence = { id: string; kind: 'doc'|'img'|'pdf'|'link'|'table'; title: string; url?: string; excerpt?: string };
export type SuggestedAction = { id: string; label: string; intent: 'approve'|'reject'|'escalate'|'adjust'|'request-info'; payload?: any };
export type AgentMessage = {
  id: string; at: string; from: 'agent'|'human'|'system';
  text?: string; confidence?: number; risk?: 'low'|'medium'|'high';
  attachments?: Evidence[]; actions?: SuggestedAction[]; reasoningRef?: string;
};
export type FieldSpec = { id: string; label: string; type: 'text'|'number'|'select'|'date'|'file'; required?: boolean; options?: {label:string; value:string}[] };
export type Decision = { id: string; outcome: string; rationale: string; confidence: number };
export type AgentState = 'idle'|'working'|'awaitingInput'|'blocked'|'done';
