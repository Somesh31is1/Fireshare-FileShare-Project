import React, { useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleReset = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setIsProcessing(true);

    try {
      await axios.post(`https://fireshare-api.onrender.com/api/auth/reset-password/${token}`, { newPassword });
      setMessage("Password successfully changed! Redirecting to login...");
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Invalid or expired token.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="app-container">
      <div className="card-panel">
        <h2 style={{ textAlign: 'center' }}>Set New Password</h2>
        <p className="subtitle">Please enter your new secure password below.</p>

        {error && <p style={{ color: '#ef4444', fontSize: '0.9rem', background: 'rgba(239, 68, 68, 0.1)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>{error}</p>}
        {message && <p style={{ color: 'var(--success)', fontSize: '0.9rem', background: 'rgba(16, 185, 129, 0.1)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>{message}</p>}

        <form onSubmit={handleReset} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <input
            type="password"
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            minLength="6"
          />
          <button type="submit" className="btn-primary" disabled={isProcessing}>
            {isProcessing ? <span>Updating<span className="processing-text"></span></span> : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ResetPassword;