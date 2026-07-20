import { useSyncExternalStore } from 'react';
import { getUsuario, isAuthenticated, subscribe } from '../api/authStore';

export function useIsAuthenticated(): boolean {
  return useSyncExternalStore(subscribe, isAuthenticated);
}

export function useUsuarioAtual() {
  return useSyncExternalStore(subscribe, getUsuario);
}
