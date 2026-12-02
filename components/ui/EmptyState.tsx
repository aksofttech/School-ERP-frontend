import React from 'react';

/**
 * EmptyState Component
 * Displays an illustrated empty state with optional title, message, and quick CTA action.
 */

export type EmptyStateVariant =
  | 'students'
  | 'teachers'
  | 'fees'
  | 'attendance'
  | 'exams'
  | 'timetable'
  | 'notifications'
  | 'search'
  | 'generic';

interface EmptyStateProps {
  title?: string;
  message?: string;
  description?: string;
  icon?: React.ReactNode;
  variant?: EmptyStateVariant;
  action?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

function EmptyIllustration({ variant = 'generic' }: { variant?: EmptyStateVariant }) {
  return (
    <svg
      viewBox="0 0 180 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-36 h-28 mx-auto text-primary"
      aria-hidden="true"
    >
      <circle cx="90" cy="70" r="56" className="fill-slate-100 dark:fill-slate-800/80" />
      <circle cx="140" cy="34" r="7" className="fill-primary/20" />
      <circle cx="38" cy="96" r="5" className="fill-indigo-400/25" />

      {variant === 'students' || variant === 'teachers' ? (
        <>
          <rect x="44" y="40" width="92" height="66" rx="14" className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-700" strokeWidth="2" />
          <circle cx="90" cy="63" r="12" className="fill-primary/15 stroke-primary" strokeWidth="2" />
          <path d="M70 91C70 81.6112 78.9543 76 90 76C101.046 76 110 81.6112 110 91" className="stroke-primary" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="127" cy="46" r="10" className="fill-emerald-500/15 stroke-emerald-500" strokeWidth="1.8" />
          <path d="M123 46H131M127 42V50" className="stroke-emerald-600" strokeWidth="1.8" strokeLinecap="round" />
        </>
      ) : variant === 'fees' ? (
        <>
          <rect x="42" y="42" width="96" height="62" rx="14" className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-700" strokeWidth="2" />
          <rect x="54" y="55" width="72" height="10" rx="5" className="fill-primary/15" />
          <rect x="54" y="73" width="44" height="8" rx="4" className="fill-slate-200 dark:fill-slate-700" />
          <rect x="54" y="87" width="30" height="6" rx="3" className="fill-slate-100 dark:fill-slate-800" />
          <circle cx="122" cy="84" r="13" className="fill-emerald-500/15 stroke-emerald-500" strokeWidth="2" />
          <path d="M117 84L120.5 87.5L127.5 80.5" className="stroke-emerald-600" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : variant === 'search' ? (
        <>
          <rect x="40" y="38" width="84" height="66" rx="14" className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-700" strokeWidth="2" />
          <rect x="52" y="52" width="42" height="7" rx="3.5" className="fill-slate-200 dark:fill-slate-700" />
          <rect x="52" y="66" width="56" height="7" rx="3.5" className="fill-slate-100 dark:fill-slate-800" />
          <circle cx="116" cy="84" r="18" className="fill-white dark:fill-slate-900 stroke-primary" strokeWidth="2.5" />
          <path d="M129 97L140 108" className="stroke-primary" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : (
        <>
          <rect x="44" y="38" width="92" height="68" rx="14" className="fill-white dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-700" strokeWidth="2" />
          <path d="M44 76H70L76 84H104L110 76H136" className="stroke-primary/70" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="64" y="52" width="52" height="7" rx="3.5" className="fill-primary/20" />
          <rect x="72" y="64" width="36" height="6" rx="3" className="fill-slate-200 dark:fill-slate-700" />
        </>
      )}
    </svg>
  );
}

export default function EmptyState({
  title = 'Koi record nahi mila',
  message,
  description,
  icon,
  variant = 'generic',
  action,
  actionLabel,
  onAction,
  className = '',
}: EmptyStateProps) {
  const displayMessage = description || message || 'Abhi yahan dikhane ke liye koi data uplabdh nahi hai.';

  return (
    <div className={`text-center py-12 px-6 flex flex-col items-center justify-center ${className}`}>
      <div className="mb-4 flex justify-center">
        {icon || <EmptyIllustration variant={variant} />}
      </div>
      {title && (
        <h3 className="text-base font-bold text-slate-800 dark:text-white tracking-tight mb-1.5">
          {title}
        </h3>
      )}
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-5 leading-relaxed">
        {displayMessage}
      </p>
      {action ? (
        <div>{action}</div>
      ) : actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold shadow-md shadow-primary/20 hover:bg-primary/90 active:scale-95 transition-all"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export { EmptyIllustration };
