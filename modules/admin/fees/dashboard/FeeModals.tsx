import React from 'react';
import { format } from 'date-fns';
import { Building2, Check, Printer, X } from 'lucide-react';
import Button from '@/components/ui/Button';

export function FeeReceiptModal({
  selectedReceipt,
  onClose,
  onPrint,
}: {
  selectedReceipt: any;
  onClose: () => void;
  onPrint: () => void;
}) {
  if (!selectedReceipt) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-2xl max-w-xl w-full overflow-hidden p-8 space-y-6 animate-in zoom-in-95">
        <div className="flex justify-between items-start pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
              <Building2 size={20} />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight">
                Vidya Mandir Senior Secondary School
              </h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Official Fee Payment Receipt
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="size-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-slate-700"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400 font-bold uppercase text-[10px]">Receipt No:</span>
            <span className="font-mono font-black text-slate-900 dark:text-white">
              REC-2026-{(selectedReceipt.id || '000000').substring((selectedReceipt.id || '000000').length - 6).toUpperCase()}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400 font-bold uppercase text-[10px]">Student Name:</span>
            <span className="font-black text-slate-900 dark:text-white uppercase">
              {selectedReceipt.studentName}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400 font-bold uppercase text-[10px]">Class & Batch:</span>
            <span className="font-bold text-slate-700 dark:text-slate-300">
              {selectedReceipt.class}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400 font-bold uppercase text-[10px]">Payment Date:</span>
            <span className="font-bold text-slate-700 dark:text-slate-300">
              {selectedReceipt.date ? format(new Date(selectedReceipt.date), 'dd MMMM yyyy, hh:mm a') : 'N/A'}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400 font-bold uppercase text-[10px]">Payment Mode:</span>
            <span className="font-bold text-slate-700 dark:text-slate-300">
              Online / UPI Verified Transfer
            </span>
          </div>
        </div>

        <div className="space-y-2 border-t border-b border-slate-100 dark:border-slate-800 py-3.5">
          <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>Tuition Fee (Quarterly)</span>
            <span className="font-mono">₹{(selectedReceipt.amount * 0.7).toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>Smart Classroom & Laboratory Charges</span>
            <span className="font-mono">₹{(selectedReceipt.amount * 0.2).toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
            <span>Library, Sports & Co-Curricular</span>
            <span className="font-mono">₹{(selectedReceipt.amount * 0.1).toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between text-sm font-black text-slate-900 dark:text-white pt-2 border-t border-dashed border-slate-200 dark:border-slate-700">
            <span>Total Amount Settled:</span>
            <span className="text-primary font-mono font-black text-base">₹{Number(selectedReceipt.amount).toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-2">
          <Button
            variant="secondary"
            onClick={onPrint}
            className="rounded-xl px-5 py-2.5 h-auto text-xs font-black uppercase tracking-wider gap-2"
          >
            <Printer size={15} />
            <span>Print Receipt</span>
          </Button>

          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-black uppercase tracking-widest hover:opacity-90 transition-all"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export function RecordFeePaymentModal({
  isOpen,
  newPayment,
  setNewPayment,
  submittingPayment,
  onClose,
  onSubmit,
}: {
  isOpen: boolean;
  newPayment: any;
  setNewPayment: (val: any) => void;
  submittingPayment: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-2xl max-w-lg w-full overflow-hidden p-8 space-y-6 animate-in zoom-in-95">
        <div className="flex justify-between items-start pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
              Record Student Fee Payment
            </h3>
            <p className="text-xs text-slate-400">Log an incoming offline/online student fee collection.</p>
          </div>
          <button
            onClick={onClose}
            className="size-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-slate-700"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">
              Student Full Name *
            </label>
            <input
              type="text"
              required
              value={newPayment.studentName}
              onChange={(e) => setNewPayment({ ...newPayment, studentName: e.target.value })}
              placeholder="e.g. Aarav Sharma"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl py-3 px-5 text-sm font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-primary uppercase transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">
                Class & Grade
              </label>
              <select
                value={newPayment.className}
                onChange={(e) => setNewPayment({ ...newPayment, className: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl py-3 px-4 text-xs font-black uppercase text-slate-700 dark:text-slate-200 outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="Class 1st">Class 1st</option>
                <option value="Class 2nd">Class 2nd</option>
                <option value="Class 5th">Class 5th</option>
                <option value="Class 7th">Class 7th</option>
                <option value="Class 8th">Class 8th</option>
                <option value="Class 9th">Class 9th</option>
                <option value="Class 10th">Class 10th</option>
                <option value="Class 11th">Class 11th</option>
                <option value="Class 12th">Class 12th</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">
                Amount (₹) *
              </label>
              <input
                type="number"
                required
                value={newPayment.amount}
                onChange={(e) => setNewPayment({ ...newPayment, amount: Number(e.target.value) })}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl py-3 px-4 text-sm font-black text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">
              Payment Mode
            </label>
            <select
              value={newPayment.paymentMethod}
              onChange={(e) => setNewPayment({ ...newPayment, paymentMethod: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl py-3 px-4 text-xs font-black uppercase text-slate-700 dark:text-slate-200 outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="UPI / Online Transfer">UPI / Online Transfer (PhonePe/GPay)</option>
              <option value="Bank NetBanking">Bank Transfer (NEFT / RTGS)</option>
              <option value="Cash Deposit">Cash Deposit at Counter</option>
              <option value="Cheque / DD">Cheque / Demand Draft</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">
              Remarks
            </label>
            <input
              type="text"
              value={newPayment.remarks}
              onChange={(e) => setNewPayment({ ...newPayment, remarks: e.target.value })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl py-3 px-4 text-xs font-medium text-slate-700 dark:text-slate-300 outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              className="rounded-xl px-5 py-2.5 h-auto text-xs font-black uppercase tracking-widest"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submittingPayment}
              className="bg-primary hover:bg-primary/90 text-white rounded-xl px-7 py-2.5 h-auto text-xs font-black uppercase tracking-widest gap-2 shadow-xl shadow-primary/20"
            >
              <Check size={16} />
              <span>Confirm Payment</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
