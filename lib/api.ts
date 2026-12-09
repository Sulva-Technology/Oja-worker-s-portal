/**
 * Oja Worker Portal — API client.
 *
 * All calls go to this site's own /api/oja/* proxy (see lib/bff.ts), which holds the session in httpOnly cookies:
 * no token is ever readable by page scripts. On a 401 the client asks the proxy to rotate the session once
 * (single-flight) and replays the request. If that fails the app returns to sign-in.
 * localStorage only holds a non-secret "a session probably exists" hint, to avoid pointless requests for visitors.
 */

export const API_URL = '/api/oja';
export const BUYER_PORTAL_URL = process.env.NEXT_PUBLIC_BUYER_PORTAL_URL ?? 'http://localhost:3000';

const SESSION_HINT = 'oja_worker_session';
export const LOGOUT_EVENT = 'oja:worker-logout';

export class ApiError extends Error {
    constructor(message: string, public status: number, public code?: string) {
        super(message);
    }
}

const isBrowser = () => typeof window !== 'undefined';
export const hasSession = () => isBrowser() && localStorage.getItem(SESSION_HINT) === '1';
export const markSession = () => { if (isBrowser()) localStorage.setItem(SESSION_HINT, '1'); };
export function clearTokens() {
    if (isBrowser()) localStorage.removeItem(SESSION_HINT);
}

const CLIENT_HEADER = { 'X-Oja-Client': 'web' };

let refreshing: Promise<boolean> | null = null;

async function rotateSession(): Promise<boolean> {
    try {
        const res = await fetch(`${API_URL}/auth/refresh`, { method: 'POST', headers: CLIENT_HEADER, cache: 'no-store' });
        return res.ok;
    } catch {
        return false;
    }
}

function refreshOnce(): Promise<boolean> {
    if (!refreshing) refreshing = rotateSession().finally(() => { refreshing = null; });
    return refreshing;
}

async function parseError(res: Response): Promise<ApiError> {
    const body = await res.json().catch(() => null);
    const rawMsg = body?.message;
    const message = Array.isArray(rawMsg) ? rawMsg.join(', ') : rawMsg ?? res.statusText ?? 'Request failed';
    return new ApiError(message, res.status, body?.code);
}

type Init = Omit<RequestInit, 'body'> & { json?: unknown; form?: FormData };

async function raw(path: string, init: Init = {}, retry = true): Promise<Response> {
    const headers = new Headers(init.headers);
    for (const [k, v] of Object.entries(CLIENT_HEADER)) headers.set(k, v);
    let body: string | FormData | undefined;
    if (init.json !== undefined) {
        headers.set('Content-Type', 'application/json');
        body = JSON.stringify(init.json);
    } else if (init.form) {
        body = init.form; // the browser sets the multipart boundary
    }
    const res = await fetch(`${API_URL}${path}`, { ...init, headers, body, cache: 'no-store' });
    if (res.status === 401 && retry && !path.startsWith('/auth/')) {
        if (await refreshOnce()) return raw(path, init, false);
        clearTokens();
        if (isBrowser()) window.dispatchEvent(new Event(LOGOUT_EVENT));
    }
    return res;
}

async function request<T>(path: string, init: Init = {}): Promise<T> {
    const res = await raw(path, init);
    if (!res.ok) throw await parseError(res);
    if (res.status === 204) return undefined as T;
    const text = await res.text();
    return (text ? JSON.parse(text) : undefined) as T;
}

const qs = (params: Record<string, string | number | undefined | null>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') p.set(k, String(v));
    const s = p.toString();
    return s ? `?${s}` : '';
};

export const errorMessage = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong');

// ─── Types ───────────────────────────────────────────────────────────────────

export type VerificationStatus = 'unsubmitted' | 'pending' | 'approved' | 'rejected';

export interface WorkerProfile {
    skills: string | null;
    bio: string | null;
    location: string | null;
    pricing: number | null;
    serviceRadius: number | null;
    verificationStatus: VerificationStatus;
    rejectionReason: string | null;
    bankName: string | null;
    accountName: string | null;
    accountNumberLast4: string | null;
    categories: { id: string; name: string }[];
}

export interface Me {
    id: string;
    email: string;
    name: string | null;
    phone: string | null;
    role: 'buyer' | 'worker' | 'admin';
    twoFactorEnabled: boolean;
    emailVerifiedAt: string | null;
    createdAt: string;
    workerProfile: WorkerProfile | null;
}

