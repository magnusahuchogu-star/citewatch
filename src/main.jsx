import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppProvider } from './context/AppContext';
import App from './app/App';
import ErrorBoundary from './components/common/ErrorBoundary';
import './styles/index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary
      title="CITEWATCH could not start"
      message="The app hit an unexpected error during startup. Refresh the page to try again."
    >
      <AppProvider>
        <App />
      </AppProvider>
    </ErrorBoundary>
  </StrictMode>
);
