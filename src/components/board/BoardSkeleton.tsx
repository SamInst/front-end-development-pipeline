import { Skeleton } from '../feedback/Skeleton';
import { cn } from '../../lib/cn';

/** Loading state matching the real column layout — not a spinner. */
export function BoardSkeleton() {
  return (
    <div className="h-full overflow-hidden">
      <div className="flex h-full min-w-max">
        {Array.from({ length: 4 }).map((_, col) => (
          <div key={col} className="flex h-full w-[300px] shrink-0 flex-col border-r border-hairline">
            <div className="relative h-14 shrink-0 bg-surface px-3">
              <div className={cn('absolute inset-x-0 top-4 h-px', col === 3 ? 'bg-hairline' : 'bg-steel')} />
              <div className="absolute left-3 top-4 h-2 w-2 -translate-y-1/2 bg-ink" />
              <div className="absolute inset-x-3 top-7">
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
            <div className="space-y-2 p-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-20" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
