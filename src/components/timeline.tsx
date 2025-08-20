export type TimelineItem = { id:string; at:string; who:'agent'|'human'|'system'; text:string };
export function Timeline({ items }:{ items:TimelineItem[] }) {
  return (
    <ol className="space-y-3">
      {items.map(i=>(
        <li key={i.id} className="flex gap-3">
          <span className={`mt-1 h-2 w-2 rounded-full ${i.who==='agent'?'bg-accent':i.who==='human'?'bg-slate-600':'bg-slate-300'}`} />
          <div>
            <div className="text-xs text-slate-500">{new Date(i.at).toLocaleString()} • {i.who}</div>
            <div className="text-sm">{i.text}</div>
          </div>
        </li>
      ))}
    </ol>
  );
}
export default Timeline;
