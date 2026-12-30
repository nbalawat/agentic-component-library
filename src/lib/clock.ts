import { useEffect, useState } from 'react';

export function useNow(now: number | undefined, active: boolean) {
  const [tick, setTick] = useState(() => now ?? Date.now());
  useEffect(() => {
    if (now !== undefined) {
      setTick(now);
      return;
    }
    if (!active) return;
    const id = window.setInterval(() => setTick(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [now, active]);
  return now ?? tick;
}

export function elapsedMs(started: number | undefined, ended: number | undefined, now: number) {
  if (started === undefined) return undefined;
  return Math.max(0, (ended ?? now) - started);
}
