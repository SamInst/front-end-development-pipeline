import { useDroppable } from '@dnd-kit/core';
import { ModuleGroup } from './ModuleGroup';
import { Button } from '../ui/Button';
import { cn } from '../../lib/cn';
import type { BoardEtapa } from '../../api/types';

export interface StageColumnProps {
  etapa: BoardEtapa;
  /** Rail segment style: solid before the first final stage, hairline at/after it. */
  solidRail: boolean;
  fullWidth?: boolean;
  /** True while dragging when this stage can't accept the card (WIP limit). */
  dropDisabled: boolean;
  /** True while any card is being dragged (reveals the "drop into stage" zone). */
  dragActive: boolean;
  isCollapsed: (moduloId: number) => boolean;
  onToggle: (moduloId: number) => void;
  onOpenTarefa: (id: number) => void;
  onCriarTarefa: (etapaId: number) => void;
}

export function StageColumn({
  etapa,
  solidRail,
  fullWidth,
  dropDisabled,
  dragActive,
  isCollapsed,
  onToggle,
  onOpenTarefa,
  onCriarTarefa,
}: StageColumnProps) {
  const vazia = etapa.modulos.length === 0;
  const contagem = etapa.wipLimite ? `${etapa.totalTarefas}/${etapa.wipLimite}` : `${etapa.totalTarefas}`;
  const noLimite = etapa.wipLimite !== undefined && etapa.totalTarefas >= etapa.wipLimite;

  // Keep-module drop zone: move to this stage without changing module. Also the
  // only drop target for empty stages.
  const keep = useDroppable({ id: `drop:${etapa.id}:keep`, disabled: dropDisabled });

  return (
    <div
      className={cn(
        'flex h-full flex-col border-r border-hairline',
        fullWidth ? 'w-full' : 'w-[300px] shrink-0',
        dropDisabled && 'opacity-50',
      )}
    >
      {/* Station on the conveyor rail. The track runs solid while work is still
          live, and dims to the sunken track color once it crosses into the
          done stages — the belt keeps threading, the drive stops. */}
      <div className="relative h-14 shrink-0 bg-surface px-3">
        <div
          className={cn('absolute inset-x-0 top-4 h-px', solidRail ? 'bg-steel/70' : 'bg-track')}
          aria-hidden
        />
        {/* Ringed station node: filled while live, hollow once done. */}
        <div
          className={cn(
            'absolute left-3 top-4 h-2.5 w-2.5 -translate-y-1/2 rounded-full border-2',
            solidRail ? 'border-ink bg-ink' : 'border-track bg-surface',
          )}
          aria-hidden
        />
        <div className="absolute inset-x-3 top-7">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="truncate text-13 font-medium tracking-[-0.01em] text-ink">{etapa.nome}</h2>
            <span className={cn('font-mono text-11 tabular-nums', noLimite ? 'text-warn' : 'text-steel')}>
              {contagem}
            </span>
          </div>
          <div className="mt-1 h-[3px] w-8 rounded-full" style={{ backgroundColor: etapa.cor }} aria-hidden />
        </div>
      </div>

      {/* Column body scrolls vertically on its own */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {!vazia &&
          etapa.modulos.map((m) => (
            <ModuleGroup
              key={m.id}
              etapaId={etapa.id}
              modulo={m}
              collapsed={isCollapsed(m.id)}
              onToggle={() => onToggle(m.id)}
              stageIsFinal={etapa.isFinal}
              dropDisabled={dropDisabled}
              onOpenTarefa={onOpenTarefa}
            />
          ))}

        {vazia ? (
          <div
            ref={keep.setNodeRef}
            className={cn(
              'm-2 flex flex-col items-center gap-2 rounded border border-dashed px-3 py-10 text-center',
              keep.isOver && !dropDisabled ? 'border-accent bg-accent/5' : 'border-hairline',
            )}
          >
            <p className="text-12 text-steel">{dropDisabled ? 'Limite atingido' : 'Nada aqui ainda'}</p>
            {!dragActive && (
              <Button size="sm" variant="secondary" onClick={() => onCriarTarefa(etapa.id)}>
                Criar tarefa
              </Button>
            )}
          </div>
        ) : (
          // Slim keep-module drop strip at the bottom, shown only during a drag.
          dragActive && (
            <div
              ref={keep.setNodeRef}
              className={cn(
                'm-2 rounded border border-dashed py-4 text-center text-11',
                dropDisabled
                  ? 'border-hairline text-steel'
                  : keep.isOver
                    ? 'border-accent bg-accent/5 text-accent'
                    : 'border-hairline text-steel',
              )}
            >
              {dropDisabled ? 'Limite atingido' : `Mover para ${etapa.nome}`}
            </div>
          )
        )}
      </div>
    </div>
  );
}