export interface Paged<T> { items: T[]; total: number; page: number; pageSize: number }
export interface Category { id: string; name: string; description: string | null; icon: string | null }

export type BookingStatus = 'pending' | 'accepted' | 'delivered' | 'completed' | 'cancelled' | 'disputed';
export type EscrowStatus = 'unpaid' | 'held' | 'released' | 'refunded';

export interface Booking {
    id: string;
    status: BookingStatus;
    escrowStatus: EscrowStatus;
    price: number;
    commission: number;
    scheduledDate: string;
    notes: string | null;
    address: string | null;
    createdAt: string;
    deliveredAt: string | null;
    service: { id: string; name: string };
    buyer: { id: string; name: string | null };
    worker: { id: string; name: string | null };
    disputes: { id: string; status: string }[];
    reviews: { reviewerRole: string; rating: number }[];
}

export interface PublicWorker {
    id: string;
    name: string;
    rating: number | null;
    reviewCount: number;
    completedJobs: number;
    reviews: { rating: number; comment: string | null; createdAt: string; reviewer: string }[];
}

export interface OpenJob {
    id: string;
    buyerId: string;
    buyerName: string;
    title: string;
    categoryId: string;
    category: string;
    location: string;
    budget: number | null;
    scheduledDate: string | null;
    description: string | null;
    status: 'open' | 'assigned' | 'closed';
    createdAt: string;
    applicationCount: number;
    myApplication: { id: string; status: 'pending' | 'accepted' | 'rejected' } | null;
}

export interface MyApplication {
    id: string;
    jobId: string;
    message: string;
    proposedBudget: number | null;
    status: 'pending' | 'accepted' | 'rejected';
    createdAt: string;
    job: { id: string; title: string; category: string; location: string; budget: number | null; status: string; buyerName: string };
}

export interface Payout {
    id: string;
    amount: number;
    commission: number;
    payoutStatus: 'pending' | 'processing' | 'awaiting_bank' | 'paid' | 'failed' | string;
    failureReason: string | null;
    createdAt: string;
    updatedAt: string;
    booking: { id: string; service: { name: string }; buyer: { name: string | null } };
}

export interface Earnings {
    inEscrow: number;
    pendingPayout: number;
    paidOut: number;
    failedPayouts: number;
    completedJobs: number;
    bank: { bankName: string | null; accountName: string | null; last4: string | null } | null;
    payouts: Payout[];
}

export interface Bank { name: string; code: string }

export interface Conversation {
    conversationId: string;
    userId: string;
    name: string;
    role?: string;
    lastMessage: string;
    lastMessageAt: string;
    unread: number;
}

export interface ChatMessage {
    id: string;
    senderId: string;
    receiverId: string;
    content: string;
    timestamp: string;
    readAt: string | null;
}

export interface ReferralStats {
    code?: string | null;
    invited: number;
    converted: number;
    rewardsEarned: number;
    rewardStatus: string;
}

// ─── Auth ────────────────────────────────────────────────────────────────────

