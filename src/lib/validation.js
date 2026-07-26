import { isAllowedImageType } from './security';

function trim(value) {
  return (value ?? '').trim();
}

export function validateRequired(value, label) {
  if (!trim(value)) return `${label} is required.`;
  return null;
}

export function validateMinLength(value, min, label) {
  const text = trim(value);
  if (text.length < min) return `${label} must be at least ${min} characters.`;
  return null;
}

export function validateMaxLength(value, max, label) {
  const text = trim(value);
  if (text.length > max) return `${label} must be ${max} characters or fewer.`;
  return null;
}

export function validateEmail(value) {
  const text = trim(value);
  if (!text) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return 'Enter a valid email address.';
  return null;
}

export function validatePhone(value) {
  const text = trim(value);
  if (!text) return null;
  const digits = text.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) return 'Enter a valid phone number (10–15 digits).';
  return null;
}

export function validateUsername(value) {
  const text = trim(value);
  const required = validateRequired(text, 'Username');
  if (required) return required;
  if (text.length < 2) return 'Username must be at least 2 characters.';
  if (!/^[a-zA-Z0-9._-]+$/.test(text)) {
    return 'Username can only contain letters, numbers, and . _ -';
  }
  return null;
}

export function validatePassword(value) {
  const required = validateRequired(value, 'Password');
  if (required) return required;
  if (value.length < 6) return 'Password must be at least 6 characters.';
  return null;
}

export function validateImageFile(file, maxBytes = 10 * 1024 * 1024) {
  if (!file) return 'Choose an image file.';
  if (!isAllowedImageType(file.type)) {
    return 'File must be JPEG, PNG, GIF, or WebP (SVG is not allowed).';
  }
  if (file.size > maxBytes) {
    return `Image must be ${Math.round(maxBytes / (1024 * 1024))} MB or smaller.`;
  }
  return null;
}

export function validateLogin(username, password) {
  const errors = {};
  const usernameError = validateUsername(username);
  if (usernameError) errors.username = usernameError;
  const passwordError = validatePassword(password);
  if (passwordError) errors.password = passwordError;
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true };
}

export function validateCaptureScan({ note, photo, location }) {
  const errors = {};
  const locationError = validateMaxLength(location, 120, 'Location');
  if (locationError) errors.location = locationError;

  if (!trim(note) && !photo) {
    errors.note = 'Add a photo or describe what you saw.';
  } else if (trim(note)) {
    const noteMin = validateMinLength(note, 10, 'Description');
    if (noteMin) errors.note = noteMin;
    const noteMax = validateMaxLength(note, 2000, 'Description');
    if (noteMax) errors.note = noteMax;
  }

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true };
}

export function validateCaptureSave({ location, note, photo, result }) {
  const errors = {};
  if (!result) errors.scan = 'Run a hazard scan before saving.';

  const locationRequired = validateRequired(location, 'Location');
  if (locationRequired) {
    errors.location = locationRequired;
  } else {
    const locationMin = validateMinLength(location, 3, 'Location');
    if (locationMin) errors.location = locationMin;
    const locationMax = validateMaxLength(location, 120, 'Location');
    if (locationMax) errors.location = locationMax;
  }

  if (!trim(note) && !photo) {
    errors.note = 'Add a photo or description before saving.';
  } else if (trim(note)) {
    const noteMax = validateMaxLength(note, 2000, 'Description');
    if (noteMax) errors.note = noteMax;
  }

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true };
}

export function validateAlertContacts(phone, email) {
  const errors = {};
  const phoneError = validatePhone(phone);
  if (phoneError) errors.phone = phoneError;
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  if (!trim(phone) && !trim(email)) {
    errors.form = 'Enter at least a phone number or email address.';
  }
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true };
}

export function validateOwner(value) {
  const text = trim(value);
  if (!text) return null;
  return validateMaxLength(text, 80, 'Owner name');
}
