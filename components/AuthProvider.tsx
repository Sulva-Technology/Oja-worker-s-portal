'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import AuthGateway from '@/components/AuthGateway';
import { EmailVerifyBanner } from '@/components/EmailVerifyBanner';
import * as api from '@/lib/api';
import type { Me } from '@/lib/api';

interface AuthContextType {
    user: Me;
    refreshUser: () => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/** Pages that must work without a session (the reset link in an e-mail). */
const PUBLIC_PATHS = ['/reset-password', '/verify-email', '/offline'];

/** A worker can't be listed until they have said where they work and what they do. */
export const profileComplete = (me: Me) => !!me.workerProfile && !!me.workerProfile.location && me.workerProfile.categories.length > 0;

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const [user, setUser] = useState<Me | null>(null);
    const [ready, setReady] = useState(false);

    const refreshUser = useCallback(async () => {
        if (!api.hasSession()) {
            setUser(null);
            return;
        }
        try {
            const me = await api.getMe();
            if (me.role !== 'worker') throw new Error('wrong portal');
            setUser(me);
        } catch (e) {
            // A network blip must not sign the worker out; only a rejected session does.
            if (e instanceof api.ApiError && (e.status === 401 || e.status === 403)) api.clearTokens();
            else if (!(e instanceof api.ApiError)) {
                if (e instanceof Error && e.message === 'wrong portal') api.clearTokens();
                else return;
            } else api.clearTokens();
            setUser(null);
        }
    }, []);

    useEffect(() => {
        // The session lives in localStorage, which only exists in the browser, so it is restored after mount.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void refreshUser().finally(() => setReady(true));
        const onLogout = () => setUser(null);
        window.addEventListener(api.LOGOUT_EVENT, onLogout);
        return () => window.removeEventListener(api.LOGOUT_EVENT, onLogout);
    }, [refreshUser]);

    const mustOnboard = !!user && !profileComplete(user) && !pathname?.startsWith('/onboarding') && !pathname?.startsWith('/help') && !pathname?.startsWith('/verify-email');
    useEffect(() => {
        if (mustOnboard) router.replace('/onboarding');
    }, [mustOnboard, router]);

    const value = useMemo<AuthContextType | null>(
        () =>
            user
                ? {
                      user,
                      refreshUser,
                      logout: async () => {
                          await api.logout();
                          setUser(null);
                      },
                  }
                : null,
        [user, refreshUser],
    );

    if (!ready) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-oja-bg-dark flex flex-col items-center justify-center gap-3" role="status">
                <div className="w-10 h-10 rounded-full bg-oja-teal flex items-center justify-center animate-bounce shadow-lg">
                    <span className="text-white font-black text-xl leading-none">O</span>
                </div>
                <div className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Loading Oja…</div>
            </div>
        );
    }

    if (!value) {
        if (PUBLIC_PATHS.some((p) => pathname?.startsWith(p))) return <>{children}</>;
        return <AuthGateway initialMode={pathname?.startsWith('/signup') ? 'signup' : 'signin'} onAuthSuccess={refreshUser} />;
    }

    if (mustOnboard) return null;
    return (
        <AuthContext.Provider value={value}>
            <EmailVerifyBanner />
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within an AuthProvider');
    return context;
}
