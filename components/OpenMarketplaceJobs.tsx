'use client';

import React, { useState } from 'react';
import useSWR from 'swr';
import { Calendar, CheckCircle2, MapPin, Send } from 'lucide-react';
import * as api from '@/lib/api';
import type { OpenJob } from '@/lib/api';
import { formatDate, naira } from '@/lib/format';
import { Empty, ErrorState, Loading, btnGhost, btnPrimary, card, inputCls, useToast } from '@/components/ui';

/** Jobs buyers have posted publicly; the worker can send a short proposal. Applying never reveals other applicants. */
export default function OpenMarketplaceJobs() {
  const { data, error, isLoading, mutate } = useSWR('jobs/open', () => api.getOpenJobs({ limit: 50 }), { refreshInterval: 60_000 });
  const { data: mine, mutate: mutateMine } = useSWR('jobs/applications/mine', api.getMyApplications);
  const { toast, show } = useToast();
  const [applying, setApplying] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [price, setPrice] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const open = (job: OpenJob) => {
    setApplying(job.id);
    setMessage('');
    setPrice(job.budget ? String(job.budget) : '');
    setFormError(null);
  };

  const submit = async (e: React.FormEvent, jobId: string) => {
    e.preventDefault();
    if (message.trim().length < 10) return setFormError('Tell the buyer a little about how you will do the job (10+ characters).');
    setBusy(true);
    setFormError(null);
    try {
      await api.applyToJob(jobId, message.trim(), price ? Number(price) : undefined);
      show('Proposal sent. You will be notified if the buyer accepts.');
      setApplying(null);
      await Promise.all([mutate(), mutateMine()]);
    } catch (err) {
      setFormError(api.errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (isLoading) return <Loading label="Loading open jobs…" />;
  if (error) return <ErrorState error={error} onRetry={() => void mutate()} />;

  return (
    <div className="space-y-8">
      {toast}
      <section aria-labelledby="open-jobs">
        <h2 id="open-jobs" className="text-sm font-black text-slate-900 dark:text-white mb-3">Open jobs from buyers</h2>
        {data && data.items.length === 0 ? (
          <Empty title="No open jobs right now" hint="New jobs appear here as buyers post them. Check back soon." />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {data?.items.map((job) => (
              <article key={job.id} className={card}>
                <div className="flex justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-oja-teal bg-oja-teal/10 rounded-full px-2.5 py-1">{job.category}</span>
                    <h3 className="font-bold text-slate-900 dark:text-white mt-2">{job.title}</h3>
                  </div>
                  <p className="text-lg font-black text-oja-teal dark:text-oja-seafoam whitespace-nowrap">{job.budget ? naira(job.budget) : 'Open budget'}</p>
                </div>
                {job.description && <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-3">{job.description}</p>}
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 mt-3">
                  <span className="inline-flex items-center gap-1"><MapPin size={12} className="text-oja-orange" /> {job.location}</span>
                  {job.scheduledDate && <span className="inline-flex items-center gap-1"><Calendar size={12} /> {formatDate(job.scheduledDate)}</span>}
                  <span>{job.applicationCount} applied</span>
                </div>

                {job.myApplication ? (
                  <p className="mt-4 text-xs font-bold text-teal-700 dark:text-teal-300 inline-flex items-center gap-1.5"><CheckCircle2 size={14} /> You applied — {job.myApplication.status}</p>
                ) : applying === job.id ? (
                  <form onSubmit={(e) => submit(e, job.id)} className="mt-4 space-y-3">
                    {formError && <p role="alert" className="text-xs font-semibold text-red-600">{formError}</p>}
                    <textarea aria-label="Your proposal" rows={3} maxLength={2000} className={inputCls} placeholder="How will you do the job? When can you start?" value={message} onChange={(e) => setMessage(e.target.value)} />
                    <input aria-label="Your price in naira" type="number" min={1} className={inputCls} placeholder="Your price (₦)" value={price} onChange={(e) => setPrice(e.target.value)} />
                    <div className="flex gap-2">
                      <button type="button" className={btnGhost} onClick={() => setApplying(null)}>Cancel</button>
                      <button disabled={busy} className={`${btnPrimary} flex-1 inline-flex items-center justify-center gap-1.5`}><Send size={13} /> {busy ? 'Sending…' : 'Send proposal'}</button>
                    </div>
                  </form>
                ) : (
                  <button className={`${btnPrimary} mt-4 w-full`} onClick={() => open(job)}>Apply</button>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {mine && mine.length > 0 && (
        <section aria-labelledby="my-apps">
          <h2 id="my-apps" className="text-sm font-black text-slate-900 dark:text-white mb-3">My applications</h2>
          <ul className="space-y-2">
            {mine.map((a) => (
              <li key={a.id} className={`${card} !p-4 flex items-center justify-between gap-3`}>
                <div className="min-w-0">
                  <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{a.job.title}</p>
                  <p className="text-xs text-slate-500">{a.job.category} · {a.proposedBudget ? naira(a.proposedBudget) : 'Buyer budget'} · {formatDate(a.createdAt)}</p>
                </div>
                <span className={`text-[10px] font-bold uppercase rounded-full px-2.5 py-1 ${a.status === 'accepted' ? 'bg-emerald-100 text-emerald-700' : a.status === 'rejected' ? 'bg-slate-100 text-slate-500' : 'bg-amber-100 text-amber-700'}`}>{a.status}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
