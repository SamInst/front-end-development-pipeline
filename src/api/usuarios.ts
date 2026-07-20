import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from './client';
import { keys } from './keys';
import type { UsuarioRequest, UsuarioResponse } from './types';

export function useUsuarios() {
  return useQuery({
    queryKey: keys.usuarios,
    queryFn: () => http.get<UsuarioResponse[]>('/usuarios'),
  });
}

export function useCriarUsuario() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: UsuarioRequest) => http.post<UsuarioResponse>('/usuarios', body),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.usuarios }),
  });
}
