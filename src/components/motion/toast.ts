/**
 * Toast API. Wrap the page in <ToastProvider> (ToastProvider.tsx), then:
 *   const { toast } = useToast();
 *   toast({ title: 'Work order deleted', action: { label: 'Undo', onClick: restore } });
 */
import { createContext, useContext } from 'react';

export interface ToastInput {
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
  /** Auto-dismiss after this many ms. Default 5000. */
  duration?: number;
}

export interface ToastApi {
  toast: (input: ToastInput) => number;
  dismiss: (id: number) => void;
}

export const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error('useToast must be used inside <ToastProvider>.');
  return api;
}
