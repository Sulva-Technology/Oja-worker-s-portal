"use client";

import { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import * as api from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';
import { useCategories } from '@/lib/hooks';
import { ErrorState, Loading, btnPrimary, card, useToast } from '@/components/ui';

export default function ServicesPage() {
  const { user, refreshUser } = useAuth();
  const { data: categories, error, mutate } = useCategories();
  const [picked, setPicked] = useState<string[]>(user.workerProfile?.categories.map((c) => c.id) ?? []);
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const { toast, show } = useToast();

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const save = async () => {
    if (picked.length === 0) return setSaveError('Choose at least one service.');
    setBusy(true);
    setSaveError(null);
    try {
      await api.updateMe({ categoryIds: picked });
      await refreshUser();
      show('Services saved.');
    } catch (err) {
      setSaveError(api.errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-oja-bg-dark pb-32">
      {toast}
      <header className="bg-white dark:bg-oja-surface-dark border-b border-slate-200/60 dark:border-white/10 px-4 py-5">
        <div className="max-w-xl mx-auto flex items-center gap-3">
          <Link href="/profile" aria-label="Back to profile" className="p-2 -ml-2 text-slate-500"><ChevronLeft size={22} /></Link>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Services I offer</h1>
        </div>
      </header>
      <div className={`max-w-xl mx-auto mt-6 space-y-4 ${card}`}>
        {error ? <ErrorState error={error} onRetry={() => void mutate()} /> : !categories ? <Loading /> : (
          <>
            <p className="text-xs text-slate-500">Clients can book you for the services you tick.</p>
            {saveError && <p role="alert" className="text-xs font-semibold text-red-600">{saveError}</p>}
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button key={c.id} type="button" aria-pressed={picked.includes(c.id)} onClick={() => toggle(c.id)} className={`px-3.5 py-2 rounded-full text-xs font-bold border ${picked.includes(c.id) ? 'bg-oja-teal text-white border-oja-teal' : 'bg-slate-50 dark:bg-oja-bg-dark text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10'}`}>{c.name}</button>
              ))}
            </div>
            <button disabled={busy} onClick={save} className={`${btnPrimary} w-full !py-3.5`}>{busy ? 'Saving…' : 'Save services'}</button>
          </>
        )}
      </div>
    </div>
  );
}
