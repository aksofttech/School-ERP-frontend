import React from 'react';
import { Edit3, Plus, X } from 'lucide-react';

export interface PlanFormState {
  name: string;
  price: string;
  duration: string;
  description: string;
  isActive: boolean;
}

interface PlanFormModalProps {
  mode: 'create' | 'edit';
  editingPlanName?: string;
  formData: PlanFormState;
  submitting: boolean;
  onChange: (next: PlanFormState) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

export default function PlanFormModal({
  mode,
  editingPlanName,
  formData,
  submitting,
  onChange,
  onSubmit,
  onClose,
}: PlanFormModalProps) {
  const isEdit = mode === 'edit';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 lg:p-8 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 text-indigo-600 rounded-xl">
              {isEdit ? <Edit3 size={20} /> : <Plus size={20} />}
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {isEdit ? `Edit Plan: ${editingPlanName}` : 'Draft New Subscription Tier'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-xl"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {isEdit ? 'Plan Name *' : 'Plan Tier Name *'}
            </label>
            <input
              type="text"
              required
              placeholder={isEdit ? undefined : 'e.g. Premium Growth, Enterprise Plus'}
              value={formData.name}
              onChange={(e) => onChange({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Price (₹ INR) *
              </label>
              <input
                type="number"
                min="0"
                step="1"
                required
                placeholder={isEdit ? undefined : 'e.g. 4999 (0 for free)'}
                value={formData.price}
                onChange={(e) => onChange({ ...formData, price: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Duration (Months)
              </label>
              <select
                value={formData.duration}
                onChange={(e) => onChange({ ...formData, duration: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="1">1 Month (Monthly)</option>
                <option value="3">3 Months (Quarterly)</option>
                <option value="6">6 Months (Half-Yearly)</option>
                <option value="12">12 Months (Annually)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              placeholder={isEdit ? undefined : 'Brief summary of who this plan is for and key advantages...'}
              value={formData.description}
              onChange={(e) => onChange({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          {isEdit && (
            <div className="flex items-center gap-3 pt-2">
              <input
                type="checkbox"
                id="planActive"
                checked={formData.isActive}
                onChange={(e) => onChange({ ...formData, isActive: e.target.checked })}
                className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
              />
              <label htmlFor="planActive" className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Active for new school subscriptions
              </label>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/30 disabled:opacity-50"
            >
              {submitting
                ? (isEdit ? 'Saving...' : 'Creating...')
                : (isEdit ? 'Save Changes' : 'Create Subscription Tier')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
