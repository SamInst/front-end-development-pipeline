import { useEffect, useState } from 'react';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { Menu } from '../ui/Menu';
import { Modal } from '../ui/Modal';
import { useToast } from '../ui/Toast';
import { Skeleton } from '../feedback/Skeleton';
import { ErrorState } from '../feedback/ErrorState';
import { EditarTarefaModal } from '../tarefas/EditarTarefaModal';
import { useTarefa, useAlterarBloqueio, useExcluirTarefa } from '../../api/tarefas';
import { useEtapas } from '../../api/etapas';
import { useModulos } from '../../api/modulos';
import { useAdicionarComentario, useExcluirComentario } from '../../api/comentarios';
import { useAdicionarChecklist, useAlternarChecklist, useExcluirChecklist } from '../../api/checklist';
import { useUsuarioAtualId } from '../../hooks/useUsuarioAtual';
import { formatDataHora, isPast } from '../../lib/date';
import { PRIORIDADE_LABEL } from '../../lib/prioridade';
import { mensagemErro } from '../../lib/problem';
import { cn } from '../../lib/cn';
import type { TarefaDetailResponse } from '../../api/types';

export interface TaskDrawerProps {
  projetoId: number;
  tarefaId: number;
  onClose: () => void;
}

export function TaskDrawer({ projetoId, tarefaId, onClose }: TaskDrawerProps) {
  const tarefa = useTarefa(tarefaId);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-ink/30" onClick={onClose} aria-hidden />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Detalhe da tarefa"
        className="drawer-enter absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-panel shadow-drawer"
      >
        {tarefa.isPending ? (
          <DrawerSkeleton onClose={onClose} />
        ) : tarefa.isError ? (
          <div className="p-6">
            <ErrorState message={mensagemErro(tarefa.error)} onRetry={() => tarefa.refetch()} />
          </div>
        ) : (
          <DrawerConteudo projetoId={projetoId} tarefa={tarefa.data} onClose={onClose} />
        )}
      </aside>
    </div>
  );
}

function DrawerSkeleton({ onClose }: { onClose: () => void }) {
  return (
    <>
      <DrawerHeader codigo="" onClose={onClose} />
      <div className="space-y-3 p-4">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    </>
  );
}

function DrawerHeader({
  codigo,
  onClose,
  right,
}: {
  codigo: string;
  onClose: () => void;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex shrink-0 items-center justify-between border-b border-hairline px-4 py-3">
      <span className="font-mono text-11 text-steel">{codigo}</span>
      <div className="flex items-center gap-2">
        {right}
        <button type="button" onClick={onClose} aria-label="Fechar" className="text-steel hover:text-ink">
          ✕
        </button>
      </div>
    </div>
  );
}

