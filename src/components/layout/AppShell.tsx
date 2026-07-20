import { Link, Outlet, useNavigate } from 'react-router-dom';
import { logout } from '../../api/auth';
import { useUsuarioAtual } from '../../hooks/useAuth';
import { Button } from '../ui/Button';

export function AppShell() {
  const usuario = useUsuarioAtual();
  const navigate = useNavigate();

  const sair = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex h-screen flex-col">
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-hairline bg-panel px-6 shadow-card">
        <Link to="/" className="group flex items-center gap-2 text-ink" aria-label="Esteira — início">
          {/* Miniature of the belt itself: node → run → node. */}
          <span className="flex items-center" aria-hidden>
            <span className="h-1.5 w-1.5 rounded-full bg-ink" />
            <span className="h-px w-3.5 bg-steel/70 transition-all duration-200 ease-belt group-hover:w-5" />
            <span className="h-1.5 w-1.5 rounded-full border-[1.5px] border-track bg-surface" />
          </span>
          <span className="font-display text-15 font-semibold tracking-[-0.01em]">Esteira de desenvolvimento</span>
        </Link>

        <div className="ml-auto flex items-center gap-3">
          {usuario && <span className="text-12 text-steel">{usuario.nome}</span>}
          <Button variant="ghost" size="sm" onClick={sair}>
            Sair
          </Button>
        </div>
      </header>
      <main className="min-h-0 flex-1">
        <Outlet />
      </main>
    </div>
  );
}
