"use client";

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { useConversations } from '@/lib/hooks';
import { initials } from '@/lib/format';
import { Empty, ErrorState, Loading, inputCls } from '@/components/ui';

const ago = (iso: string) => {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  if (mins < 1440) return `${Math.round(mins / 60)}h`;
  return new Date(iso).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' });
};

export default function MessagesPage() {
  const { data, error, isLoading, mutate } = useConversations();
  const [q, setQ] = useState('');
  const chats = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (data ?? []).filter((c) => !needle || c.name.toLowerCase().includes(needle) || c.lastMessage.toLowerCase().includes(needle));
  }, [data, q]);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-oja-bg-dark pb-32">
      <header className="bg-white dark:bg-oja-surface-dark border-b border-slate-200/60 dark:border-white/10 sticky top-0 z-40 px-4 sm:px-6 py-5">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-4">Messages</h1>
          <div className="relative">
            <input aria-label="Search conversations" className={`${inputCls} pl-10`} placeholder="Search conversations" value={q} onChange={(e) => setQ(e.target.value)} />
            <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-4">
        {isLoading ? <Loading /> : error ? <ErrorState error={error} onRetry={() => void mutate()} /> : chats.length === 0 ? (
          <Empty title="No conversations yet" hint="When a client writes to you about a booking, it shows up here. You can also message a client from the Jobs tab." />
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-white/5 bg-white dark:bg-oja-surface-dark rounded-3xl border border-slate-200/60 dark:border-white/10 overflow-hidden">
            {chats.map((c) => (
              <li key={c.conversationId}>
                <Link href={`/messages/${c.userId}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-white/5">
                  <div className="h-11 w-11 shrink-0 rounded-full bg-oja-teal/10 text-oja-teal font-black flex items-center justify-center text-sm">{initials(c.name)}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2">
                      <p className={`text-sm truncate ${c.unread ? 'font-black text-slate-900 dark:text-white' : 'font-bold text-slate-700 dark:text-slate-200'}`}>{c.name}</p>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">{ago(c.lastMessageAt)}</span>
                    </div>
                    <p className={`text-xs truncate ${c.unread ? 'text-slate-700 dark:text-slate-200 font-semibold' : 'text-slate-500'}`}>{c.lastMessage}</p>
                  </div>
                  {c.unread > 0 && <span className="min-w-5 h-5 px-1.5 rounded-full bg-oja-orange text-white text-[10px] font-bold flex items-center justify-center">{c.unread}</span>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
