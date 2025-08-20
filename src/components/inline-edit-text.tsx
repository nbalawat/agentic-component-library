import { useState } from 'react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';

export function InlineEditText({ value, onSave }:{ value?:string; onSave:(v:string)=>void }) {
  const [editing, setEditing] = useState(false);
  const [v, setV] = useState(value ?? '');
  if (!editing) return <button className="underline decoration-dotted underline-offset-4" onClick={()=>setEditing(true)}>{value ?? 'add value'}</button>;
  return (
    <div className="flex items-center gap-2">
      <Input value={v} onChange={e=>setV(e.target.value)} className="h-8 w-56" />
      <Button size="sm" onClick={()=>{ onSave(v); setEditing(false); }}>Save</Button>
      <Button size="sm" variant="secondary" onClick={()=>setEditing(false)}>Cancel</Button>
    </div>
  );
}
export default InlineEditText;
