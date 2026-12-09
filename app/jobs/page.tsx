"use client";

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Calendar, Clock, MapPin, MessageSquare } from 'lucide-react';
import * as api from '@/lib/api';
import type { Booking } from '@/lib/api';
import { useWorkerBookings } from '@/lib/hooks';
import { formatDate, initials, naira } from '@/lib/format';
import OpenMarketplaceJobs from '@/components/OpenMarketplaceJobs';
import { Empty, ErrorState, Loading, btnGhost, btnPrimary, card, inputCls, useToast } from '@/components/ui';

type Tab = 'requests' | 'active' | 'history' | 'open';

const TABS: { id: Tab; label: string }[] = [
  { id: 'requests', label: 'Requests' },
  { id: 'active', label: 'Active' },
  { id: 'history', label: 'History' },
  { id: 'open', label: 'Open jobs' },
];

const inTab = (b: Booking, tab: Tab) =>
  tab === 'requests' ? b.status === 'pending'
  : tab === 'active' ? b.status === 'accepted' || b.status === 'delivered' || b.status === 'disputed'
  : b.status === 'completed' || b.status === 'cancelled';

/** What the worker should know about where the money is. */
function moneyNote(b: Booking): string {
  const net = naira(b.price - b.commission);
  if (b.status === 'completed') return `${net} released to you`;
  if (b.status === 'cancelled') return b.escrowStatus === 'refunded' ? 'Refunded to the client' : 'Cancelled';
  if (b.status === 'disputed') return 'Funds frozen while Oja reviews the dispute';
  if (b.status === 'delivered') return `${net} will be released when the client confirms`;
  if (b.status === 'accepted') return b.escrowStatus === 'held' ? `${net} is secured in escrow` : 'Waiting for the client to pay into escrow';
  return `You earn ${net} after the platform fee`;
}

