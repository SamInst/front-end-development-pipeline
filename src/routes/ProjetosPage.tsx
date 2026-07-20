import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useExcluirProjeto, useProjetos } from '../api/projetos';
import type { ProjetoResponse, StatusProjeto } from '../api/types';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Menu } from '../components/ui/Menu';
import { Modal } from '../components/ui/Modal';
import { Select } from '../components/ui/Select';
import { useToast } from '../components/ui/Toast';
import { Skeleton } from '../components/feedback/Skeleton';
import { EmptyState } from '../components/feedback/EmptyState';
import { ErrorState } from '../components/feedback/ErrorState';
import { CriarProjetoModal } from '../components/projetos/CriarProjetoModal';
import { EditarProjetoModal } from '../components/projetos/EditarProjetoModal';
import { mensagemErro } from '../lib/problem';

const STATUS_LABEL: Record<StatusProjeto, string> = {
  ATIVO: 'Ativo',
  PAUSADO: 'Pausado',
  CONCLUIDO: 'Concluído',
  ARQUIVADO: 'Arquivado',
};

function StatusBadge({ status }: { status: StatusProjeto }) {
  return <Badge variant={status === 'ATIVO' ? 'accent' : 'neutral'}>{STATUS_LABEL[status]}</Badge>;
}

export function ProjetosPage() {
  const [status, setStatus] = useState<StatusProjeto | ''>('');
  const [criarAberto, setCriarAberto] = useState(false);
  const [editando, setEditando] = useState<ProjetoResponse | null>(null);
  const [excluindo, setExcluindo] = useState<ProjetoResponse | null>(null);

  const { toast } = useToast();
  const projetos = useProjetos(status || undefined);
  const excluir = useExcluirProjeto();

  const confirmarExclusao = () => {
    if (!excluindo) return;
    const alvo = excluindo;
    excluir.mutate(alvo.id, {
      onSuccess: () => {
        toast({ title: 'Projeto excluído', message: alvo.slug, variant: 'success' });
        setExcluindo(null);
      },
      onError: (error) =>
        toast({ title: 'Não foi possível excluir', message: mensagemErro(error), variant: 'error' }),
    });
  };

  return (
    <div className="h-full overflow-auto">
      <div className="mx-auto max-w-5xl px-6 py-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <div className="mb-1 font-mono text-11 uppercase tracking-[0.14em] text-muted">Esteira · Pipeline</div>
            <h1 className="text-24">Projetos</h1>
          </div>
          <div className="flex items-center gap-2">
            <Select
              value={status}
              onChange={(e) => setStatus(e.target.value as StatusProjeto | '')}
              className="w-40"
              aria-label="Filtrar por status"
            >
              <option value="">Todos os status</option>
              <option value="ATIVO">Ativo</option>
              <option value="PAUSADO">Pausado</option>
              <option value="CONCLUIDO">Concluído</option>
              <option value="ARQUIVADO">Arquivado</option>
            </Select>
            <Button onClick={() => setCriarAberto(true)}>Criar projeto</Button>
          </div>
        </div>

        {projetos.isPending ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </div>
        ) : projetos.isError ? (
          <ErrorState message={mensagemErro(projetos.error)} onRetry={() => projetos.refetch()} />
        ) : projetos.data.length === 0 ? (
          <EmptyState
            title={status ? 'Nenhum projeto com esse status' : 'Crie seu primeiro projeto'}
            description={status ? 'Ajuste o filtro ou crie um novo projeto.' : undefined}
            action={<Button onClick={() => setCriarAberto(true)}>Criar projeto</Button>}
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {projetos.data.map((p) => (
              <ProjetoCard
                key={p.id}
                projeto={p}
                onEditar={() => setEditando(p)}
                onExcluir={() => setExcluindo(p)}
              />
            ))}
          </div>
        )}
      </div>

      <CriarProjetoModal open={criarAberto} onClose={() => setCriarAberto(false)} />

      {editando && (
        <EditarProjetoModal open onClose={() => setEditando(null)} projeto={editando} />
      )}

      <Modal
        open={excluindo !== null}
        onClose={() => setExcluindo(null)}
        title="Excluir projeto"
        footer={
          <>
            <Button variant="secondary" onClick={() => setExcluindo(null)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={confirmarExclusao} disabled={excluir.isPending}>
              Excluir
            </Button>
          </>
        }
      >
        <p className="text-steel">
          Excluir <span className="text-ink">{excluindo?.nome}</span> e tudo que pertence a ele?
          Esta ação não pode ser desfeita.
        </p>
      </Modal>
    </div>
  );
}

function ProjetoCard({
  projeto,
  onEditar,
  onExcluir,
}: {
  projeto: ProjetoResponse;
  onEditar: () => void;
  onExcluir: () => void;
}) {
  return (
    <div className="group overflow-hidden rounded-md border border-hairline bg-panel shadow-card transition-all duration-150 ease-belt hover:-translate-y-0.5 hover:border-steel/40 hover:shadow-raised">
      <div className="h-[3px]" style={{ backgroundColor: projeto.cor }} aria-hidden />
      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="font-mono text-11 tracking-[-0.01em] text-muted">{projeto.slug}</div>
            <h2 className="truncate text-15 font-medium text-ink">
              <Link to={`/projetos/${projeto.id}`} className="transition-colors hover:text-accent">
                {projeto.nome}
              </Link>
            </h2>
          </div>
          <Menu
            label="Ações do projeto"
            trigger={<span className="px-1 text-15 leading-none">⋯</span>}
            actions={[
              { label: 'Editar', onSelect: onEditar },
              { label: 'Excluir', danger: true, onSelect: onExcluir },
            ]}
          />
        </div>

        {projeto.descricao && (
          <p className="mt-1 line-clamp-2 text-12 text-steel">{projeto.descricao}</p>
        )}

        <div className="mt-3 flex items-center justify-between">
          <StatusBadge status={projeto.status} />
          <Link to={`/projetos/${projeto.id}`} className="text-12 text-accent hover:underline">
            Abrir board →
          </Link>
        </div>
      </div>
    </div>
  );
}
