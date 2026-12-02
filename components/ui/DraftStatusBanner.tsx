import React from 'react';
import { Clock, RotateCcw, Trash2, CheckCircle2 } from 'lucide-react';

interface DraftStatusBannerProps {
  hasSavedDraft: boolean;
  draftSavedAt: number | null;
  lastSavedAt: number | null;
  onRestore: () => void;
  onDiscard: () => void;
  label?: string;
}

function formatTime(ts: number | null): string {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return '';
  }
}

export default function DraftStatusBanner({
  hasSavedDraft,
  draftSavedAt,
  lastSavedAt,
  onRestore,
  onDiscard,
  label = 'Purana unsaved draft mila hai',
}: DraftStatusBannerProps) {
  if (!hasSavedDraft && !lastSavedAt) return null;

  return (
    <div className="space-y-2">
      {hasSavedDraft && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-amber-900 dark:text-amber-200">
          <div className="flex items-center gap-2.5 text-xs font-bold">
            <Clock size={16} className="text-amber-600 shrink-0" />
            <span>
              {label} ({formatTime(draftSavedAt)}). Kya aap ise restore karna chahte hain?
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onDiscard}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-amber-300 dark:border-amber-700 text-[11px] font-bold hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors"
            >
              <Trash2 size={12} />
              Discard
            </button>
            <button
              type="button"
              onClick={onRestore}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-600 text-white text-[11px] font-black hover:bg-amber-700 transition-colors shadow-sm"
            >
              <RotateCcw size={12} />
              Restore Draft
            </button>
          </div>
        </div>
      )}

      {lastSavedAt && (
        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 size={13} />
          <span>Auto-saved locally at {formatTime(lastSavedAt)}</span>
        </div>
      )}
    </div>
  );
}
