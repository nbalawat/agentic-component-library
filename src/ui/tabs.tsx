import { ReactNode, useEffect, useRef } from 'react';

export function Tabs({ value, onValueChange, children, className='' }:{
  value: string; onValueChange: (v: string)=>void; children: ReactNode; className?: string
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const handler = (e: Event) => onValueChange((e as CustomEvent<string>).detail);
    el.addEventListener('tabs:change', handler as any);
    return () => el.removeEventListener('tabs:change', handler as any);
  }, [onValueChange]);
  return <div ref={ref} className={className} data-value={value}>{children}</div>;
}
export function TabsList({ children }: { children: ReactNode }) {
  return <div className="inline-flex gap-1 rounded-md border bg-white p-1">{children}</div>;
}
export function TabsTrigger({ value, children }:{ value: string; children: ReactNode }) {
  return (
    <button
      onClick={(e) => {
        const root = (e.currentTarget.closest('[data-value]') as HTMLElement)!;
        root.dataset.value = value;
        root.dispatchEvent(new CustomEvent('tabs:change', { detail: value, bubbles: true }));
      }}
      className="rounded px-3 py-1 text-sm data-[active=true]:bg-accent data-[active=true]:text-white"
      data-active={false}
    >{children}</button>
  );
}
export function TabsContent({ value, children, className='' }:{ value: string; children: ReactNode; className?: string }) {
  return <div className={`mt-2 [parent:[data-value='${value}']_&]:block hidden ${className}`}>{children}</div>;
}
