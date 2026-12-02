import React from 'react';
import { Users } from 'lucide-react';

interface StudentParentTabProps {
  parents?: any[];
}

export default function StudentParentTab({ parents }: StudentParentTabProps) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-10 lg:p-12 shadow-sm space-y-12">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-500">
          <Users size={24} />
        </div>
        <div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Parent Information</h3>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Family Contact Details</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {parents && parents.length > 0 ? (
          parents.map((parent: any) => (
            <div key={parent.id} className="p-8 rounded-[2rem] bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 space-y-6">
              <div className="flex items-center gap-4">
                <div className="size-14 rounded-2xl bg-indigo-500 text-white flex items-center justify-center font-black text-lg">
                  {parent.user?.firstName?.[0]}{parent.user?.lastName?.[0]}
                </div>
                <div>
                  <p className="text-lg font-black text-slate-900 dark:text-white">{parent.user?.firstName} {parent.user?.lastName}</p>
                  <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Primary Parent</p>
                </div>
              </div>
              <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Father&apos;s Name</span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">{parent.fatherName || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Mother&apos;s Name</span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">{parent.motherName || 'N/A'}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Email</span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{parent.user?.email}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mobile (Primary)</span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{parent.user?.phone || 'N/A'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mobile (Secondary)</span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{parent.secondaryPhone || 'N/A'}</span>
                </div>
                <div className="pt-2">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Permanent Address</span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white leading-relaxed">{parent.address || 'N/A'}</span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-2 p-16 text-center border-4 border-dashed border-slate-100 dark:border-slate-800 rounded-[3rem] space-y-4">
            <Users size={48} className="mx-auto text-slate-200" />
            <div className="space-y-1">
              <p className="text-sm font-black text-slate-800 dark:text-slate-200">No Parent Linked</p>
              <p className="text-xs font-bold text-slate-400 italic">No parent record is currently associated with this student profile.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
