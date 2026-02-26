/**
 * Модульные тесты: AppModal.js
 *
 * Проверяем поведение кастомной модалки:
 * — рендеринг заголовка и сообщения
 * — кнопка по умолчанию «OK»
 * — вызов onDismiss и onPress
 * — несколько кнопок
 */
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import AppModal from '../../src/components/AppModal';

describe('AppModal — рендеринг', () => {
  it('отображает заголовок', () => {
    const { getByText } = render(
      <AppModal visible={true} title="Победа!" onDismiss={() => {}} />
    );
    expect(getByText('Победа!')).toBeTruthy();
  });

  it('отображает сообщение', () => {
    const { getByText } = render(
      <AppModal visible={true} title="T" message="Слово угадано!" onDismiss={() => {}} />
    );
    expect(getByText('Слово угадано!')).toBeTruthy();
  });

  it('рендерит кнопку OK по умолчанию если buttons не передан', () => {
    const { getByText } = render(
      <AppModal visible={true} title="T" onDismiss={() => {}} />
    );
    expect(getByText('OK')).toBeTruthy();
  });

  it('рендерит кнопку OK по умолчанию если передан пустой массив buttons', () => {
    const { getByText } = render(
      <AppModal visible={true} title="T" onDismiss={() => {}} buttons={[]} />
    );
    expect(getByText('OK')).toBeTruthy();
  });

  it('отображает несколько кнопок', () => {
    const { getByText } = render(
      <AppModal
        visible={true}
        title="T"
        onDismiss={() => {}}
        buttons={[
          { text: 'Отмена', onPress: jest.fn() },
          { text: 'Подтвердить', onPress: jest.fn() },
        ]}
      />
    );
    expect(getByText('Отмена')).toBeTruthy();
    expect(getByText('Подтвердить')).toBeTruthy();
  });
});

describe('AppModal — взаимодействие', () => {
  it('вызывает onDismiss при нажатии кнопки OK', () => {
    const onDismiss = jest.fn();
    const { getByText } = render(
      <AppModal visible={true} title="T" onDismiss={onDismiss} />
    );
    fireEvent.press(getByText('OK'));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('вызывает btn.onPress при нажатии кастомной кнопки', () => {
    const onPress = jest.fn();
    const onDismiss = jest.fn();
    const { getByText } = render(
      <AppModal
        visible={true}
        title="T"
        onDismiss={onDismiss}
        buttons={[{ text: 'Ещё раз', onPress }]}
      />
    );
    fireEvent.press(getByText('Ещё раз'));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onDismiss).toHaveBeenCalledTimes(1); // onDismiss всегда вызывается
  });

  it('нажатие второй кнопки не вызывает первую', () => {
    const onPress1 = jest.fn();
    const onPress2 = jest.fn();
    const { getByText } = render(
      <AppModal
        visible={true}
        title="T"
        onDismiss={() => {}}
        buttons={[
          { text: 'Назад', onPress: onPress1 },
          { text: 'Далее', onPress: onPress2 },
        ]}
      />
    );
    fireEvent.press(getByText('Далее'));
    expect(onPress2).toHaveBeenCalledTimes(1);
    expect(onPress1).not.toHaveBeenCalled();
  });
});
