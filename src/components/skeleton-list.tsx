export function SkeletonList({ rows=6 }:{ rows?:number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_,i)=>(<div key={i} className="h-10 animate-pulse rounded-md bg-slate-200/60" />))}
    </div>
  );
}
export default SkeletonList;
