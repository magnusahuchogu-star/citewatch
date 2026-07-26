import { ROLE_TABS } from '../config/constants';

export const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp']);
export const ALLOWED_IMAGE_ACCEPT = 'image/jpeg,image/png,image/gif,image/webp';
export const ALLOWED_ROLES = new Set(Object.keys(ROLE_TABS));
export const USER_ID_PATTERN = /^[a-z0-9._-]{2,32}$/i;
export const SAFE_DATA_IMAGE_PATTERN = /^data:image\/(jpeg|png|gif|webp);base64,[a-z0-9+/=\s]+$/i;

const CONTROL_CHARS = /[\u0000-\u001F\u007F]/g;

export function sanitizeText(value, maxLength = 2000) {
  return String(value ?? '')
    .replace(CONTROL_CHARS, '')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeUserId(userId) {
  const id = sanitizeText(userId, 32).toLowerCase();
  if (!USER_ID_PATTERN.test(id)) return null;
  return id;
}

export function isAllowedImageType(type) {
  return ALLOWED_IMAGE_TYPES.has(String(type ?? '').toLowerCase());
}

export function isSafeDataImageUrl(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!SAFE_DATA_IMAGE_PATTERN.test(trimmed)) return false;
  if (/svg|xml|script/i.test(trimmed.slice(0, 64))) return false;
  return true;
}

export function sanitizeAnnotation(raw) {
  if (!raw || typeof raw !== 'object') return null;

  if (raw.type === 'pin') {
    const x = Number(raw.x);
    const y = Number(raw.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return { type: 'pin', x: Math.min(100, Math.max(0, x)).toFixed(1), y: Math.min(100, Math.max(0, y)).toFixed(1) };
  }

  if (raw.type === 'box') {
    const x = Number(raw.x);
    const y = Number(raw.y);
    const w = Number(raw.w);
    const h = Number(raw.h);
    if (![x, y, w, h].every(Number.isFinite)) return null;
    return { type: 'box', x, y, w, h };
  }

  return null;
}

export async function hashPassword(password) {
  const data = new TextEncoder().encode(String(password ?? ''));
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

export async function verifyDemoPassword(password, passHash) {
  if (!passHash) return false;
  const candidate = await hashPassword(password);
  return timingSafeEqual(candidate, passHash);
}

function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

export function assertSafeStorageKeyPart(value, label = 'key') {
  const part = sanitizeText(value, 64);
  if (!part || /[:\\]/.test(part)) {
    throw new Error(`Invalid ${label} for storage.`);
  }
  return part;
}
