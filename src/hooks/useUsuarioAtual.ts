import { useUsuarioAtual } from './useAuth';

/**
 * Single-user app: the "current user" is whoever is logged in. Moves/comments
 * need a usuarioId to record history/authorship; this supplies it from the JWT
 * session established at login.
 */
export function useUsuarioAtualId(): number | undefined {
  return useUsuarioAtual()?.id;
}
