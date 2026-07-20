import { useMutation, useQueryClient } from '@tanstack/react-query';
import { http } from './client';
import { keys } from './keys';
import type { ComentarioRequest, ComentarioResponse } from './types';

export function useAdicionarComentario(tarefaId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ComentarioRequest) =>
      http.post<ComentarioResponse>(`/tarefas/${tarefaId}/comentarios`, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.tarefa(tarefaId) }),
  });
}

export function useExcluirComentario(tarefaId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => http.del(`/comentarios/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.tarefa(tarefaId) }),
  });
}
