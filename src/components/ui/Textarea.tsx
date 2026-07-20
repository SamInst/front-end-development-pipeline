import { TextareaHTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/cn';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ invalid, className, rows = 3, ...props }, ref) => (
    <textarea
      ref={ref}
      rows={rows}
      aria-invalid={invalid || undefined}
      className={cn(
        'w-full rounded border bg-panel px-2.5 py-1.5 text-13 text-ink placeholder:text-muted',
        'transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/25 disabled:opacity-50',
        invalid
          ? 'border-warn focus-visible:border-warn'
          : 'border-hairline hover:border-steel/40 focus-visible:border-accent',
        className,
      )}
      {...props}
    />
  ),
);
Textarea.displayName = 'Textarea';
