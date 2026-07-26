import { useApp } from '../context/AppContext';
import { ROLE_TABS } from '../config/constants';
import LoginScreen from '../components/features/login/LoginScreen';
import Toast from '../components/common/Toast';
import StorageBanner from '../components/common/StorageBanner';
import LoadingScreen from '../components/common/LoadingScreen';
import ErrorBanner from '../components/common/ErrorBanner';
import ErrorBoundary from '../components/common/ErrorBoundary';
import Header from '../components/layout/Header';
import TabNav from '../components/layout/TabNav';
import Footer from '../components/layout/Footer';
import Dashboard from '../components/features/dashboard/Dashboard';
import Capture from '../components/features/capture/Capture';
import FindingsFeed from '../components/features/findings/FindingsFeed';
import Blueprint from '../components/features/blueprint/Blueprint';
import Alerts from '../components/features/alerts/Alerts';

function TabContent() {
  const { activeTab, loading, currentUser } = useApp();

  if (loading) {
    return (
      <div className="tabpanel active">
        <div className="panel panel-loading">
          <LoadingScreen message="Loading your findings..." />
        </div>
      </div>
    );
  }

  const allowed = ROLE_TABS[currentUser?.role] ?? [];
  const tab = allowed.includes(activeTab) ? activeTab : allowed[0];

  switch (tab) {
    case 'dashboard':
      return <Dashboard />;
    case 'capture':
      return <Capture />;
    case 'feed':
      return <FindingsFeed />;
    case 'blueprint':
      return <Blueprint />;
    case 'alerts':
      return <Alerts />;
    default:
      return null;
  }
}

export default function App() {
  const { currentUser, activeTab, toast, storageOk, initializing, loadError, retryLoad, dismissLoadError } = useApp();

  if (initializing) {
    return <LoadingScreen message="Starting CITEWATCH..." />;
  }

  return (
    <>
      <Toast message={toast} />
      <StorageBanner visible={!storageOk} />

      {!currentUser ? (
        <ErrorBoundary title="Login unavailable" message="The sign-in screen hit an unexpected error.">
          <LoginScreen />
        </ErrorBoundary>
      ) : (
        <div id="appRoot">
          <div className="wrap">
            <Header />
            {loadError && (
              <ErrorBanner message={loadError} onRetry={retryLoad} onDismiss={dismissLoadError} />
            )}
            <TabNav />
            <ErrorBoundary
              key={activeTab}
              resetKey={activeTab}
              title="This screen ran into a problem"
              message="Something unexpected happened while showing this tab. Try again or switch tabs."
            >
              <TabContent />
            </ErrorBoundary>
            <Footer />
          </div>
        </div>
      )}
    </>
  );
}
