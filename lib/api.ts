/**
 * Oja Worker Portal — Centralized API Client
 * Base URL: process.env.NEXT_PUBLIC_API_URL (default: http://localhost:3001/api/v1)
 *
 * Auth: JWT Bearer token stored in localStorage as `oja_access_token`
 * All authenticated requests automatically attach the token.
 */

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1';

function getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('oja_access_token');
}

async function request<T>(
    path: string,
    options: RequestInit = {},
): Promise<T> {
    const token = getToken();
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers ?? {}),
    };

    const res = await fetch(`${BASE}${path}`, { ...options, headers });

    if (!res.ok) {
        const error = await res.json().catch(() => ({ message: res.statusText }));
        throw new Error(error.message ?? 'API Error');
    }

    // 204 No Content
    if (res.status === 204) return undefined as T;
    return res.json() as Promise<T>;
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export interface RegisterPayload {
    email: string;
    password: string;
    role: 'worker';
    name?: string;
}

export interface LoginResponse {
    accessToken: string;
    user: { id: string; email: string; role: string; name?: string };
}

/** POST /api/v1/auth/register */
export const authRegister = (payload: RegisterPayload) =>
    request<LoginResponse>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
    });

/** POST /api/v1/auth/login */
export const authLogin = (email: string, password: string) =>
    request<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });

/** POST /api/v1/auth/logout */
export const authLogout = (refreshToken: string) =>
    request<void>('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
    });

/** POST /api/v1/auth/forgot-password */
export const authForgotPassword = (emailOrPhone: string) =>
    request<{ message: string }>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ emailOrPhone }),
    });

/** POST /api/v1/auth/reset-password */
export const authResetPassword = (token: string, newPassword: string) =>
    request<{ message: string }>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword }),
    });

// ─── Bookings (Worker) ───────────────────────────────────────────────────────

export interface Booking {
    id: string;
    buyerId: string;
    workerId: string;
    serviceId: string;
    status: 'pending' | 'accepted' | 'completed' | 'disputed';
    scheduledDate: string;
    price: number;
    escrowStatus: 'held' | 'released' | 'refunded';
    createdAt: string;
}

/** GET /api/v1/bookings/worker — list my jobs */
export const getWorkerBookings = () =>
    request<Booking[]>('/bookings/worker');

/** PATCH /api/v1/bookings/:id/status */
export const updateBookingStatus = (
    id: string,
    status: Booking['status'],
) =>
    request<Booking>(`/bookings/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
    });

// ─── Messages / Chat ─────────────────────────────────────────────────────────

export interface Message {
    id: string;
    senderId: string;
    receiverId: string;
    conversationId: string;
    content: string;
    timestamp: string;
}

/**
 * Messages are delivered via WebSocket (socket.io) to the chat gateway.
 * REST endpoint for history is not yet exposed; use WS gateway directly.
 * WS URL: process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:3001'
 */
export const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:3001';

// ─── Payments ────────────────────────────────────────────────────────────────

/** POST /api/v1/payments/release — release escrow */
export const releasePayment = (bookingId: string) =>
    request<{ success: boolean }>('/payments/release', {
        method: 'POST',
        body: JSON.stringify({ bookingId }),
        headers: { 'idempotency-key': `release-${bookingId}-${Date.now()}` },
    });

// ─── Profile / Worker ────────────────────────────────────────────────────────

export interface WorkerProfilePayload {
    skills?: string;
    bio?: string;
    pricing?: number;
    serviceRadius?: number;
}

/** PATCH /api/v1/users/me — update worker profile (proxied via backend users service) */
export const updateWorkerProfile = (payload: WorkerProfilePayload) =>
    request<{ message: string }>('/users/me', {
        method: 'PATCH',
        body: JSON.stringify(payload),
    });

// ─── Referrals ───────────────────────────────────────────────────────────────

/** POST /api/v1/referrals/generate */
export const generateReferralCode = () =>
    request<{ code: string }>('/referrals/generate', { method: 'POST' });

/** GET /api/v1/referrals/me */
export const getMyReferrals = () =>
    request<{ code: string; referredCount: number; rewardStatus: string }>('/referrals/me');

// ─── Notification Preferences ────────────────────────────────────────────────

/** GET /api/v1/users/me/notification-preferences */
export const getNotificationPrefs = () =>
    request<{ channel: string; eventType: string; enabled: boolean }[]>(
        '/users/me/notification-preferences',
    );

/** PATCH /api/v1/users/me/notification-preferences */
export const updateNotificationPref = (
    channel: string,
    eventType: string,
    enabled: boolean,
) =>
    request<{ message: string }>('/users/me/notification-preferences', {
        method: 'PATCH',
        body: JSON.stringify({ channel, eventType, enabled }),
    });

// ─── Account ─────────────────────────────────────────────────────────────────

/** PATCH /api/v1/users/me/deactivate */
export const deactivateAccount = () =>
    request<{ message: string }>('/users/me/deactivate', { method: 'PATCH' });

/** DELETE /api/v1/users/me */
export const deleteAccount = () =>
    request<void>('/users/me', { method: 'DELETE' });

// ─── Open Marketplace Posted Jobs ────────────────────────────────────────────

export interface PostedJob {
    id: string;
    buyerId: string;
    buyerName: string;
    title: string;
    category: string;
    location: string;
    budget?: number;
    scheduledDate?: string;
    description?: string;
    status: 'open' | 'assigned' | 'closed';
    applications: Array<{ id: string; workerId: string; workerName: string; status: string }>;
    createdAt: string;
}

/** GET /api/v1/jobs — list open posted jobs */
export const getOpenPostedJobs = () => request<PostedJob[]>('/jobs');

/** POST /api/v1/jobs/:id/apply — apply to a posted job */
export const applyToPostedJob = (
    jobId: string,
    payload: {
        workerId?: string;
        workerName: string;
        workerEmail?: string;
        message: string;
        proposedBudget?: number;
    },
) =>
    request<{ id: string }>(`/jobs/${jobId}/apply`, {
        method: 'POST',
        body: JSON.stringify(payload),
    });
