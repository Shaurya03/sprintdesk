import { useCallback } from 'react';
import { useToastStore, type ToastVariant } from '../store/toastStore';

const AUTO_DISMISS_MS = 4000;

export function useToast() {
  const addToast = useToastStore((s) => s.addToast);
  const removeToast = useToastStore((s) => s.removeToast);
  const toasts = useToastStore((s) => s.toasts);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = 'info') => {
      const id = addToast(message, variant);
      setTimeout(() => removeToast(id), AUTO_DISMISS_MS);
      return id;
    },
    [addToast, removeToast]
  );

  return { toasts, showToast, dismissToast: removeToast };
}