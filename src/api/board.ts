import { useQuery } from '@tanstack/react-query';
import { http } from './client';
import { keys } from './keys';
import type { BoardResponse } from './types';

export function useBoard(projetoId: number) {
  return useQuery({
    queryKey: keys.board(projetoId),
    queryFn: () => http.get<BoardResponse>(`/projetos/${projetoId}/board`),
  });
}
