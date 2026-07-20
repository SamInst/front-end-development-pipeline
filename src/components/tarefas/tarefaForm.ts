import { z } from 'zod';

// Numeric-ish fields are kept as strings in the form and converted on submit,
// which avoids coercion edge cases with optional/empty inputs.
export const tarefaSchema = z.object({
  titulo: z.string().min(1, 'Informe o título').max(200),
  moduloId: z.string().min(1, 'Selecione um módulo'),
  prioridade: z.enum(['BAIXA', 'MEDIA', 'ALTA', 'CRITICA']),
  designadoId: z.string().optional(),
  inicioPrevisto: z.string().optional(),
  fimPrevisto: z.string().optional(),
  estimativaHoras: z.string().optional(),
  horasGastas: z.string().optional(),
  descricao: z.string().optional(),
});

export type TarefaFormValues = z.infer<typeof tarefaSchema>;

export function parseNumeroOpcional(value?: string): number | undefined {
  if (value === undefined || value.trim() === '') return undefined;
  const n = Number(value);
  return Number.isNaN(n) ? undefined : n;
}

export function textoOpcional(value?: string): string | undefined {
  const t = value?.trim();
  return t ? t : undefined;
}
