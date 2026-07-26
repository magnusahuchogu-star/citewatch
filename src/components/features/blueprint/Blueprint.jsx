import { useState, useRef } from 'react';
import { useApp } from '../../../context/AppContext';
import { SEV_LABEL } from '../../../config/constants';
import { resizeImage, timeAgo } from '../../../lib/utils';
import { getErrorMessage } from '../../../lib/errors';
import { validateImageFile, validateOwner } from '../../../lib/validation';
import { ALLOWED_IMAGE_ACCEPT } from '../../../lib/security';
import LoadingSpinner from '../../common/LoadingSpinner';
import ErrorBanner from '../../common/ErrorBanner';
import SeverityTag from '../../common/SeverityTag';
import FieldError from '../../common/FieldError';

export default function Blueprint() {
  const { findings, blueprint, updateBlueprint, updateFinding } = useApp();
  const [armedFindingId, setArmedFindingId] = useState(null);
  const [selectedPinIndex, setSelectedPinIndex] = useState(null);
  const [placementPicker, setPlacementPicker] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [savingPin, setSavingPin] = useState(false);
  const [updatingFindingId, setUpdatingFindingId] = useState(null);
  const [ownerError, setOwnerError] = useState('');
  const bpInputRef = useRef(null);
  const imgRef = useRef(null);

  const placedIds = (blueprint.pins ?? []).map((p) => p.findingId);
  const pending = findings.filter((f) => !placedIds.includes(f.id));
  const selectedPin = selectedPinIndex != null ? blueprint.pins[selectedPinIndex] : null;
  const selectedFinding = selectedPin ? findings.find((f) => f.id === selectedPin.findingId) : null;

  function getClickCoords(e) {
    const img = imgRef.current;
    if (!img) return null;
    const rect = img.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    ) {
      return null;
    }
    return {
      x: (((e.clientX - rect.left) / rect.width) * 100).toFixed(1),
      y: (((e.clientY - rect.top) / rect.height) * 100).toFixed(1),
    };
  }

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileError = validateImageFile(file);
    if (fileError) {
      setUploadError(fileError);
      e.target.value = '';
      return;
    }

    setUploadError('');
    setUploading(true);
    try {
      const image = await resizeImage(file, 1000);
      const res = await updateBlueprint({ ...blueprint, image });
      if (!res.ok) setUploadError(res.error);
    } catch (error) {
      setUploadError(getErrorMessage(error, 'Could not load that image. Try a different file.'));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function placePin(findingId, coords) {
    const f = findings.find((item) => item.id === findingId);
    if (!f || savingPin) return;

    setSavingPin(true);
    setUploadError('');
    try {
      const newPins = [
        ...(blueprint.pins ?? []),
        {
          findingId: f.id,
          x: coords.x,
          y: coords.y,
          severity: f.severity,
          title: (f.title || 'Finding') + ' — ' + (f.location || 'Unknown location'),
        },
      ];
      const res = await updateBlueprint({ ...blueprint, pins: newPins });
      if (res.ok) {
        setArmedFindingId(null);
        setPlacementPicker(null);
      } else {
        setUploadError(res.error);
      }
    } catch (error) {
      setUploadError(getErrorMessage(error, 'Could not place that pin. Please try again.'));
    } finally {
      setSavingPin(false);
    }
  }

  function handleCanvasClick(e) {
    try {
      if (!blueprint.image || savingPin || uploading) return;
      if (e.target.closest('.pin')) return;

      const coords = getClickCoords(e);
      if (!coords) return;

      setSelectedPinIndex(null);

      if (armedFindingId) {
        placePin(armedFindingId, coords);
        return;
      }

      if (pending.length === 1) {
        placePin(pending[0].id, coords);
        return;
      }

      if (pending.length > 1) {
        setPlacementPicker(coords);
        return;
      }

      setUploadError('All findings are already placed on the plan.');
    } catch (error) {
      setUploadError(getErrorMessage(error, 'Could not place a pin on the plan.'));
    }
  }

  function handlePinClick(e, pinIndex) {
    e.stopPropagation();
    setSelectedPinIndex(pinIndex);
    setArmedFindingId(null);
    setPlacementPicker(null);
    setOwnerError('');
    setUploadError('');
  }

  async function handleRemovePin() {
    if (selectedPinIndex == null || savingPin) return;
    setSavingPin(true);
    try {
      const newPins = (blueprint.pins ?? []).filter((_, i) => i !== selectedPinIndex);
      const res = await updateBlueprint({ ...blueprint, pins: newPins });
      if (res.ok) setSelectedPinIndex(null);
      else setUploadError(res.error);
    } catch (error) {
      setUploadError(getErrorMessage(error, 'Could not remove that pin.'));
    } finally {
      setSavingPin(false);
    }
  }

  async function handleStatusChange(status) {
    if (!selectedFinding || updatingFindingId) return;
    setUpdatingFindingId(selectedFinding.id);
    try {
      const updates = { status };
      if (status === 'resolved') updates.resolvedAt = Date.now();
      const res = await updateFinding(selectedFinding.id, updates);
      if (!res.ok) setUploadError(res.error);
    } catch (error) {
      setUploadError(getErrorMessage(error, 'Could not update finding status.'));
    } finally {
      setUpdatingFindingId(null);
    }
  }

  async function handleOwnerChange(owner) {
    if (!selectedFinding || updatingFindingId) return;
    const err = validateOwner(owner);
    if (err) {
      setOwnerError(err);
      return;
    }
    setOwnerError('');
    setUpdatingFindingId(selectedFinding.id);
    try {
      const res = await updateFinding(selectedFinding.id, { owner: owner.trim() });
      if (!res.ok) setUploadError(res.error);
    } catch (error) {
      setUploadError(getErrorMessage(error, 'Could not update finding owner.'));
    } finally {
      setUpdatingFindingId(null);
    }
  }

  async function handleClearPins() {
    if (!confirm('Remove all pins from the blueprint?')) return;
    try {
      const res = await updateBlueprint({ ...blueprint, pins: [] });
      if (!res.ok) setUploadError(res.error);
      else setSelectedPinIndex(null);
    } catch (error) {
      setUploadError(getErrorMessage(error, 'Could not clear blueprint pins.'));
    }
  }

  function armFinding(findingId) {
    setArmedFindingId((prev) => (prev === findingId ? null : findingId));
    setSelectedPinIndex(null);
    setPlacementPicker(null);
    setUploadError('');
  }

  return (
    <div className="tabpanel active">
      <div className="panel">
        <h2>Blueprint overlay</h2>
        <p className="panel-desc">
          Upload a site plan, then click anywhere on it to place a finding. Click an existing pin to
          view or edit that finding.
        </p>

        {uploadError && <ErrorBanner message={uploadError} onDismiss={() => setUploadError('')} />}

        {armedFindingId && (
          <div className="bp-hint-banner">
            Finding selected — click the plan to place its pin.
            <button type="button" className="btn ghost" onClick={() => setArmedFindingId(null)}>
              Cancel
            </button>
          </div>
        )}

        {placementPicker && (
          <div className="bp-hint-banner">
            Choose a finding to place at the selected spot:
            <div className="bp-picker-actions">
              {pending.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className="btn ghost"
                  onClick={() => placePin(f.id, placementPicker)}
                  disabled={savingPin}
                >
                  {f.title?.split(' — ')[0] ?? 'Finding'}
                </button>
              ))}
              <button type="button" className="btn ghost" onClick={() => setPlacementPicker(null)}>
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="bp-grid">
          <div>
            <input
              type="file"
              accept={ALLOWED_IMAGE_ACCEPT}
              ref={bpInputRef}
              style={{ display: 'none' }}
              onChange={handleUpload}
            />
            <button
              className="btn ghost bp-upload-btn"
              onClick={() => bpInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? 'Uploading...' : 'Upload blueprint image'}
            </button>
            <div className="bp-canvas" onClick={handleCanvasClick}>
              {uploading ? (
                <div className="placeholder">
                  <LoadingSpinner label="Processing blueprint..." />
                </div>
              ) : !blueprint.image ? (
                <div className="placeholder">No blueprint uploaded yet.</div>
              ) : (
                <>
                  <img ref={imgRef} src={blueprint.image} alt="Blueprint" draggable={false} />
                  {blueprint.pins?.map((p, i) => (
                    <button
                      key={`${p.findingId}-${i}`}
                      type="button"
                      className={`pin sev-${p.severity} ${selectedPinIndex === i ? 'selected' : ''}`}
                      style={{ left: p.x + '%', top: p.y + '%' }}
                      title={p.title}
                      aria-label={`View finding: ${p.title}`}
                      onClick={(e) => handlePinClick(e, i)}
                    />
                  ))}
                  {savingPin && (
                    <div className="bp-saving-overlay">
                      <LoadingSpinner size="sm" label="Saving pin..." />
                    </div>
                  )}
                </>
              )}
            </div>
            <div className="legend">
              <span>
                <i style={{ background: 'var(--red)' }} /> Critical
              </span>
              <span>
                <i style={{ background: 'var(--amber)' }} /> High
              </span>
              <span>
                <i style={{ background: 'var(--blue)' }} /> Medium
              </span>
            </div>
          </div>
          <div>
            {selectedFinding ? (
              <div className="bp-detail-panel">
                <label style={{ marginTop: 0 }}>Selected finding</label>
                <div className="bp-detail-card">
                  <SeverityTag severity={selectedFinding.severity} />
                  <div className="bp-detail-title">{selectedFinding.title}</div>
                  <div className="bp-detail-meta">
                    {selectedFinding.location} — {selectedFinding.note}
                  </div>
                  <div className="bp-detail-meta muted">
                    {SEV_LABEL[selectedFinding.severity]} · Standard {selectedFinding.standard} ·{' '}
                    {timeAgo(selectedFinding.timestamp)}
                  </div>

                  <label htmlFor="bpStatus">Status</label>
                  <select
                    id="bpStatus"
                    value={selectedFinding.status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    disabled={updatingFindingId === selectedFinding.id}
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In progress</option>
                    <option value="resolved">Resolved</option>
                  </select>

                  <label htmlFor="bpOwner">Owner</label>
                  <input
                    id="bpOwner"
                    type="text"
                    placeholder="Assign owner"
                    defaultValue={selectedFinding.owner}
                    key={selectedFinding.id + selectedFinding.owner}
                    onBlur={(e) => {
                      if (e.target.value.trim() !== (selectedFinding.owner || '').trim()) {
                        handleOwnerChange(e.target.value);
                      }
                    }}
                    onChange={() => setOwnerError('')}
                    disabled={updatingFindingId === selectedFinding.id}
                    className={ownerError ? 'invalid' : undefined}
                  />
                  <FieldError message={ownerError} />

                  <div className="bp-detail-actions">
                    <button
                      type="button"
                      className="btn ghost danger"
                      onClick={handleRemovePin}
                      disabled={savingPin}
                    >
                      Remove from plan
                    </button>
                    <button
                      type="button"
                      className="btn ghost"
                      onClick={() => setSelectedPinIndex(null)}
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <label style={{ marginTop: 0 }}>Findings to place</label>
                {pending.length === 0 ? (
                  <div className="empty-state compact">
                    All findings are placed, or none exist yet. Click a pin on the plan to edit it.
                  </div>
                ) : (
                  pending.map((f) => (
                    <div className="pending-item" key={f.id}>
                      <span>
                        {f.title?.split(' — ')[0] ?? 'Finding'} · {f.location ?? 'Unknown location'}
                      </span>
                      <button
                        type="button"
                        className={armedFindingId === f.id ? 'arm' : ''}
                        onClick={() => armFinding(f.id)}
                        disabled={uploading || savingPin}
                      >
                        {armedFindingId === f.id ? 'Click plan' : 'Place'}
                      </button>
                    </div>
                  ))
                )}
              </>
            )}

            <button
              className="btn ghost danger clear-pins-btn"
              onClick={handleClearPins}
              disabled={uploading || savingPin || blueprint.pins.length === 0}
            >
              Clear all pins
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
