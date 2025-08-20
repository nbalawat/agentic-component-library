export function KeyValue({ items }:{ items:{key:string; value?:string|number|React.ReactNode}[] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
      {items.map(i=>(
        <div key={i.key} className="contents">
          <dt className="text-slate-500">{i.key}</dt>
          <dd className="truncate">{i.value ?? '—'}</dd>
        </div>
      ))}
    </dl>
  );
}
export default KeyValue;
