import { ReactNode } from 'react';

export interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

/** An invitation, not an apology. */
export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <div>
        <p className="text-15 text-ink">{title}</p>
        {description && <p className="mt-1 text-13 text-steel">{description}</p>}
      </div>
      {action}
    </div>
  );
}
