export function formatUsd([low, high]: [number, number]): string {
  const fmt = (n: number) =>
    n === 0
      ? 'No tuition'
      : `$${n.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
  if (low === 0 && high === 0) return 'No tuition';
  if (low === 0) return `Up to ${fmt(high)}`;
  if (low === high) return fmt(low);
  return `${fmt(low)} – ${fmt(high)}`;
}

export function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatDuration(years: number): string {
  if (years < 1) return 'Under 1 year';
  return `${years} year${years === 1 ? '' : 's'}`;
}
