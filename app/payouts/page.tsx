"use client";

import { useState } from 'react';
import { ChevronLeft, DollarSign, Download, ArrowUpRight, Sparkles, Filter, CreditCard, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { WithdrawalModal } from '@/components/WithdrawalModal';

export default function PayoutsPage() {
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [availableBalance, setAvailableBalance] = useState(125.00);
  const [activeTab, setActiveTab] = useState<'All' | 'Completed' | 'Pending'>('All');
  const [activeToast, setActiveToast] = useState<string | null>(null);

  const [payouts, setPayouts] = useState([
    { id: 1, date: 'Oct 24, 2026', amount: 350.00, status: 'Completed', method: 'Bank ****4291' },
    { id: 2, date: 'Oct 17, 2026', amount: 420.50, status: 'Completed', method: 'Bank ****4291' },
    { id: 3, date: 'Oct 10, 2026', amount: 210.00, status: 'Completed', method: 'Bank ****4291' },
    { id: 4, date: 'Oct 03, 2026', amount: 560.25, status: 'Completed', method: 'Bank ****4291' },
  ]);

  const showToast = (message: string) => {
    setActiveToast(message);
    setTimeout(() => setActiveToast(null), 3000);
  };

  const handleDownloadStatement = () => {
    showToast("💾 Financial statement exported successfully to your downloads folder!");
  };

  const handleWithdrawSuccess = (amount: number) => {
    setAvailableBalance(prev => prev - amount);

    let bankMethod = 'Bank Transfer';
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('oja_bank_details');
      if (stored) {
        try {
          const details = JSON.parse(stored);
          bankMethod = `${details.bankName} ****${details.accountNumber.slice(-4)}`;
        } catch (e) { }
      }
    }

    const newPayout = {
      id: Date.now(),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      amount: amount,
      status: 'Pending',
      method: bankMethod
    };

    setPayouts([newPayout, ...payouts]);
    showToast(`💸 Withdrawal of $${amount.toFixed(2)} requested successfully!`);
  };

  const filteredPayouts = payouts.filter(payout => {
    if (activeTab === 'All') return true;
    return payout.status === activeTab;
  });

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-oja-bg-dark pb-32">
      {/* Toast Notification */}
      <AnimatePresence>
        {activeToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-5 left-4 right-4 z-50 max-w-md mx-auto bg-slate-900 text-white dark:bg-white dark:text-slate-900 p-4 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700/40 text-xs font-semibold"
          >
            <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
            <span className="flex-1">{activeToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="bg-white dark:bg-oja-surface-dark border-b border-slate-200/60 dark:border-white/10 sticky top-0 z-40 px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/profile" className="p-2 rounded-2xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 transition-colors">
              <ChevronLeft size={20} className="text-slate-900 dark:text-white" />
            </Link>
            <div>
              <h1 className="text-xl font-black text-slate-900 dark:text-white">Payout History & Transfers</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">Withdraw earnings and review processed statements</p>
            </div>
          </div>
          <button
            onClick={handleDownloadStatement}
            className="p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
            title="Download CSV Statement"
          >
            <Download size={18} />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        {/* Balance Card */}
        <div className="bg-gradient-to-br from-oja-teal to-teal-800 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full blur-xl -translate-y-6 translate-x-6" />
          <div className="relative z-10 flex flex-col justify-between h-full">
            <div>
              <span className="text-white/80 text-[11px] font-black uppercase tracking-wider bg-white/10 px-3 py-1 rounded-full w-max block mb-4">
                Active Provider Balance
              </span>
              <h2 className="text-4xl sm:text-5xl font-black mt-2 tracking-tight">${availableBalance.toFixed(2)}</h2>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-6 w-full mt-2">
              <button
                onClick={() => setIsWithdrawModalOpen(true)}
                disabled={availableBalance <= 0}
                className="flex-1 bg-white text-oja-teal font-extrabold text-xs py-3.5 px-6 rounded-2xl hover:bg-white/95 active:scale-95 transition-all shadow-md disabled:opacity-50 disabled:active:scale-100"
              >
                Withdraw Funds
              </button>
              <div className="flex items-center justify-between sm:justify-start gap-3 bg-white/10 text-white rounded-2xl px-5 py-3 text-xs font-semibold">
                <CreditCard size={18} />
                <span>PNC Bank Direct ****4291</span>
              </div>
            </div>
          </div>
        </div>

        {/* Search & Tabs filters */}
        <div className="flex items-center justify-between pt-4">
          <div className="flex items-center gap-1.5 p-1 bg-slate-200/50 dark:bg-white/5 rounded-2xl">
            {(['All', 'Completed', 'Pending'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`text-[10px] sm:text-xs font-bold px-4 py-2 rounded-xl transition-all ${activeTab === tab
                    ? 'bg-white dark:bg-oja-surface-dark text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mr-1">
            {filteredPayouts.length} Payments
          </span>
        </div>

        {/* Payouts list */}
        <div className="bg-white dark:bg-oja-surface-dark rounded-3xl overflow-hidden shadow-sm border border-slate-200/60 dark:border-white/10 divide-y divide-slate-100 dark:divide-white/5">
          <AnimatePresence mode="popLayout">
            {filteredPayouts.length > 0 ? (
              filteredPayouts.map((payout) => (
                <motion.div
                  key={payout.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex items-center justify-between p-5 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 rounded-2xl flex items-center justify-center shrink-0">
                      <ArrowUpRight size={20} className={payout.status === 'Pending' ? 'text-orange-500' : 'text-emerald-500'} />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-950 dark:text-white leading-tight">{payout.date}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{payout.method}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-sm text-slate-950 dark:text-white">${payout.amount.toFixed(2)}</p>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-block mt-1 ${payout.status === 'Pending'
                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                      }`}>
                      {payout.status}
                    </span>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                No processed payouts categorized under &ldquo;{activeTab}&rdquo;.
              </div>
            )}
          </AnimatePresence>
        </div>

      </div>

      <WithdrawalModal
        isOpen={isWithdrawModalOpen}
        onClose={() => setIsWithdrawModalOpen(false)}
        availableBalance={availableBalance}
        onWithdrawSuccess={handleWithdrawSuccess}
      />
    </div>
  );
}
