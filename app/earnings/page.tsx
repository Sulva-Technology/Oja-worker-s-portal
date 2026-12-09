"use client";

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Banknote, Download, Landmark, ShieldCheck, Wallet } from 'lucide-react';
import type { Payout } from '@/lib/api';
import { useEarnings } from '@/lib/hooks';
import { formatDate, naira } from '@/lib/format';
import { Empty, ErrorState, Loading, btnGhost, card } from '@/components/ui';

type Filter = 'all' | 'paid' | 'pending' | 'failed';

const payoutLabel = (s: Payout['payoutStatus']) =>
  s === 'paid' ? 'Paid' : s === 'failed' ? 'Failed' : s === 'awaiting_bank' ? 'Add a bank account' : 'On its way';

const tone = (s: Payout['payoutStatus']) =>
  s === 'paid' ? 'bg-emerald-100 text-emerald-700' : s === 'failed' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700';

const csvCell = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;

export default function EarningsPage() {
  const { data, error, isLoading, mutate } = useEarnings();
  const [filter, setFilter] = useState<Filter>('all');

  const rows = useMemo(
    () => (data?.payouts ?? []).filter((p) => filter === 'all' || (filter === 'paid' ? p.payoutStatus === 'paid' : filter === 'failed' ? p.payoutStatus === 'failed' : p.payoutStatus !== 'paid' && p.payoutStatus !== 'failed')),
    [data, filter],
  );

  const exportCsv = () => {
    if (!data) return;
    const lines = [
      ['Date', 'Service', 'Client', 'Amount (NGN)', 'Platform fee (NGN)', 'Status'].join(','),
      ...data.payouts.map((p) => [csvCell(new Date(p.createdAt).toISOString().slice(0, 10)), csvCell(p.booking.service.name), csvCell(p.booking.buyer.name ?? ''), p.amount, p.commission, csvCell(payoutLabel(p.payoutStatus))].join(',')),
    ];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `oja-earnings-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-oja-bg-dark pb-32">
      <header className="bg-white dark:bg-oja-surface-dark border-b border-slate-200/60 dark:border-white/10 sticky top-0 z-40 px-4 sm:px-6 py-5">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Earnings</h1>
            <p className="text-xs text-slate-500 mt-0.5">Paid to your bank automatically once a client confirms a job</p>
          </div>
          <button onClick={exportCsv} disabled={!data?.payouts.length} className={`${btnGhost} inline-flex items-center gap-1.5`}><Download size={13} /> Export CSV</button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-6 space-y-6">
        {isLoading ? <Loading /> : error ? <ErrorState error={error} onRetry={() => void mutate()} /> : data && (
          <>
            {data.pendingPayout > 0 && !data.bank && (
              <Link href="/payouts" className="flex items-center gap-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 px-4 py-3 text-xs font-semibold">
                <AlertTriangle size={16} className="shrink-0" /> You have {naira(data.pendingPayout)} waiting. Add a bank account so we can pay you.
              </Link>
            )}
            {data.failedPayouts > 0 && (
              <Link href="/payouts" className="flex items-center gap-3 rounded-2xl bg-red-50 border border-red-200 text-red-900 px-4 py-3 text-xs font-semibold">
                <AlertTriangle size={16} className="shrink-0" /> {data.failedPayouts} payout{data.failedPayouts > 1 ? 's' : ''} failed. Check your bank details.
              </Link>
            )}

            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3" aria-label="Balances">
              {[
                { label: 'In escrow', value: data.inEscrow, icon: ShieldCheck, hint: 'Secured, released on confirmation' },
                { label: 'Pending payout', value: data.pendingPayout, icon: Wallet, hint: 'On its way to your bank' },
                { label: 'Paid out', value: data.paidOut, icon: Banknote, hint: 'Lifetime' },
              ].map((s) => (
                <div key={s.label} className={card}>
                  <s.icon size={18} className="text-oja-teal mb-2" />
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{s.label}</p>
                  <p className="text-xl font-black text-slate-900 dark:text-white mt-0.5">{naira(s.value)}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{s.hint}</p>
                </div>
              ))}
              <div className={card}>
                <Landmark size={18} className="text-oja-teal mb-2" />
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Payout account</p>
                {data.bank ? (
                  <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">{data.bank.bankName} •••• {data.bank.last4}</p>
                ) : (
                  <p className="text-sm font-bold text-amber-600 mt-0.5">Not set up</p>
                )}
                <Link href="/payouts" className="text-[11px] font-bold text-oja-teal mt-1 inline-block">{data.bank ? 'Change' : 'Add account'}</Link>
              </div>
            </section>

            <section aria-labelledby="history">
              <div className="flex items-center justify-between mb-3">
                <h2 id="history" className="text-sm font-black text-slate-900 dark:text-white">Payout history</h2>
                <div className="flex gap-1">
                  {(['all', 'pending', 'paid', 'failed'] as Filter[]).map((f) => (
                    <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)} className={`text-[11px] font-bold capitalize rounded-full px-3 py-1.5 ${filter === f ? 'bg-oja-teal text-white' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5'}`}>{f}</button>
                  ))}
                </div>
              </div>
              {rows.length === 0 ? <Empty title="No payouts yet" hint="Once a client confirms a finished job, your earnings appear here." /> : (
                <ul className="space-y-2">
                  {rows.map((p) => (
                    <li key={p.id} className={`${card} !p-4`}>
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{p.booking.service.name}</p>
                          <p className="text-xs text-slate-500 truncate">{p.booking.buyer.name ?? 'Client'} · {formatDate(p.createdAt)}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-black text-slate-900 dark:text-white">{naira(p.amount)}</p>
                          <span className={`text-[10px] font-bold rounded-full px-2 py-0.5 ${tone(p.payoutStatus)}`}>{payoutLabel(p.payoutStatus)}</span>
                        </div>
                      </div>
                      {p.payoutStatus === 'failed' && p.failureReason && <p className="text-[11px] text-red-600 mt-2">{p.failureReason}</p>}
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Platform fee on this job: {naira(p.commission)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
