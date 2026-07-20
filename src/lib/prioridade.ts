import type { PrioridadeTarefa } from '../api/types';

// Priority is data, but the chrome is achromatic — so the card's left edge bar
// encodes priority as INTENSITY (gray → ink), never hue. --warn stays reserved
// for breach/blocked/overdue only.
export const PRIORIDADE_BARRA: Record<PrioridadeTarefa, string> = {
  BAIXA: 'var(--hairline)',
  MEDIA: '#B4BAC1',
  ALTA: 'var(--steel)',
  CRITICA: 'var(--ink)',
};

export const PRIORIDADE_LABEL: Record<PrioridadeTarefa, string> = {
  BAIXA: 'Baixa',
  MEDIA: 'Média',
  ALTA: 'Alta',
  CRITICA: 'Crítica',
};
