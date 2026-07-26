import { HAZARDS } from '../config/constants';
import { isAllowedImageType, isSafeDataImageUrl } from './security';

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function escapeHtml(s) {
  return (s || '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
}

export function timeAgo(ts) {
  const time = Number(ts);
  if (!Number.isFinite(time) || time <= 0) return 'unknown time';
  const m = Math.floor((Date.now() - time) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return m + 'm ago';
  const h = Math.floor(m / 60);
  if (h < 24) return h + 'h ago';
  return Math.floor(h / 24) + 'd ago';
}

export function resizeImage(file, maxW) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No image file was provided.'));
      return;
    }

    if (!isAllowedImageType(file.type)) {
      reject(new Error('Only JPEG, PNG, GIF, and WebP images are allowed.'));
      return;
    }

    const reader = new FileReader();

    reader.onerror = () => {
      reject(new Error('Could not read that image file.'));
    };

    reader.onload = (e) => {
      const img = new Image();

      img.onerror = () => {
        reject(new Error('Could not decode that image. Try a different file.'));
      };

      img.onload = () => {
        try {
          if (!img.width || !img.height) {
            reject(new Error('That image has no usable dimensions.'));
            return;
          }

          const scale = Math.min(1, maxW / img.width);
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Could not process that image in this browser.'));
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
          if (!dataUrl || dataUrl === 'data:,' || !isSafeDataImageUrl(dataUrl)) {
            reject(new Error('Could not compress that image.'));
            return;
          }
          resolve(dataUrl);
        } catch (error) {
          reject(error instanceof Error ? error : new Error('Could not process that image.'));
        }
      };

      img.src = e.target.result;
    };

    reader.readAsDataURL(file);
  });
}

export function simulateDetection(note) {
  try {
    const text = (note || '').toLowerCase();
    for (const h of HAZARDS) {
      if (h.keys.some((k) => text.includes(k))) {
        return {
          hazard: h,
          confidence: 82 + Math.floor(Math.random() * 15),
          basedOn: 'keywords in your description',
        };
      }
    }
    const pick = HAZARDS[Math.floor(Math.random() * HAZARDS.length)];
    return {
      hazard: pick,
      confidence: 55 + Math.floor(Math.random() * 18),
      basedOn: 'no strong keyword match, best guess',
    };
  } catch (error) {
    throw error instanceof Error ? error : new Error('Scan failed.');
  }
}
