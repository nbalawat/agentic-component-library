import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { useAgent } from '../agent/store';
import type { FieldSpec } from '../agent/types';
import { useState } from 'react';

function Field({spec, value, onChange}:{spec: FieldSpec; value: any; onChange:(v:any)=>void}) {
  switch (spec.type) {
    case 'select':
      return (
        <div className="grid gap-1.5">
          <label className="text-sm">{spec.label}</label>
          <select className="h-9 rounded-md border px-2" value={value ?? ''} onChange={e=>onChange(e.target.value)}>
            <option value="" disabled>Choose…</option>
            {spec.options?.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      );
    default:
      return (
        <div className="grid gap-1.5">
          <label className="text-sm">{spec.label}</label>
          <Input value={value ?? ''} onChange={e=>onChange(e.target.value)} />
        </div>
      );
  }
}

export function AwaitingInputPanel() {
  const { state, awaiting, provideInput } = useAgent();
  const [values, setValues] = useState<Record<string, any>>({});
  if (state !== 'awaitingInput' || !awaiting) return null;
  return (
    <Dialog open>
      <DialogHeader><DialogTitle>Agent needs input</DialogTitle></DialogHeader>
      <DialogContent>
        <div className="grid gap-3">
          {awaiting.fields.map(f => (
            <Field key={f.id} spec={f} value={values[f.id]} onChange={(v)=>setValues(s=>({...s,[f.id]:v}))}/>
          ))}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={()=>provideInput({})}>Skip</Button>
            <Button onClick={()=>provideInput(values)}>Submit</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
