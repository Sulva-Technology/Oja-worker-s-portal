"use client";

import { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import * as api from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';
import { btnPrimary, card, inputCls, useToast } from '@/components/ui';

export default function ServiceAreaPage() {
  const { user, refreshUser } = useAuth();
  const wp = user.workerProfile;
  const [location, setLocation] = useState(wp?.location ?? '');
  const [radius, setRadius] = useState(wp?.serviceRadius != null ? String(wp.serviceRadius) : '15');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast, show } = useToast();

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim()) return setError('Tell clients where you work.');
    const km = Number(radius);
    if (!Number.isFinite(km) || km < 0 || km > 500) return setError('Travel radius must be between 0 and 500 km.');
    setBusy(true);
    setError(null);
    try {
      await api.updateMe({ location: location.trim(), serviceRadius: km });
      await refreshUser();
      show('Service area saved.');
    } catch (err) {
      setError(api.errorMessage(err));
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
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Service area</h1>
        </div>
      </header>
      <form onSubmit={save} className={`max-w-xl mx-auto mt-6 space-y-4 ${card}`}>
        {error && <p role="alert" className="text-xs font-semibold text-red-600">{error}</p>}
        <div><label htmlFor="loc" className="text-[11px] font-bold text-slate-500 block mb-1">Base location (city / area)</label><input id="loc" className={inputCls} value={location} onChange={(e) => setLocation(e.target.value)} maxLength={200} placeholder="Lekki, Lagos" /></div>
        <div>
          <label htmlFor="rad" className="text-[11px] font-bold text-slate-500 block mb-1">How far will you travel? <span className="text-oja-teal">{radius} km</span></label>
          <input id="rad" type="range" min={0} max={100} step={1} className="w-full accent-oja-teal" value={Math.min(Number(radius) || 0, 100)} onChange={(e) => setRadius(e.target.value)} />
        </div>
        <button disabled={busy} className={`${btnPrimary} w-full !py-3.5`}>{busy ? 'Saving…' : 'Save'}</button>
      </form>
    </div>
  );
}
