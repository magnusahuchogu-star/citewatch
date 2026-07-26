import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import ErrorBanner from '../common/ErrorBanner';

export default function Header() {
  const { currentUser, logout, findings, queue, alerts } = useApp();
  const [logoutError, setLogoutError] = useState('');

  const open = findings.filter((f) => f.status !== 'resolved').length;
  const crit = findings.filter((f) => f.status !== 'resolved' && f.severity === 'critical').length;

  async function handleLogout() {
    setLogoutError('');
    const res = await logout();
    if (res?.ok === false) setLogoutError(res.error);
  }

  return (
    <header>
      <div className="brand">
        <h1>
          CITE<span>WATCH</span>
        </h1>
        <p>Automated site safety scanning. Detection is simulated, grounded in real OSHA citation data.</p>
      </div>
      <div className="stats">
        <div className="stat open">
          <div className="n">{open}</div>
          <div className="l">Open</div>
        </div>
        <div className="stat crit">
          <div className="n">{crit}</div>
          <div className="l">Critical</div>
        </div>
        <div className="stat queue">
          <div className="n">{queue.length}</div>
          <div className="l">Queued</div>
        </div>
        <div className="stat sent">
          <div className="n">{alerts.length}</div>
          <div className="l">Alerts sent</div>
        </div>
      </div>
      <div className="user-badge">
        <div className="who">
          <div className="name">{currentUser?.name}</div>
          <div className="role">{currentUser?.role}</div>
        </div>
        <button type="button" onClick={handleLogout}>
          Log out
        </button>
      </div>
      {logoutError && <ErrorBanner message={logoutError} onDismiss={() => setLogoutError('')} />}
    </header>
  );
}
