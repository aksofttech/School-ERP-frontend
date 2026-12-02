import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { WifiOff, RefreshCw, CloudUpload, Trash2, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { attendanceService } from '@/services/attendance.service';
import { homeworkService } from '@/services/homework.service';
import { examsService } from '@/services/exams.service';
import { API_BASE_URL } from '@/utils/constants';
import {
  QueuedMutation,
  OfflineMutationType,
  createQueueItem,
  isOfflineOrNetworkError,
  loadOfflineQueue,
  saveOfflineQueue,
} from '@/utils/offline-queue';

interface OfflineQueueContextValue {
  isOnline: boolean;
  queue: QueuedMutation[];
  pendingCount: number;
  isSyncing: boolean;
  enqueueMutation: (
    type: OfflineMutationType,
    label: string,
    payload: any,
    options?: { deduplicateKey?: string },
  ) => QueuedMutation;
  syncNow: () => Promise<void>;
  removeQueuedItem: (id: string) => void;
}

const OfflineQueueContext = createContext<OfflineQueueContextValue | null>(null);

async function dispatchQueuedMutation(item: QueuedMutation): Promise<void> {
  switch (item.type) {
    case 'ATTENDANCE_BULK':
      await attendanceService.markBulkAttendance(item.payload);
      return;
    case 'ATTENDANCE_STUDENT_RECORDS':
      await attendanceService.markStudentAttendance(item.payload);
      return;
    case 'HOMEWORK_CREATE':
      await homeworkService.create(item.payload);
      return;
    case 'MARKS_SAVE':
      await examsService.saveMarks(item.payload.examId, item.payload.marks);
      return;
  }
}

export function OfflineQueueProvider({ children }: { children: React.ReactNode }) {
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [queue, setQueue] = useState<QueuedMutation[]>(() => loadOfflineQueue());
  const [isSyncing, setIsSyncing] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const probeApiReachability = useCallback(async (): Promise<boolean> => {
    if (typeof window === 'undefined') return true;
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? window.setTimeout(() => controller.abort(), 3500) : null;
    try {
      await fetch(`${API_BASE_URL}/health`, {
        method: 'GET',
        cache: 'no-store',
        credentials: 'include',
        ...(controller ? { signal: controller.signal } : {}),
      });
      return true;
    } catch {
      return false;
    } finally {
      if (timer !== null) window.clearTimeout(timer);
    }
  }, []);

  const queueRef = useRef<QueuedMutation[]>(queue);
  const syncingRef = useRef(false);
  const isOnlineRef = useRef(isOnline);
  queueRef.current = queue;
  isOnlineRef.current = isOnline;

  const updateQueue = useCallback((updater: (prev: QueuedMutation[]) => QueuedMutation[]) => {
    setQueue((prev) => {
      const next = updater(prev);
      queueRef.current = next;
      saveOfflineQueue(next);
      return next;
    });
  }, []);

  const syncNow = useCallback(async () => {
    if (syncingRef.current) return;
    if (queueRef.current.length === 0) return;

    syncingRef.current = true;
    setIsSyncing(true);

    let syncedCount = 0;
    try {
      const snapshot = [...queueRef.current];
      for (const item of snapshot) {
        try {
          await dispatchQueuedMutation(item);
          syncedCount += 1;
          updateQueue((prev) => prev.filter((q) => q.id !== item.id));
        } catch (err: any) {
          if (isOfflineOrNetworkError(err)) {
            updateQueue((prev) =>
              prev.map((q) =>
                q.id === item.id ? { ...q, attempts: q.attempts + 1 } : q,
              ),
            );
            break;
          }
          // Keep rejected server error visible for user inspection
          updateQueue((prev) =>
            prev.map((q) =>
              q.id === item.id
                ? {
                    ...q,
                    attempts: q.attempts + 1,
                    lastError: err?.message || 'Sync error',
                  }
                : q,
            ),
          );
        }
      }

      if (syncedCount > 0) {
        toast.success(`${syncedCount} pending offline record(s) background mein sync ho gaye!`);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('erp:offline-synced', { detail: { syncedCount } }));
        }
      }
    } finally {
      syncingRef.current = false;
      setIsSyncing(false);
    }
  }, [updateQueue]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const verifyAndUpdateOfflineState = async () => {
      const reachable = await probeApiReachability();
      if (reachable) {
        setIsOnline(true);
        if (queueRef.current.length > 0) {
          syncNow();
        }
        return;
      }
      setIsOnline((prev) => {
        if (prev) {
          setBannerDismissed(false);
          toast.error('Internet connection chala gaya. Changes locally safe rahenge.');
        }
        return false;
      });
    };

    const handleOnline = () => {
      setIsOnline(true);
      setBannerDismissed(false);
      if (queueRef.current.length > 0) {
        toast.success('Internet wapas aa gaya! Pending data sync ho raha hai...');
        syncNow();
      }
    };

    const handleOffline = () => {
      // Edge/Windows navigator.onLine can report false even when API is reachable; verify first.
      void verifyAndUpdateOfflineState();
    };

    const handleApiOnline = () => {
      setIsOnline((prev) => {
        if (!prev && queueRef.current.length > 0) {
          toast.success('Connection restored! Pending data sync ho raha hai...');
          syncNow();
        }
        return true;
      });
    };

    const handleApiOffline = () => {
      void verifyAndUpdateOfflineState();
    };

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      void verifyAndUpdateOfflineState();
    } else if (queueRef.current.length > 0) {
      syncNow();
    }

    const retryInterval = window.setInterval(() => {
      if (!isOnlineRef.current || queueRef.current.length > 0) {
        void verifyAndUpdateOfflineState();
      }
    }, 15000);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('erp:api-online', handleApiOnline);
    window.addEventListener('erp:api-offline', handleApiOffline);

    return () => {
      window.clearInterval(retryInterval);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('erp:api-online', handleApiOnline);
      window.removeEventListener('erp:api-offline', handleApiOffline);
    };
  }, [syncNow, probeApiReachability]);

  const enqueueMutation = useCallback(
    (
      type: OfflineMutationType,
      label: string,
      payload: any,
      options?: { deduplicateKey?: string },
    ) => {
      const item = createQueueItem(type, label, payload);
      setBannerDismissed(false);
      if (options?.deduplicateKey) {
        (item as any).deduplicateKey = options.deduplicateKey;
      }

      updateQueue((prev) => {
        if (options?.deduplicateKey) {
          const filtered = prev.filter(
            (q: any) => q.deduplicateKey !== options.deduplicateKey,
          );
          return [...filtered, item];
        }
        return [...prev, item];
      });

      toast('Net offline hai — Pending queue mein save kar liya. Net aate hi sync ho jayega.', {
        icon: '🕒',
      });

      return item;
    },
    [updateQueue],
  );

  const removeQueuedItem = useCallback(
    (id: string) => {
      updateQueue((prev) => prev.filter((q) => q.id !== id));
    },
    [updateQueue],
  );

  const pendingCount = queue.length;

  const contextValue = useMemo<OfflineQueueContextValue>(
    () => ({
      isOnline,
      queue,
      pendingCount,
      isSyncing,
      enqueueMutation,
      syncNow,
      removeQueuedItem,
    }),
    [isOnline, queue, pendingCount, isSyncing, enqueueMutation, syncNow, removeQueuedItem],
  );

  return (
    <OfflineQueueContext.Provider value={contextValue}>
      {children}

      {(!isOnline || pendingCount > 0 || isSyncing) && !(bannerDismissed && pendingCount === 0 && !isSyncing) && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-4 lg:left-72 right-20 sm:right-auto sm:w-96 max-w-[calc(100vw-6rem)] z-40 rounded-2xl border shadow-2xl px-4 py-3 flex items-center justify-between gap-3 bg-slate-900/95 backdrop-blur-md text-white border-slate-700"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`size-9 rounded-xl flex items-center justify-center shrink-0 ${
                !isOnline
                  ? 'bg-rose-500/20 text-rose-400'
                  : 'bg-amber-500/20 text-amber-400'
              }`}
            >
              {isSyncing ? (
                <RefreshCw size={18} className="animate-spin" />
              ) : !isOnline ? (
                <WifiOff size={18} />
              ) : (
                <CloudUpload size={18} />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-black tracking-tight truncate">
                {!isOnline
                  ? 'Offline Mode — Wi-Fi Disconnected'
                  : isSyncing
                  ? 'Pending records sync ho rahe hain...'
                  : `${pendingCount} Pending Offline Update(s)`}
              </p>
              <p className="text-[11px] text-slate-300 truncate">
                {pendingCount > 0
                  ? `${pendingCount} pending in queue${queue[0]?.lastError ? ` (${queue[0].lastError})` : ''}`
                  : 'Net wapas aate hi aapke changes sync honge.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isOnline && pendingCount > 0 && (
              <button
                type="button"
                disabled={isSyncing}
                onClick={syncNow}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-primary hover:bg-primary/90 text-[11px] font-black text-white disabled:opacity-50 transition-colors"
              >
                Sync Now
              </button>
            )}
            {pendingCount === 1 && queue[0]?.lastError && (
              <button
                type="button"
                onClick={() => removeQueuedItem(queue[0].id)}
                title="Discard failed item"
                className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-slate-800"
              >
                <Trash2 size={14} />
              </button>
            )}
            {pendingCount === 0 && !isSyncing && (
              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                aria-label="Dismiss offline notice"
                title="Dismiss"
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>
      )}
    </OfflineQueueContext.Provider>
  );
}

export function useOfflineQueue(): OfflineQueueContextValue {
  const ctx = useContext(OfflineQueueContext);
  if (!ctx) {
    throw new Error('useOfflineQueue must be used within OfflineQueueProvider');
  }
  return ctx;
}