async function authPost(path: string, json: unknown): Promise<unknown> {
    const res = await fetch(`${API_URL}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...CLIENT_HEADER }, body: JSON.stringify(json), cache: 'no-store' });
    if (!res.ok) throw await parseError(res);
    return res.json();
}

/** Signs in. The proxy refuses (and revokes) sessions for the wrong kind of account, so a successful call is a worker session. */
export async function login(email: string, password: string, code?: string) {
    await authPost('/auth/login', { email, password, ...(code ? { code } : {}) });
    markSession();
}

export async function register(input: { email: string; password: string; name: string; phone?: string; referralCode?: string }) {
    await authPost('/auth/register', { ...input, role: 'worker' });
    markSession();
}

export async function logout() {
    try {
        await fetch(`${API_URL}/auth/logout`, { method: 'POST', headers: CLIENT_HEADER, cache: 'no-store' });
    } catch {
        /* the local hint is cleared regardless */
    } finally {
        clearTokens();
    }
}

export const forgotPassword = (email: string) =>
    request<{ message: string }>('/auth/forgot-password', { method: 'POST', json: { emailOrPhone: email } });
export const verifyEmail = (token: string) =>
    request<{ message: string; verified: true }>('/auth/verify-email', { method: 'POST', json: { token } });
export const resendVerification = () =>
    request<{ message: string; verified: boolean }>('/auth/resend-verification', { method: 'POST' });
export const resetPassword = (token: string, newPassword: string) =>
    request<{ message: string }>('/auth/reset-password', { method: 'POST', json: { token, newPassword } });
export const changePassword = (currentPassword: string, newPassword: string) =>
    request<{ message: string }>('/auth/change-password', { method: 'POST', json: { currentPassword, newPassword } });
export const logoutEverywhere = () => request<{ message: string }>('/auth/logout-all', { method: 'POST' });
export const startTwoFactor = () => request<{ secret: string; qrCodeDataUrl: string }>('/auth/2fa/enable', { method: 'POST' });
export const confirmTwoFactor = (code: string) => request<{ message: string }>('/auth/2fa/verify', { method: 'POST', json: { code } });
export const disableTwoFactor = (code: string) => request<{ message: string }>('/auth/2fa/disable', { method: 'POST', json: { code } });

// ─── Account & profile ───────────────────────────────────────────────────────

export interface UpdateMeInput {
    name?: string;
    phone?: string;
    skills?: string;
    bio?: string;
    location?: string;
    pricing?: number;
    serviceRadius?: number;
    categoryIds?: string[];
}

export const getMe = () => request<Me>('/users/me');
export const updateMe = (dto: UpdateMeInput) => request<Me>('/users/me', { method: 'PATCH', json: dto });
export const getNotificationPreferences = () => request<{ channel: string; eventType: string; enabled: boolean }[]>('/users/me/notification-preferences');
export const setNotificationPreference = (eventType: string, enabled: boolean) =>
    request('/users/me/notification-preferences', { method: 'PATCH', json: { channel: 'email', eventType, enabled } });
export const exportMyData = () => request<unknown>('/users/me/export');
export const deactivateAccount = () => request<{ message: string }>('/users/me/deactivate', { method: 'PATCH' });
export const deleteAccount = () => request<{ message?: string }>('/users/me', { method: 'DELETE' });
/** My public profile as clients see it. Only exists once approved, so callers must tolerate a 404. */
export const getPublicProfile = (id: string) => request<PublicWorker>(`/workers/${id}`);
export const getCategories = () => request<Category[]>('/categories');

/** KYC document (jpeg/png/pdf, ≤3 MB) — reviewed manually by the Oja team. */
export const uploadVerification = (file: File) => {
    const form = new FormData();
    form.set('document', file);
    return request<{ message?: string; verificationStatus?: VerificationStatus }>('/workers/me/verification', { method: 'POST', form });
};

// ─── Bookings ────────────────────────────────────────────────────────────────

export const getWorkerBookings = () => request<Booking[]>('/bookings/worker');
export const updateBookingStatus = (id: string, status: BookingStatus, reason?: string) =>
    request<Booking>(`/bookings/${id}/status`, { method: 'PATCH', json: { status, ...(reason ? { reason } : {}) } });
export const openDispute = (id: string, reason: string) => request(`/bookings/${id}/dispute`, { method: 'POST', json: { reason } });

// ─── Earnings & payouts ──────────────────────────────────────────────────────

export const getEarnings = () => request<Earnings>('/workers/me/earnings');
export const getBanks = () => request<Bank[]>('/banks');
export const setBank = (accountNumber: string, bankCode: string) =>
    request<unknown>('/workers/me/bank', { method: 'PUT', json: { accountNumber, bankCode } });

// ─── Jobs ────────────────────────────────────────────────────────────────────

export const getOpenJobs = (p: { q?: string; categoryId?: string; page?: number; limit?: number } = {}) =>
    request<Paged<OpenJob>>(`/jobs${qs(p)}`);
export const getMyApplications = () => request<MyApplication[]>('/jobs/applications/mine');
export const applyToJob = (jobId: string, message: string, proposedBudget?: number) =>
    request<unknown>(`/jobs/${jobId}/apply`, { method: 'POST', json: { message, ...(proposedBudget ? { proposedBudget } : {}) } });

// ─── Chat (REST; the UI polls) ───────────────────────────────────────────────

export const getConversations = () => request<Conversation[]>('/chat/conversations');
export const getMessages = (userId: string) => request<ChatMessage[]>(`/chat/conversations/${userId}`);
export const sendMessage = (receiverId: string, content: string) => request<ChatMessage>('/chat/messages', { method: 'POST', json: { receiverId, content } });
export const markConversationRead = (userId: string) => request(`/chat/conversations/${userId}/read`, { method: 'PATCH' });

// ─── Referrals ───────────────────────────────────────────────────────────────

export const generateReferralCode = () => request<{ code: string }>('/referrals/generate', { method: 'POST' });
export const getMyReferrals = () => request<ReferralStats>('/referrals/me');
