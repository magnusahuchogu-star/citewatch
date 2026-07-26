import { DEMO_ACCOUNTS } from '../config/constants';
import {
  sanitizeText,
  sanitizeUserId,
  isSafeDataImageUrl,
  sanitizeAnnotation,
  ALLOWED_ROLES,
} from './security';

const DEFAULT_MESSAGE = 'Something went wrong. Please try again.';

export function getErrorMessage(error, fallback = DEFAULT_MESSAGE) {
  if (typeof error === 'string' && error.trim()) return error;
  if (error instanceof Error && error.message.trim()) return error.message;
  return fallback;
}

export function safeJsonParse(value, fallback = null) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function normalizeFinding(raw) {
  if (!raw || typeof raw !== 'object' || raw.id == null) return null;

  const severity = ['critical', 'high', 'medium'].includes(raw.severity) ? raw.severity : 'medium';
  const status = ['open', 'in_progress', 'resolved'].includes(raw.status) ? raw.status : 'open';
  const photo =
    typeof raw.photo === 'string' && isSafeDataImageUrl(raw.photo) ? raw.photo.trim() : null;

  return {
    id: sanitizeText(String(raw.id), 64),
    timestamp: Number(raw.timestamp) || Date.now(),
    location: sanitizeText(raw.location, 120) || 'Unknown location',
    note: sanitizeText(raw.note, 2000),
    photo,
    annotation: sanitizeAnnotation(raw.annotation),
    standard: sanitizeText(raw.standard, 32) || 'unknown',
    title: sanitizeText(raw.title, 200) || 'Untitled finding',
    severity,
    confidence: Number.isFinite(Number(raw.confidence))
      ? Math.min(100, Math.max(0, Number(raw.confidence)))
      : 0,
    status,
    owner: sanitizeText(raw.owner, 80),
    synced: raw.synced !== false,
    resolvedAt: Number.isFinite(Number(raw.resolvedAt)) ? Number(raw.resolvedAt) : null,
  };
}

export function normalizeBlueprint(raw) {
  if (!raw || typeof raw !== 'object') {
    return { image: null, pins: [] };
  }

  const image =
    typeof raw.image === 'string' && isSafeDataImageUrl(raw.image) ? raw.image.trim() : null;

  const pins = Array.isArray(raw.pins)
    ? raw.pins
        .filter((pin) => pin && pin.findingId != null)
        .map((pin) => ({
          findingId: sanitizeText(String(pin.findingId), 64),
          x: String(Math.min(100, Math.max(0, Number(pin.x) || 0))),
          y: String(Math.min(100, Math.max(0, Number(pin.y) || 0))),
          severity: ['critical', 'high', 'medium'].includes(pin.severity) ? pin.severity : 'medium',
          title: sanitizeText(pin.title, 200) || 'Finding',
        }))
    : [];

  return { image, pins };
}

export function normalizeSession(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const user = sanitizeUserId(raw.user);
  if (!user) return null;

  const account = DEMO_ACCOUNTS.find((entry) => entry.user === user);
  if (!account) return null;

  const role = String(raw.role ?? '');
  if (!ALLOWED_ROLES.has(role) || role !== account.role) return null;

  return {
    user,
    name: sanitizeText(raw.name ?? account.name, 80) || account.name,
    role: account.role,
  };
}

export async function runSafeAction(action, { fallbackMessage = DEFAULT_MESSAGE } = {}) {
  try {
    return await action();
  } catch (error) {
    console.error(fallbackMessage, error);
    return { ok: false, error: getErrorMessage(error, fallbackMessage) };
  }
}
