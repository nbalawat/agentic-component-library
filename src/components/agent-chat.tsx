import { useAgent } from '../agent/store';

export function AgentChat() {
  const { messages } = useAgent();
  return (
    <div className="max-h-[60vh] space-y-3 overflow-auto rounded-lg border bg-white p-3">
      {messages.map(m => (
        <div key={m.id} className={
          m.from === 'agent' ? 'rounded-lg border border-accent/20 bg-accent/10 px-3 py-2 text-sm shadow-sm' :
          m.from === 'human' ? 'rounded-lg border bg-white px-3 py-2 text-sm shadow-sm' :
          'rounded-lg border bg-slate-50 px-3 py-2 text-sm shadow-sm'
        }>
          <div className="mb-1 flex items-center justify-between">
            <span className="font-medium">{m.from.toUpperCase()}</span>
            {typeof m.confidence === 'number' && (
              <span className="text-[10px] text-slate-500">conf: {Math.round(m.confidence*100)}%</span>
            )}
          </div>
          {m.text && <p className="text-slate-800">{m.text}</p>}
        </div>
      ))}
      {!messages.length && <div className="text-sm text-slate-500">No messages yet…</div>}
    </div>
  );
}
