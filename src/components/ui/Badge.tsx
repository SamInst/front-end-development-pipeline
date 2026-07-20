import { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { hexToRgba } from '../../lib/color';

type Variant = 'neutral' | 'accent' | 'warn';

export interface BadgeProps {
  variant?: Variant;
  /** A DB color (etiqueta.cor). When set, renders a data chip: dot + low-alpha wash. */
  color?: string;
  children: ReactNode;
}

const variants: Record<Variant, string> = {
  neutral: 'bg-hairline/60 text-ink',
  accent: 'bg-accent/10 text-accent',
  warn: 'bg-warn/10 text-warn',
};

export function Badge({ variant = 'neutral', color, children }: BadgeProps) {
  if (color) {
    return (
      <span
        className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-11 text-ink"
        style={{ backgroundColor: hexToRgba(color, 0.1) }}
      >
        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} aria-hidden />
        {children}
      </span>
    );
  }
  return (
    <span className={cn('inline-flex items-center rounded px-1.5 py-0.5 text-11 font-medium', variants[variant])}>
      {children}
    </span>
  );
}
