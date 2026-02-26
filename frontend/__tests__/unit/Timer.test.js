/**
 * Модульные тесты: Timer.js
 *
 * Используем jest.useFakeTimers() для полного контроля над setInterval/clearInterval.
 */
import React from 'react';
import { render, act } from '@testing-library/react-native';
import Timer from '../../src/components/Timer';

// Заменяем реальные таймеры синхронными заглушками Jest
jest.useFakeTimers();

afterEach(() => {
  jest.clearAllTimers();
});

describe('Timer — отображение', () => {
  it('показывает начальное значение времени', () => {
    const { getByText } = render(
      <Timer duration={30} onExpire={() => {}} running={false} />
    );
    expect(getByText('30s')).toBeTruthy();
  });

  it('отображает 0s при duration=0', () => {
    const { getByText } = render(
      <Timer duration={0} onExpire={() => {}} running={false} />
    );
    expect(getByText('0s')).toBeTruthy();
  });
});

describe('Timer — обратный отсчёт', () => {
  it('уменьшает значение каждую секунду при running=true', () => {
    const { getByText } = render(
      <Timer duration={10} onExpire={() => {}} running={true} />
    );

    act(() => { jest.advanceTimersByTime(3000); }); // +3 сек
    expect(getByText('7s')).toBeTruthy();

    act(() => { jest.advanceTimersByTime(2000); }); // +2 сек
    expect(getByText('5s')).toBeTruthy();
  });

  it('не уменьшает значение при running=false', () => {
    const { getByText } = render(
      <Timer duration={10} onExpire={() => {}} running={false} />
    );
    act(() => { jest.advanceTimersByTime(5000); });
    expect(getByText('10s')).toBeTruthy(); // ничего не изменилось
  });

  it('вызывает onExpire ровно один раз при истечении времени', () => {
    const onExpire = jest.fn();
    render(<Timer duration={3} onExpire={onExpire} running={true} />);

    act(() => { jest.advanceTimersByTime(3000); }); // 3 тика → истечение

    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it('НЕ вызывает onExpire если таймер остановлен до истечения', () => {
    const onExpire = jest.fn();
    const { rerender } = render(
      <Timer duration={5} onExpire={onExpire} running={true} />
    );
    act(() => { jest.advanceTimersByTime(2000); });

    // Останавливаем таймер
    rerender(<Timer duration={5} onExpire={onExpire} running={false} />);
    act(() => { jest.advanceTimersByTime(5000); }); // дополнительное время — не должно влиять

    expect(onExpire).not.toHaveBeenCalled();
  });

  it('сбрасывается при изменении prop duration', () => {
    const { getByText, rerender } = render(
      <Timer duration={10} onExpire={() => {}} running={true} />
    );
    act(() => { jest.advanceTimersByTime(5000); });
    expect(getByText('5s')).toBeTruthy();

    rerender(<Timer duration={20} onExpire={() => {}} running={true} />);
    expect(getByText('20s')).toBeTruthy(); // сброс при смене duration
  });
});
