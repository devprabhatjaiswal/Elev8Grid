
import React, { useState, type FormEvent } from 'react';
import { useAuth } from './AuthContext';
import './auth.css';

export function AuthPage() {
  const { login, register, sessionError } = useAuth();

  const [mode, setMode] = useState<'login' | 'register'>(
    'login'
  );

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const isRegister = mode === 'register';

  function changeMode() {
    setMode(isRegister ? 'login' : 'register');
    setError('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (busy) return;

    setError('');

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setError('Password must not exceed 72 bytes.');
      return;
    }

    if (isRegister && name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (isRegister && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);

    try {
      if (isRegister) {
        await register(name.trim(), email.trim(), password);
      } else {
        await login(email.trim(), password);
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to complete your request.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-layout">
      <section className="auth-brand-panel">
        <div className="auth-brand">
          <span className="auth-logo">E</span>
          Elev8Grid
        </div>

        <div className="auth-brand-content">
          <span className="auth-eyebrow">
            YOUR COLLABORATIVE WORKSPACE
          </span>

          <h1>Plan.<br />Collaborate.<br />Elevate.</h1>

          <p>
            Organize projects, manage tasks and keep
            your entire team on the same page.
          </p>

          <div className="auth-features">
            <span>✓ Organized project boards</span>
            <span>✓ Team-focused task management</span>
            <span>✓ Secure account access</span>
          </div>
        </div>

        <div className="auth-brand-footer">
          Elev8Grid · Development Preview
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-form-container">
          <div className="auth-mobile-brand">
            Elev8Grid
          </div>

          <span className="auth-eyebrow">
            {isRegister ? 'GET STARTED' : 'WELCOME BACK'}
          </span>

          <h2>
            {isRegister
              ? 'Create your account'
              : 'Sign in to Elev8Grid'}
          </h2>

          <p className="auth-subtitle">
            {isRegister
              ? 'Create an account to get started.'
              : 'Enter your details to access your dashboard.'}
          </p>

          {(error || sessionError) && (
            <div className="auth-error" role="alert">
              {error || sessionError}
            </div>
          )}

          <form
            className="auth-form"
            onSubmit={handleSubmit}
          >
            {isRegister && (
              <label>
                Full name
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  maxLength={100}
                  required
                  disabled={busy}
                />
              </label>
            )}

            <label>
              Email address
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                maxLength={254}
                required
                disabled={busy}
              />
            </label>

            <label>
              Password
              <div className="auth-password">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete={
                    isRegister
                      ? 'new-password'
                      : 'current-password'
                  }
                  minLength={8}
                  required
                  disabled={busy}
                />

                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-pressed={showPassword}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </label>

            {isRegister && (
              <label>
                Confirm password
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={e =>
                    setConfirmPassword(e.target.value)
                  }
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  required
                  disabled={busy}
                />
              </label>
            )}

            {isRegister && (
              <small className="auth-hint">
                Use at least 8 characters and no more than
                72 bytes.
              </small>
            )}

            <button
              className="auth-submit"
              type="submit"
              disabled={busy}
            >
              {busy
                ? 'Please wait...'
                : isRegister
                  ? 'Create account'
                  : 'Sign in'}
            </button>
          </form>

          <div className="auth-switch">
            {isRegister
              ? 'Already have an account?'
              : "Don't have an account?"}

            <button
              type="button"
              onClick={changeMode}
              disabled={busy}
            >
              {isRegister ? 'Sign in' : 'Create account'}
            </button>
          </div>

          <div className="auth-footer">
            Secure access · Elev8Grid
          </div>
        </div>
      </section>
    </div>
  );
}
