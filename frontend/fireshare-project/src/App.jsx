import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css';

// Import our two screens
import Home from './pages/Home';
import Download from './pages/Download';
import Login from './pages/Login';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* If the web address is just normal (localhost:5173/), show the Home page */}
        <Route path="/" element={<Home />} />

        {/* If the address has /download/ and a secret code, show the Download page! */}
        <Route path="/download/:uuid" element={<Download />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;