import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from './client';
import { keys } from './keys';
import type { EtapaReorderRequest, EtapaRequest, EtapaResponse } from './types';

export function useEtapas(projetoId: number) {
  return useQuery({
    queryKey: keys.etapas(projetoId),
    queryFn: () => http.get<EtapaResponse[]>(`/projetos/${projetoId}/etapas`),
  });
}

export function useCriarEtapa(projetoId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: EtapaRequest) =>
      http.post<EtapaResponse>(`/projetos/${projetoId}/etapas`, body),
    onSuccess: () => invalidateEtapas(qc, projetoId),
  });
}

export function useAtualizarEtapa(projetoId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: EtapaRequest }) =>
      http.put<EtapaResponse>(`/etapas/${id}`, body),
    onSuccess: () => invalidateEtapas(qc, projetoId),
  });
}

export function useExcluirEtapa(projetoId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, migrarPara }: { id: number; migrarPara?: number }) =>
      http.del(`/etapas/${id}${migrarPara ? `?migrarPara=${migrarPara}` : ''}`),
    onSuccess: () => invalidateEtapas(qc, projetoId),
  });
}

export function useReordenarEtapas(projetoId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: EtapaReorderRequest) =>
      http.patch<EtapaResponse[]>(`/projetos/${projetoId}/etapas/ordem`, body),
    onSuccess: () => invalidateEtapas(qc, projetoId),
  });
}

function invalidateEtapas(qc: ReturnType<typeof useQueryClient>, projetoId: number) {
  qc.invalidateQueries({ queryKey: keys.etapas(projetoId) });
  qc.invalidateQueries({ queryKey: keys.board(projetoId) });
}
