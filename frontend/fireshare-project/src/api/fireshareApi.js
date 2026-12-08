import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') ||
  'https://fireshare-api.onrender.com';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

export const authStorage = {
  getToken: () => localStorage.getItem('token'),
  getUserId: () => localStorage.getItem('userId'),
  getUsername: () => localStorage.getItem('username'),
  setSession: ({ token, userId, username }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('userId', userId);
    if (username) {
      localStorage.setItem('username', username);
    }
  },
  clearSession: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('username');
  },
};

export const fireshareApi = {
  // GET /
  checkHealth: () => api.get('/'),

  // Auth endpoints (/api/auth/*)
  signup: (payload) => api.post('/api/auth/signup', payload),
  login: (payload) => api.post('/api/auth/login', payload),
  forgotPassword: (payload) => api.post('/api/auth/forgot-password', payload),
  resetPassword: (token, payload) =>
    api.post(`/api/auth/reset-password/${encodeURIComponent(token)}`, payload),

  // File endpoints (/api/files/*)
  uploadFile: (file, onProgress) => {
    const formData = new FormData();
    formData.append('myfile', file);
    const token = authStorage.getToken();

    return api.post('/api/files/upload', formData, {
      headers: token ? { 'auth-token': token } : undefined,
      timeout: 0,
      onUploadProgress: (progressEvent) => {
        if (!onProgress || !progressEvent.total) return;
        const percent = Math.min(
          100,
          Math.round((progressEvent.loaded * 100) / progressEvent.total)
        );
        onProgress(percent, progressEvent.loaded, progressEvent.total);
      },
    });
  },

  getHistory: () => {
    const token = authStorage.getToken();
    return api.get('/api/files/history', {
      headers: { 'auth-token': token },
    });
  },

  getFileDetails: (uuid) =>
    api.get(`/api/files/show/${encodeURIComponent(uuid)}`),

  getDirectDownloadUrl: (uuid) =>
    `${API_BASE_URL}/api/files/download/${encodeURIComponent(uuid)}`,
};
