"use client";

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronLeft, Mail, Search } from 'lucide-react';
import { Empty, card, inputCls } from '@/components/ui';

// Set at build time; the contact card only appears when the operator has configured a real address.
const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;

const FAQS: { q: string; a: string }[] = [
  {
    q: 'How do I get paid?',
    a: 'The client pays into escrow after you accept a request. When you mark the job as done the client is asked to confirm; confirming (or doing nothing for the auto-release period) releases your share to your bank account automatically. You can follow every naira under Earnings. Add a bank account under Profile → Payout account so payouts can be sent.',
  },
  {
    q: 'What is the platform fee?',
    a: 'Oja keeps a percentage of each job. The exact fee for a job is shown on the booking ("You earn …") and in your payout history, so there are no surprises.',
  },
  {
    q: 'Why can’t clients find me?',
    a: 'Clients only see providers who are verified, have a location and at least one service. Complete your profile, then upload a government-issued ID (Profile → the verification banner). The Oja team reviews it manually and e-mails you the result.',
  },
  {
    q: 'What if I need to cancel?',
    a: 'Open the job under Jobs → Active and tap Cancel. If the client has already paid, they are refunded in full. Message the client first if you can — repeated cancellations hurt your standing.',
  },
  {
    q: 'What if the client is unhappy or won’t confirm?',
    a: 'Use “Report a problem” on the job to open a dispute. Funds stay frozen in escrow while the Oja team reviews the evidence from both sides and decides who is paid.',
  },
  {
    q: 'How do I protect my account?',
    a: 'Turn on two-step sign-in under Settings & security. Oja staff will never ask for your password or a sign-in code.',
  },
];

export default function HelpPage() {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<number | null>(0);
  const needle = q.trim().toLowerCase();
  const faqs = FAQS.filter((f) => !needle || f.q.toLowerCase().includes(needle) || f.a.toLowerCase().includes(needle));

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-oja-bg-dark pb-32">
      <header className="bg-white dark:bg-oja-surface-dark border-b border-slate-200/60 dark:border-white/10 px-4 py-5">
        <div className="max-w-xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/profile" aria-label="Back to profile" className="p-2 -ml-2 text-slate-500"><ChevronLeft size={22} /></Link>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Help</h1>
          </div>
          <div className="relative">
            <input aria-label="Search help" className={`${inputCls} pl-10`} placeholder="Search help" value={q} onChange={(e) => setQ(e.target.value)} />
            <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </header>

      <div className="max-w-xl mx-auto mt-6 px-4 space-y-4">
        {faqs.length === 0 ? <Empty title="No matching answers" /> : (
          <ul className="space-y-2">
            {faqs.map((f, i) => (
              <li key={f.q} className={`${card} !p-0 overflow-hidden`}>
                <button aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className="w-full flex items-center justify-between gap-3 p-4 text-left">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{f.q}</span>
                  <ChevronDown size={16} className={`shrink-0 text-slate-500 dark:text-slate-400 transition-transform ${open === i ? 'rotate-180' : ''}`} />
                </button>
                {open === i && <p className="px-4 pb-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{f.a}</p>}
              </li>
            ))}
          </ul>
        )}

        {SUPPORT_EMAIL && (
          <a href={`mailto:${SUPPORT_EMAIL}`} className={`${card} flex items-center gap-3`}>
            <span className="h-10 w-10 rounded-xl bg-oja-teal/10 text-oja-teal flex items-center justify-center"><Mail size={18} /></span>
            <span><span className="block text-sm font-bold text-slate-900 dark:text-white">Still stuck? E-mail us</span><span className="block text-xs text-slate-500">{SUPPORT_EMAIL}</span></span>
          </a>
        )}
      </div>
    </div>
  );
}
