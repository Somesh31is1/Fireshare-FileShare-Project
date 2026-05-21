import React from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import './App.css';

import Home from './pages/Home';
import Download from './pages/Download';
import Login from './pages/Login';
import ResetPassword from './pages/ResetPassword';

// 1. We build the Navigation Bar right here!
function NavigationBar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    // We use window.location to force the page to completely refresh so the buttons update instantly
    window.location.href = '/login';
  };

  return (
    <nav className="navbar">
      <div className="navbar-logo" onClick={() => navigate('/')}>
        🔥 FireShare
      </div>
      <div className="navbar-links">
        {token ? (
          <button className="btn-nav-outline" onClick={handleLogout}>Logout</button>
        ) : (
          <button className="btn-nav-solid" onClick={() => navigate('/login')}>Sign In</button>
        )}
      </div>
    </nav>
  );
}

// 2. We wrap our entire app inside the Navigation Bar
function App() {
  return (
    <BrowserRouter>
      <NavigationBar />

      {/* This wrapper centers everything nicely below the navbar */}
      <div className="app-wrapper">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/" element={<Home />} />
          <Route path="/download/:uuid" element={<Download />} />
        </Routes>
      </div>

    </BrowserRouter>
  );
}

export default App;