"use client";

import { useState } from 'react';
import Link from 'next/link';
import useSWR from 'swr';
import { Check, ChevronLeft, Landmark } from 'lucide-react';
import * as api from '@/lib/api';
import { useEarnings } from '@/lib/hooks';
import { Loading, btnPrimary, card, inputCls, useToast } from '@/components/ui';

export default function PayoutAccountPage() {
  const { data: earnings, mutate } = useEarnings();
  const { data: banks, error: banksError } = useSWR('banks', api.getBanks, { revalidateOnFocus: false });
  const [bankCode, setBankCode] = useState('');
  const [account, setAccount] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast, show } = useToast();

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankCode) return setError('Choose your bank.');
    if (!/^\d{10}$/.test(account)) return setError('Account number must be 10 digits.');
    setBusy(true);
    setError(null);
    try {
      await api.setBank(account, bankCode);
      setAccount('');
      show('Bank account verified and saved. Pending payouts are on their way.');
      await mutate();
    } catch (err) {
      setError(api.errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-oja-bg-dark pb-32">
      {toast}
      <header className="bg-white dark:bg-oja-surface-dark border-b border-slate-200/60 dark:border-white/10 sticky top-0 z-40 px-4 sm:px-6 py-5">
        <div className="max-w-xl mx-auto flex items-center gap-3">
          <Link href="/earnings" aria-label="Back to earnings" className="p-2 -ml-2 text-slate-500"><ChevronLeft size={22} /></Link>
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Payout account</h1>
            <p className="text-xs text-slate-500 mt-0.5">Where Oja sends your earnings</p>
          </div>
        </div>
      </header>

      <div className="max-w-xl mx-auto w-full px-4 sm:px-6 py-6 space-y-5">
        {!earnings ? <Loading /> : earnings.bank ? (
          <div className={`${card} flex items-center gap-3`}>
            <div className="h-11 w-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center"><Check size={20} /></div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{earnings.bank.accountName}</p>
              <p className="text-xs text-slate-500">{earnings.bank.bankName} •••• {earnings.bank.last4}</p>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 px-4 py-3 text-xs font-semibold">No account on file. Earnings are held safely until you add one.</div>
        )}

        <form onSubmit={save} className={`${card} space-y-4`}>
          <h2 className="text-sm font-black text-slate-900 dark:text-white inline-flex items-center gap-2"><Landmark size={16} /> {earnings?.bank ? 'Change bank account' : 'Add bank account'}</h2>
          <p className="text-xs text-slate-500">Nigerian bank accounts only. We confirm the account name with your bank before saving. Account numbers are never shown in full again.</p>
          {(error || banksError) && <p role="alert" className="text-xs font-semibold text-red-600">{error ?? 'Could not load the bank list. Try again shortly.'}</p>}
          <div>
            <label htmlFor="bank" className="text-[11px] font-bold text-slate-500 block mb-1">Bank</label>
            <select id="bank" className={inputCls} value={bankCode} onChange={(e) => setBankCode(e.target.value)}>
              <option value="">{banks ? 'Select your bank' : 'Loading banks…'}</option>
              {banks?.map((b) => <option key={b.code} value={b.code}>{b.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="acct" className="text-[11px] font-bold text-slate-500 block mb-1">Account number</label>
            <input id="acct" inputMode="numeric" maxLength={10} autoComplete="off" className={inputCls} value={account} onChange={(e) => setAccount(e.target.value.replace(/\D/g, ''))} />
          </div>
          <button disabled={busy} className={`${btnPrimary} w-full !py-3.5`}>{busy ? 'Verifying with your bank…' : 'Verify & save'}</button>
        </form>
      </div>
    </div>
  );
}
