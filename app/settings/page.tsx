"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import useSWR from 'swr';
import { useTheme } from 'next-themes';
import { ChevronLeft } from 'lucide-react';
import * as api from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';
import { PASSWORD_HINT, passwordOk } from '@/lib/format';
import { btnGhost, btnPrimary, card, inputCls, useToast } from '@/components/ui';

// Events a worker actually receives e-mail for. Default is on; a row exists only once changed.
const EVENTS: { id: string; label: string; hint: string }[] = [
  { id: 'booking_requested', label: 'New booking requests', hint: 'When a client asks to book you' },
  { id: 'payment_received', label: 'Client paid into escrow', hint: 'Safe to start the job' },
  { id: 'payment_released', label: 'Payment released', hint: 'When a client confirms and your payout starts' },
  { id: 'booking_cancelled', label: 'Cancellations', hint: 'When a booking is cancelled or refunded' },
  { id: 'dispute_opened', label: 'Disputes', hint: 'Opened and resolved disputes' },
  { id: 'application_accepted', label: 'Job applications', hint: 'When a buyer accepts your proposal' },
  { id: 'verification_result', label: 'Verification result', hint: 'When your ID review is finished' },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className={`${card} space-y-4`}>
      <h2 className="text-sm font-black text-slate-900 dark:text-white">{title}</h2>
      {children}
    </section>
  );
}

