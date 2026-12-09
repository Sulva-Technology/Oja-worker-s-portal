"use client";

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Clock, MapPin } from 'lucide-react';
import type { Booking } from '@/lib/api';
import { useWorkerBookings } from '@/lib/hooks';
import { naira } from '@/lib/format';
import { Empty, ErrorState, Loading, card } from '@/components/ui';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
// Cancelled work is not on the schedule.
const scheduled = (b: Booking) => b.status !== 'cancelled';

const tone = (s: Booking['status']) =>
  s === 'pending' ? 'bg-amber-100 text-amber-700' : s === 'completed' ? 'bg-emerald-100 text-emerald-700' : s === 'disputed' ? 'bg-red-100 text-red-700' : 'bg-oja-teal/10 text-oja-teal';

export default function CalendarPage() {
  const { data: bookings, error, isLoading, mutate } = useWorkerBookings();
  const [cursor, setCursor] = useState(() => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), 1); });
  const [selected, setSelected] = useState(() => new Date());

  const byDay = useMemo(() => {
    const map = new Map<string, Booking[]>();
    for (const b of bookings ?? []) {
      if (!scheduled(b)) continue;
      const k = dayKey(new Date(b.scheduledDate));
      map.set(k, [...(map.get(k) ?? []), b]);
    }
    for (const list of map.values()) list.sort((a, b) => +new Date(a.scheduledDate) - +new Date(b.scheduledDate));
    return map;
  }, [bookings]);

  const cells = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const count = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
    return [...Array(first.getDay()).fill(null), ...Array.from({ length: count }, (_, i) => new Date(cursor.getFullYear(), cursor.getMonth(), i + 1))] as (Date | null)[];
  }, [cursor]);

  const today = dayKey(new Date());
  const items = byDay.get(dayKey(selected)) ?? [];
  const shift = (n: number) => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + n, 1));

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-oja-bg-dark pb-32">
      <header className="bg-white dark:bg-oja-surface-dark border-b border-slate-200/60 dark:border-white/10 px-4 sm:px-6 py-5">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Schedule</h1>
          <p className="text-xs text-slate-500 mt-0.5">Your accepted and requested jobs by day</p>
        </div>
      </header>

      <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-6 space-y-5">
        {isLoading ? <Loading /> : error ? <ErrorState error={error} onRetry={() => void mutate()} /> : (
          <>
            <section className={card} aria-label="Calendar">
              <div className="flex items-center justify-between mb-3">
                <button aria-label="Previous month" onClick={() => shift(-1)} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5"><ChevronLeft size={18} /></button>
                <h2 className="text-sm font-black text-slate-900 dark:text-white">{cursor.toLocaleDateString('en-NG', { month: 'long', year: 'numeric' })}</h2>
                <button aria-label="Next month" onClick={() => shift(1)} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5"><ChevronRight size={18} /></button>
              </div>
              <div className="grid grid-cols-7 text-center text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">{DAYS.map((d) => <span key={d}>{d}</span>)}</div>
              <div className="grid grid-cols-7 gap-1">
                {cells.map((d, i) => {
                  if (!d) return <span key={`b${i}`} />;
                  const k = dayKey(d);
                  const n = byDay.get(k)?.length ?? 0;
                  const isSel = k === dayKey(selected);
                  return (
                    <button key={k} onClick={() => setSelected(d)} aria-label={`${d.toDateString()}${n ? `, ${n} job${n > 1 ? 's' : ''}` : ''}`} aria-pressed={isSel} className={`aspect-square rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-0.5 ${isSel ? 'bg-oja-teal text-white' : k === today ? 'ring-2 ring-oja-teal/40 text-oja-teal' : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5'}`}>
                      {d.getDate()}
                      {n > 0 && <span className={`h-1.5 w-1.5 rounded-full ${isSel ? 'bg-white' : 'bg-oja-orange'}`} />}
                    </button>
                  );
                })}
              </div>
            </section>

            <section aria-label="Jobs on this day">
              <h2 className="text-sm font-black text-slate-900 dark:text-white mb-3">{selected.toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
              {items.length === 0 ? <Empty title="Nothing scheduled" /> : (
                <ul className="space-y-3">
                  {items.map((b) => (
                    <li key={b.id} className={card}>
                      <div className="flex justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 dark:text-white truncate">{b.service.name}</p>
                          <p className="text-xs text-slate-500 truncate">{b.buyer.name ?? 'Oja client'}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-black text-oja-teal">{naira(b.price - b.commission)}</p>
                          <span className={`text-[10px] font-bold uppercase rounded-full px-2 py-0.5 ${tone(b.status)}`}>{b.status}</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 mt-2">
                        <span className="inline-flex items-center gap-1"><Clock size={12} /> {new Date(b.scheduledDate).toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })}</span>
                        {b.address && <span className="inline-flex items-center gap-1"><MapPin size={12} className="text-oja-orange" /> {b.address}</span>}
                      </div>
                      {b.notes && <p className="text-xs text-slate-600 dark:text-slate-300 mt-2">{b.notes}</p>}
                      <Link href="/jobs" className="text-[11px] font-bold text-oja-teal mt-2 inline-block">Manage in Jobs</Link>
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
