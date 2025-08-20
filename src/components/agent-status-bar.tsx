import { useAgent } from '../agent/store';

export function AgentStatusBar() {
  const { state, progress } = useAgent();
  const color = state === 'blocked' ? 'bg-risk-high' : state === 'awaitingInput' ? 'bg-accent/70' : 'bg-accent';
  return (
    <div className="flex items-center gap-3 rounded-md border p-2 bg-white">
      <span className="text-xs uppercase text-slate-500">{state}</span>
      <div className="h-2 w-full rounded bg-slate-200">
        <div className="h-2 rounded bg-accent transition-all" style={{ width: `${progress ?? 0}%` }} />
      </div>
      <div className={`h-2 w-2 rounded-full ${color}`} />
    </div>
  );
}
