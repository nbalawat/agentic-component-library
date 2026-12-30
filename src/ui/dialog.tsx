import { ReactNode, useEffect, useId, useRef } from 'react';
import { Card } from './card';
import { cn } from '../lib/cn';
import { Portal } from '../lib/portal';

type DialogProps = {
  open: boolean;
  onClose?: () => void;
  onOpenChange?: (open: boolean) => void;
  title?: string;
  description?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
  closeOnBackdrop?: boolean;
  closeButton?: boolean;
  closeLabel?: string;
  size?: 'sm' | 'md' | 'lg';
  initialFocus?: string;
};

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
const WIDTH = { sm: 'max-w-[400px]', md: 'max-w-[480px]', lg: 'max-w-[720px]' };

export function Dialog({
  open,
  onClose,
  onOpenChange,
  title,
  description,
  footer,
  children,
  className,
  closeOnBackdrop = true,
  closeButton = true,
  closeLabel = 'Close',
  size = 'md',
  initialFocus,
}: DialogProps) {
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const close = () => {
    onClose?.();
    onOpenChange?.(false);
  };

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    const body = panel?.querySelector<HTMLElement>('[data-dialog-body]');
    const preferred = initialFocus ? panel?.querySelector<HTMLElement>(initialFocus) : null;
    const focusable = preferred ?? body?.querySelector<HTMLElement>(FOCUSABLE) ?? panel?.querySelector<HTMLElement>(FOCUSABLE);
    focusable?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
      if (event.key !== 'Tab' || !panel) return;
      const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => !el.hasAttribute('disabled'));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      previous?.focus();
    };
  }, [open, onClose, onOpenChange]);

  if (!open) return null;
  return (
    <Portal>
      <div
        className="fixed inset-0 z-50 grid place-items-end bg-black/40 p-0 sm:place-items-center sm:p-4"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && closeOnBackdrop) close();
        }}
      >
        <Card
          ref={panelRef as never}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          aria-describedby={description ? descId : undefined}
          className={cn('flex max-h-[90vh] w-full flex-col rounded-t-2xl p-0 shadow-lg sm:rounded-lg', WIDTH[size], className)}
        >
          <div className="flex items-start justify-between gap-3 border-b px-4 py-3">
            <div className="min-w-0">
              {title ? <h3 id={titleId} className="break-words text-lg font-semibold">{title}</h3> : null}
              {description ? <p id={descId} className="mt-1 text-sm text-slate-500">{description}</p> : null}
            </div>
            {closeButton ? (
              <button type="button" className="rounded-md px-2 py-1 text-sm hover:bg-slate-100 dark:hover:bg-slate-800" aria-label={closeLabel} onClick={close}>
                ×
              </button>
            ) : null}
          </div>
          <div data-dialog-body className="min-h-0 flex-1 overflow-auto px-4 py-3">{children}</div>
          {footer ? <div className="flex flex-wrap justify-end gap-2 border-t px-4 py-3">{footer}</div> : null}
        </Card>
      </div>
    </Portal>
  );
}

export function AlertDialog({
  open,
  onClose,
  title,
  description,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  onConfirm,
  busy,
}: {
  open: boolean;
  onClose?: () => void;
  title: string;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
  busy?: boolean;
}) {
  return (
    <Dialog open={open} onClose={onClose} title={title} description={description} closeOnBackdrop={false} closeButton={false} size="sm">
      <div role="alertdialog" aria-label={title} className="flex flex-wrap justify-end gap-2">
        <button type="button" className="rounded-md border px-3 py-1.5 text-sm" onClick={onClose}>{cancelLabel}</button>
        <button type="button" className="rounded-md bg-red-600 px-3 py-1.5 text-sm text-white" aria-busy={busy || undefined} onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </Dialog>
  );
}

export const DialogHeader = ({ children }: { children: ReactNode }) => <div className="mb-2">{children}</div>;
export const DialogTitle = ({ children }: { children: ReactNode }) => <h3 className="text-lg font-semibold">{children}</h3>;
export const DialogContent = ({ children }: { children: ReactNode }) => <div className="space-y-3">{children}</div>;
