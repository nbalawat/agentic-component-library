export function asRecords(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  return value.map((item, index) => (item && typeof item === 'object' ? (item as Record<string, unknown>) : { name: String(item), value: Number(item) || 0, id: String(index) }));
}

export function num(value: unknown, fallback = 0) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() && Number.isFinite(Number(value))) return Number(value);
  return fallback;
}

export function text(value: unknown, fallback = '') {
  return typeof value === 'string' && value ? value : fallback;
}

export function seriesFrom(series: unknown): { name: string; values: number[] }[] {
  if (!Array.isArray(series) || !series.length) return [];
  const first = series[0];
  if (typeof first === 'number' || typeof first === 'string') {
    return [{ name: 'Series', values: series.map((value) => num(value)) }];
  }
  if (first && typeof first === 'object' && Array.isArray((first as Record<string, unknown>).values)) {
    return series.map((item, index) => {
      const record = item as Record<string, unknown>;
      return { name: text(record.name, `Series ${index + 1}`), values: (record.values as unknown[]).map((value) => num(value)) };
    });
  }
  if (first && typeof first === 'object' && 'value' in (first as object)) {
    return [{ name: 'Series', values: series.map((item) => num((item as Record<string, unknown>).value)) }];
  }
  return [];
}

export function formatValue(value: unknown, format?: (...args: any[]) => void) {
  if (typeof format === 'function' && (typeof value === 'number' || typeof value === 'string')) {
    try {
      const next = format(value as never);
      if (next !== undefined && next !== null) return String(next);
    } catch {
      /* keep the raw value */
    }
  }
  if (typeof value === 'number' && Number.isFinite(value)) return value.toLocaleString();
  if (typeof value === 'string' && value) return value;
  return '—';
}
