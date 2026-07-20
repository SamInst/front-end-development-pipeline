import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from './client';
import { keys } from './keys';
import type {
  BloqueioRequest,
  MoverTarefaRequest,
  TarefaCreateRequest,
  TarefaDetailResponse,
  TarefaReorderRequest,
  TarefaUpdateRequest,
} from './types';

export function useTarefa(id: number, enabled = true) {
  return useQuery({
    queryKey: keys.tarefa(id),
    queryFn: () => http.get<TarefaDetailResponse>(`/tarefas/${id}`),
    enabled,
  });
}

export function useCriarTarefa(projetoId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: TarefaCreateRequest) =>
      http.post<TarefaDetailResponse>(`/projetos/${projetoId}/tarefas`, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.board(projetoId) }),
  });
}

export function useAtualizarTarefa(projetoId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: TarefaUpdateRequest }) =>
      http.put<TarefaDetailResponse>(`/tarefas/${id}`, body),
    onSuccess: (tarefa) => {
      qc.invalidateQueries({ queryKey: keys.board(projetoId) });
      qc.invalidateQueries({ queryKey: keys.tarefa(tarefa.id) });
    },
  });
}

export function useExcluirTarefa(projetoId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => http.del(`/tarefas/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.board(projetoId) }),
  });
}

export function useMoverTarefa(projetoId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: MoverTarefaRequest }) =>
      http.patch<TarefaDetailResponse>(`/tarefas/${id}/mover`, body),
    // Optimistic cache updates are added in Step 5; for now, refetch the board.
    onSuccess: (tarefa) => {
      qc.invalidateQueries({ queryKey: keys.board(projetoId) });
      qc.invalidateQueries({ queryKey: keys.tarefa(tarefa.id) });
      qc.invalidateQueries({ queryKey: keys.metricas(projetoId) });
    },
  });
}

export function useAlterarBloqueio(projetoId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: BloqueioRequest }) =>
      http.patch<TarefaDetailResponse>(`/tarefas/${id}/bloqueio`, body),
    onSuccess: (tarefa) => {
      qc.invalidateQueries({ queryKey: keys.board(projetoId) });
      qc.invalidateQueries({ queryKey: keys.tarefa(tarefa.id) });
    },
  });
}

export function useReordenarTarefas(projetoId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: TarefaReorderRequest }) =>
      http.patch<void>(`/tarefas/${id}/ordem`, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.board(projetoId) }),
  });
}
