import { useCallback, useEffect, useRef, useState } from 'react';

export interface AutoSaveDraftOptions<T> {
  draftKey: string;
  data: T;
  enabled?: boolean;
  intervalMs?: number;
  isEmpty?: (data: T) => boolean;
}

interface StoredDraft<T> {
  data: T;
  savedAt: number;
}

const DRAFT_PREFIX = 'erp_autosave_draft:';

function readStoredDraft<T>(storageKey: string): StoredDraft<T> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.savedAt === 'number' && parsed.data !== undefined) {
      return parsed as StoredDraft<T>;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Periodically auto-saves form/bulk draft data to localStorage every `intervalMs` (default 5s)
 * and persists before unload so classroom Wi-Fi drops or page reloads never lose user work.
 */
export function useAutoSaveDraft<T>({
  draftKey,
  data,
  enabled = true,
  intervalMs = 5000,
  isEmpty,
}: AutoSaveDraftOptions<T>) {
  const storageKey = `${DRAFT_PREFIX}${draftKey}`;
  const latestDataRef = useRef<T>(data);
  const enabledRef = useRef<boolean>(enabled);
  const isEmptyRef = useRef(isEmpty);

  latestDataRef.current = data;
  enabledRef.current = enabled;
  isEmptyRef.current = isEmpty;

  const [existingDraft, setExistingDraft] = useState<StoredDraft<T> | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);

  useEffect(() => {
    setExistingDraft(readStoredDraft<T>(storageKey));
  }, [storageKey]);

  const saveDraftNow = useCallback(() => {
    if (typeof window === 'undefined' || !enabledRef.current || !draftKey) return;
    const payload = latestDataRef.current;
    if (isEmptyRef.current && isEmptyRef.current(payload)) return;

    try {
      const entry: StoredDraft<T> = {
        data: payload,
        savedAt: Date.now(),
      };
      window.localStorage.setItem(storageKey, JSON.stringify(entry));
      setLastSavedAt(entry.savedAt);
    } catch {
      // Ignore storage quota errors
    }
  }, [storageKey, draftKey]);

  // Periodic auto-save every 5 seconds (configurable 5-10s)
  useEffect(() => {
    if (!enabled || !draftKey) return;
    const timer = window.setInterval(() => {
      saveDraftNow();
    }, intervalMs);

    const handleBeforeUnload = () => {
      saveDraftNow();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        saveDraftNow();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [enabled, draftKey, intervalMs, saveDraftNow]);

  const clearDraft = useCallback(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
    }
    setExistingDraft(null);
    setLastSavedAt(null);
  }, [storageKey]);

  const consumeDraft = useCallback((): T | null => {
    const stored = readStoredDraft<T>(storageKey);
    if (!stored) return null;
    setExistingDraft(null);
    return stored.data;
  }, [storageKey]);

  return {
    hasSavedDraft: Boolean(existingDraft),
    savedDraft: existingDraft?.data ?? null,
    draftSavedAt: existingDraft?.savedAt ?? null,
    lastSavedAt,
    saveDraftNow,
    consumeDraft,
    clearDraft,
  };
}
