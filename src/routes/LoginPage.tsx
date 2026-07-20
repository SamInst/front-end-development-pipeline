import { FormEvent, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { login } from '../api/auth';
import { Button } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import { Input } from '../components/ui/Input';
import { useIsAuthenticated } from '../hooks/useAuth';
import { mensagemErro } from '../lib/problem';

interface LocationState {
  from?: { pathname: string };
}

export function LoginPage() {
  const authed = useIsAuthenticated();
  const navigate = useNavigate();
  const location = useLocation();
  const destino = (location.state as LocationState | null)?.from?.pathname ?? '/';

  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  // Already signed in: don't show the form, bounce to where they were headed.
  if (authed) {
    return <Navigate to={destino} replace />;
  }

  const submeter = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      await login(usuario.trim(), senha);
      navigate(destino, { replace: true });
    } catch (error) {
      setErro(mensagemErro(error));
      setEnviando(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4">
      <div className="w-full max-w-sm">
        {/* Belt motif — the same signature the app header carries. */}
        <div className="mb-6 flex items-center gap-2 text-ink">
          <span className="flex items-center" aria-hidden>
            <span className="h-1.5 w-1.5 rounded-full bg-ink" />
            <span className="h-px w-3.5 bg-steel/70" />
            <span className="h-1.5 w-1.5 rounded-full border-[1.5px] border-track bg-surface" />
          </span>
          <span className="font-display text-15 font-semibold tracking-[-0.01em]">Esteira</span>
        </div>

        <form
          onSubmit={submeter}
          className="rounded-md border border-hairline bg-panel p-6 shadow-card"
          noValidate
        >
          <div className="mb-1 font-mono text-11 uppercase tracking-[0.14em] text-muted">
            Acesso restrito
          </div>
          <h1 className="mb-5 text-18 font-semibold text-ink">Entrar no painel</h1>

          {erro && (
            <div
              role="alert"
              className="mb-4 rounded border border-warn/40 bg-warn/[0.08] px-3 py-2 text-12 text-warn"
            >
              {erro}
            </div>
          )}

          <div className="space-y-3">
            <Field label="Usuário" htmlFor="login-usuario">
              <Input
                id="login-usuario"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                autoComplete="username"
                autoFocus
                required
              />
            </Field>
            <Field label="Senha" htmlFor="login-senha">
              <Input
                id="login-senha"
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                autoComplete="current-password"
                required
              />
            </Field>
          </div>

          <Button
            type="submit"
            className="mt-5 w-full"
            disabled={enviando || usuario.trim() === '' || senha === ''}
          >
            {enviando ? 'Entrando…' : 'Entrar'}
          </Button>
        </form>
      </div>
    </div>
  );
}