export default function JobsPage() {
  const { data: bookings, error, isLoading, mutate } = useWorkerBookings();
  const [tab, setTab] = useState<Tab>('requests');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reasonFor, setReasonFor] = useState<{ id: string; kind: 'cancel' | 'dispute' } | null>(null);
  const [reason, setReason] = useState('');
  const { toast, show } = useToast();

  const counts = useMemo(() => ({
    requests: bookings?.filter((b) => inTab(b, 'requests')).length ?? 0,
    active: bookings?.filter((b) => inTab(b, 'active')).length ?? 0,
  }), [bookings]);
  const visible = useMemo(
    () => (bookings ?? []).filter((b) => inTab(b, tab)).sort((a, b) => +new Date(a.scheduledDate) - +new Date(b.scheduledDate)),
    [bookings, tab],
  );

  const act = async (b: Booking, fn: () => Promise<unknown>, ok: string) => {
    setBusyId(b.id);
    try {
      await fn();
      show(ok);
      setReasonFor(null);
      setReason('');
      await mutate();
    } catch (e) {
      show(api.errorMessage(e));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-oja-bg-dark pb-32">
      {toast}
      <header className="bg-white dark:bg-oja-surface-dark border-b border-slate-200/60 dark:border-white/10 sticky top-0 z-40 px-4 sm:px-6 py-5">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Jobs</h1>
          <p className="text-xs text-slate-500 mt-0.5">Requests from clients, work in progress, and open jobs you can apply to</p>
          <div role="tablist" className="flex gap-2 mt-4 overflow-x-auto">
            {TABS.map((t) => {
              const n = t.id === 'requests' ? counts.requests : t.id === 'active' ? counts.active : 0;
              return (
                <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`py-2 px-4 rounded-xl text-xs font-extrabold whitespace-nowrap flex items-center gap-1.5 ${tab === t.id ? 'bg-oja-teal text-white' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5'}`}>
                  {t.label}
                  {n > 0 && <span className={`text-[10px] px-2 py-0.5 rounded-full ${tab === t.id ? 'bg-white/20' : 'bg-slate-200 dark:bg-white/10'}`}>{n}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-6">
        {tab === 'open' ? (
          <OpenMarketplaceJobs />
        ) : isLoading ? (
          <Loading />
        ) : error ? (
          <ErrorState error={error} onRetry={() => void mutate()} />
        ) : visible.length === 0 ? (
          <Empty
            title={tab === 'requests' ? 'No new requests' : tab === 'active' ? 'Nothing in progress' : 'No past jobs yet'}
            hint={tab === 'requests' ? 'Complete your profile and get verified so clients can find and book you.' : undefined}
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {visible.map((b) => {
              const busy = busyId === b.id;
              const asking = reasonFor?.id === b.id ? reasonFor.kind : null;
              return (
                <article key={b.id} className={card}>
                  <div className="flex justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-11 w-11 shrink-0 rounded-2xl bg-oja-teal/10 text-oja-teal font-black flex items-center justify-center">{initials(b.buyer.name)}</div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 dark:text-white text-sm truncate">{b.buyer.name ?? 'Oja client'}</p>
                        <p className="text-xs text-slate-500 truncate">{b.service.name}</p>
                      </div>
                    </div>
                    <p className="text-lg font-black text-oja-teal dark:text-oja-seafoam whitespace-nowrap">{naira(b.price)}</p>
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 mt-3">
                    <span className="inline-flex items-center gap-1"><Calendar size={12} /> {formatDate(b.scheduledDate, true)}</span>
                    {b.address && <span className="inline-flex items-center gap-1"><MapPin size={12} className="text-oja-orange" /> {b.address}</span>}
                  </div>
                  {b.notes && <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-white/5 rounded-xl px-3 py-2 mt-3">{b.notes}</p>}
                  <p className="text-xs font-semibold text-slate-500 mt-3 inline-flex items-center gap-1.5"><Clock size={12} /> {moneyNote(b)}</p>

                  {asking && (
                    <div className="mt-3 space-y-2">
                      <textarea aria-label="Reason" rows={2} maxLength={500} className={inputCls} placeholder={asking === 'dispute' ? 'Describe the problem (10+ characters)' : 'Reason (optional)'} value={reason} onChange={(e) => setReason(e.target.value)} />
                      <div className="flex gap-2">
                        <button className={btnGhost} onClick={() => setReasonFor(null)}>Back</button>
                        <button
                          disabled={busy || (asking === 'dispute' && reason.trim().length < 10)}
                          className={`${btnPrimary} flex-1 !bg-red-600`}
                          onClick={() => act(b, () => (asking === 'dispute' ? api.openDispute(b.id, reason.trim()) : api.updateBookingStatus(b.id, 'cancelled', reason.trim() || undefined)), asking === 'dispute' ? 'Dispute opened. Oja will review it.' : 'Booking cancelled.')}
                        >
                          {asking === 'dispute' ? 'Open dispute' : b.escrowStatus === 'held' ? 'Cancel & refund client' : 'Cancel booking'}
                        </button>
                      </div>
                    </div>
                  )}

                  {!asking && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {b.status === 'pending' && (
                        <>
                          <button disabled={busy} className={`${btnPrimary} flex-1`} onClick={() => act(b, () => api.updateBookingStatus(b.id, 'accepted'), 'Accepted. The client can now pay into escrow.')}>Accept</button>
                          <button disabled={busy} className={btnGhost} onClick={() => act(b, () => api.updateBookingStatus(b.id, 'cancelled'), 'Request declined.')}>Decline</button>
                        </>
                      )}
                      {b.status === 'accepted' && (
                        <>
                          {b.escrowStatus === 'held' && <button disabled={busy} className={`${btnPrimary} flex-1`} onClick={() => act(b, () => api.updateBookingStatus(b.id, 'delivered'), 'Marked as done. The client has been asked to confirm.')}>Mark as done</button>}
                          <button disabled={busy} className={btnGhost} onClick={() => { setReasonFor({ id: b.id, kind: 'cancel' }); setReason(''); }}>Cancel</button>
                          {b.escrowStatus === 'held' && <button disabled={busy} className={btnGhost} onClick={() => { setReasonFor({ id: b.id, kind: 'dispute' }); setReason(''); }}>Report a problem</button>}
                        </>
                      )}
                      {b.status === 'delivered' && <button disabled={busy} className={btnGhost} onClick={() => { setReasonFor({ id: b.id, kind: 'dispute' }); setReason(''); }}>Report a problem</button>}
                      <Link href={`/messages/${b.buyer.id}`} className={`${btnGhost} inline-flex items-center gap-1.5`}><MessageSquare size={13} /> Message</Link>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
