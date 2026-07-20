import { ReactNode } from 'react';

export interface FieldProps {
  label: string;
  error?: string;
  htmlFor?: string;
  children: ReactNode;
}

export function Field({ label, error, htmlFor, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-12 text-steel">
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-11 text-warn">{error}</p>}
    </div>
  );
}
