export function Pagination({ page, pages, onPage }:{ page:number; pages:number; onPage:(n:number)=>void }) {
  return (
    <div className="flex items-center gap-2">
      <button className="rounded border px-2 py-1 text-sm disabled:opacity-50" onClick={()=>onPage(page-1)} disabled={page<=1}>Prev</button>
      <span className="text-sm text-slate-600">{page} / {pages}</span>
      <button className="rounded border px-2 py-1 text-sm disabled:opacity-50" onClick={()=>onPage(page+1)} disabled={page>=pages}>Next</button>
    </div>
  );
}
export default Pagination;
