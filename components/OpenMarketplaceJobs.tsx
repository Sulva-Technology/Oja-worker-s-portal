'use client';

import React, { useEffect, useState } from 'react';
import { Briefcase, MapPin, Calendar, DollarSign, Send, CheckCircle2, Loader2 } from 'lucide-react';
import { getOpenPostedJobs, applyToPostedJob, PostedJob } from '@/lib/api';

export default function OpenMarketplaceJobs() {
  const [jobs, setJobs] = useState<PostedJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [applyingJobId, setApplyingJobId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [proposedBudget, setProposedBudget] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [appliedIds, setAppliedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    getOpenPostedJobs()
      .then((data) => setJobs(data))
      .catch(() => setJobs([]))
      .finally(() => setLoading(false));
  }, []);

  const handleApply = async (e: React.FormEvent, jobId: string) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitting(true);
    try {
      await applyToPostedJob(jobId, {
        workerName: 'Oja Verified Worker',
        message: message.trim(),
        proposedBudget: proposedBudget ? Number(proposedBudget) : undefined,
      });
      setAppliedIds((prev) => ({ ...prev, [jobId]: true }));
      setApplyingJobId(null);
      setMessage('');
      setProposedBudget('');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mb-8 p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 flex items-center text-sm text-gray-500">
        <Loader2 className="w-4 h-4 animate-spin mr-2" />
        Loading open marketplace jobs...
      </div>
    );
  }

  if (jobs.length === 0) {
    return null;
  }

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-accent" />
          <h2 className="text-lg font-bold text-gray-900 dark:text-zinc-50">
            Open Marketplace Jobs ({jobs.length})
          </h2>
        </div>
        <span className="text-xs text-gray-500 dark:text-zinc-400">
          Posted by buyers on Oja Marketplace
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {jobs.map((job) => {
          const isApplied = appliedIds[job.id];
          const isFormOpen = applyingJobId === job.id;

          return (
            <div
              key={job.id}
              className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 shadow-sm flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-gray-900 dark:text-zinc-50">{job.title}</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-accent/10 text-accent shrink-0">
                    {job.category}
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-zinc-400 mt-1">
                  Posted by {job.buyerName}
                </p>
                {job.description && (
                  <p className="text-sm text-gray-600 dark:text-zinc-300 mt-2 line-clamp-2">
                    {job.description}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-zinc-400 mt-3">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {job.location}
                  </span>
                  {job.budget !== undefined && (
                    <span className="inline-flex items-center gap-1 font-semibold text-gray-800 dark:text-zinc-200">
                      <DollarSign className="w-3.5 h-3.5" />
                      ₦{job.budget.toLocaleString()}
                    </span>
                  )}
                  {job.scheduledDate && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {job.scheduledDate}
                    </span>
                  )}
                </div>
              </div>

              {isApplied ? (
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  Application sent!
                </div>
              ) : isFormOpen ? (
                <form onSubmit={(e) => handleApply(e, job.id)} className="space-y-2.5 pt-2 border-t border-gray-100 dark:border-zinc-800">
                  <textarea
                    required
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Introduce yourself and explain why you're a great fit..."
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-xs text-gray-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      value={proposedBudget}
                      onChange={(e) => setProposedBudget(e.target.value)}
                      placeholder="Your quote (₦, optional)"
                      className="flex-1 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-xs text-gray-900 dark:text-zinc-100 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setApplyingJobId(null)}
                      className="px-3 py-1.5 rounded-full text-xs text-gray-500 hover:bg-gray-100 dark:hover:bg-zinc-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-semibold bg-accent text-white hover:bg-orange-500 disabled:opacity-50"
                    >
                      <Send className="w-3 h-3" />
                      {submitting ? 'Sending...' : 'Send'}
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  onClick={() => setApplyingJobId(job.id)}
                  className="w-full py-2 rounded-full text-xs font-semibold bg-primary text-white hover:opacity-90 transition-opacity"
                >
                  Apply for Job
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
