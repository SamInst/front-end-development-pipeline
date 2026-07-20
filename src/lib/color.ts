/**
 * Converts a #RRGGBB hex (as stored in the DB for etapa/modulo/etiqueta) to an
 * rgba string. Used for the low-alpha washes behind group/stage headers and the
 * label chips — never as a solid card fill.
 */
export function hexToRgba(hex: string, alpha: number): string {
  const value = hex.replace('#', '');
  const r = parseInt(value.substring(0, 2), 16);
  const g = parseInt(value.substring(2, 4), 16);
  const b = parseInt(value.substring(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return 'transparent';
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
