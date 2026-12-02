import React from 'react';
import { AlertCircle } from 'lucide-react';

export default function StudentLedgerTab() {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-10 lg:p-12 shadow-sm flex flex-col items-center justify-center min-h-[400px]">
      <div className="h-20 w-20 rounded-[2rem] bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mb-6">
        <AlertCircle size={40} />
      </div>
      <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2 uppercase tracking-widest">Locked</h3>
      <p className="text-slate-500 dark:text-slate-400 text-center max-w-xs font-medium italic">
        Information for the Fees section is currently being updated.
      </p>
    </div>
  );
}
