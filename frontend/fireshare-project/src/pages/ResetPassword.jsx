import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { fireshareApi } from '../api/fireshareApi';
import { extractApiError } from '../utils/formatters';
import { AlertIcon, CheckIcon, EyeIcon } from '../components/Icons';
import RippleButton from '../components/RippleButton';

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleReset = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match. Please verify both fields.');
      return;
    }

    setIsProcessing(true);
    try {
      const response = await fireshareApi.resetPassword(token, { newPassword });
      setMessage(
        response.data?.message ||
          'Password updated successfully! Redirecting to login...'
      );
      window.setTimeout(() => navigate('/login'), 2400);
    } catch (err) {
      setError(extractApiError(err, 'Invalid or expired password reset token.'));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="narrow-stage page-transition">
      <div className="glass-card glass-card--glow">
        <span className="section-eyebrow">Account Security</span>
        <h1 style={{ fontSize: '1.65rem', marginBottom: '6px' }}>
          Set New Password
        </h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '22px' }}>
          Choose a strong password of at least 6 characters for your FireShare account.
        </p>

        {error && (
          <div className="alert-banner alert-banner--error" role="alert">
            <AlertIcon />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div className="alert-banner alert-banner--success" role="status">
            <CheckIcon />
            <span>{message}</span>
          </div>
        )}

        <form onSubmit={handleReset}>
          <div className="field-group">
            <label className="field-label" htmlFor="reset-password">
              New Password
            </label>
            <div className="input-wrap">
              <input
                id="reset-password"
                type={showPassword ? 'text' : 'password'}
                className="input-control input-control--icon-right"
                placeholder="Minimum 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                minLength={6}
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

          <div className="field-group">
            <label className="field-label" htmlFor="confirm-password">
              Confirm Password
            </label>
            <input
              id="confirm-password"
              type={showPassword ? 'text' : 'password'}
              className="input-control"
              placeholder="Re-enter your new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              minLength={6}
              required
            />
          </div>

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
                  <span>Updating Password...</span>
                </>
              ) : (
                'Update Password'
              )}
            </RippleButton>
          </div>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <Link
            to="/login"
            style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}
          >
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
