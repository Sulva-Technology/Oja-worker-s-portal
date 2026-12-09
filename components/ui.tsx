'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Inbox, Loader2, Sparkles } from 'lucide-react';

/** Small transient confirmation, announced to screen readers. */
export function useToast() {
    const [message, setMessage] = useState<string | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const show = useCallback((m: string) => {
        setMessage(m);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setMessage(null), 3500);
    }, []);
    useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
    const toast = message ? (
        <div role="status" className="fixed top-5 left-4 right-4 z-[60] max-w-lg mx-auto bg-slate-900 text-white dark:bg-white dark:text-slate-900 p-4 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-semibold">
            <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
            <span className="flex-1">{message}</span>
        </div>
    ) : null;
    return { toast, show };
}

export function Loading({ label = 'Loading…' }: { label?: string }) {
    return (
        <div role="status" className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500 dark:text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin" /> {label}
        </div>
    );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
    return (
        <div role="alert" className="flex flex-col items-center gap-3 py-12 text-center">
            <AlertCircle className="w-8 h-8 text-red-400" />
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">{error instanceof Error ? error.message : 'Something went wrong'}</p>
            {onRetry && <button onClick={onRetry} className="text-xs font-bold text-oja-teal border border-oja-teal/30 rounded-xl px-4 py-2">Try again</button>}
        </div>
    );
}

export function Empty({ title, hint }: { title: string; hint?: string }) {
    return (
        <div className="flex flex-col items-center gap-2 py-14 text-center">
            <Inbox className="w-9 h-9 text-slate-300" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{title}</p>
            {hint && <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">{hint}</p>}
        </div>
    );
}

export const card = 'bg-white dark:bg-oja-surface-dark rounded-3xl p-5 shadow-sm border border-slate-200/60 dark:border-white/10';
export const inputCls = 'w-full bg-slate-50 dark:bg-oja-bg-dark border border-slate-200 dark:border-white/10 rounded-xl py-3 px-4 text-sm font-medium text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-oja-teal placeholder-slate-400';
export const btnPrimary = 'bg-oja-teal hover:bg-oja-teal/90 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-all active:scale-95 disabled:opacity-50';
export const btnGhost = 'border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 font-bold py-2.5 px-4 rounded-xl text-xs hover:bg-slate-50 dark:hover:bg-white/5 disabled:opacity-50';
