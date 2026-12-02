import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import {
  CheckCircle2,
  Headphones,
  MessageCircle,
  MessageSquarePlus,
  Send,
  Star,
  X,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/hooks/useAuth';
import { apiClient } from '@/utils/api-client';
import { sanitizePlainText } from '@/utils/sanitize';
import Button from '@/components/ui/Button';

const CATEGORIES = [
  { value: 'UX', label: 'UI / Experience' },
  { value: 'FEATURE', label: 'Feature Suggestion' },
  { value: 'BUG', label: 'Bug / Problem' },
  { value: 'SUPPORT', label: 'Need Help' },
];

export default function SupportWidget() {
  const router = useRouter();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [category, setCategory] = useState('UX');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const launcherRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (launcherRef.current && !launcherRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const whatsappDigits = (
    process.env.NEXT_PUBLIC_WHATSAPP_SUPPORT || '919829000001'
  ).replace(/[^\d]/g, '');
  const whatsappUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    `Namaste Support Team! Page: ${router.asPath || '/'}`,
  )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanMsg = sanitizePlainText(message);
    if (cleanMsg.length < 4) {
      toast.error('Kripya kam se kam 4 characters ka feedback likhein.');
      return;
    }

    setSubmitting(true);
    try {
      if (user) {
        await apiClient.post('/support/feedback', {
          category,
          rating,
          message: cleanMsg,
          pageUrl: router.asPath || router.pathname,
        });
      }
      setSubmitted(true);
      setMessage('');
      toast.success('Shukriya! Aapka feedback submit ho gaya hai.');
      window.setTimeout(() => {
        setFeedbackOpen(false);
        setSubmitted(false);
      }, 1200);
    } catch {
      toast.error('Feedback bhejne mein dikkat aayi. Kripya thodi der baad try karein.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Sleek compact launcher at bottom-right so it never blocks table action columns */}
      <div
        ref={launcherRef}
        className="fixed bottom-20 lg:bottom-5 right-4 lg:right-5 z-40 flex flex-col items-end gap-2"
      >
        {menuOpen && (
          <div className="flex flex-col items-end gap-2 mb-1 animate-in fade-in slide-in-from-bottom-2 duration-150">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setFeedbackOpen(true);
              }}
              aria-label="Send Feedback"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-lg hover:border-primary/40 hover:text-primary dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 transition-all"
            >
              <MessageSquarePlus className="h-4 w-4 text-indigo-600" />
              <span>Share Feedback</span>
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              aria-label="WhatsApp Support"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-lg hover:bg-emerald-700 transition-all"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp Support</span>
            </a>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Help, WhatsApp Support & Feedback"
          title="Support & Feedback"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200/90 bg-white/95 text-slate-700 shadow-lg backdrop-blur hover:border-primary/40 hover:text-primary dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-200 transition-all"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Headphones className="h-5 w-5 text-primary" />}
        </button>
      </div>

      {/* Feedback Modal */}
      {feedbackOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Feedback Form"
        >
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  App Feedback & Suggestions
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Aapka feedback app ko behtar banane mein madad karta hai.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFeedbackOpen(false)}
                aria-label="Close feedback form"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {submitted ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
                <p className="font-bold text-sm text-slate-900 dark:text-white">
                  Dhanyavaad! Feedback Received.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                    Category
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {CATEGORIES.map((c) => (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => setCategory(c.value)}
                        className={`min-h-[44px] rounded-xl px-3 py-2 text-xs font-bold border transition-colors ${
                          category === c.value
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                    Experience Rating
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl hover:bg-amber-50 dark:hover:bg-slate-800"
                      >
                        <Star
                          className={`h-5 w-5 ${
                            star <= rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300 dark:text-slate-600'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="erp-feedback-msg"
                    className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Aapka Message / Suggestion
                  </label>
                  <textarea
                    id="erp-feedback-msg"
                    rows={4}
                    required
                    maxLength={2000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Koi problem aa rahi ho ya koi naya feature chahiye toh yahan likhein..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setFeedbackOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" size="sm" loading={submitting}>
                    <Send className="mr-1.5 h-4 w-4" />
                    Submit Feedback
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
