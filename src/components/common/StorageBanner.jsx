export default function StorageBanner({ visible }) {
  if (!visible) return null;
  return (
    <div className="storage-banner">
      Storage is unavailable right now. Your changes stay on screen but won't be saved after you close this tab.
    </div>
  );
}
