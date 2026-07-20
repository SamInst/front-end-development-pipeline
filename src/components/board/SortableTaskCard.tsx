import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { TaskCard } from './TaskCard';
import type { TarefaCardResponse } from '../../api/types';

export interface SortableTaskCardProps {
  tarefa: TarefaCardResponse;
  concluida: boolean;
  onOpen: (id: number) => void;
}

export function SortableTaskCard({ tarefa, concluida, onOpen }: SortableTaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: tarefa.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <TaskCard
        tarefa={tarefa}
        concluida={concluida}
        onOpen={onOpen}
        dragHandle={
          <button
            type="button"
            className="cursor-grab touch-none text-steel hover:text-ink active:cursor-grabbing"
            aria-label={`Mover tarefa ${tarefa.codigo}`}
            {...attributes}
            {...listeners}
          >
            ⠿
          </button>
        }
      />
    </div>
  );
}
