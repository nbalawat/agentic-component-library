import { ReactNode } from 'react';
import { Card } from './card';

export function Dialog({ open, children }: { open: boolean; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
      <Card className="w-full max-w-lg p-4">{children}</Card>
    </div>
  );
}
export const DialogHeader = ({ children }: { children: ReactNode }) => <div className="mb-2">{children}</div>;
export const DialogTitle = ({ children }: { children: ReactNode }) => <h3 className="text-lg font-semibold">{children}</h3>;
export const DialogContent = ({ children }: { children: ReactNode }) => <div className="space-y-3">{children}</div>;
