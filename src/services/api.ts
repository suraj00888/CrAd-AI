import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData: any) => api.post('/auth/register', userData),
  login: (userData: any) => api.post('/auth/login', userData),
  getMe: () => api.get('/auth/me'),
  updatePreferences: (preferences: any) => api.put('/auth/preferences', { preferences }),
  refreshToken: () => api.post('/auth/refresh'),
  logout: () => api.post('/auth/logout'),
};

// Crypto API
export const cryptoAPI = {
  getMarketData: () => api.get('/crypto/market-data'),
  getTopCryptos: (params?: any) => api.get('/crypto/top-cryptos', { params }),
  getCryptoDetails: (id: string, params?: any) => api.get(`/crypto/crypto/${id}`, { params }),
  searchCryptos: (query: string) => api.get('/crypto/search', { params: { query } }),
  getTrending: () => api.get('/crypto/trending'),
  getSentiment: (id: string) => api.get(`/crypto/sentiment/${id}`),
};

// Predictions API
export const predictionsAPI = {
  getInsights: () => api.get('/predictions/insights'),
  getPricePrediction: (id: string, timeframe?: string) => 
    api.get(`/predictions/price/${id}`, { params: { timeframe } }),
  getBulkPredictions: (cryptos: string, timeframe?: string) => 
    api.get('/predictions/bulk', { params: { cryptos, timeframe } }),
  getSentiment: () => api.get('/predictions/sentiment'),
  getSummary: () => api.get('/predictions/summary'),
  submitFeedback: (feedback: any) => api.post('/predictions/feedback', feedback),
};

// News API
export const newsAPI = {
  getLatest: (params?: any) => api.get('/news/latest', { params }),
  getBreaking: () => api.get('/news/breaking'),
  getFeatured: () => api.get('/news/featured'),
  getByCategory: (category: string, limit?: number) => 
    api.get(`/news/category/${category}`, { params: { limit } }),
  search: (query: string, limit?: number) => 
    api.get('/news/search', { params: { q: query, limit } }),
  getSentiment: (limit?: number) => 
    api.get('/news/sentiment', { params: { limit } }),
  submitFeedback: (id: string, type: string) => 
    api.post(`/news/${id}/feedback`, { type }),
};

// Users API
export const usersAPI = {
  getPortfolio: () => api.get('/users/portfolio'),
  addToPortfolio: (data: any) => api.post('/users/portfolio/add', data),
  updatePortfolio: (holdingId: string, data: any) => 
    api.put(`/users/portfolio/${holdingId}`, data),
  removeFromPortfolio: (holdingId: string) => 
    api.delete(`/users/portfolio/${holdingId}`),
  getWatchlist: () => api.get('/users/watchlist'),
  addToWatchlist: (data: any) => api.post('/users/watchlist/add', data),
  removeFromWatchlist: (cryptoId: string) => 
    api.delete(`/users/watchlist/${cryptoId}`),
  getAlerts: () => api.get('/users/alerts'),
  createAlert: (data: any) => api.post('/users/alerts', data),
  deleteAlert: (alertId: string) => api.delete(`/users/alerts/${alertId}`),
  getDashboard: () => api.get('/users/dashboard'),
};

export default api;