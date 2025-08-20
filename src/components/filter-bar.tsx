export function FilterBar({ filters, onRemove, onClear }:{
  filters:{key:string;label:string}[]; onRemove:(k:string)=>void; onClear:()=>void
}) {
  if (!filters.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {filters.map(f=>(
        <span key={f.key} className="inline-flex items-center gap-2 rounded-full border bg-white px-2 py-1 text-xs">
          {f.label}
          <button className="text-slate-500 hover:text-red-600" onClick={()=>onRemove(f.key)}>✕</button>
        </span>
      ))}
      <button className="text-xs text-slate-600 underline" onClick={onClear}>Clear all</button>
    </div>
  );
}
export default FilterBar;
