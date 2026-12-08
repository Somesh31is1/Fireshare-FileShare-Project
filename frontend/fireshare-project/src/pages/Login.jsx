import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fireshareApi } from '../api/fireshareApi';
import { extractApiError } from '../utils/formatters';
import { AlertIcon, CheckIcon, EyeIcon } from '../components/Icons';
import RippleButton from '../components/RippleButton';

function Login({ initialMode = 'login', onAuthSuccess, onNotify }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState(initialMode);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setSuccessMsg('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccessMsg('');
    setIsProcessing(true);

    try {
      if (mode === 'login') {
        const response = await fireshareApi.login({ email, password });
        const { token, userId, username: accountName } = response.data;
        onAuthSuccess({ token, userId, username: accountName });
        if (onNotify) onNotify(`Welcome back, ${accountName || 'User'}`);
        navigate('/');
      } else if (mode === 'signup') {
        await fireshareApi.signup({ username, email, password });
        setSuccessMsg('Account created successfully. You can now sign in.');
        setMode('login');
        setPassword('');
      } else if (mode === 'forgot') {
        const response = await fireshareApi.forgotPassword({ email });
        setSuccessMsg(
          response.data?.message ||
            'Password reset link has been dispatched to your email.'
        );
      }
    } catch (err) {
      setError(extractApiError(err, 'Unable to process request. Please try again.'));
    } finally {
      setIsProcessing(false);
    }
  };

  const headingCopy = {
    login: {
      title: 'Welcome back',
      subtitle: 'Sign in to access your synced cloud archive and transfer history.',
    },
    signup: {
      title: 'Create your vault',
      subtitle: 'Register an account to keep track of every link you share.',
    },
    forgot: {
      title: 'Recover access',
      subtitle: 'Enter your account email and we will send a 15-minute reset link.',
    },
  }[mode];

  return (
    <div className="narrow-stage page-transition">
      <div className="glass-card glass-card--glow">
        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth-tab ${mode === 'login' ? 'is-active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            className={`auth-tab ${mode === 'signup' ? 'is-active' : ''}`}
            onClick={() => switchMode('signup')}
          >
            Sign Up
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'forgot'}
            className={`auth-tab ${mode === 'forgot' ? 'is-active' : ''}`}
            onClick={() => switchMode('forgot')}
          >
            Reset
          </button>
        </div>

        <div style={{ marginBottom: '22px' }}>
          <h1 style={{ fontSize: '1.65rem', marginBottom: '6px' }}>
            {headingCopy.title}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem' }}>
            {headingCopy.subtitle}
          </p>
        </div>

        {error && (
          <div className="alert-banner alert-banner--error" role="alert">
            <AlertIcon />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="alert-banner alert-banner--success" role="status">
            <CheckIcon />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <div className="field-group">
              <label className="field-label" htmlFor="auth-username">
                Username
              </label>
              <input
                id="auth-username"
                type="text"
                className="input-control"
                placeholder="alex_mercer"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
          )}

          <div className="field-group">
            <label className="field-label" htmlFor="auth-email">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              className="input-control"
              placeholder="you@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          {mode !== 'forgot' && (
            <div className="field-group">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <label className="field-label" htmlFor="auth-password">
                  Password
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      color: 'var(--ember-400)',
                      fontSize: '0.83rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Forgot password?
                  </button>
                )}
              </div>

              <div className="input-wrap">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input-control input-control--icon-right"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  minLength={mode === 'signup' ? 6 : undefined}
                  required
                />
                <button
                  type="button"
                  className="input-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <EyeIcon off={showPassword} />
                </button>
              </div>
            </div>
          )}

          <div style={{ marginTop: '22px' }}>
            <RippleButton
              type="submit"
              variant="ember"
              fullWidth
              disabled={isProcessing}
            >
              {isProcessing ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  <span>
                    {mode === 'login'
                      ? 'Authenticating...'
                      : mode === 'signup'
                        ? 'Creating Account...'
                        : 'Sending Reset Email...'}
                  </span>
                </>
              ) : mode === 'login' ? (
                'Sign In'
              ) : mode === 'signup' ? (
                'Create Account'
              ) : (
                'Send Reset Link'
              )}
            </RippleButton>
          </div>
        </form>

        <div
          style={{
            marginTop: '24px',
            paddingTop: '20px',
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          <RippleButton
            variant="ghost"
            fullWidth
            onClick={() => navigate('/')}
          >
            Continue as Guest (No History)
          </RippleButton>
        </div>
      </div>
    </div>
  );
}

export default Login;
