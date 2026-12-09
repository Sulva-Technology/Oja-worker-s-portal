'use client';

import useSWR from 'swr';
import * as api from '@/lib/api';

// Without a session there is nothing to fetch (e.g. on the public reset-password page).
const key = (k: string) => (api.hasSession() ? k : null);

/** Shared data hooks. SWR de-duplicates, so a badge and a page asking for the same thing cost one request. */
export const useWorkerBookings = () => useSWR(key('bookings/worker'), api.getWorkerBookings, { refreshInterval: 30_000 });
export const useEarnings = () => useSWR(key('earnings'), api.getEarnings, { refreshInterval: 60_000 });
export const useConversations = () => useSWR(key('chat/conversations'), api.getConversations, { refreshInterval: 15_000 });
export const useCategories = () => useSWR(key('categories'), api.getCategories, { revalidateOnFocus: false });
