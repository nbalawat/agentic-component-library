export function Breadcrumbs({ items }:{ items:{label:string; onClick?:()=>void}[] }) {
  return (
    <nav className="flex items-center gap-2 text-sm text-slate-600">
      {items.map((it,i)=>(
        <div key={i} className="flex items-center gap-2">
          <button onClick={it.onClick} className="hover:underline">{it.label}</button>
          {i<items.length-1 && <span className="text-slate-400">/</span>}
        </div>
      ))}
    </nav>
  );
}
export default Breadcrumbs;
