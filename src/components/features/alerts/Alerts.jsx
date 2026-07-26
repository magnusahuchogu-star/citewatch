import { useState, useEffect } from 'react';
import { useApp } from '../../../context/AppContext';
import { validateAlertContacts } from '../../../lib/validation';
import { getErrorMessage } from '../../../lib/errors';
import { timeAgo } from '../../../lib/utils';
import ErrorBanner from '../../common/ErrorBanner';
import FieldError from '../../common/FieldError';

export default function Alerts() {
  const { alerts, settings, updateSettings } = useApp();
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    setPhone(settings.phone || '');
    setEmail(settings.email || '');
  }, [settings]);

  function clearFieldError(field) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function handleSaveContacts(e) {
    e.preventDefault();
    if (saving) return;

    const validation = validateAlertContacts(phone, email);
    if (!validation.ok) {
      setErrors(validation.errors);
      setSaveError('');
      return;
    }

    setErrors({});
    setSaveError('');
    setSaving(true);
    try {
      const res = await updateSettings({ phone: phone.trim(), email: email.trim() });
      if (!res.ok) {
        setSaveError(res.error);
        return;
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 1200);
    } catch (error) {
      setSaveError(getErrorMessage(error, 'Contact settings could not be saved.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="tabpanel active">
      <div className="panel">
        <h2>Alert contacts</h2>
        <p className="panel-desc">
          Demo contact info only. No real SMS or email is sent — alerts below are simulated.
        </p>
        <form onSubmit={handleSaveContacts} noValidate>
          <label htmlFor="phoneInput">Phone number (SMS)</label>
          <input
            type="tel"
            id="phoneInput"
            placeholder="+1 555 010 0142"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              clearFieldError('phone');
              clearFieldError('form');
            }}
            disabled={saving}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'phoneInput-error' : undefined}
            className={errors.phone ? 'invalid' : undefined}
          />
          <FieldError id="phoneInput-error" message={errors.phone} />

          <label htmlFor="emailInput">Email address</label>
          <input
            type="email"
            id="emailInput"
            placeholder="super@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearFieldError('email');
              clearFieldError('form');
            }}
            disabled={saving}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'emailInput-error' : undefined}
            className={errors.email ? 'invalid' : undefined}
          />
          <FieldError id="emailInput-error" message={errors.email} />
          <FieldError message={errors.form} />

          {saveError && <ErrorBanner message={saveError} onDismiss={() => setSaveError('')} />}
          <button className="btn ghost save-contact-btn" type="submit" disabled={saving}>
            {saving ? 'Saving...' : saved ? 'Saved' : 'Save contacts'}
          </button>
        </form>
      </div>

      <div className="panel panel-spaced">
        <h2>Alert log</h2>
        {alerts.length === 0 ? (
          <div className="empty-state">
            No alerts sent yet. Critical or high severity findings trigger one here.
          </div>
        ) : (
          alerts.map((a) => (
            <div className="alert-row" key={a.id}>
              <div className="chan">{a.channel}</div>
              <div>
                <div>{a.recipient}</div>
                <div className="msg">{a.message}</div>
              </div>
              <div className="when">{timeAgo(a.timestamp)}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
