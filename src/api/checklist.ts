import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { http } from './client';
import { keys } from './keys';
import type { ChecklistItemRequest, ChecklistItemResponse, ChecklistToggleRequest } from './types';

// projetoId is optional so the board's checklist progress refreshes too.
function invalidate(qc: QueryClient, tarefaId: number, projetoId?: number) {
  qc.invalidateQueries({ queryKey: keys.tarefa(tarefaId) });
  if (projetoId) qc.invalidateQueries({ queryKey: keys.board(projetoId) });
}

export function useAdicionarChecklist(tarefaId: number, projetoId?: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ChecklistItemRequest) =>
      http.post<ChecklistItemResponse>(`/tarefas/${tarefaId}/checklist`, body),
    onSuccess: () => invalidate(qc, tarefaId, projetoId),
  });
}

export function useAlternarChecklist(tarefaId: number, projetoId?: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: ChecklistToggleRequest }) =>
      http.patch<ChecklistItemResponse>(`/checklist/${id}`, body),
    onSuccess: () => invalidate(qc, tarefaId, projetoId),
  });
}

export function useExcluirChecklist(tarefaId: number, projetoId?: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => http.del(`/checklist/${id}`),
    onSuccess: () => invalidate(qc, tarefaId, projetoId),
  });
}
