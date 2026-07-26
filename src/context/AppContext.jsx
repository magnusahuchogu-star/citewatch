import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  K_SESSION,
  DEMO_ACCOUNTS,
  ROLE_TABS,
  userFindingPrefix,
  userQueuePrefix,
  userBlueprintKey,
  userAlertsKey,
  userSettingsKey,
  userActiveTabKey,
} from '../config/constants';
import { uid } from '../lib/utils';
import {
  getErrorMessage,
  safeJsonParse,
  normalizeFinding,
  normalizeBlueprint,
  normalizeSession,
} from '../lib/errors';
import { sanitizeUserId, verifyDemoPassword, sanitizeText } from '../lib/security';
import {
  storage,
  storageSetWithRetry,
  loadRecordsByPrefix,
  migrateLegacyStorage,
  setToastHandler,
  setStorageStatusHandler,
  showToast,
} from '../lib/storage';

const AppContext = createContext(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [findings, setFindings] = useState([]);
  const [queue, setQueue] = useState([]);
  const [blueprint, setBlueprint] = useState({ image: null, pins: [] });
  const [alerts, setAlerts] = useState([]);
  const [settings, setSettings] = useState({ phone: '', email: '' });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState(null);
  const [storageOk, setStorageOk] = useState(true);
  const [initializing, setInitializing] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(null);

  const resetUserState = useCallback(() => {
    setFindings([]);
    setQueue([]);
    setBlueprint({ image: null, pins: [] });
    setAlerts([]);
    setSettings({ phone: '', email: '' });
    setActiveTab('dashboard');
    setLoaded(false);
    setLoadError(null);
  }, []);

  useEffect(() => {
    setToastHandler((msg) => {
      setToast(msg);
      setTimeout(() => setToast(null), 4000);
    });
    setStorageStatusHandler(setStorageOk);
  }, []);

  const saveFinding = useCallback(async (finding, userId) => {
    if (!userId) return false;
    return storageSetWithRetry(userFindingPrefix(userId) + finding.id, JSON.stringify(finding));
  }, []);

  const saveQueueItem = useCallback(async (item, userId) => {
    if (!userId) return false;
    return storageSetWithRetry(userQueuePrefix(userId) + item.id, JSON.stringify(item));
  }, []);

  const deleteQueueItem = useCallback(async (id, userId) => {
    if (!userId) return false;
    try {
      await storage.delete(userQueuePrefix(userId) + id);
      return true;
    } catch (e) {
      console.error('Could not remove queued item:', e);
      setStorageOk(false);
      return false;
    }
  }, []);

  const saveBlueprint = useCallback(async (bp, userId) => {
    if (!userId) return false;
    return storageSetWithRetry(userBlueprintKey(userId), JSON.stringify(bp));
  }, []);

  const saveAlerts = useCallback(async (list, userId) => {
    if (!userId) return false;
    return storageSetWithRetry(userAlertsKey(userId), JSON.stringify(list));
  }, []);

  const saveSettings = useCallback(async (s, userId) => {
    if (!userId) return false;
    return storageSetWithRetry(userSettingsKey(userId), JSON.stringify(s));
  }, []);

  const saveActiveTab = useCallback(async (tab, userId) => {
    if (!userId) return false;
    return storageSetWithRetry(userActiveTabKey(userId), JSON.stringify(tab));
  }, []);

  const maybeSendAlert = useCallback((finding, currentSettings, currentAlerts) => {
    try {
      if (finding.severity !== 'critical' && finding.severity !== 'high') return currentAlerts;
      const phone = currentSettings?.phone || '(no phone on file)';
      const email = currentSettings?.email || '(no email on file)';
      const msg =
        finding.title +
        ' at ' +
        finding.location +
        '. Standard ' +
        finding.standard +
        '. Confidence ' +
        finding.confidence +
        '%.';
      const newAlerts = [...currentAlerts];
      ['SMS', 'Email'].forEach((channel) => {
        newAlerts.unshift({
          id: uid(),
          timestamp: Date.now(),
          channel,
          recipient: channel === 'SMS' ? phone : email,
          findingId: finding.id,
          message: msg,
        });
      });
      return newAlerts;
    } catch (error) {
      console.error('Alert generation failed:', error);
      return currentAlerts;
    }
  }, []);

  const resolveUserId = useCallback((session) => sanitizeUserId(session?.user), []);

  const loadAll = useCallback(async (session) => {
    if (!session?.user) return { ok: false, error: 'No signed-in user.' };

    const userId = resolveUserId(session);
    if (!userId) return { ok: false, error: 'Invalid user session.' };
    setLoading(true);
    setLoadError(null);
    try {
      await migrateLegacyStorage(userId);

      const f = (await loadRecordsByPrefix(userFindingPrefix(userId)))
        .map(normalizeFinding)
        .filter(Boolean);
      f.sort((a, b) => b.timestamp - a.timestamp);
      setFindings(f);

      const q = (await loadRecordsByPrefix(userQueuePrefix(userId)))
        .map(normalizeFinding)
        .filter(Boolean);
      q.sort((a, b) => a.timestamp - b.timestamp);
      setQueue(q);

      try {
        const r = await storage.get(userBlueprintKey(userId));
        setBlueprint(normalizeBlueprint(r ? safeJsonParse(r.value, null) : null));
      } catch {
        setBlueprint({ image: null, pins: [] });
      }

      try {
        const r = await storage.get(userAlertsKey(userId));
        const parsed = r ? safeJsonParse(r.value, []) : [];
        setAlerts(Array.isArray(parsed) ? parsed : []);
      } catch {
        setAlerts([]);
      }

      try {
        const r = await storage.get(userSettingsKey(userId));
        const parsed = r ? safeJsonParse(r.value, { phone: '', email: '' }) : { phone: '', email: '' };
        setSettings({
          phone: String(parsed?.phone ?? ''),
          email: String(parsed?.email ?? ''),
        });
      } catch {
        setSettings({ phone: '', email: '' });
      }

      try {
        const r = await storage.get(userActiveTabKey(userId));
        const tab = r ? safeJsonParse(r.value, null) : null;
        const allowed = ROLE_TABS[session.role] ?? [];
        if (tab && allowed.includes(tab)) setActiveTab(tab);
      } catch {
        /* keep default tab */
      }

      setLoaded(true);
      return { ok: true };
    } catch (e) {
      console.error('Failed to load app data:', e);
      const message = 'Could not load your saved data. Some information may be missing.';
      setLoadError(message);
      showToast(message);
      setLoaded(true);
      return { ok: false, error: message };
    } finally {
      setLoading(false);
    }
  }, [resolveUserId]);

  const retryLoad = useCallback(async () => {
    if (!currentUser) return { ok: false, error: 'No signed-in user.' };
    setLoaded(false);
    return loadAll(currentUser);
  }, [currentUser, loadAll]);

  const dismissLoadError = useCallback(() => {
    setLoadError(null);
  }, []);

  useEffect(() => {
    async function checkSession() {
      try {
        const r = await storage.get(K_SESSION);
        if (r) {
          const user = normalizeSession(safeJsonParse(r.value, null));
          if (user) {
            setCurrentUser(user);
          } else {
            await storage.delete(K_SESSION);
            showToast('Your saved sign-in was invalid and has been cleared.');
          }
        }
      } catch (e) {
        console.error('Session restore failed:', e);
        showToast('Could not restore your sign-in. Please log in again.');
      } finally {
        setInitializing(false);
      }
    }
    checkSession();
  }, []);

  useEffect(() => {
    if (currentUser && !loaded && !loading) loadAll(currentUser);
  }, [currentUser, loaded, loading, loadAll]);

  const login = useCallback(async (username, password) => {
    const user = sanitizeUserId(username);
    if (!user) {
      return { ok: false, error: 'Wrong username or password. Try again.' };
    }

    const match = DEMO_ACCOUNTS.find((a) => a.user === user);
    if (!match || !(await verifyDemoPassword(password, match.passHash))) {
      return { ok: false, error: 'Wrong username or password. Try again.' };
    }

    const session = { user: match.user, name: match.name, role: match.role };
    try {
      const saved = await storageSetWithRetry(K_SESSION, JSON.stringify(session));
      if (!saved) {
        return { ok: false, error: 'Sign-in succeeded but could not save your session.' };
      }
      resetUserState();
      setCurrentUser(session);
      return { ok: true };
    } catch (e) {
      console.error('Login failed:', e);
      return { ok: false, error: 'Something went wrong during sign-in. Please try again.' };
    }
  }, [resetUserState]);

  const logout = useCallback(async () => {
    resetUserState();
    setCurrentUser(null);
    try {
      await storage.delete(K_SESSION);
      return { ok: true };
    } catch (e) {
      console.error('Logout cleanup failed:', e);
      return { ok: false, error: 'Signed out on this screen, but session cleanup failed. Refresh if issues persist.' };
    }
  }, [resetUserState]);

  const addFinding = useCallback(
    async (finding, offline) => {
      if (!currentUser) return { ok: false, error: 'You must be signed in to save findings.' };

      const userId = resolveUserId(currentUser);
      if (!userId) return { ok: false, error: 'Invalid user session.' };

      const normalized = normalizeFinding(finding);
      if (!normalized) return { ok: false, error: 'Finding data was invalid and could not be saved.' };

      try {
        if (offline) {
          setQueue((prev) => [...prev, normalized]);
          const saved = await saveQueueItem(normalized, userId);
          if (!saved) {
            setQueue((prev) => prev.filter((f) => f.id !== normalized.id));
            return { ok: false, error: 'Could not queue finding. Try again or disable offline mode.' };
          }
        } else {
          setFindings((prev) => [normalized, ...prev]);
          const saved = await saveFinding(normalized, userId);
          if (!saved) {
            setFindings((prev) => prev.filter((f) => f.id !== normalized.id));
            return { ok: false, error: 'Finding could not be saved.' };
          }
          try {
            setAlerts((prev) => {
              const updated = maybeSendAlert(normalized, settings, prev);
              saveAlerts(updated, userId);
              return updated;
            });
          } catch (alertError) {
            console.error('Alert save failed:', alertError);
            showToast('Finding saved, but alert log could not be updated.');
          }
        }
        return { ok: true };
      } catch (e) {
        console.error('addFinding failed:', e);
        setFindings((prev) => prev.filter((f) => f.id !== normalized.id));
        setQueue((prev) => prev.filter((f) => f.id !== normalized.id));
        return { ok: false, error: getErrorMessage(e, 'Something went wrong while saving the finding.') };
      }
    },
    [currentUser, resolveUserId, saveFinding, saveQueueItem, maybeSendAlert, settings, saveAlerts]
  );

  const syncQueue = useCallback(async () => {
    if (!currentUser) return { ok: false, error: 'You must be signed in to sync.' };
    if (queue.length === 0) return { ok: true };

    const userId = resolveUserId(currentUser);
    if (!userId) return { ok: false, error: 'Invalid user session.' };

    const items = [...queue];
    try {
      const synced = items.map((f) => ({ ...f, synced: true }));
      for (const f of synced) {
        const saved = await saveFinding(f, userId);
        if (!saved) {
          return { ok: false, error: 'Sync stopped — could not save one or more findings.' };
        }
        await deleteQueueItem(f.id, userId);
      }
      setQueue([]);
      setFindings((prev) => [...synced, ...prev]);
      setAlerts((prev) => {
        let updated = prev;
        for (const f of synced) {
          updated = maybeSendAlert(f, settings, updated);
        }
        saveAlerts(updated, userId).catch((alertError) => {
          console.error('Alert save failed during sync:', alertError);
          showToast('Findings synced, but alert log could not be updated.');
        });
        return updated;
      });
      return { ok: true };
    } catch (e) {
      console.error('syncQueue failed:', e);
      return { ok: false, error: getErrorMessage(e, 'Sync failed. Your queued findings are still on this device.') };
    }
  }, [currentUser, resolveUserId, queue, saveFinding, deleteQueueItem, maybeSendAlert, settings, saveAlerts]);

  const updateFinding = useCallback(
    async (id, updates) => {
      if (!currentUser) return { ok: false, error: 'You must be signed in to update findings.' };

      const userId = resolveUserId(currentUser);
      if (!userId) return { ok: false, error: 'Invalid user session.' };

      const prev = findings.find((f) => f.id === id);
      if (!prev) return { ok: false, error: 'Finding not found.' };

      try {
        const updated = normalizeFinding({ ...prev, ...updates });
        if (!updated) return { ok: false, error: 'Could not apply those changes to this finding.' };

        setFindings((list) => list.map((f) => (f.id === id ? updated : f)));
        const saved = await saveFinding(updated, userId);
        if (!saved) {
          setFindings((list) => list.map((f) => (f.id === id ? prev : f)));
          return { ok: false, error: 'Could not save changes to this finding.' };
        }
        return { ok: true };
      } catch (e) {
        console.error('updateFinding failed:', e);
        setFindings((list) => list.map((f) => (f.id === id ? prev : f)));
        return { ok: false, error: getErrorMessage(e, 'Could not save changes to this finding.') };
      }
    },
    [currentUser, resolveUserId, findings, saveFinding]
  );

  const updateBlueprint = useCallback(
    async (bp) => {
      if (!currentUser) return { ok: false, error: 'You must be signed in to update the blueprint.' };

      const userId = resolveUserId(currentUser);
      if (!userId) return { ok: false, error: 'Invalid user session.' };

      const prev = blueprint;
      const next = normalizeBlueprint(bp);

      try {
        setBlueprint(next);
        const saved = await saveBlueprint(next, userId);
        if (!saved) {
          setBlueprint(prev);
          return { ok: false, error: 'Blueprint could not be saved.' };
        }
        return { ok: true };
      } catch (e) {
        console.error('updateBlueprint failed:', e);
        setBlueprint(prev);
        return { ok: false, error: getErrorMessage(e, 'Blueprint could not be saved.') };
      }
    },
    [currentUser, resolveUserId, blueprint, saveBlueprint]
  );

  const updateSettings = useCallback(
    async (s) => {
      if (!currentUser) return { ok: false, error: 'You must be signed in to save settings.' };

      const userId = resolveUserId(currentUser);
      if (!userId) return { ok: false, error: 'Invalid user session.' };

      const prev = settings;
      const next = {
        phone: sanitizeText(s?.phone, 32),
        email: sanitizeText(s?.email, 120),
      };

      try {
        setSettings(next);
        const saved = await saveSettings(next, userId);
        if (!saved) {
          setSettings(prev);
          return { ok: false, error: 'Contact settings could not be saved.' };
        }
        return { ok: true };
      } catch (e) {
        console.error('updateSettings failed:', e);
        setSettings(prev);
        return { ok: false, error: getErrorMessage(e, 'Contact settings could not be saved.') };
      }
    },
    [currentUser, resolveUserId, settings, saveSettings]
  );

  const clearAllData = useCallback(async () => {
    if (!currentUser) return { ok: false, error: 'You must be signed in to clear data.' };

    const userId = resolveUserId(currentUser);
    if (!userId) return { ok: false, error: 'Invalid user session.' };

    const prev = { findings, queue, blueprint, alerts };
    setFindings([]);
    setQueue([]);
    setBlueprint({ image: null, pins: [] });
    setAlerts([]);
    try {
      const idxF = await storage.list(userFindingPrefix(userId));
      for (const k of idxF?.keys ?? []) await storage.delete(k);
      const idxQ = await storage.list(userQueuePrefix(userId));
      for (const k of idxQ?.keys ?? []) await storage.delete(k);
      await storage.delete(userBlueprintKey(userId));
      await storage.delete(userAlertsKey(userId));
      return { ok: true };
    } catch (e) {
      console.error('clearAllData failed:', e);
      setFindings(prev.findings);
      setQueue(prev.queue);
      setBlueprint(prev.blueprint);
      setAlerts(prev.alerts);
      return { ok: false, error: 'Could not clear all data. Please try again.' };
    }
  }, [currentUser, resolveUserId, findings, queue, blueprint, alerts]);

  const setTab = useCallback(
    (tab) => {
      if (!currentUser) return;
      const allowed = ROLE_TABS[currentUser.role];
      if (!allowed.includes(tab)) {
        showToast('That section is not available for your role.');
        return;
      }
      setActiveTab(tab);
      saveActiveTab(tab, resolveUserId(currentUser)).catch((error) => {
        console.error('Could not save active tab:', error);
      });
    },
    [currentUser, resolveUserId, saveActiveTab]
  );

  useEffect(() => {
    if (!currentUser) return;
    const allowed = ROLE_TABS[currentUser.role];
    if (!allowed.includes(activeTab)) setActiveTab(allowed[0]);
  }, [currentUser, activeTab]);

  const value = {
    currentUser,
    findings,
    queue,
    blueprint,
    alerts,
    settings,
    activeTab,
    toast,
    storageOk,
    initializing,
    loading,
    loaded,
    loadError,
    retryLoad,
    dismissLoadError,
    login,
    logout,
    setTab,
    addFinding,
    syncQueue,
    updateFinding,
    updateBlueprint,
    updateSettings,
    clearAllData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
