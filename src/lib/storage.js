import {
  K_FINDING_PREFIX,
  K_QUEUE_PREFIX,
  K_BP,
  K_ALERTS,
  K_SETTINGS,
  userFindingPrefix,
  userQueuePrefix,
  userBlueprintKey,
  userAlertsKey,
  userSettingsKey,
} from '../config/constants';

const PREFIX_INDEX = 'citewatch-keys:';

function getKeyIndex(prefix) {
  try {
    const raw = localStorage.getItem(PREFIX_INDEX + prefix);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setKeyIndex(prefix, keys) {
  try {
    localStorage.setItem(PREFIX_INDEX + prefix, JSON.stringify(keys));
  } catch (error) {
    console.error('Could not update storage index:', error);
    throw error;
  }
}

export const storage = {
  async set(key, value) {
    try {
      localStorage.setItem(key, value);
      const colonIdx = key.indexOf(':');
      if (colonIdx > -1) {
        const prefix = key.slice(0, colonIdx + 1);
        const keys = getKeyIndex(prefix);
        if (!keys.includes(key)) {
          keys.push(key);
          setKeyIndex(prefix, keys);
        }
      }
    } catch (error) {
      console.error('Storage set failed:', error);
      throw error;
    }
  },

  async get(key) {
    try {
      const value = localStorage.getItem(key);
      return value !== null ? { value } : null;
    } catch (error) {
      console.error('Storage get failed:', error);
      throw error;
    }
  },

  async delete(key) {
    try {
      localStorage.removeItem(key);
      const colonIdx = key.indexOf(':');
      if (colonIdx > -1) {
        const prefix = key.slice(0, colonIdx + 1);
        const keys = getKeyIndex(prefix).filter((k) => k !== key);
        setKeyIndex(prefix, keys);
      }
    } catch (error) {
      console.error('Storage delete failed:', error);
      throw error;
    }
  },

  async list(prefix) {
    try {
      const keys = getKeyIndex(prefix);
      return { keys };
    } catch (error) {
      console.error('Storage list failed:', error);
      return { keys: [] };
    }
  },
};

let toastCallback = null;
let storageStatusCallback = null;

export function setToastHandler(fn) {
  toastCallback = fn;
}

export function setStorageStatusHandler(fn) {
  storageStatusCallback = fn;
}

export function showToast(msg) {
  toastCallback?.(msg);
}

export function setStorageStatus(ok) {
  storageStatusCallback?.(ok);
}

export async function storageSetWithRetry(key, value) {
  if (value.length > 4700000) {
    showToast('That photo is too large to save. Use a smaller image.');
    return false;
  }
  try {
    await storage.set(key, value);
    setStorageStatus(true);
    return true;
  } catch (e1) {
    try {
      await storage.set(key, value);
      setStorageStatus(true);
      return true;
    } catch (e2) {
      console.error('Storage save failed after retry:', e2);
      setStorageStatus(false);
      showToast('Could not save to storage. Your work stays on screen for this session.');
      return false;
    }
  }
}

export async function loadRecordsByPrefix(prefix) {
  const out = [];
  try {
    const idx = await storage.list(prefix);
    const keys = idx?.keys ?? [];
    for (const k of keys) {
      try {
        const r = await storage.get(k);
        if (r) out.push(JSON.parse(r.value));
      } catch {
        /* skip unreadable record */
      }
    }
  } catch {
    /* prefix has no records yet */
  }
  return out;
}

async function copyRecord(fromKey, toKey) {
  const record = await storage.get(fromKey);
  if (!record) return;
  await storage.set(toKey, record.value);
}

export async function migrateLegacyStorage(userId) {
  try {
    const findingPrefix = userFindingPrefix(userId);
    const queuePrefix = userQueuePrefix(userId);
    const blueprintKey = userBlueprintKey(userId);
    const alertsKey = userAlertsKey(userId);
    const settingsKey = userSettingsKey(userId);

    const existingFindings = await loadRecordsByPrefix(findingPrefix);
    if (existingFindings.length > 0) return;

    const legacyFindings = await loadRecordsByPrefix(K_FINDING_PREFIX);
    const legacyQueue = await loadRecordsByPrefix(K_QUEUE_PREFIX);
    const legacyBlueprint = await storage.get(K_BP);
    const legacyAlerts = await storage.get(K_ALERTS);
    const legacySettings = await storage.get(K_SETTINGS);

    const hasLegacy =
      legacyFindings.length > 0 ||
      legacyQueue.length > 0 ||
      legacyBlueprint ||
      legacyAlerts ||
      legacySettings;

    if (!hasLegacy) return;

    for (const finding of legacyFindings) {
      await storage.set(`${findingPrefix}${finding.id}`, JSON.stringify(finding));
    }

    for (const item of legacyQueue) {
      await storage.set(`${queuePrefix}${item.id}`, JSON.stringify(item));
    }

    if (legacyBlueprint) await copyRecord(K_BP, blueprintKey);
    if (legacyAlerts) await copyRecord(K_ALERTS, alertsKey);
    if (legacySettings) await copyRecord(K_SETTINGS, settingsKey);

    for (const finding of legacyFindings) {
      await storage.delete(`${K_FINDING_PREFIX}${finding.id}`);
    }
    for (const item of legacyQueue) {
      await storage.delete(`${K_QUEUE_PREFIX}${item.id}`);
    }
    if (legacyBlueprint) await storage.delete(K_BP);
    if (legacyAlerts) await storage.delete(K_ALERTS);
    if (legacySettings) await storage.delete(K_SETTINGS);
  } catch (error) {
    console.error('Legacy storage migration failed:', error);
  }
}
