import { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ invalid, className, ...props }, ref) => (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        'h-9 w-full rounded border bg-panel px-2.5 text-13 text-ink placeholder:text-muted',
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
Input.displayName = 'Input';
