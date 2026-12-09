'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import * as api from '@/lib/api';

function VerifyEmail() {
  const token = useSearchParams().get('token') ?? '';
  const [state, setState] = useState<'working' | 'done' | 'error'>(token ? 'working' : 'error');
  const [message, setMessage] = useState(token ? '' : 'This confirmation link is incomplete. Request a new one from inside the app.');
  const started = useRef(false);

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true; // the link is single-use: never submit it twice (strict mode, re-renders)
    api
      .verifyEmail(token)
      .then(() => setState('done'))
      .catch((e) => {
        setState('error');
        setMessage(api.errorMessage(e));
      });
  }, [token]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-oja-teal via-teal-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-oja-surface-dark rounded-3xl shadow-2xl p-8 space-y-5 text-center">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">Email confirmation</h1>
        {state === 'working' && <p role="status" className="text-sm text-slate-500">Confirming your email…</p>}
        {state === 'done' && <p role="status" className="text-sm text-emerald-600 dark:text-emerald-400">Your email is confirmed. You can now add your bank account and upload your ID.</p>}
        {state === 'error' && <p role="alert" className="text-sm text-red-600">{message}</p>}
        <Link href="/" className="block bg-oja-teal text-white font-bold py-3.5 rounded-xl text-sm">Continue to Oja</Link>
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmail />
    </Suspense>
  );
}
