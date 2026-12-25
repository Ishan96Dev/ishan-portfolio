/**
 * Timing-safe admin session helper for Ishan's private /admin/chats inbox.
 * Strictly restricted to Ishan's two email IDs + ADMIN_DASHBOARD_SECRET passphrase.
 * Uses HMAC-SHA256 signed HttpOnly cookie.
 */

import crypto from 'node:crypto';

export const ADMIN_COOKIE_NAME = 'ishan_admin_session';
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export const ALLOWED_ADMIN_EMAILS = [
    'ishanrock1234@gmail.com',
    'ishanchakraborty2496@gmail.com',
];

export function getAdminSecret() {
    return (process.env.ADMIN_DASHBOARD_SECRET || '').trim();
}

export function normalizeAdminEmail(input) {
    if (typeof input !== 'string') return '';
    return input.trim().toLowerCase();
}

export function isAllowedAdminEmail(input) {
    const clean = normalizeAdminEmail(input);
    return ALLOWED_ADMIN_EMAILS.includes(clean);
}

export function verifyAdminCredentials(email, passphrase) {
    const secret = getAdminSecret();
    if (!secret || typeof passphrase !== 'string' || typeof email !== 'string') {
        return { ok: false, email: '' };
    }
    const cleanEmail = normalizeAdminEmail(email);
    const emailOk = ALLOWED_ADMIN_EMAILS.includes(cleanEmail);

    const a = Buffer.from(passphrase.trim(), 'utf8');
    const b = Buffer.from(secret, 'utf8');
    const passOk = a.length === b.length && crypto.timingSafeEqual(a, b);

    if (!emailOk || !passOk) {
        return { ok: false, email: '' };
    }
    return { ok: true, email: cleanEmail };
}

export function createAdminSessionToken(email) {
    const secret = getAdminSecret();
    const cleanEmail = normalizeAdminEmail(email);
    const exp = Date.now() + TOKEN_TTL_MS;
    const emailB64 = Buffer.from(cleanEmail, 'utf8').toString('base64url');
    const payload = `admin.${emailB64}.${exp}`;
    const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
    return `${payload}.${sig}`;
}

export function parseAdminSessionCookie(cookieValue) {
    const secret = getAdminSecret();
    if (!secret || !cookieValue || typeof cookieValue !== 'string') return null;
    const parts = cookieValue.split('.');
    if (parts.length !== 4 || parts[0] !== 'admin') return null;
    const [, emailB64, expStr, sig] = parts;
    const exp = Number(expStr);
    if (!Number.isFinite(exp) || Date.now() > exp) return null;

    const payload = `admin.${emailB64}.${expStr}`;
    const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
    const a = Buffer.from(sig, 'utf8');
    const b = Buffer.from(expected, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

    let email = '';
    try {
        email = Buffer.from(emailB64, 'base64url').toString('utf8');
    } catch {
        return null;
    }
    if (!isAllowedAdminEmail(email)) return null;
    return { email, exp };
}

export function verifyAdminSessionCookie(cookieValue) {
    return Boolean(parseAdminSessionCookie(cookieValue));
}
