import React from 'react';
import { Award, Clock, School } from 'lucide-react';
import { format } from 'date-fns';

interface StudentAcademicTabProps {
  student: any;
}

export default function StudentAcademicTab({ student }: StudentAcademicTabProps) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-10 lg:p-12 shadow-sm space-y-12">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-2xl bg-sky-500/10 text-sky-500">
          <School size={24} />
        </div>
        <div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Academic Details</h3>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Class and Enrollment</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="p-8 rounded-[2rem] bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 space-y-6">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-white dark:bg-slate-900 flex items-center justify-center text-primary shadow-sm">
              <Award size={16} />
            </div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Enrollment</span>
          </div>
          <div className="space-y-1">
            <p className="text-2xl font-black text-slate-900 dark:text-white">{student?.class?.name || 'Class not assigned'}</p>
            <p className="text-xs font-bold text-slate-400 italic">Confirmed class placement.</p>
          </div>
        </div>

        <div className="p-8 rounded-[2rem] bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 space-y-6">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-white dark:bg-slate-900 flex items-center justify-center text-sky-500 shadow-sm">
              <Clock size={16} />
            </div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Registration Date</span>
          </div>
          <div className="space-y-1">
            <p className="text-2xl font-black text-slate-900 dark:text-white">
              {student?.createdAt ? format(new Date(student.createdAt), 'MMMM d, yyyy') : 'Unknown'}
            </p>
            <p className="text-xs font-bold text-slate-400 italic">Date student was added.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
