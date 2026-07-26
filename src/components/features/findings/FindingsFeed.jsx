import { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { HAZARDS, SEV_LABEL, SEV_ORDER } from '../../../config/constants';
import { timeAgo } from '../../../lib/utils';
import { getErrorMessage } from '../../../lib/errors';
import { validateOwner } from '../../../lib/validation';
import AnnotationMarker from '../../common/AnnotationMarker';
import FieldError from '../../common/FieldError';

export default function FindingsFeed() {
  const { findings, updateFinding } = useApp();
  const [fStatus, setFStatus] = useState('all');
  const [fSeverity, setFSeverity] = useState('all');
  const [fStandard, setFStandard] = useState('all');
  const [updatingId, setUpdatingId] = useState(null);
  const [updateError, setUpdateError] = useState('');
  const [ownerErrors, setOwnerErrors] = useState({});

  let list = findings.filter((f) => {
    if (fStatus !== 'all' && f.status !== fStatus) return false;
    if (fSeverity !== 'all' && f.severity !== fSeverity) return false;
    if (fStandard !== 'all' && f.standard !== fStandard) return false;
    return true;
  });

  list = list.slice().sort((a, b) => {
    const sa = SEV_ORDER[a.severity] ?? 99;
    const sb = SEV_ORDER[b.severity] ?? 99;
    if (sa !== sb) return sa - sb;
    return (b.timestamp || 0) - (a.timestamp || 0);
  });

  async function handleStatusChange(id, status) {
    setUpdateError('');
    setUpdatingId(id);
    try {
      const updates = { status };
      if (status === 'resolved') updates.resolvedAt = Date.now();
      const res = await updateFinding(id, updates);
      if (!res.ok) setUpdateError(res.error);
    } catch (error) {
      setUpdateError(getErrorMessage(error, 'Could not update finding status.'));
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleOwnerChange(id, owner) {
    const ownerError = validateOwner(owner);
    if (ownerError) {
      setOwnerErrors((prev) => ({ ...prev, [id]: ownerError }));
      return;
    }

    setOwnerErrors((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });

    setUpdateError('');
    setUpdatingId(id);
    try {
      const res = await updateFinding(id, { owner: owner.trim() });
      if (!res.ok) setUpdateError(res.error);
    } catch (error) {
      setUpdateError(getErrorMessage(error, 'Could not update finding owner.'));
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="tabpanel active">
      <div className="panel">
        <h2>Findings feed</h2>
        {updateError && (
          <div className="inline-error feed-error">{updateError}</div>
        )}
        <div className="filters">
          <select value={fStatus} onChange={(e) => setFStatus(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In progress</option>
            <option value="resolved">Resolved</option>
          </select>
          <select value={fSeverity} onChange={(e) => setFSeverity(e.target.value)}>
            <option value="all">All severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
          </select>
          <select value={fStandard} onChange={(e) => setFStandard(e.target.value)}>
            <option value="all">All hazard types</option>
            {HAZARDS.map((h) => (
              <option key={h.standard} value={h.standard}>
                {h.standard} — {h.title.split(' — ')[0]}
              </option>
            ))}
          </select>
        </div>

        {list.length === 0 ? (
          <div className="empty-state">Nothing matches these filters.</div>
        ) : (
          list.map((f) => (
            <div className={`ticket sev-${f.severity} ${updatingId === f.id ? 'updating' : ''}`} key={f.id}>
              {f.photo ? (
                <div className="thumb-wrap">
                  <img className="thumb" src={f.photo} alt="" />
                  <AnnotationMarker annotation={f.annotation} />
                </div>
              ) : (
                <div className="thumb empty">No photo</div>
              )}
              <div className="t-main">
                <div className="top-row">
                  <span className={`tag sev-${f.severity}`}>{SEV_LABEL[f.severity]}</span>
                  <span className="code">{f.standard}</span>
                </div>
                <div className="title">{f.title ?? 'Untitled finding'}</div>
                <div className="note">
                  {f.location ?? 'Unknown location'} — {f.note ?? ''}
                </div>
                <div className="meta">
                  {timeAgo(f.timestamp)} · {f.confidence ?? 0}% confidence
                  {f.synced === false ? ' · queued' : ''}
                  {updatingId === f.id ? ' · saving...' : ''}
                </div>
              </div>
              <div className="t-side">
                <select
                  value={f.status}
                  onChange={(e) => handleStatusChange(f.id, e.target.value)}
                  disabled={updatingId === f.id}
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In progress</option>
                  <option value="resolved">Resolved</option>
                </select>
                <div className="owner-field">
                  <input
                    type="text"
                    placeholder="Assign owner"
                    defaultValue={f.owner}
                    onBlur={(e) => {
                      if (e.target.value.trim() !== (f.owner || '').trim()) {
                        handleOwnerChange(f.id, e.target.value);
                      } else {
                        setOwnerErrors((prev) => {
                          if (!prev[f.id]) return prev;
                          const next = { ...prev };
                          delete next[f.id];
                          return next;
                        });
                      }
                    }}
                    onChange={() => {
                      setOwnerErrors((prev) => {
                        if (!prev[f.id]) return prev;
                        const next = { ...prev };
                        delete next[f.id];
                        return next;
                      });
                    }}
                    disabled={updatingId === f.id}
                    aria-invalid={Boolean(ownerErrors[f.id])}
                    aria-describedby={ownerErrors[f.id] ? `owner-${f.id}-error` : undefined}
                    className={ownerErrors[f.id] ? 'invalid' : undefined}
                  />
                  <FieldError id={`owner-${f.id}-error`} message={ownerErrors[f.id]} />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
