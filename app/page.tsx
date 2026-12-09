"use client";

import { useState } from 'react';
import Link from 'next/link';
import useSWR from 'swr';
import { AlertCircle, Briefcase, CheckCircle2, ChevronRight, Clock, Copy, Gift, MapPin, MessageSquare, ShieldCheck, Wallet } from 'lucide-react';
import * as api from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';
import { useConversations, useEarnings, useWorkerBookings } from '@/lib/hooks';
import { formatDate, initials, naira } from '@/lib/format';
import { Empty, btnGhost, btnPrimary, card, useToast } from '@/components/ui';

function Referral() {
  const { data, mutate } = useSWR('referrals/me', api.getMyReferrals);
  const { toast, show } = useToast();
  const [code, setCode] = useState<string | null>(null);
  const shown = code ?? data?.code ?? null;

  const generate = async () => {
    try {
      const r = await api.generateReferralCode();
      setCode(r.code);
      await mutate();
    } catch (e) {
      show(api.errorMessage(e));
    }
  };
  const copy = async () => {
    if (!shown) return;
    try {
      await navigator.clipboard.writeText(shown);
      show('Code copied.');
    } catch {
      show('Could not copy. Select the code and copy it manually.');
    }
  };

  return (
    <section className={card} aria-label="Referrals">
      {toast}
      <h2 className="text-sm font-black text-slate-900 dark:text-white inline-flex items-center gap-2"><Gift size={16} className="text-oja-orange" /> Invite a friend</h2>
      <p className="text-xs text-slate-500 mt-1">Share your code. When they sign up and complete their first job you both benefit.</p>
      <div className="flex items-center gap-2 mt-3">
        {shown ? (
          <>
            <code className="flex-1 font-mono font-black tracking-widest text-center bg-slate-50 dark:bg-oja-bg-dark border border-dashed border-slate-300 dark:border-white/20 rounded-xl py-2.5">{shown}</code>
            <button onClick={() => void copy()} aria-label="Copy referral code" className={btnGhost}><Copy size={14} /></button>
          </>
        ) : (
          <button onClick={() => void generate()} className={btnPrimary}>Get my code</button>
        )}
      </div>
      {data && <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">{data.invited} invited · {data.converted} joined and working</p>}
    </section>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const wp = user.workerProfile;
  const { data: bookings, mutate } = useWorkerBookings();
  const { data: earnings } = useEarnings();
  const { data: conversations } = useConversations();
  const { toast, show } = useToast();
  const [busy, setBusy] = useState<string | null>(null);

  const requests = bookings?.filter((b) => b.status === 'pending') ?? [];
  const upcoming = (bookings?.filter((b) => b.status === 'accepted') ?? []).sort((a, b) => +new Date(a.scheduledDate) - +new Date(b.scheduledDate)).slice(0, 3);
  const unread = conversations?.reduce((n, c) => n + c.unread, 0) ?? 0;

  const respond = async (id: string, accept: boolean) => {
    setBusy(id);
    try {
      await api.updateBookingStatus(id, accept ? 'accepted' : 'cancelled');
      show(accept ? 'Accepted. The client can now pay into escrow.' : 'Request declined.');
      await mutate();
    } catch (e) {
      show(api.errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  const status = wp?.verificationStatus ?? 'unsubmitted';
  const firstName = user.name?.split(' ')[0] ?? 'there';

  return (
    <main className="flex flex-col min-h-screen bg-slate-50 dark:bg-oja-bg-dark pb-32">
      {toast}
      <header className="relative bg-gradient-to-br from-oja-teal via-teal-800 to-slate-900 text-white pt-10 pb-16 px-4 sm:px-6 rounded-b-[2.5rem] shadow-xl">
        <div className="max-w-5xl mx-auto flex items-center gap-4">
          <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl bg-white/20 border-2 border-white/40 flex items-center justify-center font-black text-xl sm:text-2xl">{initials(user.name)}</div>
          <div className="min-w-0">
            <h1 className="font-extrabold text-2xl sm:text-3xl leading-tight truncate">Welcome back, {firstName}</h1>
            <p className="text-white/80 text-xs sm:text-sm font-medium mt-1 truncate">
              {wp?.categories.map((c) => c.name).join(' • ') || 'Service provider'}
              {wp?.location ? ` • ${wp.location}` : ''}
            </p>
          </div>
        </div>
      </header>

      <div className="relative z-10 max-w-5xl mx-auto w-full px-4 sm:px-6 -mt-8 space-y-5">
        {status === 'approved' ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 text-xs font-semibold flex gap-2"><CheckCircle2 size={16} className="shrink-0" /> You are verified and visible to clients.</div>
        ) : status === 'pending' ? (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 px-4 py-3 text-xs font-semibold flex gap-2"><Clock size={16} className="shrink-0" /> Your ID is under review. You will be e-mailed the result; until then clients cannot find you.</div>
        ) : (
          <Link href="/onboarding" className="rounded-2xl bg-red-50 border border-red-200 text-red-900 px-4 py-3 text-xs font-semibold flex gap-2"><AlertCircle size={16} className="shrink-0" /> {status === 'rejected' ? 'Your ID was declined. Tap to submit a new one.' : 'Upload your ID to get verified. Clients cannot find you until you are.'}</Link>
        )}
        {earnings && !earnings.bank && (
          <Link href="/payouts" className="rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 px-4 py-3 text-xs font-semibold flex gap-2"><Wallet size={16} className="shrink-0" /> Add a bank account so we can pay you when jobs are confirmed.</Link>
        )}

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3" aria-label="Summary">
          {[
            { label: 'In escrow', value: earnings ? naira(earnings.inEscrow) : '—', icon: ShieldCheck, href: '/earnings' },
            { label: 'Paid out', value: earnings ? naira(earnings.paidOut) : '—', icon: Wallet, href: '/earnings' },
            { label: 'New requests', value: String(requests.length), icon: Briefcase, href: '/jobs' },
            { label: 'Unread messages', value: String(unread), icon: MessageSquare, href: '/messages' },
          ].map((s) => (
            <Link key={s.label} href={s.href} className={`${card} !p-4 hover:shadow-md transition-shadow`}>
              <s.icon size={18} className="text-oja-teal mb-2" />
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{s.label}</p>
              <p className="text-xl font-black text-slate-900 dark:text-white mt-0.5">{s.value}</p>
            </Link>
          ))}
        </section>

        <section aria-labelledby="req">
          <div className="flex items-center justify-between mb-3">
            <h2 id="req" className="text-sm font-black text-slate-900 dark:text-white">Booking requests</h2>
            <Link href="/jobs" className="text-xs font-bold text-oja-teal inline-flex items-center">All jobs <ChevronRight size={14} /></Link>
          </div>
          {requests.length === 0 ? <Empty title="No new requests" hint="They appear here the moment a client books you." /> : (
            <div className="grid gap-3 md:grid-cols-2">
              {requests.slice(0, 4).map((b) => (
                <article key={b.id} className={card}>
                  <div className="flex justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 dark:text-white truncate">{b.service.name}</p>
                      <p className="text-xs text-slate-500 truncate">{b.buyer.name ?? 'Oja client'}</p>
                    </div>
                    <p className="text-lg font-black text-oja-teal">{naira(b.price)}</p>
                  </div>
                  <p className="text-xs text-slate-500 mt-2 inline-flex items-center gap-1"><Clock size={12} /> {formatDate(b.scheduledDate, true)}</p>
                  {b.address && <p className="text-xs text-slate-500 mt-1 inline-flex items-center gap-1"><MapPin size={12} className="text-oja-orange" /> {b.address}</p>}
                  <div className="flex gap-2 mt-4">
                    <button disabled={busy === b.id} onClick={() => void respond(b.id, true)} className={`${btnPrimary} flex-1`}>Accept</button>
                    <button disabled={busy === b.id} onClick={() => void respond(b.id, false)} className={btnGhost}>Decline</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section aria-labelledby="up">
          <h2 id="up" className="text-sm font-black text-slate-900 dark:text-white mb-3">Coming up</h2>
          {upcoming.length === 0 ? <Empty title="Nothing scheduled yet" /> : (
            <ul className="space-y-2">
              {upcoming.map((b) => (
                <li key={b.id} className={`${card} !p-4 flex items-center justify-between gap-3`}>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{b.service.name} · {b.buyer.name ?? 'Client'}</p>
                    <p className="text-xs text-slate-500">{formatDate(b.scheduledDate, true)} · {b.escrowStatus === 'held' ? 'Paid, ready to start' : 'Awaiting payment'}</p>
                  </div>
                  <Link href="/jobs" className="text-xs font-bold text-oja-teal shrink-0">Open</Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <Referral />
      </div>
    </main>
  );
}