export default function SettingsPage() {
  const { user, logout, refreshUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const { toast, show } = useToast();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // next-themes only knows the real theme in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  // Password
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [pwBusy, setPwBusy] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);

  // Two-step sign-in
  const [setup, setSetup] = useState<{ secret: string; qrCodeDataUrl: string } | null>(null);
  const [tfCode, setTfCode] = useState('');
  const [tfBusy, setTfBusy] = useState(false);
  const [tfError, setTfError] = useState<string | null>(null);

  // Notifications
  const { data: prefs, mutate: mutatePrefs } = useSWR('prefs', api.getNotificationPreferences);
  const enabled = (id: string) => prefs?.find((p) => p.channel === 'email' && p.eventType === id)?.enabled ?? true;

  // Danger zone
  const [confirmDelete, setConfirmDelete] = useState(false);

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordOk(next)) return setPwError(PASSWORD_HINT);
    setPwBusy(true);
    setPwError(null);
    try {
      await api.changePassword(current, next);
      setCurrent('');
      setNext('');
      show('Password changed. Other devices have been signed out.');
    } catch (err) {
      setPwError(api.errorMessage(err));
    } finally {
      setPwBusy(false);
    }
  };

  const tf = async (fn: () => Promise<unknown>, ok: string, after?: () => void) => {
    setTfBusy(true);
    setTfError(null);
    try {
      await fn();
      await refreshUser();
      setTfCode('');
      after?.();
      show(ok);
    } catch (err) {
      setTfError(api.errorMessage(err));
    } finally {
      setTfBusy(false);
    }
  };

  const toggle = async (id: string, value: boolean) => {
    try {
      await api.setNotificationPreference(id, value);
      await mutatePrefs();
    } catch (err) {
      show(api.errorMessage(err));
    }
  };

  const exportData = async () => {
    try {
      const data = await api.exportMyData();
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'oja-my-data.json';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      show(api.errorMessage(err));
    }
  };

  const run = (fn: () => Promise<unknown>, ok: string) => async () => {
    try {
      await fn();
      show(ok);
    } catch (err) {
      show(api.errorMessage(err));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-oja-bg-dark pb-32">
      {toast}
      <header className="bg-white dark:bg-oja-surface-dark border-b border-slate-200/60 dark:border-white/10 px-4 py-5">
        <div className="max-w-xl mx-auto flex items-center gap-3">
          <Link href="/profile" aria-label="Back to profile" className="p-2 -ml-2 text-slate-500"><ChevronLeft size={22} /></Link>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Settings &amp; security</h1>
        </div>
      </header>

      <div className="max-w-xl mx-auto mt-6 px-4 space-y-5">
        <Section title="Appearance">
          <div className="flex gap-2" role="radiogroup" aria-label="Theme">
            {['system', 'light', 'dark'].map((t) => (
              <button key={t} role="radio" aria-checked={mounted && theme === t} onClick={() => setTheme(t)} className={`flex-1 capitalize text-xs font-bold rounded-xl py-2.5 border ${mounted && theme === t ? 'bg-oja-teal text-white border-oja-teal' : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'}`}>{t}</button>
            ))}
          </div>
        </Section>

        <Section title="Change password">
          <form onSubmit={changePassword} className="space-y-3">
            {pwError && <p role="alert" className="text-xs font-semibold text-red-600">{pwError}</p>}
            <input aria-label="Current password" type="password" autoComplete="current-password" required className={inputCls} placeholder="Current password" value={current} onChange={(e) => setCurrent(e.target.value)} />
            <input aria-label="New password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} className={inputCls} placeholder="New password" value={next} onChange={(e) => setNext(e.target.value)} />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">{PASSWORD_HINT}</p>
            <button disabled={pwBusy} className={btnPrimary}>{pwBusy ? 'Saving…' : 'Change password'}</button>
          </form>
        </Section>

        <Section title="Two-step sign-in">
          {tfError && <p role="alert" className="text-xs font-semibold text-red-600">{tfError}</p>}
          {user.twoFactorEnabled ? (
            <>
              <p className="text-xs text-slate-500">Enabled. You will be asked for a 6-digit code from your authenticator app when you sign in. Enter a current code to turn it off.</p>
              <div className="flex gap-2">
                <input aria-label="Authenticator code" inputMode="numeric" maxLength={6} className={inputCls} placeholder="123456" value={tfCode} onChange={(e) => setTfCode(e.target.value.replace(/\D/g, ''))} />
                <button disabled={tfBusy || tfCode.length !== 6} className={btnGhost} onClick={() => tf(() => api.disableTwoFactor(tfCode), 'Two-step sign-in turned off.')}>Turn off</button>
              </div>
            </>
          ) : setup ? (
            <>
              <p className="text-xs text-slate-500">Scan this QR code with Google Authenticator, 1Password or Authy, then enter the 6-digit code it shows.</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={setup.qrCodeDataUrl} alt="Authenticator QR code" width={180} height={180} className="rounded-xl border border-slate-200 mx-auto bg-white" />
              <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center break-all">Can&apos;t scan? Enter this key: <span className="font-mono font-bold">{setup.secret}</span></p>
              <div className="flex gap-2">
                <input aria-label="Authenticator code" inputMode="numeric" maxLength={6} className={inputCls} placeholder="123456" value={tfCode} onChange={(e) => setTfCode(e.target.value.replace(/\D/g, ''))} />
                <button disabled={tfBusy || tfCode.length !== 6} className={btnPrimary} onClick={() => tf(() => api.confirmTwoFactor(tfCode), 'Two-step sign-in is on.', () => setSetup(null))}>Confirm</button>
              </div>
            </>
          ) : (
            <>
              <p className="text-xs text-slate-500">Protect your earnings: require a code from your phone in addition to your password.</p>
              <button disabled={tfBusy} className={btnPrimary} onClick={() => tf(async () => setSetup(await api.startTwoFactor()), 'Scan the code to continue.')}>Set up</button>
            </>
          )}
        </Section>

        <Section title="E-mail notifications">
          <ul className="divide-y divide-slate-100 dark:divide-white/5">
            {EVENTS.map((ev) => (
              <li key={ev.id} className="flex items-center justify-between gap-3 py-3">
                <div><p className="text-sm font-bold text-slate-900 dark:text-white">{ev.label}</p><p className="text-xs text-slate-500">{ev.hint}</p></div>
                <input type="checkbox" role="switch" aria-label={ev.label} className="h-5 w-5 accent-oja-teal" checked={enabled(ev.id)} disabled={!prefs} onChange={(e) => void toggle(ev.id, e.target.checked)} />
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Sessions & data">
          <div className="flex flex-wrap gap-2">
            <button className={btnGhost} onClick={run(async () => { await api.logoutEverywhere(); await logout(); }, 'Signed out everywhere.')}>Sign out of all devices</button>
            <button className={btnGhost} onClick={() => void exportData()}>Download my data</button>
            <button className={btnGhost} onClick={() => void logout()}>Sign out</button>
          </div>
        </Section>

        <Section title="Danger zone">
          <p className="text-xs text-slate-500">Deactivating hides your profile and pauses requests; you can come back by signing in. Deleting erases your personal details permanently, and is refused while you have active bookings or an unsettled payout.</p>
          <div className="flex flex-wrap gap-2">
            <button className={btnGhost} onClick={run(async () => { await api.deactivateAccount(); await logout(); }, 'Account deactivated.')}>Deactivate account</button>
            {!confirmDelete ? (
              <button className={`${btnGhost} !text-red-600 !border-red-200`} onClick={() => setConfirmDelete(true)}>Delete account…</button>
            ) : (
              <button className={`${btnPrimary} !bg-red-600`} onClick={run(async () => { await api.deleteAccount(); await logout(); }, 'Account deleted.')}>Yes, delete permanently</button>
            )}
          </div>
        </Section>
      </div>
    </div>
  );
}
