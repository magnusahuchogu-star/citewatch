import { useApp } from '../../context/AppContext';
import { TABS, ROLE_TABS } from '../../config/constants';

export default function TabNav() {
  const { currentUser, activeTab, setTab } = useApp();
  const allowed = ROLE_TABS[currentUser?.role] ?? [];

  return (
    <nav className="tabs">
      {TABS.filter((t) => allowed.includes(t.id)).map((tab) => (
        <button
          key={tab.id}
          className={activeTab === tab.id ? 'active' : ''}
          onClick={() => setTab(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
