import { useState } from 'react';
import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useQueryClient } from '@tanstack/react-query';
import { StageColumn } from './StageColumn';
import { TaskCard } from './TaskCard';
import { Select } from '../ui/Select';
import { useToast } from '../ui/Toast';
import { useMoverTarefa } from '../../api/tarefas';
import { keys } from '../../api/keys';
import { useCollapsedGroups } from '../../hooks/useCollapsedGroups';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useUsuarioAtualId } from '../../hooks/useUsuarioAtual';
import { aplicarMovimento, localizarTarefa, parseDropId, wipBloqueada } from '../../lib/boardDnd';
import { mensagemErro } from '../../lib/problem';
import type { BoardResponse, TarefaCardResponse } from '../../api/types';

export interface BoardProps {
  board: BoardResponse;
  onOpenTarefa: (id: number) => void;
  onCriarTarefa: (etapaId: number) => void;
}

export function Board({ board, onOpenTarefa, onCriarTarefa }: BoardProps) {
  const projetoId = board.projeto.id;
  const { isCollapsed, toggle } = useCollapsedGroups(projetoId);
  const isMobile = useMediaQuery('(max-width: 767px)');
  const usuarioAtualId = useUsuarioAtualId();
  const qc = useQueryClient();
  const mover = useMoverTarefa(projetoId);
  const { toast } = useToast();

  const [activeCard, setActiveCard] = useState<TarefaCardResponse | null>(null);
  const [origemEtapaId, setOrigemEtapaId] = useState<number | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const etapas = board.etapas;
  const firstFinalIndex = etapas.findIndex((e) => e.isFinal);
  const isSolid = (index: number) => firstFinalIndex === -1 || index < firstFinalIndex;
  const dropBloqueado = (etapaId: number) => {
    if (activeCard === null) return false;
    const etapa = etapas.find((e) => e.id === etapaId);
    return etapa ? wipBloqueada(etapa, origemEtapaId) : false;
  };

  const codigoDe = (id: number) => localizarTarefa(board, id)?.card.codigo ?? String(id);

  const announcements: Announcements = {
    onDragStart: ({ active }) => `Pegou a tarefa ${codigoDe(Number(active.id))}.`,
    onDragOver: ({ active }) => `Movendo a tarefa ${codigoDe(Number(active.id))}.`,
    onDragEnd: ({ active, over }) =>
      over ? `Tarefa ${codigoDe(Number(active.id))} movida.` : 'Movimento cancelado.',
    onDragCancel: ({ active }) => `Movimento da tarefa ${codigoDe(Number(active.id))} cancelado.`,
  };

  const onDragStart = (e: DragStartEvent) => {
    const loc = localizarTarefa(board, Number(e.active.id));
    setActiveCard(loc?.card ?? null);
    setOrigemEtapaId(loc?.etapaId ?? null);
  };

  const onDragEnd = (e: DragEndEvent) => {
    const activeId = Number(e.active.id);
    setActiveCard(null);
    setOrigemEtapaId(null);

    const over = e.over;
    if (!over || over.id === e.active.id) return;

    if (usuarioAtualId === undefined) {
      toast({ title: 'Não foi possível mover', message: 'Nenhum usuário disponível.', variant: 'error' });
      return;
    }

    let destEtapaId: number;
    let destModuloId: number | undefined;
    let index: number | undefined;

    if (typeof over.id === 'number') {
      const overLoc = localizarTarefa(board, over.id);
      if (!overLoc) return;
      destEtapaId = overLoc.etapaId;
      destModuloId = overLoc.moduloId;
      index = overLoc.index;
    } else {
      const parsed = parseDropId(String(over.id));
      if (!parsed) return;
      destEtapaId = parsed.etapaId;
      destModuloId = parsed.moduloId;
      index = undefined;
    }

    // Safety net beyond the disabled droppables.
    const origem = localizarTarefa(board, activeId);
    const etapaDestino = etapas.find((et) => et.id === destEtapaId);
    if (etapaDestino && origem && wipBloqueada(etapaDestino, origem.etapaId)) {
      toast({
        title: 'Não foi possível mover',
        message: `Limite WIP da etapa ${etapaDestino.nome} atingido.`,
        variant: 'error',
      });
      return;
    }

    const result = aplicarMovimento(board, activeId, destEtapaId, destModuloId, index);
    if (!result || result.semMudanca) return;

    const previous = qc.getQueryData<BoardResponse>(keys.board(projetoId));
    qc.setQueryData(keys.board(projetoId), result.board);

    mover.mutate(
      {
        id: activeId,
        body: {
          etapaId: result.etapaId,
          ordem: result.ordem,
          usuarioId: usuarioAtualId,
          ...(result.moduloMudou ? { moduloId: result.moduloId } : {}),
        },
      },
      {
        onError: (err) => {
          if (previous) qc.setQueryData(keys.board(projetoId), previous);
          toast({ title: 'Não foi possível mover', message: mensagemErro(err), variant: 'error' });
        },
      },
    );
  };

  const shared = {
    dragActive: activeCard !== null,
    isCollapsed,
    onToggle: toggle,
    onOpenTarefa,
    onCriarTarefa,
  };

  const [mobileEtapaId, setMobileEtapaId] = useState<number | null>(etapas[0]?.id ?? null);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      accessibility={{ announcements }}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => {
        setActiveCard(null);
        setOrigemEtapaId(null);
      }}
    >
      {isMobile ? (
        <MobileBoard
          board={board}
          mobileEtapaId={mobileEtapaId}
          setMobileEtapaId={setMobileEtapaId}
          isSolid={isSolid}
          dropBloqueado={dropBloqueado}
          shared={shared}
        />
      ) : (
        <div className="h-full overflow-x-auto">
          <div className="flex h-full min-w-max">
            {etapas.map((etapa, index) => (
              <StageColumn
                key={etapa.id}
                etapa={etapa}
                solidRail={isSolid(index)}
                dropDisabled={dropBloqueado(etapa.id)}
                {...shared}
              />
            ))}
          </div>
        </div>
      )}

      <DragOverlay>
        {activeCard && (
          <div className="w-[280px] scale-[1.02] shadow-lift">
            <TaskCard tarefa={activeCard} concluida={false} onOpen={() => {}} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}

interface MobileBoardProps {
  board: BoardResponse;
  mobileEtapaId: number | null;
  setMobileEtapaId: (id: number) => void;
  isSolid: (index: number) => boolean;
  dropBloqueado: (etapaId: number) => boolean;
  shared: {
    dragActive: boolean;
    isCollapsed: (moduloId: number) => boolean;
    onToggle: (moduloId: number) => void;
    onOpenTarefa: (id: number) => void;
    onCriarTarefa: (etapaId: number) => void;
  };
}

function MobileBoard({ board, mobileEtapaId, setMobileEtapaId, isSolid, dropBloqueado, shared }: MobileBoardProps) {
  const etapas = board.etapas;
  const atual = etapas.find((e) => e.id === mobileEtapaId) ?? etapas[0];
  if (!atual) return null;

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-hairline bg-panel p-2">
        <Select
          aria-label="Selecionar etapa"
          value={atual.id}
          onChange={(e) => setMobileEtapaId(Number(e.target.value))}
        >
          {etapas.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nome} ({e.totalTarefas})
            </option>
          ))}
        </Select>
      </div>
      <div className="min-h-0 flex-1">
        <StageColumn
          etapa={atual}
          solidRail={isSolid(etapas.indexOf(atual))}
          fullWidth
          dropDisabled={dropBloqueado(atual.id)}
          {...shared}
        />
      </div>
    </div>
  );
}
