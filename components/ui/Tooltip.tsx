import React, { ReactNode, useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface TooltipProps {
  content: string;
  children: ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

export default function Tooltip({
  content,
  children,
  position = 'top',
  className = '',
}: TooltipProps) {
  const [open, setOpen] = useState(false);

  const posClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  }[position];

  return (
    <span
      className={`relative inline-flex items-center ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      {open && content && (
        <span
          role="tooltip"
          className={`pointer-events-none absolute z-50 w-56 max-w-xs rounded-xl bg-slate-900 px-3 py-2 text-[11px] font-medium leading-relaxed text-slate-100 shadow-xl ring-1 ring-slate-700/60 dark:bg-slate-800 ${posClasses}`}
        >
          {content}
        </span>
      )}
    </span>
  );
}

interface InfoTooltipProps {
  text: string;
  label?: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

export function InfoTooltip({
  text,
  label = 'More info',
  position = 'top',
}: InfoTooltipProps) {
  return (
    <Tooltip content={text} position={position}>
      <button
        type="button"
        aria-label={label}
        className="inline-flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:hover:bg-slate-800 transition-colors"
      >
        <HelpCircle size={14} />
      </button>
    </Tooltip>
  );
}
