import React, { useMemo, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  ArrowLeft,
  ChevronRight,
  Home,
  Plus,
  Zap,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { getDashboardRoute } from '@/utils/role-config';
import { useNavigation, BreadcrumbItem, QuickActionItem } from '@/contexts/NavigationContext';

const SEGMENT_LABELS: Record<string, string> = {
  admin: 'Admin',
  teacher: 'Teacher',
  student: 'Student',
  parent: 'Parent',
  'super-admin': 'Super Admin',
  dashboard: 'Dashboard',
  students: 'Students',
  teachers: 'Teachers',
  parents: 'Parents',
  users: 'Users & Staff',
  classes: 'Classes',
  sections: 'Sections',
  subjects: 'Subjects',
  attendance: 'Attendance',
  timetable: 'Timetable',
  exams: 'Exams',
  grades: 'Marks Entry',
  marks: 'Marks Entry',
  'marks-entry': 'Marks Entry',
  results: 'Results',
  'report-card': 'Report Card',
  fees: 'Fees',
  collection: 'Fee Collection',
  assignment: 'Fee Assignment',
  assign: 'Assign Fees',
  payments: 'Payments',
  structure: 'Fee Structure',
  reports: 'Reports',
  payroll: 'Payroll',
  homework: 'Homework',
  assignments: 'Assignments',
  announcements: 'Announcements',
  notices: 'Notices',
  academic: 'Academic',
  calendar: 'Calendar',
  transport: 'Transport',
  vehicles: 'Vehicles',
  routes: 'Routes',
  'student-mapping': 'Student Mapping',
  documents: 'Documents',
  promotion: 'Student Promotion',
  settings: 'Settings',
  schools: 'Schools',
  plans: 'Plans',
  license: 'Licenses',
  security: 'Security Audit',
  'system-logs': 'System Health',
  audit: 'Audit Logs',
  add: 'Add New',
  create: 'Create New',
  edit: 'Edit',
  profile: 'Profile',
  downloads: 'Downloads',
  messages: 'Messages',
  events: 'Events',
  alumni: 'Alumni',
  staff: 'Staff',
  support: 'Support',
  tickets: 'Support Tickets',
  faq: 'FAQ',
};

const UUID_OR_ID_REGEX = /^[0-9a-f]{8}-[0-9a-f-]{12,}$|^\d+$/i;

const QUICK_ACTIONS_BY_PREFIX: Array<{ prefix: string; actions: QuickActionItem[] }> = [
  {
    prefix: '/admin/students',
    actions: [
      { label: 'Add Student', href: '/admin/students/add', variant: 'primary' },
      { label: 'Promote', href: '/admin/students/promotion', variant: 'secondary' },
      { label: 'Documents', href: '/admin/students/documents', variant: 'secondary' },
    ],
  },
  {
    prefix: '/admin/teachers',
    actions: [
      { label: 'Add Teacher', href: '/admin/teachers/add', variant: 'primary' },
      { label: 'Teacher Attendance', href: '/admin/attendance/teachers', variant: 'secondary' },
    ],
  },
  {
    prefix: '/admin/classes',
    actions: [
      { label: 'Manage Classes', href: '/admin/academic/classes', variant: 'primary' },
      { label: 'Sections', href: '/admin/classes/sections', variant: 'secondary' },
      { label: 'Timetable', href: '/admin/timetable', variant: 'secondary' },
    ],
  },
  {
    prefix: '/admin/academic',
    actions: [
      { label: 'Add Subject', href: '/admin/subjects/add', variant: 'primary' },
      { label: 'Timetable', href: '/admin/academic/timetable', variant: 'secondary' },
    ],
  },
  {
    prefix: '/admin/subjects',
    actions: [
      { label: 'Add Subject', href: '/admin/subjects/add', variant: 'primary' },
      { label: 'Assign Teachers', href: '/admin/subjects/assign', variant: 'secondary' },
    ],
  },
  {
    prefix: '/admin/exams',
    actions: [
      { label: 'Create Exam', href: '/admin/exams/create', variant: 'primary' },
      { label: 'Marks Entry', href: '/admin/exams/marks-entry', variant: 'secondary' },
      { label: 'Exam Results', href: '/admin/exams/results', variant: 'secondary' },
    ],
  },
  {
    prefix: '/admin/fees',
    actions: [
      { label: 'Collect Fee', href: '/admin/fees/collection', variant: 'primary' },
      { label: 'Assign Fees', href: '/admin/fees/assignment', variant: 'secondary' },
      { label: 'Payments', href: '/admin/fees/payments', variant: 'secondary' },
    ],
  },
  {
    prefix: '/admin/attendance',
    actions: [
      { label: 'Student Attendance', href: '/admin/attendance/students', variant: 'primary' },
      { label: 'Teacher Attendance', href: '/admin/attendance/teachers', variant: 'secondary' },
      { label: 'Reports', href: '/admin/attendance/reports', variant: 'secondary' },
    ],
  },
  {
    prefix: '/admin/timetable',
    actions: [
      { label: 'Class Timetable', href: '/admin/timetable/class', variant: 'primary' },
      { label: 'Teacher Timetable', href: '/admin/timetable/teacher', variant: 'secondary' },
    ],
  },
  {
    prefix: '/admin/users',
    actions: [
      { label: 'Add Staff / User', href: '/admin/users/add', variant: 'primary' },
      { label: 'Audit Logs', href: '/admin/audit', variant: 'secondary' },
    ],
  },
  {
    prefix: '/admin/parents',
    actions: [
      { label: 'Add Student', href: '/admin/students/add', variant: 'primary' },
      { label: 'All Students', href: '/admin/students', variant: 'secondary' },
    ],
  },
  {
    prefix: '/admin/dashboard',
    actions: [
      { label: 'Add Student', href: '/admin/students/add', variant: 'primary' },
      { label: 'Mark Attendance', href: '/admin/attendance/students', variant: 'secondary' },
      { label: 'Collect Fee', href: '/admin/fees/collection', variant: 'secondary' },
    ],
  },
  {
    prefix: '/teacher/dashboard',
    actions: [
      { label: 'Mark Attendance', href: '/teacher/attendance', variant: 'primary' },
      { label: 'Enter Marks', href: '/teacher/grades', variant: 'secondary' },
      { label: 'Assignments', href: '/teacher/assignments', variant: 'secondary' },
    ],
  },
  {
    prefix: '/teacher/',
    actions: [
      { label: 'Mark Attendance', href: '/teacher/attendance', variant: 'primary' },
      { label: 'Marks Entry', href: '/teacher/grades', variant: 'secondary' },
    ],
  },
  {
    prefix: '/student/',
    actions: [
      { label: 'Homework', href: '/student/homework', variant: 'primary' },
      { label: 'Timetable', href: '/student/timetable', variant: 'secondary' },
      { label: 'Results', href: '/student/results', variant: 'secondary' },
    ],
  },
  {
    prefix: '/parent/',
    actions: [
      { label: 'Attendance', href: '/parent/attendance', variant: 'secondary' },
      { label: 'Results', href: '/parent/results', variant: 'secondary' },
      { label: 'Pay Fees', href: '/parent/fees', variant: 'primary' },
    ],
  },
  {
    prefix: '/super-admin/',
    actions: [
      { label: 'Add School', href: '/super-admin/schools/add', variant: 'primary' },
      { label: 'Add User', href: '/super-admin/users/add', variant: 'secondary' },
      { label: 'Manage Plans', href: '/super-admin/plans', variant: 'secondary' },
    ],
  },
];

function formatSegment(segment: string): string {
  if (SEGMENT_LABELS[segment]) return SEGMENT_LABELS[segment];
  if (UUID_OR_ID_REGEX.test(segment) || segment.startsWith('[')) return 'Details';
  return segment
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export default function Breadcrumbs() {
  const router = useRouter();
  const { user } = useAuth();
  const { overrides } = useNavigation();

  const homeHref = getDashboardRoute(user?.role) || '/';
  const currentPath = router.asPath.split('?')[0];
  const isHomeDashboard = currentPath === homeHref || currentPath === '/';

  const breadcrumbs = useMemo<BreadcrumbItem[]>(() => {
    if (overrides.breadcrumbs && overrides.breadcrumbs.length > 0) {
      return overrides.breadcrumbs;
    }

    const parts = currentPath.split('/').filter(Boolean);
    const items: BreadcrumbItem[] = [{ label: 'Home', href: homeHref }];
    if (parts.length === 0 || isHomeDashboard) {
      return items;
    }

    const rolePrefixes = new Set(['admin', 'teacher', 'student', 'parent', 'super-admin']);
    let accumulatedPath = '';

    parts.forEach((segment, idx) => {
      accumulatedPath += `/${segment}`;
      if (idx === 0 && rolePrefixes.has(segment)) {
        return;
      }
      if (segment === 'dashboard') return;

      const label = formatSegment(segment);
      const isLast = idx === parts.length - 1;
      items.push({
        label,
        href: isLast ? undefined : accumulatedPath,
      });
    });

    return items;
  }, [overrides.breadcrumbs, currentPath, homeHref, isHomeDashboard]);

  const quickActions = useMemo<QuickActionItem[]>(() => {
    if (overrides.quickActions && overrides.quickActions.length > 0) {
      return overrides.quickActions;
    }
    const match = QUICK_ACTIONS_BY_PREFIX.find((entry) => currentPath.startsWith(entry.prefix));
    return (match?.actions || []).filter((action) => action.href !== currentPath);
  }, [overrides.quickActions, currentPath]);

  const handleBack = useCallback(() => {
    if (overrides.backHref) {
      router.push(overrides.backHref);
      return;
    }
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push(homeHref);
    }
  }, [overrides.backHref, router, homeHref]);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/70 dark:border-slate-800/80">
      <div className="flex items-center gap-2.5 flex-wrap min-w-0">
        {!isHomeDashboard && (
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-primary hover:border-primary/40 transition-all shadow-sm active:scale-95 shrink-0"
            aria-label="Go back"
          >
            <ArrowLeft size={14} />
            <span>Back</span>
          </button>
        )}

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-semibold flex-wrap min-w-0">
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <React.Fragment key={`${crumb.label}-${idx}`}>
                {idx > 0 && <ChevronRight size={13} className="text-slate-400 shrink-0" />}
                {crumb.href && !isLast ? (
                  <Link
                    href={crumb.href}
                    className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-primary transition-colors truncate max-w-[180px]"
                  >
                    {idx === 0 && <Home size={13} className="shrink-0" />}
                    <span className="truncate">{crumb.label}</span>
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1 text-slate-900 dark:text-white font-bold truncate max-w-[220px]">
                    {idx === 0 && <Home size={13} className="shrink-0 text-primary" />}
                    <span className="truncate">{crumb.label}</span>
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      {quickActions.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {quickActions.map((action, idx) => {
            const isPrimary = action.variant === 'primary';
            const cls = isPrimary
              ? 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-white text-xs font-bold shadow-sm shadow-primary/20 hover:bg-primary/90 active:scale-95 transition-all'
              : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-primary/40 hover:text-primary active:scale-95 transition-all';

            if (action.href) {
              return (
                <Link key={idx} href={action.href} className={cls}>
                  {isPrimary ? <Plus size={14} /> : <Zap size={12} className="text-primary" />}
                  <span>{action.label}</span>
                </Link>
              );
            }
            return (
              <button key={idx} type="button" onClick={action.onClick} className={cls}>
                {isPrimary ? <Plus size={14} /> : <Zap size={12} className="text-primary" />}
                <span>{action.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
