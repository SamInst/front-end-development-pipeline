import { createContext, ReactNode, useCallback, useContext, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/cn';

type ToastVariant = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  message: string;
  title?: string;
  variant: ToastVariant;
}

export interface ToastOptions {
  message: string;
  title?: string;
  variant?: ToastVariant;
}

interface ToastContextValue {
  toast: (options: ToastOptions) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const rail: Record<ToastVariant, string> = {
  success: 'bg-accent',
  error: 'bg-warn',
  info: 'bg-steel',
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const idRef = useRef(0);

  const remove = useCallback((id: number) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (options: ToastOptions) => {
      const id = (idRef.current += 1);
      const item: ToastItem = {
        id,
        message: options.message,
        title: options.title,
        variant: options.variant ?? 'info',
      };
      setItems((prev) => [...prev, item]);
      window.setTimeout(() => remove(id), 4000);
    },
    [remove],
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {createPortal(
        <div className="fixed bottom-4 right-4 z-50 flex w-80 flex-col gap-2" aria-live="polite">
          {items.map((t) => (
            <div
              key={t.id}
              className="flex items-start gap-2 rounded border border-hairline bg-panel px-3 py-2"
            >
              <span className={cn('w-0.5 self-stretch rounded', rail[t.variant])} aria-hidden />
              <div className="min-w-0 flex-1">
                {t.title && <div className="text-13 font-medium text-ink">{t.title}</div>}
                <div className="break-words text-12 text-steel">{t.message}</div>
              </div>
              <button
                type="button"
                onClick={() => remove(t.id)}
                aria-label="Fechar"
                className="text-12 text-steel hover:text-ink"
              >
                ✕
              </button>
            </div>
          ))}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within a ToastProvider');
  return ctx;
}
