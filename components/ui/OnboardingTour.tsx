import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  HelpCircle,
  Sparkles,
  X,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import { USER_ROLES, UserRole } from '@/utils/role-config';

export interface TourStep {
  id: string;
  roles: UserRole[];
  title: string;
  description: string;
  hint: string;
  actionHref?: string;
  actionLabel?: string;
}

const ROLE_ALIASES: Record<string, UserRole> = {
  ADMIN: USER_ROLES.SCHOOL_ADMIN,
  SCHOOL_ADMIN: USER_ROLES.SCHOOL_ADMIN,
  TEACHER: USER_ROLES.TEACHER,
  PARENT: USER_ROLES.PARENT,
  STUDENT: USER_ROLES.STUDENT,
  SUPER_ADMIN: USER_ROLES.SUPER_ADMIN,
};

export function normalizeTourRole(role?: string | null): UserRole | null {
  if (!role || typeof role !== 'string') return null;
  const key = role.trim().toUpperCase().replace(/[\s-]+/g, '_');
  return ROLE_ALIASES[key] ?? null;
}

export function getTourStorageKey(role: UserRole): string {
  return `erp_onboarding_done_${role}`;
}

export const ALL_TOUR_STEPS: TourStep[] = [
  // SCHOOL_ADMIN
  {
    id: 'admin-students-import',
    roles: [USER_ROLES.SCHOOL_ADMIN],
    title: '1. Yahan se Student add karein',
    description:
      'Single student form ya 100+ students ko ek sath Excel/CSV se add karne ke liye Students section ya Bulk Import use karein.',
    hint: 'Students > Add Student ya Admin > Bulk Import',
    actionHref: '/admin/students/bulk-import',
    actionLabel: 'Bulk Import Dekhein',
  },
  {
    id: 'admin-dry-run',
    roles: [USER_ROLES.SCHOOL_ADMIN],
    title: '2. Dry-Run Preview se galtiyan sudharein',
    description:
      'Excel upload karne par system pehle rows validate karta hai (phone, duplicate email, date check). Sirf error wali rows UI par hi fix karke Confirm dabayein.',
    hint: 'Zero wrong data inside database',
  },
  {
    id: 'admin-sync-help',
    roles: [USER_ROLES.SCHOOL_ADMIN],
    title: '3. Attendance, Fees & Offline Sync',
    description:
      'Internet slow ya band hone par drafts har 5-10 seconds mein auto-save hote hain aur pending updates queue hokar net aate hi sync ho jate hain.',
    hint: 'Support & FAQ ke liye header ka Help (?) button dabayein',
    actionHref: '/help',
    actionLabel: 'Help Center Kholein',
  },

  // TEACHER
  {
    id: 'teacher-attendance',
    roles: [USER_ROLES.TEACHER],
    title: '1. Fast Daily Attendance Marking',
    description:
      'Apni assigned class aur section select karke ek click mein Present/Absent mark karein. Mobile phones par list automatically Card View mein dikhti hai.',
    hint: 'Teacher > Attendance',
    actionHref: '/teacher/attendance',
    actionLabel: 'Attendance Kholein',
  },
  {
    id: 'teacher-offline-sync',
    roles: [USER_ROLES.TEACHER],
    title: '2. Classroom Wi-Fi Drop Protection',
    description:
      'Agar attendance mark karte ya marks likhte waqt internet chala jaye, toh aapka work auto-save aur offline queue ho jata hai.',
    hint: 'Internet wapas aate hi background sync automatic chalega',
  },
  {
    id: 'teacher-grades-help',
    roles: [USER_ROLES.TEACHER],
    title: '3. Exam Marks & Homework Management',
    description:
      'Marks Entry page se poore class ke marks ek screen par enter karein. Help ya feedback ke liye Help Center hamesha available hai.',
    hint: 'Teacher > Marks Entry',
    actionHref: '/teacher/grades',
    actionLabel: 'Marks Entry Kholein',
  },

  // PARENT
  {
    id: 'parent-attendance',
    roles: [USER_ROLES.PARENT],
    title: '1. Bacche ki Attendance & Results',
    description:
      'Apne linked bacchon ki daily attendance, exam marksheets aur announcements ek hi dashboard se real-time dekhein.',
    hint: 'Parent > Attendance',
    actionHref: '/parent/attendance',
    actionLabel: 'Attendance Dekhein',
  },
  {
    id: 'parent-fees',
    roles: [USER_ROLES.PARENT],
    title: '2. Fee Ledger & Instant Receipts',
    description:
      'Mobile par fee history clear card view mein dikhti hai aur receipts direct download ki ja sakti hain.',
    hint: 'Parent > Fees & Payments',
    actionHref: '/parent/fees',
    actionLabel: 'Fee Ledger Kholein',
  },
  {
    id: 'parent-privacy-help',
    roles: [USER_ROLES.PARENT],
    title: '3. Help, Support & Privacy',
    description:
      'Aapka contact aur KYC data AES-256 encrypted rehta hai. Kisi bhi sawal ke liye WhatsApp Support ya Help Center use karein.',
    hint: 'Header Help (?) button ya Floating Support button',
    actionHref: '/help',
    actionLabel: 'Help Center',
  },

  // STUDENT
  {
    id: 'student-portal',
    roles: [USER_ROLES.STUDENT],
    title: '1. Aapka Personal Study Portal',
    description:
      'Apni daily attendance, timetable, homework aur exam results yahan ek jagah par track karein.',
    hint: 'Student > Homework',
    actionHref: '/student/homework',
    actionLabel: 'Homework Dekhein',
  },
  {
    id: 'student-notices-help',
    roles: [USER_ROLES.STUDENT],
    title: '2. Fee Status aur Help Center',
    description:
      'School announcements aur pending fee status mobile-friendly view mein kabhi bhi dekhein.',
    hint: 'Support ya Feedback bhejne ke liye Help Center use karein',
    actionHref: '/help',
    actionLabel: 'Help & FAQ',
  },

  // SUPER_ADMIN
  {
    id: 'superadmin-overview',
    roles: [USER_ROLES.SUPER_ADMIN],
    title: '1. Multi-School Platform Control',
    description:
      'Sabhi onboarded schools, licenses, activity audits aur system diagnostics (/health) ko monitor aur manage karein.',
    hint: 'Super Admin > School Registry',
    actionHref: '/super-admin/schools',
    actionLabel: 'Schools Dekhein',
  },
  {
    id: 'superadmin-security',
    roles: [USER_ROLES.SUPER_ADMIN],
    title: '2. Security & Monitoring Ready',
    description:
      'Slow database queries (>1s), login rate limits aur structured JSON logs System Health console mein track hote hain.',
    hint: 'Super Admin > System Health',
    actionHref: '/super-admin/system-logs',
    actionLabel: 'System Health Kholein',
  },
];

