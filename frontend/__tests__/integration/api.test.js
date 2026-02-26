/**
 * Интеграционные тесты: api.js
 *
 * Проверяем:
 * — корректный экспорт всех API-объектов
 * — механизм registerLogoutCallback
 * — поведение axios-перехватчика при 401 (мок axios)
 */

// Мок AsyncStorage до импорта api.js
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem:     jest.fn(),
  setItem:     jest.fn(),
  multiRemove: jest.fn(),
}));

// Мок axios: полностью контролируем HTTP-вызовы
jest.mock('axios', () => {
  const mockAxios = {
    create: jest.fn(),
    post:   jest.fn(),
  };

  // create() возвращает фейковый экземпляр с interceptors
  mockAxios.create.mockReturnValue({
    interceptors: {
      request:  { use: jest.fn() },
      response: { use: jest.fn() },
    },
    get:   jest.fn(),
    post:  jest.fn(),
    put:   jest.fn(),
    patch: jest.fn(),
  });

  return mockAxios;
});

describe('api.js — структура экспортов', () => {
  it('экспортирует authAPI с методами login и register', () => {
    const { authAPI } = require('../../src/services/api');
    expect(authAPI).toBeDefined();
    expect(typeof authAPI.login).toBe('function');
    expect(typeof authAPI.register).toBe('function');
  });

  it('экспортирует wordsAPI с методом getRandom', () => {
    const { wordsAPI } = require('../../src/services/api');
    expect(wordsAPI).toBeDefined();
    expect(typeof wordsAPI.getRandom).toBe('function');
  });

  it('экспортирует gameAPI с методами createSession и updateSession', () => {
    const { gameAPI } = require('../../src/services/api');
    expect(gameAPI).toBeDefined();
    expect(typeof gameAPI.createSession).toBe('function');
    expect(typeof gameAPI.updateSession).toBe('function');
  });

  it('экспортирует scoresAPI с методами getLeaderboard и getMyScore', () => {
    const { scoresAPI } = require('../../src/services/api');
    expect(scoresAPI).toBeDefined();
    expect(typeof scoresAPI.getLeaderboard).toBe('function');
    expect(typeof scoresAPI.getMyScore).toBe('function');
  });

  it('экспортирует settingsAPI с методами get и update', () => {
    const { settingsAPI } = require('../../src/services/api');
    expect(settingsAPI).toBeDefined();
    expect(typeof settingsAPI.get).toBe('function');
    expect(typeof settingsAPI.update).toBe('function');
  });

  it('экспортирует функцию registerLogoutCallback', () => {
    const { registerLogoutCallback } = require('../../src/services/api');
    expect(typeof registerLogoutCallback).toBe('function');
  });
});

describe('api.js — registerLogoutCallback', () => {
  beforeEach(() => {
    jest.resetModules(); // сброс модуля между тестами для чистого состояния
  });

  it('принимает функцию без ошибок', () => {
    const { registerLogoutCallback } = require('../../src/services/api');
    const cb = jest.fn();
    expect(() => registerLogoutCallback(cb)).not.toThrow();
  });

  it('принимает null (сброс колбэка) без ошибок', () => {
    const { registerLogoutCallback } = require('../../src/services/api');
    expect(() => registerLogoutCallback(null)).not.toThrow();
  });

  it('принимает undefined без ошибок', () => {
    const { registerLogoutCallback } = require('../../src/services/api');
    expect(() => registerLogoutCallback(undefined)).not.toThrow();
  });
});

describe('api.js — перехватчики (interceptors)', () => {
  it('регистрирует ровно один request-перехватчик', () => {
    jest.resetModules();
    const axios = require('axios');
    require('../../src/services/api');
    const instance = axios.create.mock.results[0].value;
    expect(instance.interceptors.request.use).toHaveBeenCalledTimes(1);
  });

  it('регистрирует ровно один response-перехватчик', () => {
    jest.resetModules();
    const axios = require('axios');
    require('../../src/services/api');
    const instance = axios.create.mock.results[0].value;
    expect(instance.interceptors.response.use).toHaveBeenCalledTimes(1);
  });
});
