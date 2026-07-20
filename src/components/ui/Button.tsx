import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const base =
  'inline-flex items-center justify-center gap-1.5 rounded font-medium transition-all duration-150 ease-belt ' +
  'active:translate-y-px disabled:opacity-50 disabled:pointer-events-none disabled:active:translate-y-0';

const variants: Record<Variant, string> = {
  primary: 'bg-accent text-panel shadow-card hover:bg-accent-strong hover:shadow-raised',
  secondary: 'bg-panel text-ink border border-hairline shadow-card hover:border-steel/40 hover:bg-surface',
  ghost: 'bg-transparent text-ink hover:bg-ink/[0.06]',
  danger: 'bg-warn text-panel shadow-card hover:brightness-110 hover:shadow-raised',
};

const sizes: Record<Size, string> = {
  sm: 'h-7 px-2.5 text-12',
  md: 'h-9 px-3.5 text-13',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', type = 'button', className, ...props }, ref) => (
    <button ref={ref} type={type} className={cn(base, variants[variant], sizes[size], className)} {...props} />
  ),
);
Button.displayName = 'Button';
