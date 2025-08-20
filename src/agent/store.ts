import { create } from 'zustand';
import type { AgentMessage, FieldSpec, AgentState } from './types';

type AgentSlice = {
  state: AgentState;
  caseId?: string;
  messages: AgentMessage[];
  awaiting?: { fields: FieldSpec[]; context?: Record<string, any> } | null;
  progress?: number;
  start: (caseId: string) => void;
  pushMessage: (m: AgentMessage) => void;
  askInput: (fields: FieldSpec[], context?: any) => void;
  provideInput: (values: Record<string, any>) => void;
  setProgress: (p: number) => void;
  setBlocked: () => void;
  complete: () => void;
  reset: () => void;
};

export const useAgent = create<AgentSlice>((set, get) => ({
  state: 'idle',
  messages: [],
  awaiting: null,
  start: (caseId) => set({ state: 'working', caseId, messages: [] }),
  pushMessage: (m) => set({ messages: [...get().messages, m] }),
  askInput: (fields, context) => set({ state: 'awaitingInput', awaiting: { fields, context } }),
  provideInput: (values) => {
    set({ state: 'working', awaiting: null });
    get().pushMessage({ id: crypto.randomUUID?.() || String(Math.random()), at: new Date().toISOString(), from: 'human', text: JSON.stringify(values) });
  },
  setProgress: (p) => set({ progress: p }),
  setBlocked: () => set({ state: 'blocked' }),
  complete: () => set({ state: 'done' }),
  reset: () => set({ state: 'idle', caseId: undefined, messages: [], awaiting: null, progress: 0 })
}));
