export function SimpleTable<T>({ columns, rows, rowKey }:{
  columns:{key: keyof T; header:string}[]; rows:T[]; rowKey:(r:T)=>string
}) {
  return (
    <div className="overflow-auto rounded-lg border bg-white">
      <table className="w-full text-sm">
        <thead className="bg-slate-50">
          <tr>{columns.map(c=><th key={String(c.key)} className="px-3 py-2 text-left font-medium text-slate-600">{c.header}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map(r=>(
            <tr key={rowKey(r)} className="border-t">
              {columns.map(c=><td key={String(c.key)} className="px-3 py-2">{String(r[c.key] ?? '')}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export default SimpleTable;
