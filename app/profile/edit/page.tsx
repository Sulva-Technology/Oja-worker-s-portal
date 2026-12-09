"use client";

import { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import * as api from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';
import { btnPrimary, card, inputCls, useToast } from '@/components/ui';

const label = 'text-[11px] font-bold text-slate-500 block mb-1';

export default function EditProfilePage() {
  const { user, refreshUser } = useAuth();
  const wp = user.workerProfile;
  const [name, setName] = useState(user.name ?? '');
  const [phone, setPhone] = useState(user.phone ?? '');
  const [bio, setBio] = useState(wp?.bio ?? '');
  const [skills, setSkills] = useState(wp?.skills ?? '');
  const [pricing, setPricing] = useState(wp?.pricing != null ? String(wp.pricing) : '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast, show } = useToast();

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setError('Please enter your full name.');
    setBusy(true);
    setError(null);
    try {
      await api.updateMe({
        name: name.trim(),
        ...(phone.trim() ? { phone: phone.trim() } : {}),
        bio: bio.trim(),
        skills: skills.trim(),
        ...(pricing !== '' ? { pricing: Number(pricing) } : {}),
      });
      await refreshUser();
      show('Profile saved.');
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
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Edit profile</h1>
        </div>
      </header>
      <form onSubmit={save} className={`max-w-xl mx-auto mt-6 space-y-4 ${card}`}>
        {error && <p role="alert" className="text-xs font-semibold text-red-600">{error}</p>}
        <div><label htmlFor="n" className={label}>Full name</label><input id="n" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} maxLength={100} /></div>
        <div><label htmlFor="e" className={label}>Email (cannot be changed here)</label><input id="e" className={`${inputCls} opacity-60`} value={user.email} disabled /></div>
        <div><label htmlFor="p" className={label}>Phone</label><input id="p" type="tel" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+234 801 234 5678" /></div>
        <div><label htmlFor="b" className={label}>About you</label><textarea id="b" rows={4} maxLength={2000} className={inputCls} value={bio} onChange={(e) => setBio(e.target.value)} /></div>
        <div><label htmlFor="s" className={label}>Specific skills</label><input id="s" className={inputCls} value={skills} onChange={(e) => setSkills(e.target.value)} maxLength={500} /></div>
        <div><label htmlFor="pr" className={label}>Typical price (₦)</label><input id="pr" type="number" min={0} className={inputCls} value={pricing} onChange={(e) => setPricing(e.target.value)} /></div>
        <button disabled={busy} className={`${btnPrimary} w-full !py-3.5`}>{busy ? 'Saving…' : 'Save changes'}</button>
      </form>
    </div>
  );
}
