import { useApp } from '../../../context/AppContext';
import { HAZARDS, SEV_LABEL } from '../../../config/constants';
import { timeAgo } from '../../../lib/utils';

export default function Dashboard() {
  const { findings, queue, alerts } = useApp();

  const today = new Date();
  const dateStr = today.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const open = findings.filter((f) => f.status !== 'resolved').length;
  const crit = findings.filter((f) => f.status !== 'resolved' && f.severity === 'critical').length;
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const resolvedWeek = findings.filter(
    (f) => f.status === 'resolved' && f.resolvedAt && f.resolvedAt >= weekAgo
  ).length;

  const sevCounts = { critical: 0, high: 0, medium: 0 };
  findings.forEach((f) => {
    if (sevCounts[f.severity] !== undefined) sevCounts[f.severity]++;
  });
  const maxSev = Math.max(1, ...Object.values(sevCounts));

  const stdCounts = {};
  HAZARDS.forEach((h) => (stdCounts[h.standard] = 0));
  findings.forEach((f) => {
    if (stdCounts[f.standard] !== undefined) stdCounts[f.standard]++;
  });
  const maxStd = Math.max(1, ...Object.values(stdCounts));

  const recent = findings.slice(0, 5);

  return (
    <div className="tabpanel active">
      <div className="panel">
        <h2>Dashboard — {dateStr}</h2>
        <div className="metric-grid">
          <div className="metric-card">
            <div className="mn">{open}</div>
            <div className="ml">Open findings</div>
          </div>
          <div className="metric-card">
            <div className="mn">{crit}</div>
            <div className="ml">Critical open</div>
          </div>
          <div className="metric-card">
            <div className="mn">{resolvedWeek}</div>
            <div className="ml">Resolved this week</div>
          </div>
          <div className="metric-card">
            <div className="mn">{findings.length}</div>
            <div className="ml">Total logged</div>
          </div>
          <div className="metric-card">
            <div className="mn">{queue.length}</div>
            <div className="ml">Queued offline</div>
          </div>
          <div className="metric-card">
            <div className="mn">{alerts.length}</div>
            <div className="ml">Alerts sent</div>
          </div>
        </div>

        <label style={{ marginTop: 20 }}>Severity breakdown</label>
        {Object.keys(sevCounts).map((sev) => (
          <div className="bar-row" key={sev}>
            <span>{SEV_LABEL[sev]}</span>
            <div className="bar-track">
              <div
                className={`bar-fill sev-${sev}`}
                style={{ width: (sevCounts[sev] / maxSev) * 100 + '%' }}
              />
            </div>
            <span className="bar-count">{sevCounts[sev]}</span>
          </div>
        ))}

        <label style={{ marginTop: 20 }}>By hazard standard</label>
        {HAZARDS.map((h) => (
          <div className="bar-row" key={h.standard}>
            <span>{h.standard}</span>
            <div className="bar-track">
              <div
                className={`bar-fill sev-${h.severity}`}
                style={{ width: (stdCounts[h.standard] / maxStd) * 100 + '%' }}
              />
            </div>
            <span className="bar-count">{stdCounts[h.standard]}</span>
          </div>
        ))}

        <label style={{ marginTop: 20 }}>Recent findings</label>
        {recent.length === 0 ? (
          <div className="empty-state">No findings logged yet.</div>
        ) : (
          recent.map((f) => (
            <div className="recent-row" key={f.id}>
              <span>
                {f.title?.split(' — ')[0] ?? 'Untitled finding'} — {f.location ?? 'Unknown location'}
              </span>
              <span className="when">{timeAgo(f.timestamp)}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
