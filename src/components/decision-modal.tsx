import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { useState } from 'react';

export function DecisionModal({ open, onClose, onConfirm, title='Confirm decision', confirmLabel='Confirm' }:{
  open:boolean; onClose:()=>void; onConfirm:(rationale?:string)=>void; title?:string; confirmLabel?:string
}) {
  const [rationale, setRationale] = useState('');
  return (
    <Dialog open={open}>
      <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
      <DialogContent>
        <Textarea placeholder="Optional rationale…" value={rationale} onChange={e=>setRationale(e.target.value)} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={()=>{ onConfirm(rationale); onClose(); }}>{confirmLabel}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
export default DecisionModal;
