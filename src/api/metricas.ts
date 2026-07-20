import { useQuery } from '@tanstack/react-query';
import { http } from './client';
import { keys } from './keys';
import type { MetricasResponse } from './types';

export function useMetricas(projetoId: number) {
  return useQuery({
    queryKey: keys.metricas(projetoId),
    queryFn: () => http.get<MetricasResponse>(`/projetos/${projetoId}/metricas`),
  });
}
