export type Evidence = { id:string; kind:'doc'|'img'|'pdf'|'link'; title:string; url?:string; excerpt?:string };
export function EvidenceStack({ items, onOpen }:{ items:Evidence[]; onOpen?:(id:string)=>void }) {
  return (
    <div className="grid grid-cols-1 gap-2">
      {items.map(e=>(
        <button key={e.id} onClick={()=>onOpen?.(e.id)} className="flex items-start gap-3 rounded-lg border bg-white p-3 text-left hover:bg-slate-50">
          <div className="grid h-10 w-10 place-items-center rounded bg-slate-100 text-xs uppercase text-slate-600">{e.kind}</div>
          <div className="min-w-0">
            <div className="truncate text-sm font-medium">{e.title}</div>
            {e.excerpt && <div className="line-clamp-2 text-xs text-slate-500">{e.excerpt}</div>}
          </div>
        </button>
      ))}
    </div>
  );
}
export default EvidenceStack;
