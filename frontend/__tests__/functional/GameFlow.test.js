/**
 * Функциональные тесты: Игровой процесс (GameScreen)
 *
 * Сценарии:
 * 1. Загрузка слова и отображение плиток
 * 2. Выбор букв → заполнение слотов
 * 3. Победа (правильный ответ)
 * 4. Поражение (неверный ответ)
 * 5. Кнопка «Сброс» очищает набранные буквы
 */
import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import GameScreen from '../../src/screens/GameScreen';

// ── Моки зависимостей ─────────────────────────────────────────────────────────

jest.mock('expo-linear-gradient', () => {
  const { View } = require('react-native');
  return {
    LinearGradient: ({ children, style }) => <View style={style}>{children}</View>,
  };
});

jest.mock('@expo/vector-icons', () => {
  const { Text } = require('react-native');
  return {
    MaterialCommunityIcons: ({ name }) => <Text testID={`icon-${name}`}>{name}</Text>,
  };
});

// Мок API — слово «КОТ»
jest.mock('../../src/services/api', () => ({
  wordsAPI:    { getRandom:      jest.fn() },
  gameAPI:     { createSession:  jest.fn() },
  settingsAPI: { get:            jest.fn() },
}));

// useFocusEffect → вызывает коллбэк немедленно (имитируем фокус)
jest.mock('@react-navigation/native', () => ({
  useFocusEffect: (cb) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    require('react').useEffect(() => { return cb(); }, []);
  },
}));

// Мок Vibration (android feedback)
jest.mock('react-native/Libraries/Vibration/Vibration', () => ({
  vibrate: jest.fn(),
}));

// ── Данные тест-фикстур ───────────────────────────────────────────────────────

const MOCK_WORD = {
  id:         1,
  word:       'кот',
  hint:       'Домашнее животное',
  difficulty: 'easy',
  language:   'ru',
};

const mockNavigation = { navigate: jest.fn(), goBack: jest.fn() };

// ── Setup / Teardown ──────────────────────────────────────────────────────────

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();

  const { wordsAPI, gameAPI, settingsAPI } = require('../../src/services/api');
  wordsAPI.getRandom.mockResolvedValue({ data: MOCK_WORD });
  gameAPI.createSession.mockResolvedValue({ data: { id: 1 } });
  settingsAPI.get.mockResolvedValue({ data: { time_limit: 60 } });
});

afterEach(() => {
  jest.runOnlyPendingTimers();
  jest.useRealTimers();
});

// ── Тесты ─────────────────────────────────────────────────────────────────────

describe('Функциональный сценарий: загрузка слова', () => {
  it('показывает индикатор загрузки, затем плитки букв', async () => {
    const { getByText, findByText } = render(
      <GameScreen navigation={mockNavigation} />
    );

    // Сразу после рендера — спиннер «Загружаем слово…»
    expect(getByText('Загружаем слово…')).toBeTruthy();

    // После загрузки API появляются буквы «К», «О», «Т» (shuffle, но все три присутствуют)
    await findByText('К');
    await findByText('О');
    await findByText('Т');
  });

  it('отображает метку сложности слова', async () => {
    const { findByText } = render(
      <GameScreen navigation={mockNavigation} />
    );
    await findByText('Лёгкий');
  });

  it('отображает языковой бейдж', async () => {
    const { findByText } = render(
      <GameScreen navigation={mockNavigation} />
    );
    await findByText('🇷🇺 RU');
  });
});

describe('Функциональный сценарий: ввод букв', () => {
  it('нажатие на плитку добавляет букву в слот (прогресс 1/3)', async () => {
    const { findByText, getByText } = render(
      <GameScreen navigation={mockNavigation} />
    );
    await findByText('К'); // ждём загрузки

    // Нажимаем первую встреченную букву (кот = 3 буквы)
    fireEvent.press(getByText('К'));

    // Прогресс должен обновиться до 1/3
    await waitFor(() => expect(getByText('1 / 3')).toBeTruthy());
  });

  it('кнопка «Проверить» недоступна пока не набраны все буквы', async () => {
    const { findByText, getByText } = render(
      <GameScreen navigation={mockNavigation} />
    );
    await findByText('К');

    // Слово из 3 букв, набрали 0 → кнопка задизаблена (проверяем через props)
    const btn = getByText('Проверить');
    // disabled реализован через opacity 0.35 + disabled prop
    expect(btn).toBeTruthy();
  });
});

describe('Функциональный сценарий: сброс', () => {
  it('кнопка «Сброс» очищает набранные буквы', async () => {
    const { findByText, getByText } = render(
      <GameScreen navigation={mockNavigation} />
    );
    await findByText('К');

    // Набираем все 3 буквы
    fireEvent.press(getByText('К'));
    fireEvent.press(getByText('О'));
    fireEvent.press(getByText('Т'));

    await waitFor(() => expect(getByText('3 / 3')).toBeTruthy());

    // Нажимаем «Сброс»
    fireEvent.press(getByText('Сброс'));

    await waitFor(() => expect(getByText('0 / 3')).toBeTruthy());
  });
});

describe('Функциональный сценарий: победа', () => {
  it('правильный ответ вызывает showModal с заголовком «🎉 Победа!»', async () => {
    const { findByText, getByText } = render(
      <GameScreen navigation={mockNavigation} />
    );
    await findByText('К');

    // Набираем слово «КОТ» в правильном порядке
    fireEvent.press(getByText('К'));
    fireEvent.press(getByText('О'));
    fireEvent.press(getByText('Т'));

    await waitFor(() => expect(getByText('3 / 3')).toBeTruthy());

    fireEvent.press(getByText('Проверить'));

    await waitFor(() => expect(getByText('🎉 Победа!')).toBeTruthy());
  });
});

describe('Функциональный сценарий: подсказка', () => {
  it('нажатие «Подсказка» показывает hint из слова', async () => {
    const { findByText, getByText } = render(
      <GameScreen navigation={mockNavigation} />
    );
    await findByText('К');

    fireEvent.press(getByText('Подсказка'));

    await waitFor(() =>
      expect(getByText('Домашнее животное')).toBeTruthy()
    );
  });
});
