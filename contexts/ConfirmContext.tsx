import React, {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from 'react';
import ConfirmDialog from '@/components/ui/ConfirmDialog';

export interface ConfirmOptions {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'info';
}

export type ConfirmFn = (input: string | ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [dialogOptions, setDialogOptions] = useState<ConfirmOptions | null>(null);
  const resolverRef = useRef<((result: boolean) => void) | null>(null);

  const confirm = useCallback<ConfirmFn>((input) => {
    if (resolverRef.current) {
      resolverRef.current(false);
      resolverRef.current = null;
    }

    const normalized: ConfirmOptions =
      typeof input === 'string'
        ? { title: 'Kya aap sure hain?', message: input, variant: 'danger' }
        : { title: 'Kya aap sure hain?', variant: 'danger', ...input };

    setDialogOptions(normalized);

    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
    });
  }, []);

  const handleClose = useCallback((confirmed: boolean) => {
    setDialogOptions(null);
    const resolve = resolverRef.current;
    resolverRef.current = null;
    if (resolve) {
      resolve(confirmed);
    }
  }, []);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <ConfirmDialog
        isOpen={Boolean(dialogOptions)}
        title={dialogOptions?.title}
        message={dialogOptions?.message || ''}
        confirmLabel={dialogOptions?.confirmLabel}
        cancelLabel={dialogOptions?.cancelLabel}
        variant={dialogOptions?.variant}
        onConfirm={() => handleClose(true)}
        onCancel={() => handleClose(false)}
      />
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): ConfirmFn {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error('useConfirm must be used within ConfirmProvider');
  }
  return ctx;
}
