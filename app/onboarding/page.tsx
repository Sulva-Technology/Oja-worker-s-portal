"use client";

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import useSWR from 'swr';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, Briefcase, Check, CreditCard, FileText, Sparkles, Upload, User } from 'lucide-react';
import * as api from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';
import { useCategories } from '@/lib/hooks';

const input = 'w-full bg-slate-50 dark:bg-oja-surface-dark border border-slate-200 dark:border-white/10 rounded-2xl px-4 py-3.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-oja-teal dark:text-white';
const label = 'text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-1';
const primary = 'flex-1 bg-oja-teal text-white font-bold py-3.5 rounded-2xl text-sm shadow-lg active:scale-95 disabled:opacity-50';
const ghost = 'px-5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 font-bold py-3.5 rounded-2xl text-sm';
const MAX_BYTES = 3 * 1024 * 1024;

const STEPS = [
  { icon: User, title: 'Your details' },
  { icon: Briefcase, title: 'Your services' },
  { icon: FileText, title: 'Verification' },
  { icon: CreditCard, title: 'Payouts' },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const wp = user.workerProfile;
  const { data: categories } = useCategories();
  const { data: banks } = useSWR('banks', api.getBanks, { revalidateOnFocus: false });

  // Resume where the worker left off: details+services done → straight to verification.
  const detailsDone = !!wp?.location && (wp?.categories.length ?? 0) > 0;
  const [step, setStep] = useState(detailsDone ? 3 : 1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(user.name ?? '');
  const [phone, setPhone] = useState(user.phone ?? '');
  const [location, setLocation] = useState(wp?.location ?? '');
  const [bio, setBio] = useState(wp?.bio ?? '');
  const [pricing, setPricing] = useState(wp?.pricing ? String(wp.pricing) : '');
  const [radius, setRadius] = useState(wp?.serviceRadius != null ? String(wp.serviceRadius) : '15');
  const [skills, setSkills] = useState(wp?.skills ?? '');
  const [picked, setPicked] = useState<string[]>(wp?.categories.map((c) => c.id) ?? []);

  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [uploaded, setUploaded] = useState(wp?.verificationStatus === 'pending' || wp?.verificationStatus === 'approved');

  const [bankCode, setBankCode] = useState('');
  const [account, setAccount] = useState('');
  const [bankSaved, setBankSaved] = useState(!!wp?.accountNumberLast4);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(api.errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const saveDetails = () => {
    if (name.trim().length < 2) return setError('Please enter your full name.');
    if (!location.trim()) return setError('Tell clients where you work.');
    setError(null);
    setStep(2);
  };

  const saveServices = () =>
    run(async () => {
      if (picked.length === 0) throw new Error('Choose at least one service you offer.');
      await api.updateMe({
        name: name.trim(),
        ...(phone.trim() ? { phone: phone.trim() } : {}),
        location: location.trim(),
        ...(bio.trim() ? { bio: bio.trim() } : {}),
        ...(skills.trim() ? { skills: skills.trim() } : {}),
        ...(pricing ? { pricing: Number(pricing) } : {}),
        serviceRadius: Number(radius) || 0,
        categoryIds: picked,
      });
      await refreshUser();
      setStep(3);
    });

  const upload = () =>
    run(async () => {
      if (!file) throw new Error('Choose a photo or PDF of your ID first.');
      if (file.size > MAX_BYTES) throw new Error('That file is larger than 3 MB.');
      await api.uploadVerification(file);
      setUploaded(true);
      await refreshUser();
      setStep(4);
    });

  const saveBank = () =>
    run(async () => {
      if (!/^\d{10}$/.test(account)) throw new Error('Account number must be 10 digits.');
      if (!bankCode) throw new Error('Choose your bank.');
      await api.setBank(account, bankCode);
      setBankSaved(true);
      await refreshUser();
      finish();
    });

  const finish = () => {
    localStorage.setItem('oja_worker_tour_pending', 'true');
    window.dispatchEvent(new Event('oja:start-tour'));
    router.push('/');
  };

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-oja-bg-dark px-4 py-8">
      <div className="max-w-xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">Set up your provider profile</h1>
            <p className="text-xs text-slate-500 mt-1">Four quick steps. Clients only see you once you are verified.</p>
          </div>
          <Link href="/help" className="text-xs font-bold text-oja-teal">Help</Link>
        </div>

        <ol className="flex gap-2 mb-6" aria-label="Progress">
          {STEPS.map((s, i) => {
            const n = i + 1;
            const Icon = s.icon;
            const state = n < step ? 'done' : n === step ? 'current' : 'todo';
            return (
              <li key={s.title} aria-current={state === 'current' ? 'step' : undefined} className={`flex-1 rounded-2xl p-2.5 text-center text-[10px] font-bold border ${state === 'current' ? 'bg-oja-teal text-white border-oja-teal' : state === 'done' ? 'bg-oja-teal/10 text-oja-teal border-oja-teal/20' : 'bg-white dark:bg-oja-surface-dark text-slate-500 dark:text-slate-400 border-slate-200 dark:border-white/10'}`}>
                {state === 'done' ? <Check size={16} className="mx-auto mb-1" /> : <Icon size={16} className="mx-auto mb-1" />}
                {s.title}
              </li>
            );
          })}
        </ol>

        <div className="bg-white dark:bg-oja-surface-dark rounded-3xl border border-slate-200 dark:border-white/10 p-5 sm:p-6 shadow-sm">
          {error && (
            <div role="alert" className="mb-4 flex gap-2 text-xs font-semibold text-red-700 bg-red-50 dark:bg-red-950/30 dark:text-red-300 rounded-xl px-3 py-2.5">
              <AlertCircle size={14} className="shrink-0 mt-0.5" /> {error}
            </div>
          )}
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                <div><label htmlFor="ob-name" className={label}>Full name</label><input id="ob-name" className={input} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></div>
                <div><label htmlFor="ob-phone" className={label}>Phone number</label><input id="ob-phone" type="tel" className={input} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+234 801 234 5678" autoComplete="tel" /></div>
                <div><label htmlFor="ob-loc" className={label}>Where do you work? (city / area)</label><input id="ob-loc" className={input} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Lekki, Lagos" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label htmlFor="ob-price" className={label}>Typical price (₦)</label><input id="ob-price" type="number" min={0} className={input} value={pricing} onChange={(e) => setPricing(e.target.value)} /></div>
                  <div><label htmlFor="ob-rad" className={label}>Travel radius (km)</label><input id="ob-rad" type="number" min={0} max={500} className={input} value={radius} onChange={(e) => setRadius(e.target.value)} /></div>
                </div>
                <div><label htmlFor="ob-bio" className={label}>About you</label><textarea id="ob-bio" rows={3} maxLength={2000} className={input} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Years of experience, what you are best at…" /></div>
                <div className="flex gap-3"><button className={primary} onClick={saveDetails}>Continue</button></div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                <div>
                  <p className={label}>Services you offer</p>
                  {!categories ? <p className="text-xs text-slate-500 dark:text-slate-400">Loading…</p> : (
                    <div className="flex flex-wrap gap-2">
                      {categories.map((c) => (
                        <button key={c.id} type="button" aria-pressed={picked.includes(c.id)} onClick={() => toggle(c.id)} className={`px-3.5 py-2 rounded-full text-xs font-bold border ${picked.includes(c.id) ? 'bg-oja-teal text-white border-oja-teal' : 'bg-slate-50 dark:bg-oja-bg-dark text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10'}`}>{c.name}</button>
                      ))}
                    </div>
                  )}
                </div>
                <div><label htmlFor="ob-skills" className={label}>Specific skills (optional)</label><input id="ob-skills" className={input} value={skills} onChange={(e) => setSkills(e.target.value)} maxLength={500} placeholder="e.g. inverter installs, pipe welding" /></div>
                <div className="flex gap-3"><button className={ghost} onClick={() => setStep(1)}>Back</button><button disabled={busy} className={primary} onClick={saveServices}>{busy ? 'Saving…' : 'Save & continue'}</button></div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="s3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                <p className="text-xs text-slate-500 leading-relaxed">Upload a clear photo or PDF of a government-issued ID (NIN slip, driver&apos;s licence, international passport or voter&apos;s card). The Oja team reviews it manually; you will be notified by e-mail. Only verified providers appear in search.</p>
                {wp?.verificationStatus === 'rejected' && wp.rejectionReason && (
                  <div className="text-xs font-semibold text-amber-800 bg-amber-50 rounded-xl px-3 py-2.5">Your previous submission was declined: {wp.rejectionReason}</div>
                )}
                {uploaded && <div className="text-xs font-semibold text-teal-800 bg-teal-50 rounded-xl px-3 py-2.5 flex gap-2"><Check size={14} /> Document received — {wp?.verificationStatus === 'approved' ? 'you are verified.' : 'awaiting review.'}</div>}
                <input ref={fileRef} type="file" accept="image/jpeg,image/png,application/pdf" className="sr-only" aria-label="ID document" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
                <button type="button" onClick={() => fileRef.current?.click()} className="w-full border-2 border-dashed border-slate-300 dark:border-white/20 rounded-2xl py-8 flex flex-col items-center gap-2 text-slate-500 hover:border-oja-teal">
                  <Upload size={22} />
                  <span className="text-xs font-bold">{file ? file.name : 'Choose JPG, PNG or PDF (max 3 MB)'}</span>
                </button>
                <div className="flex gap-3">
                  <button className={ghost} onClick={() => setStep(4)}>{uploaded ? 'Next' : 'Do this later'}</button>
                  <button disabled={busy || !file} className={primary} onClick={upload}>{busy ? 'Uploading…' : 'Upload & continue'}</button>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div key="s4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                <p className="text-xs text-slate-500 leading-relaxed">Your earnings are paid to this Nigerian bank account after the client confirms the job. We verify the account name with the bank.</p>
                {bankSaved && <div className="text-xs font-semibold text-teal-800 bg-teal-50 rounded-xl px-3 py-2.5 flex gap-2"><Check size={14} /> Account on file: {wp?.bankName} •••• {wp?.accountNumberLast4}</div>}
                <div>
                  <label htmlFor="ob-bank" className={label}>Bank</label>
                  <select id="ob-bank" className={input} value={bankCode} onChange={(e) => setBankCode(e.target.value)}>
                    <option value="">{banks ? 'Select your bank' : 'Loading banks…'}</option>
                    {banks?.map((b) => <option key={b.code} value={b.code}>{b.name}</option>)}
                  </select>
                </div>
                <div><label htmlFor="ob-acct" className={label}>Account number (10 digits)</label><input id="ob-acct" inputMode="numeric" maxLength={10} className={input} value={account} onChange={(e) => setAccount(e.target.value.replace(/\D/g, ''))} /></div>
                <div className="flex gap-3">
                  <button className={ghost} onClick={finish}>{bankSaved ? 'Finish' : 'Add later'}</button>
                  <button disabled={busy} className={primary} onClick={saveBank}>{busy ? 'Verifying…' : <span className="inline-flex items-center justify-center gap-2"><Sparkles size={14} /> Save & finish</span>}</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
