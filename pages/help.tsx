import React, { useMemo, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Compass,
  FileSpreadsheet,
  HelpCircle,
  MessageCircle,
  Search,
  ShieldCheck,
  WifiOff,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { getDashboardRoute } from '@/utils/role-config';
import Button from '@/components/ui/Button';
import OnboardingTour, { TOUR_REPLAY_EVENT } from '@/components/ui/OnboardingTour';

interface FaqItem {
  id: string;
  category: 'GENERAL' | 'BULK_IMPORT' | 'OFFLINE' | 'FEES_ATTENDANCE' | 'SECURITY';
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-bulk-import',
    category: 'BULK_IMPORT',
    question: '100+ students ya teachers ek sath Excel/CSV se kaise add karein?',
    answer:
      'Admin sidebar mein "Students" ya "Teachers" ke "Bulk Import" page par jayein, CSV/XLSX template download karein, file upload karein. System pehle "Dry Run Preview" dikhayega jahan sirf error rows (jaise invalid phone ya duplicate email) UI par hi fix karke "Confirm & Save" kiya ja sakta hai.',
  },
  {
    id: 'faq-offline',
    category: 'OFFLINE',
    question: 'Attendance mark karte time Wi-Fi ya internet chala jaye toh data loss hoga kya?',
    answer:
      'Nahi. Form aur attendance drafts har 5-10 seconds mein browser ke localStorage mein auto-save hote rehte hain. Agar submit ke waqt internet band hai, toh request "Offline Sync Queue" mein chali jati hai aur internet wapas aate hi automatic sync ho jati hai.',
  },
  {
    id: 'faq-mobile',
    category: 'GENERAL',
    question: 'Mobile phone par bade tables sahi se kyon nahi dikhte / Card view kaise milega?',
    answer:
      'Mobile (< 768px) screens par tables automatic Card View mein badal jate hain taaki har student ya fee invoice bina tootey clear dikhe. Tablet (768px-1024px) par first Name column aur last Actions column sticky rehte hain.',
  },
  {
    id: 'faq-password',
    category: 'SECURITY',
    question: 'Naya password set karte time kaunse rules follow karne hote hain?',
    answer:
      'Password mein kam se kam 8 characters hone chahiye jisme minimum 1 uppercase (A-Z), 1 lowercase (a-z), 1 number (0-9), aur 1 special character (@, #, $, !, etc.) ho. Aap apne pichhle 5 passwords dubara use nahi kar sakte.',
  },
  {
    id: 'faq-rate-limit',
    category: 'SECURITY',
    question: 'Login attempt limit aur session timeout kaise kaam karta hai?',
    answer:
      'Security ke liye login par 5 attempts per minute ka rate limit laga hai. Access token 15-30 minutes mein expire hota hai aur refresh session 7 din tak valid rehta hai. Parent Aadhar aur bank details AES-256 encryption se protected rehte hain.',
  },
  {
    id: 'faq-fees-parent',
    category: 'FEES_ATTENDANCE',
    question: 'Parents apne bacchon ke marks aur fee receipts kaise download kar sakte hain?',
    answer:
      'Parent portal mein login karne ke baad "Attendance", "Results", aur "Fees" section mein jayein. Wahan sirf aapke linked bacchon ka data dikhta hai aur fee receipt ya exam marksheet download ki ja sakti hai.',
  },
];

const CATEGORIES = [
  { key: 'ALL', label: 'Sabhi Topics' },
  { key: 'BULK_IMPORT', label: 'Bulk Excel/CSV' },
  { key: 'OFFLINE', label: 'Offline & Auto-Save' },
  { key: 'FEES_ATTENDANCE', label: 'Attendance & Fees' },
  { key: 'SECURITY', label: 'Security & Privacy' },
  { key: 'GENERAL', label: 'Mobile & Navigation' },
] as const;