function DrawerConteudo({
  projetoId,
  tarefa,
  onClose,
}: {
  projetoId: number;
  tarefa: TarefaDetailResponse;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const etapas = useEtapas(projetoId);
  const modulos = useModulos(projetoId);
  const usuarioAtualId = useUsuarioAtualId();

  const bloqueio = useAlterarBloqueio(projetoId);
  const excluir = useExcluirTarefa(projetoId);
  const addComentario = useAdicionarComentario(tarefa.id);
  const delComentario = useExcluirComentario(tarefa.id);
  const addChecklist = useAdicionarChecklist(tarefa.id, projetoId);
  const toggleChecklist = useAlternarChecklist(tarefa.id, projetoId);
  const delChecklist = useExcluirChecklist(tarefa.id, projetoId);

  const [editando, setEditando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [motivo, setMotivo] = useState('');
  const [bloqueando, setBloqueando] = useState(false);
  const [novoItem, setNovoItem] = useState('');
  const [novoComentario, setNovoComentario] = useState('');

  const etapa = etapas.data?.find((e) => e.id === tarefa.etapaId);
  const moduloNome = modulos.data?.find((m) => m.id === tarefa.moduloId)?.nome ?? '—';
  const vencida = etapa?.isFinal !== true && tarefa.fimPrevisto !== undefined && isPast(tarefa.fimPrevisto);

  const bloquear = () => {
    if (!motivo.trim()) return;
    bloqueio.mutate(
      { id: tarefa.id, body: { bloqueada: true, motivo: motivo.trim() } },
      {
        onSuccess: () => {
          setBloqueando(false);
          setMotivo('');
        },
        onError: (e) => toast({ title: 'Não foi possível bloquear', message: mensagemErro(e), variant: 'error' }),
      },
    );
  };

  const desbloquear = () => {
    bloqueio.mutate(
      { id: tarefa.id, body: { bloqueada: false } },
      { onError: (e) => toast({ title: 'Não foi possível desbloquear', message: mensagemErro(e), variant: 'error' }) },
    );
  };

  const adicionarItem = () => {
    if (!novoItem.trim()) return;
    addChecklist.mutate(
      { descricao: novoItem.trim() },
      { onSuccess: () => setNovoItem(''), onError: (e) => toast({ message: mensagemErro(e), variant: 'error' }) },
    );
  };

  const comentar = () => {
    if (!novoComentario.trim() || usuarioAtualId === undefined) return;
    addComentario.mutate(
      { autorId: usuarioAtualId, conteudo: novoComentario.trim() },
      { onSuccess: () => setNovoComentario(''), onError: (e) => toast({ message: mensagemErro(e), variant: 'error' }) },
    );
  };

  const confirmarExclusao = () => {
    excluir.mutate(tarefa.id, {
      onSuccess: () => {
        toast({ title: 'Tarefa excluída', message: tarefa.codigo, variant: 'success' });
        onClose();
      },
      onError: (e) => toast({ title: 'Não foi possível excluir', message: mensagemErro(e), variant: 'error' }),
    });
  };

  return (
    <>
      <DrawerHeader
        codigo={tarefa.codigo}
        onClose={onClose}
        right={
          <Menu
            label="Ações da tarefa"
            trigger={<span className="px-1 text-15 leading-none">⋯</span>}
            actions={[
              { label: 'Editar', onSelect: () => setEditando(true) },
              { label: 'Excluir', danger: true, onSelect: () => setExcluindo(true) },
            ]}
          />
        }
      />

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="space-y-5 p-4">
          <h2 className="text-18 text-ink">{tarefa.titulo}</h2>

          {/* Meta */}
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-12">
            <Meta rotulo="Etapa" valor={etapa?.nome ?? '—'} />
            <Meta rotulo="Módulo" valor={moduloNome} />
            <Meta rotulo="Prioridade" valor={PRIORIDADE_LABEL[tarefa.prioridade]} />
            <div>
              <dt className="text-steel">Responsável</dt>
              <dd className="mt-0.5 flex items-center gap-1.5 text-ink">
                {tarefa.designado ? (
                  <>
                    <Avatar nome={tarefa.designado.nome} src={tarefa.designado.avatarUrl} size="sm" />
                    {tarefa.designado.nome}
                  </>
                ) : (
                  '—'
                )}
              </dd>
            </div>
            <Meta
              rotulo="Fim previsto"
              valor={tarefa.fimPrevisto ? formatDataHora(tarefa.fimPrevisto) : '—'}
              warn={vencida}
              mono
            />
            <Meta
              rotulo="Estimativa / gastas"
              valor={`${tarefa.estimativaHoras ?? '—'} / ${tarefa.horasGastas}`}
              mono
            />
          </dl>

          {/* Bloqueio */}
          {tarefa.bloqueada ? (
            <div className="rounded border border-warn/40 bg-warn/5 p-3">
              <div className="flex items-center justify-between">
                <span className="text-12 font-medium text-warn">Bloqueada</span>
                <Button size="sm" variant="secondary" onClick={desbloquear} disabled={bloqueio.isPending}>
                  Desbloquear
                </Button>
              </div>
              {tarefa.motivoBloqueio && <p className="mt-1 text-12 text-steel">{tarefa.motivoBloqueio}</p>}
            </div>
          ) : bloqueando ? (
            <div className="flex items-center gap-2">
              <Input
                placeholder="Motivo do bloqueio"
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                autoFocus
              />
              <Button size="sm" onClick={bloquear} disabled={!motivo.trim() || bloqueio.isPending}>
                Bloquear
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setBloqueando(false)}>
                Cancelar
              </Button>
            </div>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => setBloqueando(true)}>
              Bloquear
            </Button>
          )}

          {/* Descrição */}
          {tarefa.descricao && (
            <section>
              <h3 className="mb-1 text-12 uppercase tracking-wider text-steel">Descrição</h3>
              <p className="whitespace-pre-wrap text-13 text-ink">{tarefa.descricao}</p>
            </section>
          )}

          {/* Etiquetas */}
          {tarefa.etiquetas.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {tarefa.etiquetas.map((e) => (
                <Badge key={e.id} color={e.cor}>
                  {e.nome}
                </Badge>
              ))}
            </div>
          )}

          {/* Checklist */}
          <section>
            <h3 className="mb-2 text-12 uppercase tracking-wider text-steel">
              Checklist{' '}
              {tarefa.checklist.length > 0 && (
                <span className="font-mono normal-case text-steel">
                  {tarefa.checklist.filter((i) => i.concluido).length}/{tarefa.checklist.length}
                </span>
              )}
            </h3>
            <ul className="space-y-1">
              {tarefa.checklist.map((item) => (
                <li key={item.id} className="group flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={item.concluido}
                    onChange={(e) =>
                      toggleChecklist.mutate({ id: item.id, body: { concluido: e.target.checked } })
                    }
                    className="accent-accent"
                  />
                  <span className={cn('flex-1 text-13', item.concluido ? 'text-steel line-through' : 'text-ink')}>
                    {item.descricao}
                  </span>
                  <button
                    type="button"
                    onClick={() => delChecklist.mutate(item.id)}
                    aria-label="Remover item"
                    className="text-11 text-steel opacity-0 hover:text-warn group-hover:opacity-100"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex items-center gap-2">
              <Input
                placeholder="Novo item"
                value={novoItem}
                onChange={(e) => setNovoItem(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    adicionarItem();
                  }
                }}
              />
              <Button size="sm" variant="secondary" onClick={adicionarItem} disabled={!novoItem.trim()}>
                Adicionar
              </Button>
            </div>
          </section>

          {/* Comentários */}
          <section>
            <h3 className="mb-2 text-12 uppercase tracking-wider text-steel">Comentários</h3>
            <ul className="space-y-3">
              {tarefa.comentarios.map((c) => (
                <li key={c.id} className="group flex gap-2">
                  <Avatar nome={c.autor?.nome ?? '?'} src={c.autor?.avatarUrl} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-12 font-medium text-ink">{c.autor?.nome ?? 'Usuário'}</span>
                      <span className="font-mono text-11 text-steel">{formatDataHora(c.createdAt)}</span>
                      <button
                        type="button"
                        onClick={() => delComentario.mutate(c.id)}
                        aria-label="Excluir comentário"
                        className="ml-auto text-11 text-steel opacity-0 hover:text-warn group-hover:opacity-100"
                      >
                        ✕
                      </button>
                    </div>
                    <p className="whitespace-pre-wrap text-13 text-ink">{c.conteudo}</p>
                  </div>
                </li>
              ))}
              {tarefa.comentarios.length === 0 && <li className="text-12 text-steel">Nenhum comentário ainda.</li>}
            </ul>
            <div className="mt-2 space-y-2">
              <Textarea
                placeholder="Escreva um comentário"
                value={novoComentario}
                onChange={(e) => setNovoComentario(e.target.value)}
                rows={2}
              />
              <div className="flex justify-end">
                <Button
                  size="sm"
                  onClick={comentar}
                  disabled={!novoComentario.trim() || usuarioAtualId === undefined || addComentario.isPending}
                >
                  Comentar
                </Button>
              </div>
            </div>
          </section>
        </div>
      </div>

      {editando && (
        <EditarTarefaModal open onClose={() => setEditando(false)} projetoId={projetoId} tarefa={tarefa} />
      )}

      <Modal
        open={excluindo}
        onClose={() => setExcluindo(false)}
        title="Excluir tarefa"
        footer={
          <>
            <Button variant="secondary" onClick={() => setExcluindo(false)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={confirmarExclusao} disabled={excluir.isPending}>
              Excluir
            </Button>
          </>
        }
      >
        <p className="text-steel">
          Excluir <span className="text-ink">{tarefa.codigo}</span>? Esta ação não pode ser desfeita.
        </p>
      </Modal>
    </>
  );
}

function Meta({ rotulo, valor, warn, mono }: { rotulo: string; valor: string; warn?: boolean; mono?: boolean }) {
  return (
    <div>
      <dt className="text-steel">{rotulo}</dt>
      <dd className={cn('mt-0.5', mono && 'font-mono', warn ? 'text-warn' : 'text-ink')}>{valor}</dd>
    </div>
  );
}
