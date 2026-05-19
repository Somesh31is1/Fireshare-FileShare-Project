import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Login() {
  // 1. State Management
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // The navigate function allows us to change the URL programmatically
  const navigate = useNavigate();

  // 2. Form Submission Handler
  const handleSubmit = async (event) => {
    event.preventDefault(); // Prevents the browser from refreshing the page
    setError('');

    try {
      if (isLoginMode) {
        // --- LOGIN HTTP REQUEST ---
        const response = await axios.post('http://localhost:5000/api/auth/login', {
          email,
          password
        });

        // Save the JWT token and user ID into the browser's local storage
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('userId', response.data.userId);

        // Redirect to the main upload page
        navigate('/');

      } else {
        // --- SIGN UP HTTP REQUEST ---
        await axios.post('http://localhost:5000/api/auth/signup', {
          username,
          email,
          password
        });

        alert("Account created successfully! Please log in.");
        setIsLoginMode(true); // Switch UI back to login mode automatically
      }
    } catch (err) {
      // If the backend sends an error (like "Incorrect password"), display it
      setError(err.response?.data?.message || "An error occurred");
    }
  };

  return (
    <div className="app-container">
      <h1>FireShare</h1>
      <p className="subtitle">Authenticate to access your secure upload history.</p>

      <div className="card-panel">
        <h2 style={{ margin: '0 0 20px 0' }}>{isLoginMode ? 'Secure Login' : 'Create Account'}</h2>

        {/* Display backend errors in red */}
        {error && <p style={{ color: '#ef4444', fontSize: '0.9rem' }}>{error}</p>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>

          {/* Only render the Username field if we are in Sign Up mode */}
          {!isLoginMode && (
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.05)', color: 'white' }}
            />
          )}

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.05)', color: 'white' }}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.05)', color: 'white' }}
          />

          <button type="submit" className="btn-primary">
            {isLoginMode ? 'Login' : 'Sign Up'}
          </button>
        </form>

        {/* State Toggle Button */}
        <p style={{ marginTop: '20px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          {isLoginMode ? "Don't have an account? " : "Already have an account? "}
          <span
            style={{ color: 'var(--accent-primary)', cursor: 'pointer', fontWeight: 'bold' }}
            onClick={() => setIsLoginMode(!isLoginMode)}
          >
            {isLoginMode ? 'Sign Up' : 'Log In'}
          </span>
        </p>

        {/* Guest Bypass Button */}
        <div style={{ marginTop: '20px', borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
          <button
            onClick={() => navigate('/')}
            style={{ background: 'transparent', color: 'var(--text-muted)', border: '1px solid var(--border-color)', padding: '10px', borderRadius: '8px', width: '100%', cursor: 'pointer' }}
          >
            Continue as Guest (No History)
          </button>
        </div>
      </div>
    </div>
  );
}

export default Login;