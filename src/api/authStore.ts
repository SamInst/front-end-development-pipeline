// Client-side auth state: the JWT and the logged-in user, persisted in
// localStorage and mirrored in memory so getters return stable references
// (required by useSyncExternalStore). No dependency on the HTTP client, so it
// can be imported by both `client.ts` and `auth.ts` without a cycle.

const TOKEN_KEY = 'esteira.token';
const USER_KEY = 'esteira.usuario';

export interface AuthUsuario {
  id: number;
  nome: string;
  email: string;
}

function readUser(): AuthUsuario | null {
  const raw = localStorage.getItem(USER_KEY);
  try {
    return raw ? (JSON.parse(raw) as AuthUsuario) : null;
  } catch {
    return null;
  }
}

let cachedToken: string | null = localStorage.getItem(TOKEN_KEY);
let cachedUser: AuthUsuario | null = readUser();

const listeners = new Set<() => void>();
function emit() {
  listeners.forEach((l) => l());
}

export function getToken(): string | null {
  return cachedToken;
}

export function getUsuario(): AuthUsuario | null {
  return cachedUser;
}

export function isAuthenticated(): boolean {
  return cachedToken !== null;
}

export function setAuth(token: string, usuario: AuthUsuario): void {
  cachedToken = token;
  cachedUser = usuario;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(usuario));
  emit();
}

export function clearAuth(): void {
  cachedToken = null;
  cachedUser = null;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  emit();
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// Keep tabs in sync: a login/logout in one tab updates the others.
window.addEventListener('storage', (e) => {
  if (e.key === TOKEN_KEY || e.key === USER_KEY) {
    cachedToken = localStorage.getItem(TOKEN_KEY);
    cachedUser = readUser();
    emit();
  }
});
