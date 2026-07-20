import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useBoard } from '../api/board';
import { useProjeto } from '../api/projetos';
import { Board } from '../components/board/Board';
import { BoardSkeleton } from '../components/board/BoardSkeleton';
import { TaskDrawer } from '../components/board/TaskDrawer';
import { CriarTarefaModal } from '../components/tarefas/CriarTarefaModal';
import { EditarProjetoModal } from '../components/projetos/EditarProjetoModal';
import { GerenciarModulosModal } from '../components/modulos/GerenciarModulosModal';
import { ErrorState } from '../components/feedback/ErrorState';
import { EmptyState } from '../components/feedback/EmptyState';
import { Button } from '../components/ui/Button';
import { mensagemErro } from '../lib/problem';

export function BoardPage() {
  const { id } = useParams<{ id: string }>();
  const projetoId = Number(id);
  const board = useBoard(projetoId);
  const projeto = useProjeto(projetoId);
  const [params, setParams] = useSearchParams();
  const [criarAberto, setCriarAberto] = useState(false);
  const [editarAberto, setEditarAberto] = useState(false);
  const [modulosAberto, setModulosAberto] = useState(false);

  const tarefaParam = params.get('tarefa');
  const tarefaAberta = tarefaParam ? Number(tarefaParam) : null;

  const abrirTarefa = (tarefaId: number) => {
    params.set('tarefa', String(tarefaId));
    setParams(params);
  };

  const fecharTarefa = () => {
    params.delete('tarefa');
    setParams(params);
  };

  if (board.isPending) return <BoardSkeleton />;
  if (board.isError) {
    return (
      <div className="p-6">
        <ErrorState message={mensagemErro(board.error)} onRetry={() => board.refetch()} />
      </div>
    );
  }

  const data = board.data;

  return (
    <div className="flex h-full flex-col">
      <div className="z-10 flex shrink-0 items-center justify-between border-b border-hairline bg-panel px-6 py-2 shadow-card">
        <div className="flex items-baseline gap-2">
          <Link to="/" className="text-12 text-steel transition-colors hover:text-ink">
            Projetos
          </Link>
          <span className="text-muted">/</span>
          <button
            type="button"
            onClick={() => projeto.data && setEditarAberto(true)}
            disabled={!projeto.data}
            className="text-15 font-medium text-ink transition-colors hover:text-accent disabled:cursor-default disabled:hover:text-ink"
            title="Editar projeto"
          >
            {data.projeto.nome}
          </button>
          <span className="font-mono text-11 text-muted">{data.projeto.slug}</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to={`/projetos/${projetoId}/metricas`} className="text-12 text-accent hover:underline">
            Métricas →
          </Link>
          <Button size="sm" variant="ghost" onClick={() => setEditarAberto(true)} disabled={!projeto.data}>
            Editar
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setModulosAberto(true)}>
            Módulos
          </Button>
          <Button size="sm" onClick={() => setCriarAberto(true)}>
            Nova tarefa
          </Button>
        </div>
      </div>

      <div className="min-h-0 flex-1">
        {data.etapas.length === 0 ? (
          <EmptyState title="Este projeto ainda não tem etapas" />
        ) : (
          // Board stays mounted while the drawer is open, so column scroll is preserved.
          <Board key={projetoId} board={data} onOpenTarefa={abrirTarefa} onCriarTarefa={() => setCriarAberto(true)} />
        )}
      </div>

      {tarefaAberta !== null && (
        <TaskDrawer projetoId={projetoId} tarefaId={tarefaAberta} onClose={fecharTarefa} />
      )}

      <CriarTarefaModal
        open={criarAberto}
        onClose={() => setCriarAberto(false)}
        projetoId={projetoId}
        onCriada={abrirTarefa}
      />

      {projeto.data && (
        <EditarProjetoModal open={editarAberto} onClose={() => setEditarAberto(false)} projeto={projeto.data} />
      )}

      <GerenciarModulosModal
        open={modulosAberto}
        onClose={() => setModulosAberto(false)}
        projetoId={projetoId}
      />
    </div>
  );
}
