import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { SortableTaskCard } from './SortableTaskCard';
import { hexToRgba } from '../../lib/color';
import { cn } from '../../lib/cn';
import type { BoardModulo } from '../../api/types';

export interface ModuleGroupProps {
  etapaId: number;
  modulo: BoardModulo;
  collapsed: boolean;
  onToggle: () => void;
  stageIsFinal: boolean;
  dropDisabled: boolean;
  onOpenTarefa: (id: number) => void;
}

export function ModuleGroup({
  etapaId,
  modulo,
  collapsed,
  onToggle,
  stageIsFinal,
  dropDisabled,
  onOpenTarefa,
}: ModuleGroupProps) {
  const wash = hexToRgba(modulo.cor, 0.08);
  const { setNodeRef, isOver } = useDroppable({
    id: `drop:${etapaId}:${modulo.id}`,
    disabled: dropDisabled,
  });

  return (
    <section ref={setNodeRef} className={cn(isOver && !dropDisabled && 'bg-accent/5')}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={!collapsed}
        className="sticky top-0 z-10 flex w-full items-center justify-between px-3 py-1.5 text-left"
        style={{ backgroundColor: 'var(--surface)', backgroundImage: `linear-gradient(${wash}, ${wash})` }}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <span className={cn('text-steel transition-transform', collapsed ? '' : 'rotate-90')} aria-hidden>
            ▸
          </span>
          <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: modulo.cor }} aria-hidden />
          <span className="truncate text-12 font-medium text-ink">{modulo.nome}</span>
        </span>
        <span className="font-mono text-11 text-steel">{modulo.tarefas.length}</span>
      </button>

      {!collapsed && (
        <SortableContext items={modulo.tarefas.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2 px-2 py-2">
            {modulo.tarefas.map((t) => (
              <SortableTaskCard key={t.id} tarefa={t} concluida={stageIsFinal} onOpen={onOpenTarefa} />
            ))}
          </div>
        </SortableContext>
      )}
    </section>
  );
}
