import { ReactNode } from 'react';
export function Toolbar({ title, actions, extra }:{ title: string; actions?: ReactNode; extra?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h1 className="text-lg font-semibold">{title}</h1>
      <div className="flex items-center gap-2">{extra}</div>
      <div className="flex items-center gap-2">{actions}</div>
    </div>
  );
}
export default Toolbar;
