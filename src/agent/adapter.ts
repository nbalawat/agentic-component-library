import { useAgent } from './store';
import type { AgentMessage, FieldSpec } from './types';

export function connectAgentEvents(url: string) {
  const es = new EventSource(url);
  es.addEventListener('message', (e) => {
    const data = JSON.parse((e as MessageEvent).data);
    const a = useAgent.getState();
    switch (data.type) {
      case 'AGENT/PROGRESS': a.setProgress(data.percent ?? 0); break;
      case 'AGENT/MESSAGE': a.pushMessage(data.message as AgentMessage); break;
      case 'AGENT/ASK_INPUT': a.askInput(data.fields as FieldSpec[], data.context); break;
      case 'AGENT/BLOCKED': a.setBlocked(); break;
      case 'AGENT/DONE': a.complete(); break;
      default: // ignore
    }
  });
  return () => es.close();
}
