import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from './client';
import { keys } from './keys';
import type { ModuloRequest, ModuloResponse } from './types';

export function useModulos(projetoId: number) {
  return useQuery({
    queryKey: keys.modulos(projetoId),
    queryFn: () => http.get<ModuloResponse[]>(`/projetos/${projetoId}/modulos`),
  });
}

export function useCriarModulo(projetoId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ModuloRequest) =>
      http.post<ModuloResponse>(`/projetos/${projetoId}/modulos`, body),
    onSuccess: () => invalidateModulos(qc, projetoId),
  });
}

export function useAtualizarModulo(projetoId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: ModuloRequest }) =>
      http.put<ModuloResponse>(`/modulos/${id}`, body),
    onSuccess: () => invalidateModulos(qc, projetoId),
  });
}

export function useExcluirModulo(projetoId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => http.del(`/modulos/${id}`),
    onSuccess: () => invalidateModulos(qc, projetoId),
  });
}

function invalidateModulos(qc: ReturnType<typeof useQueryClient>, projetoId: number) {
  qc.invalidateQueries({ queryKey: keys.modulos(projetoId) });
  qc.invalidateQueries({ queryKey: keys.board(projetoId) });
}
