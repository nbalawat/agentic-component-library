export function formatCost(amount: number, format?: (amount: number) => string) {
  if (!Number.isFinite(amount)) return '–';
  if (format) return format(amount);
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  if (abs > 0 && abs < 0.01) return `${sign}<$0.01`;
  return `${sign}$${abs.toFixed(2)}`;
}

export function formatDuration(ms: number) {
  if (!Number.isFinite(ms) || ms < 0) return '–';
  const total = Math.floor(ms / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  if (hours > 0) return `${hours}h ${String(minutes).padStart(2, '0')}m`;
  if (minutes > 0) return `${minutes}m ${String(seconds).padStart(2, '0')}s`;
  return `${seconds}s`;
}

export function statusLabel(status: string) {
  if (status === 'waiting') return 'Needs you';
  if (!status) return 'Unknown';
  return status.charAt(0).toUpperCase() + status.slice(1);
}
