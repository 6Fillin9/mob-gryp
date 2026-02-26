/**
 * Интеграционные тесты: AuthContext + AsyncStorage + api.js
 *
 * Проверяем взаимодействие AuthContext с:
 * — AsyncStorage (сохранение/восстановление сессии)
 * — authAPI (login, register)
 * — registerLogoutCallback (синхронизация с api.js)
 */
import React from 'react';
import { renderHook, act } from '@testing-library/react-native';
import { AuthProvider, useAuth } from '../../src/store/AuthContext';

// ── Мок api.js ────────────────────────────────────────────────────────────────
jest.mock('../../src/services/api', () => ({
  authAPI: {
    login:    jest.fn(),
    register: jest.fn(),
  },
  registerLogoutCallback: jest.fn(),
}));

// ── Мок AsyncStorage (in-memory хранилище) ────────────────────────────────────
const storage = {};

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem:     jest.fn(async (key)   => storage[key] ?? null),
  setItem:     jest.fn(async (k, v)  => { storage[k] = v; }),
  multiSet:    jest.fn(async (pairs) => { pairs.forEach(([k, v]) => { storage[k] = v; }); }),
  multiRemove: jest.fn(async (keys)  => { keys.forEach(k => { delete storage[k]; }); }),
}));

const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;

beforeEach(() => {
  // Очищаем in-memory storage и моки перед каждым тестом
  Object.keys(storage).forEach(k => delete storage[k]);
  jest.clearAllMocks();
});

// ── Инициализация ─────────────────────────────────────────────────────────────

describe('AuthContext — инициализация', () => {
  it('начальное состояние: user=null, loading завершается в false', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    // Ждём завершения useEffect (восстановление сессии)
    await act(async () => {});

    expect(result.current.user).toBeNull();
    expect(result.current.loading).toBe(false);
  });

  it('восстанавливает сессию если оба ключа присутствуют в AsyncStorage', async () => {
    const mockUser = { id: 1, username: 'alice' };
    storage['user']         = JSON.stringify(mockUser);
    storage['access_token'] = 'valid_access_token';

    const { result } = renderHook(() => useAuth(), { wrapper });
    await act(async () => {});

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.loading).toBe(false);
  });

  it('НЕ восстанавливает сессию если access_token отсутствует', async () => {
    storage['user'] = JSON.stringify({ id: 1, username: 'alice' });
    // access_token НЕ установлен

    const { result } = renderHook(() => useAuth(), { wrapper });
    await act(async () => {});

    expect(result.current.user).toBeNull();
  });

  it('регистрирует logout-колбэк в api.js при монтировании', async () => {
    const { registerLogoutCallback } = require('../../src/services/api');
    renderHook(() => useAuth(), { wrapper });
    await act(async () => {});
    expect(registerLogoutCallback).toHaveBeenCalledWith(expect.any(Function));
  });
});

// ── login() ───────────────────────────────────────────────────────────────────

describe('AuthContext — login()', () => {
  it('успешный login сохраняет токены и устанавливает user', async () => {
    const { authAPI } = require('../../src/services/api');
    const mockUser = { id: 1, username: 'alice' };
    authAPI.login.mockResolvedValue({
      data: { access: 'acc123', refresh: 'ref456', user: mockUser },
    });

    const { result } = renderHook(() => useAuth(), { wrapper });
    await act(async () => {});

    await act(async () => {
      await result.current.login('alice', 'secret');
    });

    expect(result.current.user).toEqual(mockUser);
    expect(storage['access_token']).toBe('acc123');
    expect(storage['refresh_token']).toBe('ref456');
    expect(storage['user']).toBe(JSON.stringify(mockUser));
  });

  it('неверные данные — login() бросает исключение, user остаётся null', async () => {
    const { authAPI } = require('../../src/services/api');
    authAPI.login.mockRejectedValue({
      response: { data: { error: 'Invalid credentials' } },
    });

    const { result } = renderHook(() => useAuth(), { wrapper });
    await act(async () => {});

    await expect(
      act(async () => { await result.current.login('bad', 'creds'); })
    ).rejects.toBeDefined();

    expect(result.current.user).toBeNull();
  });
});

// ── logout() ──────────────────────────────────────────────────────────────────

describe('AuthContext — logout()', () => {
  it('очищает все ключи AsyncStorage и сбрасывает user в null', async () => {
    const mockUser = { id: 1, username: 'alice' };
    storage['user']          = JSON.stringify(mockUser);
    storage['access_token']  = 'acc123';
    storage['refresh_token'] = 'ref456';

    const { result } = renderHook(() => useAuth(), { wrapper });
    await act(async () => {});

    await act(async () => {
      await result.current.logout();
    });

    expect(result.current.user).toBeNull();
    expect(storage['access_token']).toBeUndefined();
    expect(storage['refresh_token']).toBeUndefined();
    expect(storage['user']).toBeUndefined();
  });
});

// ── Интеграция: registerLogoutCallback → setUser(null) ────────────────────────

describe('AuthContext — интеграция с logout-колбэком', () => {
  it('зарегистрированный колбэк вызывает setUser(null) из внешнего кода', async () => {
    const { registerLogoutCallback } = require('../../src/services/api');
    let capturedCallback = null;
    registerLogoutCallback.mockImplementation((fn) => { capturedCallback = fn; });

    storage['user']         = JSON.stringify({ id: 2, username: 'bob' });
    storage['access_token'] = 'token';

    const { result } = renderHook(() => useAuth(), { wrapper });
    await act(async () => {});

    expect(result.current.user).toEqual({ id: 2, username: 'bob' });
    expect(capturedCallback).not.toBeNull();

    // Симулируем вызов колбэка из api.js (при провале refresh-токена)
    await act(async () => { capturedCallback(); });

    expect(result.current.user).toBeNull();
  });
});
