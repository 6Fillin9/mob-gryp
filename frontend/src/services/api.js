import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * BASE_URL берётся из переменной окружения EXPO_PUBLIC_API_URL,
 * которая инлайнится в бандл на этапе сборки Expo/EAS.
 *
 * Задаётся в .env (локально) или eas.json env-секции (продакшн).
 * Fallback → localhost для разработки без .env.
 *
 * Документация: https://docs.expo.dev/guides/environment-variables/
 */
const BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000/api';

// BUG #9 / #10 fix: callback registered by AuthContext so the interceptor
// can trigger a real logout (setUser(null)) without a circular import.
let _logoutCallback = null;
export function registerLogoutCallback(fn) {
  _logoutCallback = fn;
}

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-refresh token on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refresh = await AsyncStorage.getItem('refresh_token');
        const { data } = await axios.post(`${BASE_URL}/auth/token/refresh/`, { refresh });
        await AsyncStorage.setItem('access_token', data.access);
        original.headers.Authorization = `Bearer ${data.access}`;
        return api(original);
      } catch {
        // Remove all stored credentials and notify AuthContext to clear the user
        await AsyncStorage.multiRemove(['access_token', 'refresh_token', 'user']);
        _logoutCallback?.();
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register/', data),
  login: (data) => api.post('/auth/login/', data),
};

export const wordsAPI = {
  getRandom: () => api.get('/words/random/'),
};

export const gameAPI = {
  createSession: (data) => api.post('/game/sessions/', data),
  updateSession: (id, data) => api.patch(`/game/sessions/${id}/`, data),
};

export const scoresAPI = {
  getLeaderboard: () => api.get('/scores/'),
  getMyScore: () => api.get('/scores/me/'),
};

export const settingsAPI = {
  get: () => api.get('/auth/settings/'),
  update: (data) => api.put('/auth/settings/', data),
};

export default api;
