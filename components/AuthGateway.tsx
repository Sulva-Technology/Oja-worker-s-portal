'use client';

import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import * as api from '@/lib/api';
import { PASSWORD_HINT, passwordOk } from '@/lib/format';

type Mode = 'signin' | 'signup' | 'forgot';

/** Base URL of the public site that hosts /terms and /privacy. Links are shown only when it is configured. */
const SITE_URL = (process.env.NEXT_PUBLIC_LANDING_URL ?? '').replace(/\/+$/, '');

function LegalNote() {
    const link = 'underline underline-offset-2 font-semibold';
    return (
        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
            By creating an account you agree to Oja&apos;s{' '}
            {SITE_URL ? <a href={`${SITE_URL}/terms`} target="_blank" rel="noopener noreferrer" className={link}>Terms of Service</a> : 'Terms of Service'} and{' '}
            {SITE_URL ? <a href={`${SITE_URL}/privacy`} target="_blank" rel="noopener noreferrer" className={link}>Privacy Policy</a> : 'Privacy Policy'}.
        </p>
    );
}

const inputCls =
    'w-full bg-slate-50 dark:bg-oja-bg-dark border border-slate-200 dark:border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm font-medium text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-oja-teal placeholder-slate-400';
const labelCls = 'block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5';
const btnCls =
    'w-full bg-oja-teal hover:bg-oja-teal/90 text-white font-bold py-3.5 px-4 rounded-xl text-sm transition-all flex items-center justify-center gap-2 shadow-lg active:scale-95 disabled:opacity-50';

function Field({ id, label, icon: Icon, children }: { id: string; label: string; icon: React.ElementType; children: React.ReactNode }) {
    return (
        <div>
            <label htmlFor={id} className={labelCls}>{label}</label>
            <div className="relative">
                {children}
                <Icon className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
        </div>
    );
}

