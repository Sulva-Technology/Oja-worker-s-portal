"use client";

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import useSWR from 'swr';
import { ChevronLeft, Send } from 'lucide-react';
import * as api from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';
import { useConversations } from '@/lib/hooks';
import { initials } from '@/lib/format';
import { ErrorState, Loading } from '@/components/ui';

export default function ChatPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { data: conversations, mutate: mutateConversations } = useConversations();
  const { data: messages, error, isLoading, mutate } = useSWR(`chat/${id}`, () => api.getMessages(id), { refreshInterval: 5_000 });
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  const name = conversations?.find((c) => c.userId === id)?.name ?? 'Client';
  const unreadFromThem = messages?.some((m) => m.senderId === id && !m.readAt) ?? false;

  // Keep the newest message in view.
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [messages?.length]);

  // Opening the thread (or a new message arriving while it is open) marks it read.
  useEffect(() => {
    if (!unreadFromThem) return;
    void api.markConversationRead(id).then(() => mutateConversations()).catch(() => undefined);
  }, [unreadFromThem, id, mutateConversations]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = text.trim();
    if (!content) return;
    setSending(true);
    setSendError(null);
    try {
      await api.sendMessage(id, content);
      setText('');
      await mutate();
      void mutateConversations();
    } catch (err) {
      setSendError(api.errorMessage(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 dark:bg-oja-bg-dark">
      <header className="bg-white dark:bg-oja-surface-dark border-b border-slate-200/60 dark:border-white/10 px-4 py-3 flex items-center gap-3">
        <Link href="/messages" aria-label="Back to messages" className="p-2 -ml-2 text-slate-500"><ChevronLeft size={22} /></Link>
        <div className="h-9 w-9 rounded-full bg-oja-teal/10 text-oja-teal font-black text-xs flex items-center justify-center">{initials(name)}</div>
        <p className="font-bold text-slate-900 dark:text-white text-sm">{name}</p>
      </header>

      <div ref={scroller} className="flex-1 overflow-y-auto px-4 py-4 space-y-2 max-w-3xl w-full mx-auto" aria-live="polite">
        {isLoading ? <Loading /> : error ? <ErrorState error={error} onRetry={() => void mutate()} /> : messages?.length === 0 ? (
          <p className="text-center text-xs text-slate-500 dark:text-slate-400 py-10">No messages yet. Say hello.</p>
        ) : (
          messages?.map((m) => {
            const mine = m.senderId === user.id;
            return (
              <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm whitespace-pre-wrap break-words ${mine ? 'bg-oja-teal text-white rounded-br-md' : 'bg-white dark:bg-oja-surface-dark text-slate-800 dark:text-slate-100 border border-slate-200/60 dark:border-white/10 rounded-bl-md'}`}>
                  {m.content}
                  <span className={`block text-[10px] mt-0.5 ${mine ? 'text-white/70' : 'text-slate-500 dark:text-slate-400'}`}>
                    {new Date(m.timestamp).toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={send} className="bg-white dark:bg-oja-surface-dark border-t border-slate-200/60 dark:border-white/10 px-4 py-3 pb-safe">
        {sendError && <p role="alert" className="text-xs font-semibold text-red-600 mb-2 max-w-3xl mx-auto">{sendError}</p>}
        <div className="flex gap-2 max-w-3xl mx-auto">
          <input aria-label="Message" maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message" className="flex-1 bg-slate-50 dark:bg-oja-bg-dark border border-slate-200 dark:border-white/10 rounded-full px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-oja-teal" />
          <button disabled={sending || !text.trim()} aria-label="Send" className="h-11 w-11 rounded-full bg-oja-teal text-white flex items-center justify-center disabled:opacity-50"><Send size={18} /></button>
        </div>
      </form>
    </div>
  );
}