export default function HelpCenterPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('ALL');
  const [openId, setOpenId] = useState<string>('faq-bulk-import');

  const role = user?.role;
  const dashboardHref = (role ? getDashboardRoute(role as any) : null) || '/auth/login';
  const whatsappDigits = (
    process.env.NEXT_PUBLIC_WHATSAPP_SUPPORT || '919829000001'
  ).replace(/[^\d]/g, '');

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      if (category !== 'ALL' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
      );
    });
  }, [search, category]);

  const launchTour = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(TOUR_REPLAY_EVENT));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Head>
        <title>Help Center & FAQ | School ERP</title>
      </Head>

      <header className="border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 sticky top-0 z-20">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href={dashboardHref}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              aria-label="Back to dashboard"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-lg font-extrabold flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-indigo-600" />
                Help Center & Knowledge Base
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Quick guides, FAQs, offline troubleshooting & direct support
              </p>
            </div>
          </div>

          {user && (
            <Button type="button" variant="outline" size="sm" onClick={launchTour}>
              <Compass className="mr-1.5 h-4 w-4 text-indigo-600" />
              Replay Guided Tour
            </Button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
        {/* Hero Search */}
        <section className="rounded-3xl bg-gradient-to-br from-indigo-600 to-sky-600 p-6 sm:p-8 text-white shadow-xl">
          <h2 className="text-2xl font-black mb-2">Aapki kya madad karein?</h2>
          <p className="text-sm text-indigo-100 mb-5 max-w-2xl">
            Excel bulk upload, offline attendance queue, password rules, ya parent fee receipts se jude sawaalon ke turant jawab dhundhein.
          </p>
          <div className="relative max-w-xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search FAQs (e.g. Excel, offline, password, receipt)..."
              className="w-full min-h-[48px] rounded-2xl bg-white pl-12 pr-4 text-sm text-slate-900 placeholder:text-slate-400 shadow-lg focus:outline-none focus:ring-4 focus:ring-white/30"
            />
          </div>
        </section>

        {/* Quick Topic Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <FileSpreadsheet className="h-7 w-7 text-emerald-600 mb-3" />
            <h3 className="font-bold text-sm mb-1">Bulk Excel / CSV Import</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Upload, preview errors row-by-row with Dry Run, fix inline, and commit cleanly.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <WifiOff className="h-7 w-7 text-amber-500 mb-3" />
            <h3 className="font-bold text-sm mb-1">Auto-Save & Offline Sync</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Classroom Wi-Fi drops never lose work—drafts auto-save every 5-10s & queue offline.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <ShieldCheck className="h-7 w-7 text-indigo-600 mb-3" />
            <h3 className="font-bold text-sm mb-1">Security & Privacy</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Role isolation, strong passwords, rate limits & AES-256 sensitive data encryption.
            </p>
          </div>
        </section>

        {/* FAQ Filter & Accordion */}
        <section className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setCategory(cat.key)}
                className={`min-h-[44px] rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                  category === cat.key
                    ? 'bg-indigo-600 text-white shadow'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredFaqs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
                <BookOpen className="mx-auto h-8 w-8 text-slate-400 mb-2" />
                <p className="font-bold text-sm">Koi matching FAQ nahi mila.</p>
                <p className="text-xs text-slate-500 mt-1">
                  Neeche WhatsApp Support ya Feedback button se humse seedha poochhein.
                </p>
              </div>
            ) : (
              filteredFaqs.map((faq) => {
                const isOpen = openId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? '' : faq.id)}
                      className="flex w-full min-h-[52px] items-center justify-between gap-4 px-5 py-4 text-left font-bold text-sm hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <span>{faq.question}</span>
                      {isOpen ? (
                        <ChevronUp className="h-5 w-5 shrink-0 text-indigo-600" />
                      ) : (
                        <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Direct WhatsApp Banner */}
        <section className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-3xl border border-emerald-200 bg-emerald-50 p-6 dark:border-emerald-900/50 dark:bg-emerald-950/30">
          <div>
            <h3 className="font-extrabold text-base text-emerald-900 dark:text-emerald-200">
              Abhi bhi madad chahiye? Live WhatsApp Support
            </h3>
            <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-1">
              Monday–Saturday, 8:00 AM – 7:00 PM IST. Screen ke bottom-right mein Feedback button bhi hai.
            </p>
          </div>
          <a
            href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
              'Namaste! Mujhe School ERP portal mein support chahiye.',
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-emerald-700 transition-colors"
          >
            <MessageCircle className="h-5 w-5" />
            Chat on WhatsApp
          </a>
        </section>
      </main>

      {user && (
        <OnboardingTour
          userRole={user.role}
          userName={user.firstName}
          autoStart={false}
        />
      )}
    </div>
  );
}
