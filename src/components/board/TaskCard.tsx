import { ReactNode } from 'react';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { cn } from '../../lib/cn';
import { formatData, isPast } from '../../lib/date';
import { PRIORIDADE_BARRA, PRIORIDADE_LABEL } from '../../lib/prioridade';
import type { TarefaCardResponse } from '../../api/types';

export interface TaskCardProps {
  tarefa: TarefaCardResponse;
  /** True when the card sits in an is_final stage — suppresses the overdue color. */
  concluida: boolean;
  onOpen: (id: number) => void;
  /** Optional drag handle (keyboard + pointer), injected by SortableTaskCard. */
  dragHandle?: ReactNode;
}

export function TaskCard({ tarefa, concluida, onOpen, dragHandle }: TaskCardProps) {
  const vencida = !concluida && tarefa.fimPrevisto !== undefined && isPast(tarefa.fimPrevisto);
  const { total, concluidos } = tarefa.checklist;

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onOpen(tarefa.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(tarefa.id);
        }
      }}
      className="group relative cursor-pointer overflow-hidden rounded-md border border-hairline bg-panel p-2.5 pl-3 shadow-card transition-all duration-150 ease-belt hover:-translate-y-px hover:border-steel/50 hover:shadow-raised"
    >
      <span
        className="absolute inset-y-0 left-0 w-[3px]"
        style={{ backgroundColor: PRIORIDADE_BARRA[tarefa.prioridade] }}
        title={`Prioridade: ${PRIORIDADE_LABEL[tarefa.prioridade]}`}
        aria-hidden
      />

      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5">
          {dragHandle}
          <span className="font-mono text-11 text-steel">{tarefa.codigo}</span>
        </span>
        {tarefa.bloqueada && (
          <span className="inline-flex items-center gap-1 text-11 text-warn">
            <span className="h-1.5 w-1.5 rounded-full bg-warn" aria-hidden />
            bloqueada
          </span>
        )}
      </div>

      <p className="mt-1 line-clamp-2 text-13 text-ink">{tarefa.titulo}</p>

      {tarefa.etiquetas.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {tarefa.etiquetas.map((e) => (
            <Badge key={e.id} color={e.cor}>
              {e.nome}
            </Badge>
          ))}
        </div>
      )}

      <div className="mt-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {tarefa.designado ? (
            <Avatar nome={tarefa.designado.nome} src={tarefa.designado.avatarUrl} size="sm" />
          ) : (
            <span className="h-5 w-5 rounded-full border border-dashed border-hairline" aria-hidden />
          )}
          {total > 0 && (
            <span className="font-mono text-11 text-steel">
              {concluidos}/{total}
            </span>
          )}
        </div>
        {tarefa.fimPrevisto && (
          <span className={cn('font-mono text-11', vencida ? 'text-warn' : 'text-steel')}>
            {formatData(tarefa.fimPrevisto)}
          </span>
        )}
      </div>
    </article>
  );
}
