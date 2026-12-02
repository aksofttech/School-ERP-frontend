import React from 'react';
import { Building2, Calendar, Mail, Phone, X } from 'lucide-react';

interface UserDetailsModalProps {
  user: any;
  getRoleBadge: (role: string) => string;
  getRoleLabel: (role: string) => string;
  onClose: () => void;
  onToggleStatus: (user: any) => void;
  onOpenResetPwd: (user: any) => void;
}

export default function UserDetailsModal({
  user,
  getRoleBadge,
  getRoleLabel,
  onClose,
  onToggleStatus,
  onOpenResetPwd,
}: UserDetailsModalProps) {
  if (!user) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Identity Details</h3>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl"
          >
            <X size={18} />
          </button>
        </div>

        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 text-indigo-600 border border-indigo-200 mx-auto flex items-center justify-center font-black text-2xl uppercase">
            {user.firstName?.charAt(0) || user.email?.charAt(0)}
          </div>
          <h4 className="text-lg font-bold text-slate-900 dark:text-white">
            {user.firstName} {user.lastName}
          </h4>
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${getRoleBadge(user.role)}`}>
            {getRoleLabel(user.role)}
          </span>
        </div>

        <div className="space-y-3 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl text-xs font-medium">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1.5"><Mail size={13} /> Email:</span>
            <span className="text-slate-900 dark:text-white font-mono">{user.email}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1.5"><Phone size={13} /> Phone:</span>
            <span className="text-slate-900 dark:text-white">{user.phone || 'Not recorded'}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1.5"><Building2 size={13} /> School:</span>
            <span className="text-slate-900 dark:text-white font-bold">{user.school?.name || 'Platform Core (No School)'}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1.5"><Calendar size={13} /> Created:</span>
            <span className="text-slate-900 dark:text-white">{new Date(user.createdAt).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Status:</span>
            <span className={`font-bold ${user.isActive ? 'text-emerald-600' : 'text-rose-600'}`}>
              {user.isActive ? 'Active Protocol' : 'Suspended / Deactivated'}
            </span>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => onToggleStatus(user)}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-colors ${
              user.isActive
                ? 'bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200'
                : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200'
            }`}
          >
            {user.isActive ? 'Deactivate Entity' : 'Activate Entity'}
          </button>
          <button
            onClick={() => {
              onOpenResetPwd(user);
              onClose();
            }}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200"
          >
            Reset Password
          </button>
        </div>
      </div>
    </div>
  );
}
