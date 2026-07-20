import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from './client';
import { keys } from './keys';
import type { ProjetoRequest, ProjetoResponse, StatusProjeto } from './types';

export function listarProjetos(status?: StatusProjeto): Promise<ProjetoResponse[]> {
  return http.get<ProjetoResponse[]>(`/projetos${status ? `?status=${status}` : ''}`);
}

export function useProjetos(status?: StatusProjeto) {
  return useQuery({ queryKey: keys.projetos(status), queryFn: () => listarProjetos(status) });
}

export function useProjeto(id: number) {
  return useQuery({
    queryKey: keys.projeto(id),
    queryFn: () => http.get<ProjetoResponse>(`/projetos/${id}`),
  });
}

export function useCriarProjeto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ProjetoRequest) => http.post<ProjetoResponse>('/projetos', body),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.projetosRoot }),
  });
}

export function useAtualizarProjeto(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ProjetoRequest) => http.put<ProjetoResponse>(`/projetos/${id}`, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.projetosRoot });
      qc.invalidateQueries({ queryKey: keys.projeto(id) });
      // The board header reads the project name/slug from its own query.
      qc.invalidateQueries({ queryKey: keys.board(id) });
    },
  });
}

export function useExcluirProjeto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => http.del(`/projetos/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.projetosRoot }),
  });
}
