import { FormEvent, KeyboardEvent, useState } from 'react';
import { Button } from '../../ui/button';
import { cn } from '../../lib/cn';

export type ChatModel = { id: string; name: string };

export function ChatComposer({
  placeholder = 'Start by typing...',
  models = [{ id: 'auto', name: 'Auto' }, { id: 'claude', name: 'Claude' }, { id: 'gpt', name: 'ChatGPT' }],
  onSend,
  onModelChange,
  onAttach,
  onRequestApproval,
  className,
}: {
  placeholder?: string;
  models?: ChatModel[];
  loadMs?: number;
  dictation?: string;
  onSend?: (message: string, details: { model: string }) => void;
  onModelChange?: (model: ChatModel) => void;
  onAttach?: () => void;
  onRequestApproval?: () => void;
  folders?: string[];
  folder?: string;
  onFolderChange?: (folder: string | null) => void;
  apps?: { id: string; name: string }[];
  connectedApps?: string[];
  onAppsChange?: (connected: string[]) => void;
  className?: string;
}) {
  const [value, setValue] = useState('');
  const [model, setModel] = useState(models[0]?.id ?? 'auto');
  const send = () => {
    if (!value.trim()) return;
    onSend?.(value.trim(), { model });
    setValue('');
  };
  const onKey = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  };
  return (
    <form
      className={cn('rounded-2xl border bg-white p-3 dark:bg-slate-900', className)}
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        send();
      }}
    >
      <textarea
        aria-label={placeholder}
        className="min-h-20 w-full resize-none bg-transparent text-sm outline-none"
        placeholder={placeholder}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={onKey}
      />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <select
          aria-label="Model"
          className="h-8 rounded-md border px-2 text-sm"
          value={model}
          onChange={(event) => {
            setModel(event.target.value);
            const next = models.find((item) => item.id === event.target.value);
            if (next) onModelChange?.(next);
          }}
        >
          {models.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        {onAttach ? <Button variant="secondary" size="sm" onClick={onAttach}>Attach</Button> : null}
        {onRequestApproval ? <Button variant="secondary" size="sm" onClick={onRequestApproval}>Request approval</Button> : null}
        <Button type="submit" size="sm" className="ml-auto">Send</Button>
      </div>
      <div className="sr-only" aria-live="polite">{models.find((item) => item.id === model)?.name} selected</div>
    </form>
  );
}
