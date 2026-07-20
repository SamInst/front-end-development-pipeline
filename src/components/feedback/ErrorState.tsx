import { Button } from '../ui/Button';

export interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

/** Inline retry — never a blank page. */
export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <p className="max-w-sm text-13 text-steel">{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Tentar novamente
        </Button>
      )}
    </div>
  );
}