export const TOUR_REPLAY_EVENT = 'erp-open-onboarding-tour';

interface OnboardingTourProps {
  userRole?: string | null;
  role?: string | null;
  userName?: string | null;
  autoStart?: boolean;
}

export function getTourStepsForRole(userRole?: string | null): TourStep[] {
  const normalizedRole = normalizeTourRole(userRole);
  if (!normalizedRole) return [];
  return ALL_TOUR_STEPS.filter((step) => step.roles.includes(normalizedRole));
}

function readTourCompleted(storageKey: string): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return Boolean(window.localStorage.getItem(storageKey));
  } catch {
    return true;
  }
}

export default function OnboardingTour({
  userRole,
  role,
  userName,
  autoStart = true,
}: OnboardingTourProps) {
  const normalizedRole = useMemo(
    () => normalizeTourRole(userRole ?? role),
    [userRole, role]
  );
  const storageKey = normalizedRole ? getTourStorageKey(normalizedRole) : null;

  const [hasCheckedStorage, setHasCheckedStorage] = useState(false);
  const [visible, setVisible] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const autoShowTimerRef = useRef<number | null>(null);

  const steps = useMemo(
    () => (normalizedRole ? getTourStepsForRole(normalizedRole) : []),
    [normalizedRole]
  );
  const currentStep = steps[stepIdx] || steps[0];

  useEffect(() => {
    if (autoShowTimerRef.current !== null) {
      window.clearTimeout(autoShowTimerRef.current);
      autoShowTimerRef.current = null;
    }

    setStepIdx(0);
    setVisible(false);

    if (typeof window === 'undefined' || !storageKey || steps.length === 0) {
      setHasCheckedStorage(false);
      return;
    }

    const alreadyCompleted = readTourCompleted(storageKey);
    setHasCheckedStorage(true);

    if (!alreadyCompleted && autoStart) {
      autoShowTimerRef.current = window.setTimeout(() => {
        if (!readTourCompleted(storageKey)) {
          setVisible(true);
        }
      }, 600);
    }

    return () => {
      if (autoShowTimerRef.current !== null) {
        window.clearTimeout(autoShowTimerRef.current);
        autoShowTimerRef.current = null;
      }
    };
  }, [storageKey, steps.length, autoStart]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleReplay = () => {
      if (steps.length === 0) return;
      if (autoShowTimerRef.current !== null) {
        window.clearTimeout(autoShowTimerRef.current);
        autoShowTimerRef.current = null;
      }
      setHasCheckedStorage(true);
      setStepIdx(0);
      setVisible(true);
    };
    window.addEventListener(TOUR_REPLAY_EVENT, handleReplay);
    return () => window.removeEventListener(TOUR_REPLAY_EVENT, handleReplay);
  }, [steps.length]);

  const dismissTour = useCallback(
    (markCompleted = true) => {
      if (autoShowTimerRef.current !== null) {
        window.clearTimeout(autoShowTimerRef.current);
        autoShowTimerRef.current = null;
      }
      if (markCompleted && storageKey && typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(storageKey, new Date().toISOString());
        } catch {
          // Ignore storage quota/restriction errors
        }
      }
      setVisible(false);
    },
    [storageKey]
  );

  useEffect(() => {
    if (!visible || typeof window === 'undefined') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dismissTour(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visible, dismissTour]);

  if (!hasCheckedStorage || !visible || !currentStep) return null;

  const isLast = stepIdx === steps.length - 1;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Quick Guided Walkthrough"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-indigo-600 to-sky-600 px-6 py-4 text-white dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Compass className="h-5 w-5" />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-100">
                Quick Guided Tour • Step {stepIdx + 1} of {steps.length}
              </p>
              <h2 className="text-base font-bold">
                Namaste{userName ? `, ${userName}` : ''}! Portal Guide
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => dismissTour(true)}
            aria-label="Close onboarding tour"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-white/80 hover:bg-white/15 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div className="flex items-center gap-1.5">
            {steps.map((step, idx) => (
              <div
                key={step.id}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  idx <= stepIdx ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              />
            ))}
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500 shrink-0" />
              {currentStep.title}
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {currentStep.description}
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-xs font-medium text-indigo-800 dark:border-indigo-900/50 dark:bg-indigo-950/40 dark:text-indigo-200">
            <HelpCircle className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
            <span>{currentStep.hint}</span>
          </div>

          {currentStep.actionHref && (
            <div>
              <Link
                href={currentStep.actionHref}
                onClick={() => dismissTour(true)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                {currentStep.actionLabel || 'Go there now'}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-950/60">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => dismissTour(true)}
          >
            Skip Tour
          </Button>

          <div className="flex items-center gap-2">
            {stepIdx > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              >
                <ArrowLeft className="mr-1 h-4 w-4" />
                Back
              </Button>
            )}
            {isLast ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => dismissTour(true)}
              >
                <CheckCircle2 className="mr-1.5 h-4 w-4" />
                Got It, Start!
              </Button>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
              >
                Next
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
