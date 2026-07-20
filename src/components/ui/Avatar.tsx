import { cn } from '../../lib/cn';

type Size = 'sm' | 'md';

export interface AvatarProps {
  nome: string;
  src?: string | null;
  size?: Size;
  title?: string;
}

const sizes: Record<Size, string> = {
  sm: 'h-5 w-5 text-11',
  md: 'h-7 w-7 text-12',
};

function initials(nome: string): string {
  const parts = nome.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p.charAt(0).toUpperCase()).join('') || '?';
}

export function Avatar({ nome, src, size = 'md', title }: AvatarProps) {
  const label = title ?? nome;
  if (src) {
    return (
      <img
        src={src}
        alt={label}
        title={label}
        className={cn('rounded-full object-cover', sizes[size])}
      />
    );
  }
  return (
    <span
      title={label}
      aria-label={label}
      className={cn(
        'inline-flex items-center justify-center rounded-full bg-steel/15 font-medium text-steel',
        sizes[size],
      )}
    >
      {initials(nome)}
    </span>
  );
}
