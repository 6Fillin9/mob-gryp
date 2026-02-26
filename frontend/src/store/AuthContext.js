import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI, registerLogoutCallback } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // BUG #10 fix: register callback so api.js interceptor can clear the user
    // state when token refresh fails — avoids circular import
    registerLogoutCallback(() => setUser(null));
    return () => registerLogoutCallback(null);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const userData = await AsyncStorage.getItem('user');
        const token = await AsyncStorage.getItem('access_token');
        if (userData && token) {
          setUser(JSON.parse(userData));
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = async (username, password) => {
    const { data } = await authAPI.login({ username, password });
    await AsyncStorage.multiSet([
      ['access_token', data.access],
      ['refresh_token', data.refresh],
      ['user', JSON.stringify(data.user)],
    ]);
    setUser(data.user);
    return data;
  };

  const register = async (username, email, password, password2) => {
    const { data } = await authAPI.register({ username, email, password, password2 });
    await AsyncStorage.multiSet([
      ['access_token', data.access],
      ['refresh_token', data.refresh],
      ['user', JSON.stringify(data.user)],
    ]);
    setUser(data.user);
    return data;
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(['access_token', 'refresh_token', 'user']);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
