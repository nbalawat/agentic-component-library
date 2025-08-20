import { Card } from '../ui/card';
import { Button } from '../ui/button';

export type Suggestion = { id:string; title:string; rationale?:string; confidence?:number; impact?:string };

export function SuggestionList({ items, onAct, onInspect }:{
  items: Suggestion[]; onAct:(id:string, action:'accept'|'reject'|'escalate')=>void; onInspect?:(id:string)=>void
}) {
  if (!items.length) return <Card className="p-4 text-sm text-slate-500">No suggestions right now.</Card>;
  return (
    <div className="space-y-2">
      {items.map(s=>(
        <Card key={s.id} className="p-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-medium">{s.title}</div>
              {s.rationale && <p className="mt-1 text-sm text-slate-600 line-clamp-3">{s.rationale}</p>}
              <div className="mt-1 flex items-center gap-3 text-xs text-slate-500">
                {s.confidence!=null && <span>conf: {Math.round(s.confidence*100)}%</span>}
                {s.impact && <span>impact: {s.impact}</span>}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Button variant="secondary" onClick={()=>onAct(s.id, 'reject')}>Reject</Button>
              <Button variant="secondary" onClick={()=>onAct(s.id, 'escalate')}>Escalate</Button>
              <Button onClick={()=>onAct(s.id, 'accept')}>Accept</Button>
            </div>
          </div>
          {onInspect && <button className="mt-2 text-xs text-slate-500 underline" onClick={()=>onInspect(s.id)}>why am I seeing this?</button>}
        </Card>
      ))}
    </div>
  );
}
export default SuggestionList;
