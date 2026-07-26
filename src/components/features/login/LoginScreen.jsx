import { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { validateLogin } from '../../../lib/validation';
import { getErrorMessage } from '../../../lib/errors';
import FieldError from '../../common/FieldError';
import LoadingSpinner from '../../common/LoadingSpinner';

export default function LoginScreen() {
  const { login } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  function clearFieldError(field) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function handleLogin(e) {
    e?.preventDefault();
    if (loggingIn) return;

    const validation = validateLogin(username, password);
    if (!validation.ok) {
      setErrors(validation.errors);
      setError('');
      return;
    }

    setErrors({});
    setError('');
    setLoggingIn(true);
    try {
      const result = await login(username, password);
      if (!result.ok) setError(result.error);
    } catch (error) {
      setError(getErrorMessage(error, 'Something went wrong during sign-in. Please try again.'));
    } finally {
      setLoggingIn(false);
    }
  }

  return (
    <div id="loginScreen">
      <div className="login-card">
        <h1>
          CITE<span>WATCH</span>
        </h1>
        <p className="tagline">Sign in to log and track site findings.</p>
        <form onSubmit={handleLogin} noValidate>
          <label htmlFor="loginUser">Username</label>
          <input
            type="text"
            id="loginUser"
            placeholder="e.g. super"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              clearFieldError('username');
              if (error) setError('');
            }}
            disabled={loggingIn}
            autoComplete="username"
            aria-invalid={Boolean(errors.username)}
            aria-describedby={errors.username ? 'loginUser-error' : undefined}
            className={errors.username ? 'invalid' : undefined}
          />
          <FieldError id="loginUser-error" message={errors.username} />

          <label htmlFor="loginPass">Password</label>
          <input
            type="password"
            id="loginPass"
            placeholder="demo123"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              clearFieldError('password');
              if (error) setError('');
            }}
            disabled={loggingIn}
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'loginPass-error' : undefined}
            className={errors.password ? 'invalid' : undefined}
          />
          <FieldError id="loginPass-error" message={errors.password} />

          <button className="btn" type="submit" disabled={loggingIn}>
            {loggingIn ? (
              <span className="btn-loading">
                <LoadingSpinner size="sm" />
                Signing in...
              </span>
            ) : (
              'Sign in'
            )}
          </button>
        </form>
        {error && <div className="login-error">{error}</div>}
        <div className="demo-hint">
          This is a simulated login. No real accounts exist.
          <div>super / demo123 — Superintendent</div>
          <div>safety / demo123 — Safety Officer</div>
          <div>crew / demo123 — Field Crew</div>
        </div>
      </div>
    </div>
  );
}
