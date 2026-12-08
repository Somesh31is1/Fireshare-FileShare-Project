import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './App.css';

import { authStorage } from './api/fireshareApi';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollProgress from './components/ScrollProgress';
import { CheckIcon } from './components/Icons';

import Home from './pages/Home';
import Download from './pages/Download';
import Login from './pages/Login';
import ResetPassword from './pages/ResetPassword';
import Archive from './pages/Archive';
import NotFound from './pages/NotFound';

function App() {
  const [session, setSession] = useState(() => ({
    token: authStorage.getToken(),
    userId: authStorage.getUserId(),
    username: authStorage.getUsername(),
  }));

  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleAuthSuccess = useCallback((nextSession) => {
    authStorage.setSession(nextSession);
    setSession(nextSession);
  }, []);

  const handleLogout = useCallback(() => {
    authStorage.clearSession();
    setSession({ token: null, userId: null, username: null });
    showToast('Signed out cleanly');
  }, [showToast]);

  return (
    <BrowserRouter>
      <div className="app-shell">
        <div className="ambient-canvas" aria-hidden="true">
          <div className="ambient-orb ambient-orb--ember" />
          <div className="ambient-orb ambient-orb--violet" />
        </div>
        <div className="ambient-grid" aria-hidden="true" />

        <ScrollProgress />
        <Navbar session={session} onLogout={handleLogout} />

        <main className="main-content">
          <Routes>
            <Route
              path="/"
              element={<Home session={session} onNotify={showToast} />}
            />
            <Route
              path="/archive"
              element={<Archive session={session} onNotify={showToast} />}
            />
            <Route
              path="/login"
              element={
                <Login
                  key="login"
                  initialMode="login"
                  onAuthSuccess={handleAuthSuccess}
                  onNotify={showToast}
                />
              }
            />
            <Route
              path="/signup"
              element={
                <Login
                  key="signup"
                  initialMode="signup"
                  onAuthSuccess={handleAuthSuccess}
                  onNotify={showToast}
                />
              }
            />
            <Route
              path="/forgot-password"
              element={
                <Login
                  key="forgot"
                  initialMode="forgot"
                  onAuthSuccess={handleAuthSuccess}
                  onNotify={showToast}
                />
              }
            />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route
              path="/download/:uuid"
              element={<Download onNotify={showToast} />}
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <Footer />

        {toast && (
          <div className="toast-banner" role="status" aria-live="polite">
            <span style={{ color: 'var(--success)', display: 'inline-flex' }}>
              <CheckIcon />
            </span>
            <span>{toast}</span>
          </div>
        )}
      </div>
    </BrowserRouter>
  );
}

export default App;
