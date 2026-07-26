import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getErrorMessage } from '../../lib/errors';
import ErrorBanner from '../common/ErrorBanner';

export default function Footer() {
  const { clearAllData } = useApp();
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState('');

  async function handleReset() {
    if (!confirm('Clear all findings, queue, blueprint pins, and alerts? This cannot be undone.')) return;
    setError('');
    setClearing(true);
    try {
      const res = await clearAllData();
      if (!res.ok) setError(res.error);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not clear all data. Please try again.'));
    } finally {
      setClearing(false);
    }
  }

  return (
    <footer>
      <span>All data is stored privately to your account. Detection logic is a simulation for demo purposes.</span>
      <div className="footer-actions">
        {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}
        <button className="btn ghost danger" onClick={handleReset} disabled={clearing}>
          {clearing ? 'Clearing...' : 'Clear all data'}
        </button>
      </div>
    </footer>
  );
}
