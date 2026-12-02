import React, { useCallback, useMemo, useRef, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Filter,
  Loader2,
  RefreshCw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Button from '@/components/ui/Button';
import ResponsiveDataView from '@/components/ui/ResponsiveTable';
import DraftStatusBanner from '@/components/ui/DraftStatusBanner';
import { InfoTooltip } from '@/components/ui/Tooltip';
import { useConfirm } from '@/contexts/ConfirmContext';
import { useAutoSaveDraft } from '@/hooks/useAutoSaveDraft';
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges';
import {
  BulkDryRunResponse,
  BulkDryRunRow,
  BulkImportEntity,
  bulkImportService,
} from '@/services/bulk-import.service';

interface BulkImportManagerProps {
  defaultEntity: BulkImportEntity;
}

const STUDENT_COLUMNS = [
  { key: 'firstName', label: 'First Name', placeholder: 'Aarav', required: true },
  { key: 'lastName', label: 'Last Name', placeholder: 'Sharma', required: true },
  { key: 'email', label: 'Email', placeholder: 'student@school.edu', required: true },
  { key: 'phone', label: 'Phone (10 digits)', placeholder: '9876543210' },
  { key: 'rollNumber', label: 'Roll No', placeholder: '101', required: true },
  { key: 'gender', label: 'Gender', placeholder: 'MALE/FEMALE' },
  { key: 'dob', label: 'DOB (YYYY-MM-DD)', placeholder: '2012-05-14', required: true },
  { key: 'admissionDate', label: 'Admission Date', placeholder: '2026-04-01' },
  { key: 'className', label: 'Class', placeholder: 'Class 10th', required: true },
  { key: 'sectionName', label: 'Section', placeholder: 'A' },
];

const TEACHER_COLUMNS = [
  { key: 'firstName', label: 'First Name', placeholder: 'Ananya', required: true },
  { key: 'lastName', label: 'Last Name', placeholder: 'Verma', required: true },
  { key: 'email', label: 'Email', placeholder: 'teacher@school.edu', required: true },
  { key: 'phone', label: 'Phone (10 digits)', placeholder: '9876543210' },
  { key: 'qualification', label: 'Qualification', placeholder: 'M.Sc, B.Ed', required: true },
  { key: 'experience', label: 'Exp (Years)', placeholder: '5', required: true },
];

const MAX_SPREADSHEET_BYTES = 5 * 1024 * 1024;

export default function BulkImportManager({ defaultEntity }: BulkImportManagerProps) {
  const router = useRouter();
  const confirm = useConfirm();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [entity, setEntity] = useState<BulkImportEntity>(defaultEntity);
  const [fileName, setFileName] = useState<string>('');
  const [preview, setPreview] = useState<BulkDryRunResponse | null>(null);
  const [rows, setRows] = useState<BulkDryRunRow[]>([]);
  const [filterTab, setFilterTab] = useState<'ALL' | 'ERROR' | 'VALID'>('ALL');
  const [dirtyEdits, setDirtyEdits] = useState(false);

  const [parsing, setParsing] = useState(false);
  const [revalidating, setRevalidating] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [downloadingTemplate, setDownloadingTemplate] = useState(false);

  const columns = entity === 'students' ? STUDENT_COLUMNS : TEACHER_COLUMNS;
  const backHref = entity === 'students' ? '/admin/students' : '/admin/teachers';

  const { allowNextNavigation } = useUnsavedChanges(
    Boolean(rows.length > 0 && dirtyEdits),
    'Aapke bulk import corrections abhi database mein save nahi hue hain. Kya aap page chhodna chahte hain?',
  );

  const draft = useAutoSaveDraft<{ fileName: string; rows: BulkDryRunRow[] }>({
    draftKey: `bulk-import:${entity}`,
    data: { fileName, rows },
    enabled: rows.length > 0,
    intervalMs: 5000,
    isEmpty: (d) => !d.rows || d.rows.length === 0,
  });

  const handleRestoreDraft = useCallback(async () => {
    const restored = draft.consumeDraft();
    if (!restored || restored.rows.length === 0) return;
    setFileName(restored.fileName || 'Restored Draft');
    setRows(restored.rows);
    setDirtyEdits(true);
    try {
      const checked = await bulkImportService.validateRows(
        entity,
        restored.rows.map((r) => ({ rowNumber: r.rowNumber, data: r.data })),
      );
      setPreview(checked);
      setRows(checked.rows);
      toast.success('Bulk import draft restore aur re-validate ho gaya!');
    } catch {
      toast.success('Draft rows restore kar di gayi hain.');
    }
  }, [draft, entity]);

  const summary = useMemo(() => {
    const validCount = rows.filter((r) => r.status === 'valid').length;
    const errorRows = rows.filter((r) => r.status === 'error');
    const sampleErrors = errorRows
      .slice(0, 5)
      .map((r) => `Row ${r.rowNumber}: ${r.errors[0]?.message || 'Invalid data'}`);
    const headline =
      errorRows.length > 0
        ? `${validCount} rows valid hain, ${errorRows.length} rows mein error hai (${sampleErrors.join(', ')})`
        : preview?.summary.headline ||
          `Sabhi ${validCount} rows valid hain! Confirm & Save karne ke liye ready hai.`;
    return {
      total: rows.length,
      validCount,
      errorCount: errorRows.length,
      headline,
      sampleErrors,
    };
  }, [rows, preview]);

  const filteredRows = useMemo(() => {
    if (filterTab === 'ERROR') return rows.filter((r) => r.status === 'error');
    if (filterTab === 'VALID') return rows.filter((r) => r.status === 'valid');
    return rows;
  }, [rows, filterTab]);

  const handleDownloadTemplate = async () => {
    setDownloadingTemplate(true);
    try {
      await bulkImportService.downloadTemplate(entity);
      toast.success(`${entity === 'students' ? 'Students' : 'Teachers'} sample CSV template download ho gaya.`);
    } catch (err: any) {
      toast.error(err?.message || 'Template download fail ho gaya.');
    } finally {
      setDownloadingTemplate(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.csv') && !lower.endsWith('.xlsx')) {
      toast.error('Sirf .xlsx (Excel) ya .csv file upload karein.');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_SPREADSHEET_BYTES) {
      toast.error('File size 5MB se kam hona chahiye.');
      e.target.value = '';
      return;
    }

    setParsing(true);
    try {
      const result = await bulkImportService.dryRunUpload(entity, file);
      setFileName(file.name);
      setPreview(result);
      setRows(result.rows);
      setDirtyEdits(false);
      setFilterTab(result.summary.errorCount > 0 ? 'ERROR' : 'ALL');
      if (result.summary.errorCount > 0) {
        toast.error(result.summary.headline);
      } else {
        toast.success(result.summary.headline);
      }
    } catch (err: any) {
      toast.error(err?.message || 'Spreadsheet parse karne mein error aaya.');
    } finally {
      setParsing(false);
      e.target.value = '';
    }
  };

  const handleCellEdit = useCallback(
    (rowNumber: number, field: string, value: string) => {
      setDirtyEdits(true);
      setRows((prev) =>
        prev.map((row) => {
          if (row.rowNumber !== rowNumber) return row;
          return {
            ...row,
            data: {
              ...row.data,
              [field]: value,
            },
          };
        }),
      );
    },
    [],
  );

  const handleRevalidate = async (): Promise<BulkDryRunResponse | null> => {
    if (rows.length === 0) return null;
    setRevalidating(true);
    try {
      const res = await bulkImportService.validateRows(
        entity,
        rows.map((r) => ({ rowNumber: r.rowNumber, data: r.data })),
      );
      setPreview(res);
      setRows(res.rows);
      if (res.summary.errorCount === 0) {
        setFilterTab('ALL');
        toast.success('Sabhi rows ab valid hain! Ab aap Confirm & Save kar sakte hain.');
      } else {
        setFilterTab('ERROR');
        toast.error(res.summary.headline);
      }
      return res;
    } catch (err: any) {
      toast.error(err?.message || 'Re-validation fail ho gayi.');
      return null;
    } finally {
      setRevalidating(false);
    }
  };

  const handleCommit = async () => {
    if (rows.length === 0) return;

    // Always re-validate latest inline edits before commit
    const checked = await handleRevalidate();
    if (!checked) return;

    let skipInvalid = false;
    if (checked.summary.errorCount > 0) {
      if (checked.summary.validCount === 0) {
        toast.error('Koi bhi valid row nahi hai. Kripya errors fix karein.');
        return;
      }
      const proceedPartial = await confirm({
        title: 'Kya aap sure hain?',
        message: `${checked.summary.errorCount} rows mein abhi bhi error hai. Kya aap unhe chhodkar sirf ${checked.summary.validCount} valid rows ko save karna chahte hain?`,
        confirmLabel: `Haan, ${checked.summary.validCount} Valid Rows Save Karein`,
        cancelLabel: 'Rukein, Errors Fix Karein',
        variant: 'warning',
      });
      if (!proceedPartial) return;
      skipInvalid = true;
    } else {
      const confirmAll = await confirm({
        title: 'Confirm & Save Bulk Import',
        message: `Kya aap sabhi ${checked.summary.validCount} valid ${entity} records database mein save karna chahte hain?`,
        confirmLabel: 'Haan, Confirm & Save',
        cancelLabel: 'Cancel',
        variant: 'info',
      });
      if (!confirmAll) return;
    }

    setCommitting(true);
    try {
      const res = await bulkImportService.commitImport(
        entity,
        checked.rows.map((r) => ({ rowNumber: r.rowNumber, data: r.data })),
        skipInvalid,
      );
      draft.clearDraft();
      setDirtyEdits(false);
      allowNextNavigation();
      toast.success(res.message);
      router.push(backHref);
    } catch (err: any) {
      toast.error(err?.message || 'Bulk import save karne mein dikkat aayi.');
    } finally {
      setCommitting(false);
    }
  };

  const handleReset = async () => {
    if (rows.length > 0) {
      const ok = await confirm({
        title: 'Kya aap sure hain?',
        message: 'Current preview aur edited rows clear ho jayengi. Kya aap naya file upload karna chahte hain?',
        confirmLabel: 'Haan, Reset Karein',
        cancelLabel: 'Cancel',
        variant: 'warning',
      });
      if (!ok) return;
    }
    setPreview(null);
    setRows([]);
    setFileName('');
    setDirtyEdits(false);
    draft.clearDraft();
  };

  const getFieldError = (row: BulkDryRunRow, field: string): string | null => {
    const match = row.errors.find((e) => e.field === field);
    return match ? match.message : null;
  };

  return (
    <>
      <Head>
        <title>
          Bulk Import ({entity === 'students' ? 'Students' : 'Teachers'}) - EduCore
        </title>
      </Head>

      <div className="space-y-6 pb-16">
        {/* Header + Navigation */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <Link
              href={backHref}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-primary transition-colors mb-1"
            >
              <ArrowLeft size={14} />
              Back to {entity === 'students' ? 'Students' : 'Teachers'} List
            </Link>
            <div className="flex items-center gap-2 text-primary">
              <FileSpreadsheet size={18} />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">
                Excel / CSV Dry-Run Importer
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              Bulk Import {entity === 'students' ? 'Students' : 'Teachers'}
              <InfoTooltip text="Excel/CSV file upload karne par pehle Dry-Run check chalega. Galti wali rows yahin fix karke Confirm & Save karein." />
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              Pehle dry-run preview mein errors dekhein, yahin UI mein fix karein, phir Confirm &amp; Save dabaye.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1">
              <button
                type="button"
                onClick={() => {
                  if (entity !== 'students') {
                    setEntity('students');
                    setPreview(null);
                    setRows([]);
                  }
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all ${
                  entity === 'students'
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                Students
              </button>
              <button
                type="button"
                onClick={() => {
                  if (entity !== 'teachers') {
                    setEntity('teachers');
                    setPreview(null);
                    setRows([]);
                  }
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all ${
                  entity === 'teachers'
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                Teachers
              </button>
            </div>

            <Button
              type="button"
              variant="secondary"
              disabled={downloadingTemplate}
              onClick={handleDownloadTemplate}
              className="rounded-xl px-4 py-2.5 text-xs font-black gap-2"
            >
              <Download size={15} />
              {downloadingTemplate ? 'Downloading...' : 'Sample CSV Template'}
            </Button>
          </div>
        </div>

        <DraftStatusBanner
          hasSavedDraft={draft.hasSavedDraft && rows.length === 0}
          draftSavedAt={draft.draftSavedAt}
          lastSavedAt={draft.lastSavedAt}
          onRestore={handleRestoreDraft}
          onDiscard={draft.clearDraft}
          label="Purane bulk import session ka unsaved draft mila"
        />

        {/* Upload Dropzone */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            onChange={handleFileSelect}
            className="hidden"
          />

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-6 bg-slate-50/60 dark:bg-slate-800/30">
            <div className="flex items-start gap-4">
              <div className="size-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Upload size={22} />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  {fileName ? `Loaded: ${fileName}` : 'Upload Excel (.xlsx) or CSV (.csv) File'}
                </h2>
                <p className="text-xs text-slate-500">
                  Dry Run mode: Upload karne par data direct save nahi hoga — pehle sabhi rows validate hongi (Max 5MB).
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {rows.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleReset}
                  className="text-rose-600 hover:bg-rose-50 rounded-xl px-4 py-2.5 text-xs font-bold gap-1.5"
                >
                  <Trash2 size={14} />
                  Clear
                </Button>
              )}
              <Button
                type="button"
                disabled={parsing}
                onClick={() => fileInputRef.current?.click()}
                className="bg-primary hover:bg-primary/90 text-white rounded-xl px-5 py-2.5 text-xs font-black gap-2 shadow-lg shadow-primary/20"
              >
                {parsing ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                {parsing ? 'Parsing & Dry Run...' : rows.length > 0 ? 'Upload New File' : 'Select Spreadsheet'}
              </Button>
            </div>
          </div>
        </div>

        {/* Dry Run Preview & Inline Error Editor */}
        {rows.length > 0 && (
          <div className="space-y-5">
            {/* Summary Headline Banner */}
            <div
              className={`rounded-3xl border p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                summary.errorCount > 0
                  ? 'bg-rose-50/80 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800/40'
                  : 'bg-emerald-50/80 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/40'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`size-10 rounded-xl flex items-center justify-center shrink-0 ${
                    summary.errorCount > 0
                      ? 'bg-rose-500 text-white'
                      : 'bg-emerald-500 text-white'
                  }`}
                >
                  {summary.errorCount > 0 ? <AlertCircle size={20} /> : <CheckCircle2 size={20} />}
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-black text-slate-900 dark:text-white">
                    Dry Run Preview: {summary.headline}
                  </p>
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    Total {summary.total} rows • {summary.validCount} Valid • {summary.errorCount} Error(s)
                    {dirtyEdits ? ' • Unsaved inline edits pending re-check' : ''}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={revalidating || committing}
                  onClick={handleRevalidate}
                  className="rounded-xl px-4 py-2.5 text-xs font-black gap-2"
                >
                  <RefreshCw size={14} className={revalidating ? 'animate-spin' : ''} />
                  {revalidating ? 'Validating...' : 'Re-Validate Changes'}
                </Button>
                <Button
                  type="button"
                  disabled={committing || revalidating}
                  onClick={handleCommit}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-5 py-2.5 text-xs font-black gap-2 shadow-lg shadow-emerald-600/20"
                >
                  {committing ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                  {committing ? 'Importing...' : 'Confirm & Save'}
                </Button>
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-400 mr-1">
                <Filter size={13} /> View:
              </span>
              {(['ALL', 'ERROR', 'VALID'] as const).map((tab) => {
                const count =
                  tab === 'ALL'
                    ? summary.total
                    : tab === 'ERROR'
                    ? summary.errorCount
                    : summary.validCount;
                const label =
                  tab === 'ALL'
                    ? `All Rows (${count})`
                    : tab === 'ERROR'
                    ? `Errors Only (${count})`
                    : `Valid Rows (${count})`;

                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilterTab(tab)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all ${
                      filterTab === tab
                        ? tab === 'ERROR'
                          ? 'bg-rose-600 text-white shadow-sm'
                          : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Responsive Preview & Inline Editor (Mobile Cards + Tablet Sticky 1st/Last Columns) */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <ResponsiveDataView
                items={filteredRows}
                className="p-4 md:p-0"
                emptyTitle="Is filter mein koi row nahi hai"
                keyExtractor={(r) => r.rowNumber}
                renderMobileCard={(row) => (
                  <div
                    className={`rounded-2xl border p-4 space-y-3 ${
                      row.status === 'error'
                        ? 'border-rose-300 dark:border-rose-800 bg-rose-50/40 dark:bg-rose-950/10'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-xs font-black text-slate-900 dark:text-white">
                        Row #{row.rowNumber} • {row.data.firstName} {row.data.lastName}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          row.status === 'error'
                            ? 'bg-rose-500/15 text-rose-600'
                            : 'bg-emerald-500/15 text-emerald-600'
                        }`}
                      >
                        {row.status === 'error' ? `${row.errors.length} Error(s)` : 'Valid'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5">
                      {columns.map((col) => {
                        const errMsg = getFieldError(row, col.key);
                        return (
                          <div key={col.key} className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              {col.label}
                            </label>
                            <input
                              type="text"
                              value={row.data[col.key] ?? ''}
                              placeholder={col.placeholder}
                              onChange={(e) =>
                                handleCellEdit(row.rowNumber, col.key, e.target.value)
                              }
                              className={`w-full rounded-xl px-3 py-2 text-xs font-semibold outline-none border ${
                                errMsg
                                  ? 'border-rose-400 bg-rose-50 dark:bg-rose-950/30 text-rose-900 dark:text-rose-200'
                                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white'
                              }`}
                            />
                            {errMsg && (
                              <p className="text-[10px] font-bold text-rose-600">{errMsg}</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              >
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[10px] font-black text-slate-500 uppercase tracking-wider">
                      <th className="px-4 py-3.5 whitespace-nowrap">Row #</th>
                      {columns.map((col) => (
                        <th key={col.key} className="px-3 py-3.5 whitespace-nowrap min-w-[140px]">
                          {col.label}
                        </th>
                      ))}
                      <th className="px-4 py-3.5 text-right whitespace-nowrap">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredRows.map((row) => (
                      <tr
                        key={row.rowNumber}
                        className={
                          row.status === 'error'
                            ? 'bg-rose-50/30 dark:bg-rose-950/10'
                            : 'hover:bg-slate-50/50 dark:hover:bg-slate-800/30'
                        }
                      >
                        <td className="px-4 py-3 font-black text-slate-700 dark:text-slate-200 whitespace-nowrap">
                          Row {row.rowNumber}
                        </td>

                        {columns.map((col) => {
                          const errMsg = getFieldError(row, col.key);
                          return (
                            <td key={col.key} className="px-2.5 py-2.5 align-top">
                              <input
                                type="text"
                                value={row.data[col.key] ?? ''}
                                placeholder={col.placeholder}
                                onChange={(e) =>
                                  handleCellEdit(row.rowNumber, col.key, e.target.value)
                                }
                                className={`w-full min-w-[130px] rounded-lg px-2.5 py-1.5 text-xs font-semibold outline-none border transition-colors ${
                                  errMsg
                                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 focus:ring-2 focus:ring-rose-400/30'
                                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:border-primary'
                                }`}
                              />
                              {errMsg && (
                                <p className="mt-1 text-[10px] font-bold text-rose-600 leading-tight">
                                  {errMsg}
                                </p>
                              )}
                            </td>
                          );
                        })}

                        <td className="px-4 py-3 text-right align-top whitespace-nowrap">
                          {row.status === 'error' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black bg-rose-500/15 text-rose-600">
                              <AlertCircle size={12} />
                              {row.errors.length} Error
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-600">
                              <CheckCircle2 size={12} />
                              Valid
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </ResponsiveDataView>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
