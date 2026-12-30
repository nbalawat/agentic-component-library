export type ProductItem = Record<string, unknown>;

export function asItems(value: unknown): ProductItem[] {
  if (!Array.isArray(value)) return [];
  return value.map((item, index) => (item && typeof item === 'object' ? (item as ProductItem) : { id: String(index), title: String(item) }));
}

export function itemTitle(item: ProductItem, fallback = 'Item') {
  return String(item.title ?? item.name ?? item.label ?? item.text ?? item.id ?? fallback);
}

export function itemId(item: ProductItem, index: number) {
  return String(item.id ?? index);
}

export function itemStatus(item: ProductItem) {
  return typeof item.status === 'string' ? item.status : undefined;
}

export function seriesValues(series: unknown): number[] {
  if (!Array.isArray(series) || !series.length) return [4, 6, 5, 8];
  return series.map((point, index) => {
    if (typeof point === 'number') return point;
    if (point && typeof point === 'object' && 'value' in point) return Number((point as { value: unknown }).value) || index + 2;
    return index + 2;
  });
}
