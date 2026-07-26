export default function LoadingSpinner({ size = 'md', label }) {
  return (
    <div className={`loading-spinner-wrap size-${size}`} role="status" aria-live="polite">
      <div className="loading-spinner" aria-hidden="true" />
      {label && <span className="loading-label">{label}</span>}
    </div>
  );
}
