import { useState, useRef, useCallback } from 'react';
import { useApp } from '../../../context/AppContext';
import { uid, resizeImage, simulateDetection } from '../../../lib/utils';
import { getErrorMessage } from '../../../lib/errors';
import { validateCaptureScan, validateCaptureSave, validateImageFile } from '../../../lib/validation';
import { ALLOWED_IMAGE_ACCEPT } from '../../../lib/security';
import AnnotationMarker from '../../common/AnnotationMarker';
import SeverityTag from '../../common/SeverityTag';
import ErrorBanner from '../../common/ErrorBanner';
import FieldError from '../../common/FieldError';
import LoadingSpinner from '../../common/LoadingSpinner';

export default function Capture() {
  const { queue, addFinding, syncQueue } = useApp();
  const [offline, setOffline] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState('');
  const [photo, setPhoto] = useState(null);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [annotation, setAnnotation] = useState(null);
  const [annoTool, setAnnoTool] = useState('pin');
  const [location, setLocation] = useState('');
  const [note, setNote] = useState('');
  const [result, setResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState('');
  const [showScanline, setShowScanline] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const boxStart = useRef(null);
  const photoInputRef = useRef(null);

  function clearFieldError(field) {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileError = validateImageFile(file);
    if (fileError) {
      setPhotoError(fileError);
      e.target.value = '';
      return;
    }

    setPhotoError('');
    clearFieldError('note');
    setPhotoLoading(true);
    try {
      const dataUrl = await resizeImage(file, 700);
      setPhoto(dataUrl);
      setAnnotation(null);
    } catch (error) {
      setPhotoError(getErrorMessage(error, 'Could not load that image. Try a different photo.'));
    } finally {
      setPhotoLoading(false);
      e.target.value = '';
    }
  }

  const handlePointerDown = useCallback(
    (e) => {
      try {
        const layer = e.currentTarget;
        layer.setPointerCapture(e.pointerId);
        const rect = layer.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        if (annoTool === 'pin') {
          setAnnotation({ type: 'pin', x: x.toFixed(1), y: y.toFixed(1) });
        } else {
          boxStart.current = { x, y };
          setAnnotation({ type: 'box', x, y, w: 6, h: 6 });
        }
      } catch (error) {
        console.error('Annotation failed:', error);
        setPhotoError('Could not add that mark. Try again.');
      }
    },
    [annoTool]
  );

  const handlePointerMove = useCallback(
    (e) => {
      try {
        if (annoTool !== 'box' || !boxStart.current) return;
        const rect = e.currentTarget.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setAnnotation({
          type: 'box',
          x: boxStart.current.x,
          y: boxStart.current.y,
          w: x - boxStart.current.x,
          h: y - boxStart.current.y,
        });
      } catch (error) {
        console.error('Annotation drag failed:', error);
      }
    },
    [annoTool]
  );

  const handlePointerUp = useCallback(() => {
    if (annoTool === 'box' && boxStart.current) {
      boxStart.current = null;
      setAnnotation((prev) => {
        if (!prev) return prev;
        if (Math.abs(prev.w) < 4 && Math.abs(prev.h) < 4) {
          return { type: 'box', x: prev.x - 9, y: prev.y - 9, w: 18, h: 18 };
        }
        return prev;
      });
    }
  }, [annoTool]);

  function handleScan(e) {
    e?.preventDefault();
    const validation = validateCaptureScan({ note, photo, location });
    if (!validation.ok) {
      setFieldErrors(validation.errors);
      setScanError('');
      return;
    }

    setFieldErrors({});
    setScanError('');
    setScanning(true);
    if (photo) setShowScanline(true);
    try {
      setTimeout(() => {
        try {
          setResult(simulateDetection(note));
        } catch (error) {
          setScanError(getErrorMessage(error, 'Scan failed. Please try again.'));
        } finally {
          setScanning(false);
          setShowScanline(false);
        }
      }, 1200);
    } catch {
      setScanning(false);
      setShowScanline(false);
      setScanError('Scan failed. Please try again.');
    }
  }

  async function handleSave(e) {
    e?.preventDefault();
    if (saving) return;

    const validation = validateCaptureSave({ location, note, photo, result });
    if (!validation.ok) {
      setFieldErrors(validation.errors);
      setSaveError('');
      return;
    }

    setFieldErrors({});
    setSaveError('');
    setSaving(true);
    try {
      const finding = {
        id: uid(),
        timestamp: Date.now(),
        location: location.trim() || 'Unspecified location',
        note: note.trim() || '(no description provided)',
        photo,
        annotation,
        standard: result.hazard.standard,
        title: result.hazard.title,
        severity: result.hazard.severity,
        confidence: result.confidence,
        status: 'open',
        owner: '',
        synced: !offline,
      };
      const res = await addFinding(finding, offline);
      if (!res.ok) {
        setSaveError(res.error);
        return;
      }
      resetForm();
    } catch (error) {
      setSaveError(getErrorMessage(error, 'Something went wrong while saving. Please try again.'));
    } finally {
      setSaving(false);
    }
  }

  function resetForm() {
    setLocation('');
    setNote('');
    setPhoto(null);
    setAnnotation(null);
    setResult(null);
    setAnnoTool('pin');
    setSaveError('');
    setScanError('');
    setFieldErrors({});
    boxStart.current = null;
  }

  async function handleSync() {
    if (syncing) return;
    setSyncError('');
    setSyncing(true);
    try {
      await new Promise((r) => setTimeout(r, 1000));
      const res = await syncQueue();
      if (!res.ok) setSyncError(res.error);
    } catch (error) {
      setSyncError(getErrorMessage(error, 'Sync failed. Your queued findings are still on this device.'));
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="tabpanel active">
      <div className="toggle-row">
        <span>Offline mode — queue findings instead of syncing immediately</span>
        <label className="switch">
          <input
            type="checkbox"
            checked={offline}
            onChange={(e) => setOffline(e.target.checked)}
            disabled={syncing || saving}
          />
          <span className="slider" />
        </label>
      </div>

      {syncError && <ErrorBanner message={syncError} onDismiss={() => setSyncError('')} />}

      {offline && (
        <div className="queue-banner">
          {queue.length
            ? `You are offline. ${queue.length} finding(s) queued on this device.`
            : 'You are offline. New findings will be queued until you reconnect.'}
        </div>
      )}
      {!offline && queue.length > 0 && (
        <div className="queue-banner">
          <span>Back online. {queue.length} queued finding(s) ready to sync.</span>
          <button className="btn ghost" onClick={handleSync} disabled={syncing}>
            {syncing ? 'Syncing...' : 'Sync now'}
          </button>
        </div>
      )}

      <div className="capture-grid">
        <div className="panel">
          <h2>Capture</h2>
          <div className="phone">
            <div className="viewfinder">
              {photoLoading ? (
                <LoadingSpinner label="Loading photo..." />
              ) : photo ? (
                <>
                  <img src={photo} alt="Captured" />
                  <div
                    className="anno-layer"
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                  />
                  <AnnotationMarker annotation={annotation} />
                  {showScanline && <div className="scanline" />}
                </>
              ) : (
                <span>Tap the shutter to add a photo</span>
              )}
            </div>
            <div
              className={`shutter ${photoLoading ? 'disabled' : ''}`}
              onClick={() => !photoLoading && photoInputRef.current?.click()}
            />
          </div>
          {photoError && <div className="inline-error">{photoError}</div>}
          {photo && !photoLoading && (
            <>
              <div className="tool-row">
                <button
                  className={`tool-btn ${annoTool === 'pin' ? 'active' : ''}`}
                  onClick={() => setAnnoTool('pin')}
                >
                  Pin
                </button>
                <button
                  className={`tool-btn ${annoTool === 'box' ? 'active' : ''}`}
                  onClick={() => setAnnoTool('box')}
                >
                  Box
                </button>
                <button className="tool-btn" onClick={() => setAnnotation(null)}>
                  Clear mark
                </button>
              </div>
              <p className="anno-hint">Tap the photo to drop a pin. Drag on the photo to draw a box.</p>
            </>
          )}
          <input
            type="file"
            accept={ALLOWED_IMAGE_ACCEPT}
            ref={photoInputRef}
            style={{ display: 'none' }}
            onChange={handlePhotoChange}
          />
        </div>

        <div className="panel">
          <h2>Finding details</h2>
          <form onSubmit={handleScan} noValidate>
            <label htmlFor="locInput">Location</label>
            <input
              type="text"
              id="locInput"
              placeholder="e.g. Level 3, north stairwell"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                clearFieldError('location');
              }}
              disabled={saving}
              aria-invalid={Boolean(fieldErrors.location)}
              aria-describedby={fieldErrors.location ? 'locInput-error' : undefined}
              className={fieldErrors.location ? 'invalid' : undefined}
            />
            <FieldError id="locInput-error" message={fieldErrors.location} />

            <label htmlFor="noteInput">What did you see?</label>
            <textarea
              id="noteInput"
              placeholder="e.g. No guardrail on the roof edge, workers within 6 feet"
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                clearFieldError('note');
              }}
              disabled={saving}
              aria-invalid={Boolean(fieldErrors.note)}
              aria-describedby={fieldErrors.note ? 'noteInput-error' : undefined}
              className={fieldErrors.note ? 'invalid' : undefined}
            />
            <FieldError id="noteInput-error" message={fieldErrors.note} />

            <button className="btn" type="submit" disabled={scanning || saving}>
              {scanning ? 'Scanning...' : result ? 'Re-scan' : 'Scan for hazards'}
            </button>
          </form>

          {!fieldErrors.note && !note.trim() && !photo && (
            <p style={{ color: 'var(--muted)', fontSize: 12, marginTop: 10 }}>
              Add a photo or a short description first.
            </p>
          )}

          {scanError && <div className="inline-error">{scanError}</div>}
          <FieldError message={fieldErrors.scan} />

          {result && (
            <div className="result-card">
              <SeverityTag severity={result.hazard.severity} />
              <div>
                <strong>{result.hazard.title}</strong>
              </div>
              <div className="code">
                Standard {result.hazard.standard} — {result.hazard.citations.toLocaleString()} FY2025 OSHA
                citations
              </div>
              <div style={{ color: 'var(--muted)', marginTop: 4 }}>Confidence: {result.confidence}%</div>
              <div className="sim-note">
                Simulated result, based on {result.basedOn}. Not a real vision model.
              </div>
            </div>
          )}

          {saveError && <ErrorBanner message={saveError} onDismiss={() => setSaveError('')} />}

          {result && (
            <button className="btn save-btn" type="button" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save finding'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
