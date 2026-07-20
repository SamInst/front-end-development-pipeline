/** dd/MM — kept numeric and fixed-width so dates align in mono columns. */
export function formatData(iso: string): string {
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}`;
}

export function isPast(iso: string): boolean {
  return new Date(iso).getTime() < Date.now();
}

/** Full local date+time for display, e.g. "18/07 14:30". */
export function formatDataHora(iso: string): string {
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${formatData(iso)} ${hh}:${mm}`;
}

/** ISO string -> value for an <input type="datetime-local"> (local time, no tz). */
export function isoParaDatetimeLocal(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** <input type="datetime-local"> value -> ISO string (UTC), or undefined when empty. */
export function datetimeLocalParaIso(local?: string): string | undefined {
  if (!local) return undefined;
  const d = new Date(local);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}
