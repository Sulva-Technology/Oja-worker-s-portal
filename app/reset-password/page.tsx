'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import * as api from '@/lib/api';
import { PASSWORD_HINT, passwordOk } from '@/lib/format';

function ResetForm() {
  const token = useSearchParams().get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordOk(password)) return setError(PASSWORD_HINT);
    if (password !== confirm) return setError('Passwords do not match');
    setBusy(true);
    setError(null);
    try {
      await api.resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError(api.errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const inputCls = 'w-full bg-slate-50 dark:bg-oja-bg-dark border border-slate-200 dark:border-white/10 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2 focus:ring-oja-teal';

  return (
    <main className="min-h-screen bg-gradient-to-br from-oja-teal via-teal-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-oja-surface-dark rounded-3xl shadow-2xl p-8 space-y-5">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">Choose a new password</h1>
        {!token ? (
          <p className="text-sm text-red-600">This reset link is incomplete. Request a new one from the sign-in screen.</p>
        ) : done ? (
          <>
            <p className="text-sm text-slate-600 dark:text-slate-300">Your password has been changed. Sign in again with the new one.</p>
            <Link href="/" className="block text-center bg-oja-teal text-white font-bold py-3.5 rounded-xl text-sm">Go to sign in</Link>
          </>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            {error && <div role="alert" className="text-xs font-semibold text-red-700 bg-red-50 rounded-xl px-3 py-2.5">{error}</div>}
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              New password
              <input type="password" required minLength={8} maxLength={72} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputCls} mt-1.5 normal-case tracking-normal font-medium`} />
            </label>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 -mt-2">{PASSWORD_HINT}</p>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Confirm password
              <input type="password" required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={`${inputCls} mt-1.5 normal-case tracking-normal font-medium`} />
            </label>
            <button disabled={busy} className="w-full bg-oja-teal text-white font-bold py-3.5 rounded-xl text-sm disabled:opacity-50">{busy ? 'Saving…' : 'Set new password'}</button>
          </form>
        )}
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetForm />
    </Suspense>
  );
}
