export function KPI({ label, value, delta }:{ label:string; value:string|number; delta?: number }) {
  const color = delta==null? '' : delta>=0 ? 'text-emerald-600' : 'text-red-600';
  const sign  = delta==null? '' : delta>=0 ? '+' : '';
  return (
    <div className="rounded-lg border bg-white p-4">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
      {delta!=null && <div className={`text-xs ${color}`}>{sign}{delta}% vs last period</div>}
    </div>
  );
}
export default KPI;
