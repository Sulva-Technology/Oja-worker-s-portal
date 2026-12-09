"use client";

import Link from 'next/link';
import useSWR from 'swr';
import { AlertCircle, Banknote, Briefcase, CheckCircle2, ChevronRight, Clock, HelpCircle, LogOut, MapPin, Settings, Sliders, Star, Wallet } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import * as api from '@/lib/api';
import { useEarnings } from '@/lib/hooks';
import { formatDate, initials, naira } from '@/lib/format';
import { card } from '@/components/ui';

const links = [
  { href: '/profile/edit', label: 'Edit profile', hint: 'Name, bio, phone and pricing', icon: Briefcase },
  { href: '/profile/services', label: 'Services I offer', hint: 'Categories clients can book you for', icon: Sliders },
  { href: '/profile/area', label: 'Service area', hint: 'Location and travel radius', icon: MapPin },
  { href: '/payouts', label: 'Payout account', hint: 'Bank account for your earnings', icon: Banknote },
  { href: '/earnings', label: 'Earnings', hint: 'Escrow, payouts and statements', icon: Wallet },
  { href: '/settings', label: 'Settings & security', hint: 'Password, two-step sign-in, notifications', icon: Settings },
  { href: '/help', label: 'Help & support', hint: 'FAQs and contacting Oja', icon: HelpCircle },
];

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const wp = user.workerProfile;
  const { data: earnings } = useEarnings();
  // Public profile only exists once approved; a 404 simply means "not listed yet".
  const { data: pub } = useSWR(wp?.verificationStatus === 'approved' ? `public/${user.id}` : null, () => api.getPublicProfile(user.id), { shouldRetryOnError: false });

  const status = wp?.verificationStatus ?? 'unsubmitted';

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-oja-bg-dark pb-32">
      <header className="relative bg-gradient-to-br from-oja-teal via-teal-800 to-slate-900 text-white pt-10 pb-14 px-4 sm:px-6 rounded-b-[2.5rem] shadow-xl">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-white/20 border-2 border-white/40 flex items-center justify-center font-black text-2xl">{initials(user.name)}</div>
          <div className="min-w-0">
            <h1 className="font-extrabold text-2xl leading-tight truncate">{user.name ?? 'Provider'}</h1>
            <p className="text-white/80 text-xs mt-1 truncate">{user.email}{user.phone ? ` · ${user.phone}` : ''}</p>
            {wp?.location && <p className="text-white/80 text-xs mt-0.5 inline-flex items-center gap-1"><MapPin size={12} /> {wp.location}</p>}
          </div>
        </div>
      </header>

      <div className="relative z-10 max-w-3xl mx-auto w-full px-4 sm:px-6 -mt-8 space-y-5">
        {status === 'approved' ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 text-xs font-semibold flex gap-2"><CheckCircle2 size={16} className="shrink-0" /> Verified — clients can find and book you.</div>
        ) : status === 'pending' ? (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 px-4 py-3 text-xs font-semibold flex gap-2"><Clock size={16} className="shrink-0" /> Your ID is being reviewed. You will be e-mailed when it is done. You are not listed in search until then.</div>
        ) : (
          <Link href="/onboarding" className="rounded-2xl bg-red-50 border border-red-200 text-red-900 px-4 py-3 text-xs font-semibold flex gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{status === 'rejected' ? `Verification declined${wp?.rejectionReason ? `: ${wp.rejectionReason}` : ''}. Tap to submit a new ID.` : 'You are not verified yet, so clients cannot find you. Tap to upload your ID.'}</span>
          </Link>
        )}

        <section className="grid grid-cols-3 gap-3" aria-label="Your stats">
          <div className={`${card} !p-4 text-center`}><p className="text-xl font-black text-slate-900 dark:text-white">{earnings?.completedJobs ?? '—'}</p><p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">Jobs done</p></div>
          <div className={`${card} !p-4 text-center`}><p className="text-xl font-black text-slate-900 dark:text-white inline-flex items-center gap-1">{pub?.rating ? <>{pub.rating.toFixed(1)} <Star size={14} className="fill-amber-400 text-amber-400" /></> : '—'}</p><p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">{pub?.reviewCount ? `${pub.reviewCount} reviews` : 'No reviews yet'}</p></div>
          <div className={`${card} !p-4 text-center`}><p className="text-base sm:text-xl font-black text-slate-900 dark:text-white break-words">{earnings ? naira(earnings.paidOut) : "—"}</p><p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">Paid out</p></div>
        </section>

        {wp?.bio && <section className={card}><h2 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">About</h2><p className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap">{wp.bio}</p></section>}
        {wp && wp.categories.length > 0 && (
          <section className={card} aria-label="Services">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Services</h2>
            <div className="flex flex-wrap gap-2">{wp.categories.map((c) => <span key={c.id} className="text-xs font-bold bg-oja-teal/10 text-oja-teal rounded-full px-3 py-1">{c.name}</span>)}</div>
          </section>
        )}

        {pub && pub.reviews.length > 0 && (
          <section className={card} aria-label="Recent reviews">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">Recent reviews</h2>
            <ul className="space-y-3">
              {pub.reviews.slice(0, 5).map((r, i) => (
                <li key={i} className="text-sm">
                  <p className="font-bold text-slate-800 dark:text-slate-100 inline-flex items-center gap-2">{r.reviewer} <span className="text-amber-500 text-xs">{'★'.repeat(r.rating)}</span> <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">{formatDate(r.createdAt)}</span></p>
                  {r.comment && <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{r.comment}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav aria-label="Account" className="bg-white dark:bg-oja-surface-dark rounded-3xl border border-slate-200/60 dark:border-white/10 divide-y divide-slate-100 dark:divide-white/5 overflow-hidden">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-white/5">
              <span className="flex items-center gap-3">
                <span className="h-9 w-9 rounded-xl bg-oja-teal/10 text-oja-teal flex items-center justify-center"><l.icon size={17} /></span>
                <span><span className="block text-sm font-bold text-slate-900 dark:text-white">{l.label}</span><span className="block text-xs text-slate-500">{l.hint}</span></span>
              </span>
              <ChevronRight size={16} className="text-slate-300" />
            </Link>
          ))}
        </nav>

        <button onClick={() => void logout()} className="w-full flex items-center justify-center gap-2 text-sm font-bold text-red-600 bg-white dark:bg-oja-surface-dark border border-red-200 dark:border-red-900/40 rounded-2xl py-3.5"><LogOut size={16} /> Sign out</button>
      </div>
    </div>
  );
}
