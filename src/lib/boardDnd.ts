import type { BoardModulo, BoardResponse, TarefaCardResponse } from '../api/types';

export interface LocalTarefa {
  etapaId: number;
  moduloId: number;
  index: number;
  card: TarefaCardResponse;
  moduloMeta: Pick<BoardModulo, 'id' | 'nome' | 'cor'>;
}

/** Where a task currently sits on the board. */
export function localizarTarefa(board: BoardResponse, tarefaId: number): LocalTarefa | null {
  for (const etapa of board.etapas) {
    for (const modulo of etapa.modulos) {
      const index = modulo.tarefas.findIndex((t) => t.id === tarefaId);
      if (index >= 0) {
        const card = modulo.tarefas[index];
        if (!card) return null;
        return {
          etapaId: etapa.id,
          moduloId: modulo.id,
          index,
          card,
          moduloMeta: { id: modulo.id, nome: modulo.nome, cor: modulo.cor },
        };
      }
    }
  }
  return null;
}

/** Parses a droppable id: "drop:{etapaId}:{moduloId|keep}". */
export function parseDropId(id: string): { etapaId: number; moduloId?: number } | null {
  const parts = id.split(':');
  if (parts.length !== 3 || parts[0] !== 'drop') return null;
  const etapaId = Number(parts[1]);
  if (Number.isNaN(etapaId)) return null;
  const token = parts[2];
  if (token === 'keep' || token === '') return { etapaId };
  const moduloId = Number(token);
  return Number.isNaN(moduloId) ? null : { etapaId, moduloId };
}

function metaDoModulo(
  board: BoardResponse,
  moduloId: number,
  fallback: Pick<BoardModulo, 'id' | 'nome' | 'cor'>,
): Pick<BoardModulo, 'id' | 'nome' | 'cor'> {
  if (fallback.id === moduloId) return fallback;
  for (const etapa of board.etapas) {
    const m = etapa.modulos.find((mod) => mod.id === moduloId);
    if (m) return { id: m.id, nome: m.nome, cor: m.cor };
  }
  // Module has no presence on the board yet; the refetch after the move fixes the label.
  return { id: moduloId, nome: fallback.nome, cor: fallback.cor };
}

export interface ResultadoMovimento {
  board: BoardResponse;
  etapaId: number;
  moduloId: number;
  ordem: number;
  moduloMudou: boolean;
  semMudanca: boolean;
}

/**
 * Pure optimistic move: returns a new board with the task relocated to
 * (destEtapaId, destModuloId ?? current module) at `index` (append when omitted),
 * plus the arguments for PATCH /mover.
 */
export function aplicarMovimento(
  board: BoardResponse,
  tarefaId: number,
  destEtapaId: number,
  destModuloId: number | undefined,
  index: number | undefined,
): ResultadoMovimento | null {
  const loc = localizarTarefa(board, tarefaId);
  if (!loc) return null;

  const moduloDestino = destModuloId ?? loc.moduloId;
  const meta = metaDoModulo(board, moduloDestino, loc.moduloMeta);
  const next: BoardResponse = structuredClone(board);

  // Remove from source.
  const etapaOrigem = next.etapas.find((e) => e.id === loc.etapaId);
  if (!etapaOrigem) return null;
  const grupoOrigem = etapaOrigem.modulos.find((m) => m.id === loc.moduloId);
  if (!grupoOrigem) return null;
  const [card] = grupoOrigem.tarefas.splice(loc.index, 1);
  if (!card) return null;
  if (grupoOrigem.tarefas.length === 0) {
    etapaOrigem.modulos = etapaOrigem.modulos.filter((m) => m.id !== grupoOrigem.id);
  }

  // Insert into destination.
  const etapaDestino = next.etapas.find((e) => e.id === destEtapaId);
  if (!etapaDestino) return null;
  let grupoDestino = etapaDestino.modulos.find((m) => m.id === moduloDestino);
  if (!grupoDestino) {
    grupoDestino = { id: meta.id, nome: meta.nome, cor: meta.cor, tarefas: [] };
    etapaDestino.modulos.push(grupoDestino);
  }
  const pos = index === undefined ? grupoDestino.tarefas.length : Math.min(index, grupoDestino.tarefas.length);
  grupoDestino.tarefas.splice(pos, 0, card);

  // Recompute stage totals.
  for (const etapa of next.etapas) {
    etapa.totalTarefas = etapa.modulos.reduce((sum, m) => sum + m.tarefas.length, 0);
  }

  const ordem = grupoDestino.tarefas.findIndex((t) => t.id === tarefaId);
  const moduloMudou = moduloDestino !== loc.moduloId;
  const semMudanca = destEtapaId === loc.etapaId && !moduloMudou && ordem === loc.index;

  return { board: next, etapaId: destEtapaId, moduloId: moduloDestino, ordem, moduloMudou, semMudanca };
}

/** A stage cannot accept a card from another stage when it is at its WIP limit. */
export function wipBloqueada(
  etapa: { wipLimite?: number; totalTarefas: number; id: number },
  origemEtapaId: number | null,
): boolean {
  if (etapa.wipLimite === undefined) return false;
  if (origemEtapaId === etapa.id) return false;
  return etapa.totalTarefas >= etapa.wipLimite;
}
