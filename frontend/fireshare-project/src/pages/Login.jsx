import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Login() {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [isForgotMode, setIsForgotMode] = useState(false);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setIsProcessing(true);

    try {
      if (isLoginMode) {
        const response = await axios.post('https://fireshare-api.onrender.com/api/auth/login', { email, password });
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('userId', response.data.userId);
        window.location.href = '/';
      } else {
        await axios.post('https://fireshare-api.onrender.com/api/auth/signup', { username, email, password });
        setMessage("Account created successfully! Please log in.");
        setIsLoginMode(true);
      }
    } catch (err) {
      setError(err.response?.data?.message || "An error occurred");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleForgotPassword = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setIsProcessing(true);

    try {
      const response = await axios.post('https://fireshare-api.onrender.com/api/auth/forgot-password', { email });
      setMessage(response.data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send reset email.");
    } finally {
      setIsProcessing(false);
    }
  };

  // --- FORGOT PASSWORD UI ---
  if (isForgotMode) {
    return (
      <div className="app-container">
        <div className="card-panel">
          <h2 style={{ textAlign: 'center' }}>Reset Password</h2>
          <p className="subtitle">Enter your account email. We will send you a secure reset link.</p>

          {error && <p style={{ color: '#ef4444', fontSize: '0.9rem', background: 'rgba(239, 68, 68, 0.1)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>{error}</p>}
          {message && <p style={{ color: 'var(--success)', fontSize: '0.9rem', background: 'rgba(16, 185, 129, 0.1)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>{message}</p>}

          <form onSubmit={handleForgotPassword} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <input type="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <button type="submit" className="btn-primary" disabled={isProcessing}>
              {isProcessing ? <span>Sending<span className="processing-text"></span></span> : 'Send Reset Link'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '20px', color: 'var(--primary-glow)', cursor: 'pointer', fontWeight: '600' }} onClick={() => { setIsForgotMode(false); setError(''); setMessage(''); }}>
            Back to Login
          </p>
        </div>
      </div>
    );
  }

  // --- STANDARD LOGIN/SIGNUP UI ---
  return (
    <div className="app-container">
      <div className="card-panel">
        <h2 style={{ textAlign: 'center' }}>{isLoginMode ? 'Welcome Back' : 'Create Account'}</h2>
        <p className="subtitle">Enter your details to securely access your dashboard.</p>

        {error && <p style={{ color: '#ef4444', fontSize: '0.9rem', background: 'rgba(239, 68, 68, 0.1)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>{error}</p>}
        {message && <p style={{ color: 'var(--success)', fontSize: '0.9rem', background: 'rgba(16, 185, 129, 0.1)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>{message}</p>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {!isLoginMode && <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required />}
          <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />

          <button type="submit" className="btn-primary" disabled={isProcessing}>
            {isProcessing ? <span>Processing<span className="processing-text"></span></span> : (isLoginMode ? 'Login' : 'Sign Up')}
          </button>
        </form>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', fontSize: '0.9rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>
            {isLoginMode ? "New here? " : "Already registered? "}
            <span style={{ color: 'var(--primary-glow)', cursor: 'pointer', fontWeight: '600' }} onClick={() => { setIsLoginMode(!isLoginMode); setError(''); setMessage(''); }}>
              {isLoginMode ? 'Create Account' : 'Log In'}
            </span>
          </span>

          {isLoginMode && (
            <span style={{ color: 'var(--primary-glow)', cursor: 'pointer', fontWeight: '600' }} onClick={() => { setIsForgotMode(true); setError(''); setMessage(''); }}>
              Forgot Password?
            </span>
          )}
        </div>

        {/* --- MISSING GUEST BUTTON ADDED BACK HERE --- */}
        <div style={{ marginTop: '30px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '20px' }}>
          <button
            onClick={() => window.location.href = '/'}
            style={{
              background: 'transparent',
              color: 'var(--text-muted)',
              border: '1px solid rgba(255,255,255,0.1)',
              padding: '12px',
              borderRadius: '12px',
              width: '100%',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            Continue as Guest (No History)
          </button>
        </div>

      </div>
    </div>
  );
}

export default Login;