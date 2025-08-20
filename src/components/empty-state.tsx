export function EmptyState({ title, hint, action }:{ title:string; hint?:string; action?:React.ReactNode }) {
  return (
    <div className="grid place-items-center rounded-lg border bg-white p-8 text-center">
      <div className="text-lg font-semibold">{title}</div>
      {hint && <p className="mt-1 text-sm text-slate-500">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
export default EmptyState;