/** Sign-in / sign-up / forgot-password for workers. All of it talks to the real API. */
export default function AuthGateway({ initialMode = 'signin', onAuthSuccess }: { initialMode?: Mode; onAuthSuccess: () => Promise<void> | void }) {
    const [mode, setMode] = useState<Mode>(initialMode);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);
    const [needsCode, setNeedsCode] = useState(false);

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [code, setCode] = useState('');
    const [referral, setReferral] = useState('');

    const switchMode = (m: Mode) => {
        setMode(m);
        setError(null);
        setNotice(null);
        setNeedsCode(false);
    };

    const run = async (fn: () => Promise<void>) => {
        setLoading(true);
        setError(null);
        setNotice(null);
        try {
            await fn();
        } catch (e) {
            if (e instanceof api.ApiError && e.code === '2FA_REQUIRED') {
                setNeedsCode(true);
                setNotice('Enter the 6-digit code from your authenticator app.');
            } else {
                setError(api.errorMessage(e));
            }
        } finally {
            setLoading(false);
        }
    };

    const signIn = (e: React.FormEvent) => {
        e.preventDefault();
        void run(async () => {
            await api.login(email.trim(), password, needsCode ? code.trim() : undefined);
            await onAuthSuccess();
        });
    };

    const signUp = (e: React.FormEvent) => {
        e.preventDefault();
        if (!passwordOk(password)) return setError(PASSWORD_HINT);
        void run(async () => {
            await api.register({
                email: email.trim(),
                password,
                name: name.trim(),
                ...(phone.trim() ? { phone: phone.trim() } : {}),
                ...(referral.trim() ? { referralCode: referral.trim() } : {}),
            });
            await onAuthSuccess();
        });
    };

    const forgot = (e: React.FormEvent) => {
        e.preventDefault();
        void run(async () => {
            const r = await api.forgotPassword(email.trim());
            setNotice(r.message || 'If that account exists, a reset link is on its way.');
        });
    };

    return (
        <main className="min-h-screen bg-gradient-to-br from-oja-teal via-teal-800 to-slate-900 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="text-center text-white mb-6">
                    <div className="mx-auto w-12 h-12 rounded-2xl bg-white/15 border border-white/30 flex items-center justify-center font-black text-2xl mb-3">O</div>
                    <h1 className="text-xl font-black tracking-tight">Oja for Providers</h1>
                    <p className="text-xs text-white/70 mt-1 flex items-center justify-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5" /> Payments held in escrow until the job is confirmed
                    </p>
                </div>

                <div className="bg-white dark:bg-oja-surface-dark rounded-3xl shadow-2xl p-6 sm:p-8 space-y-5">
                    {error && <div role="alert" className="text-xs font-semibold text-red-700 bg-red-50 dark:bg-red-950/30 dark:text-red-300 rounded-xl px-3 py-2.5">{error}</div>}
                    {notice && <div role="status" className="text-xs font-semibold text-teal-800 bg-teal-50 dark:bg-teal-950/30 dark:text-teal-200 rounded-xl px-3 py-2.5">{notice}</div>}

                    {mode === 'signin' && (
                        <>
                            <div>
                                <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Welcome back, partner</h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Sign in to see your requests, schedule and earnings.</p>
                            </div>
                            <form onSubmit={signIn} className="space-y-4">
                                <Field id="email" label="Email address" icon={Mail}>
                                    <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
                                </Field>
                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Password</label>
                                        <button type="button" onClick={() => switchMode('forgot')} className="text-xs font-bold text-oja-teal dark:text-oja-seafoam hover:underline">Forgot password?</button>
                                    </div>
                                    <div className="relative">
                                        <input id="password" type={showPassword ? 'text' : 'password'} required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputCls} pr-10`} />
                                        <Lock className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                        <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 hover:text-slate-600">
                                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>
                                {needsCode && (
                                    <Field id="code" label="Authenticator code" icon={KeyRound}>
                                        <input id="code" inputMode="numeric" autoComplete="one-time-code" required maxLength={6} pattern="\d{6}" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} className={`${inputCls} tracking-[0.4em]`} />
                                    </Field>
                                )}
                                <button type="submit" disabled={loading} className={btnCls}>
                                    {loading ? 'Signing in…' : <>Sign in <ArrowRight className="w-4 h-4" /></>}
                                </button>
                            </form>
                            <p className="text-center text-xs text-slate-500 dark:text-slate-400 pt-1">
                                New here?{' '}
                                <button type="button" onClick={() => switchMode('signup')} className="font-bold text-oja-teal dark:text-oja-seafoam hover:underline">Apply as a provider</button>
                            </p>
                        </>
                    )}

                    {mode === 'signup' && (
                        <>
                            <div>
                                <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Join as a service provider</h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Set up your profile, get verified, and start receiving paid requests.</p>
                            </div>
                            <form onSubmit={signUp} className="space-y-4">
                                <Field id="name" label="Full name" icon={User}>
                                    <input id="name" required minLength={2} maxLength={100} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
                                </Field>
                                <Field id="email" label="Email address" icon={Mail}>
                                    <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
                                </Field>
                                <Field id="phone" label="Phone number" icon={Phone}>
                                    <input id="phone" type="tel" autoComplete="tel" placeholder="+234 801 234 5678" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} />
                                </Field>
                                <div>
                                    <label htmlFor="new-password" className={labelCls}>Create password</label>
                                    <div className="relative">
                                        <input id="new-password" type={showPassword ? 'text' : 'password'} required minLength={8} maxLength={72} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputCls} pr-10`} />
                                        <Lock className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                        <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 hover:text-slate-600">
                                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{PASSWORD_HINT}</p>
                                </div>
                                <Field id="referral" label="Referral code (optional)" icon={KeyRound}>
                                    <input id="referral" maxLength={32} value={referral} onChange={(e) => setReferral(e.target.value.toUpperCase())} className={inputCls} />
                                </Field>
                                <LegalNote />
                                <button type="submit" disabled={loading} className={btnCls}>
                                    {loading ? 'Creating account…' : <>Create provider account <ArrowRight className="w-4 h-4" /></>}
                                </button>
                            </form>
                            <p className="text-center text-xs text-slate-500 dark:text-slate-400 pt-1">
                                Already have an account?{' '}
                                <button type="button" onClick={() => switchMode('signin')} className="font-bold text-oja-teal dark:text-oja-seafoam hover:underline">Sign in</button>
                            </p>
                        </>
                    )}

                    {mode === 'forgot' && (
                        <>
                            <div>
                                <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Reset your password</h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">We&apos;ll e-mail you a link that is valid for one hour.</p>
                            </div>
                            <form onSubmit={forgot} className="space-y-4">
                                <Field id="email" label="Email address" icon={Mail}>
                                    <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
                                </Field>
                                <button type="submit" disabled={loading} className={btnCls}>{loading ? 'Sending…' : 'Send reset link'}</button>
                            </form>
                            <p className="text-center text-xs">
                                <button type="button" onClick={() => switchMode('signin')} className="font-bold text-oja-teal dark:text-oja-seafoam hover:underline">Back to sign in</button>
                            </p>
                        </>
                    )}
                </div>
            </div>
        </main>
    );
}
