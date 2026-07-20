import { http } from './client';
import { clearAuth, setAuth, type AuthUsuario } from './authStore';

interface LoginResponse {
  token: string;
  usuarioId: number;
  nome: string;
  email: string;
}

/** Authenticates against the backend and stores the JWT + user on success. */
export async function login(loginId: string, senha: string): Promise<AuthUsuario> {
  const res = await http.post<LoginResponse>('/auth/login', { login: loginId, senha });
  const usuario: AuthUsuario = { id: res.usuarioId, nome: res.nome, email: res.email };
  setAuth(res.token, usuario);
  return usuario;
}

export function logout(): void {
  clearAuth();
}
