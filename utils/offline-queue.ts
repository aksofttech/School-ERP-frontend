export type OfflineMutationType =
  | 'ATTENDANCE_BULK'
  | 'ATTENDANCE_STUDENT_RECORDS'
  | 'HOMEWORK_CREATE'
  | 'MARKS_SAVE';

export interface QueuedMutation {
  id: string;
  type: OfflineMutationType;
  label: string;
  payload: any;
  createdAt: number;
  attempts: number;
  lastError?: string;
}

const OFFLINE_QUEUE_KEY = 'erp_offline_sync_queue_v1';

export function isOfflineOrNetworkError(error: any): boolean {
  if (!error) {
    return typeof navigator !== 'undefined' && navigator.onLine === false;
  }
  if (typeof error.status === 'number' || error.response) {
    return false;
  }
  if (error.isNetworkError) return true;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return true;
  }
  const msg = String(error.originalMessage || error.message || '').toLowerCase();
  return (
    msg.includes('network error') ||
    msg.includes('failed to fetch') ||
    msg.includes('err_network') ||
    msg.includes('timeout') ||
    msg.includes('econn')
  );
}

export function loadOfflineQueue(): QueuedMutation[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(OFFLINE_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOfflineQueue(queue: QueuedMutation[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // Ignore storage quota issues
  }
}

export function createQueueItem(
  type: OfflineMutationType,
  label: string,
  payload: any,
): QueuedMutation {
  return {
    id: `oq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    type,
    label,
    payload,
    createdAt: Date.now(),
    attempts: 0,
  };
}
