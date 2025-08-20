import { useEffect, useRef, useState, ReactNode } from 'react';
export function ResizableSplit({ left, right, initial=480, min=280 }:{
  left: ReactNode; right: ReactNode; initial?: number; min?: number
}) {
  const [w, setW] = useState(initial);
  const drag = useRef(false);
  useEffect(() => {
    const move = (e: MouseEvent) => drag.current && setW(Math.max(min, e.clientX));
    const up = () => (drag.current = false);
    window.addEventListener('mousemove', move); window.addEventListener('mouseup', up);
    return () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
  }, [min]);
  return (
    <div className="grid h-full grid-cols-[auto,6px,1fr] overflow-hidden">
      <div style={{ width: w }} className="overflow-auto">{left}</div>
      <div className="cursor-col-resize bg-slate-200 hover:bg-slate-300" onMouseDown={() => (drag.current = true)} />
      <div className="overflow-auto">{right}</div>
    </div>
  );
}
export default ResizableSplit;
