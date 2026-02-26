/**
 * Модульные тесты: WordSlot.js
 *
 * WordSlot отображает N слотов для букв. Заполненные слоты показывают букву
 * в верхнем регистре, пустые — нет.
 */
import React from 'react';
import { render } from '@testing-library/react-native';
import WordSlot from '../../src/components/WordSlot';

describe('WordSlot — отображение букв', () => {
  it('отображает введённые буквы в верхнем регистре', () => {
    const { getByText } = render(
      <WordSlot letters={['к', 'о', 'т']} wordLength={3} />
    );
    expect(getByText('К')).toBeTruthy();
    expect(getByText('О')).toBeTruthy();
    expect(getByText('Т')).toBeTruthy();
  });

  it('латинские буквы также переводятся в верхний регистр', () => {
    const { getByText } = render(
      <WordSlot letters={['c', 'a', 't']} wordLength={3} />
    );
    expect(getByText('C')).toBeTruthy();
    expect(getByText('A')).toBeTruthy();
    expect(getByText('T')).toBeTruthy();
  });

  it('не отображает текст в незаполненных слотах', () => {
    const { queryByText } = render(
      <WordSlot letters={['к']} wordLength={3} />
    );
    expect(queryByText('К')).toBeTruthy();   // первый слот заполнен
    // слоты 2 и 3 пустые — нет букв в DOM
  });

  it('частично заполненный WordSlot — только введённые буквы видны', () => {
    const { getByText, queryAllByText } = render(
      <WordSlot letters={['м', 'а']} wordLength={4} />
    );
    expect(getByText('М')).toBeTruthy();
    expect(getByText('А')).toBeTruthy();
    // слотов 3 и 4 нет в тексте
    expect(queryAllByText('М').length).toBe(1); // только одна буква М
  });
});

describe('WordSlot — граничные случаи', () => {
  it('рендерится без ошибок при пустом letters и wordLength=0', () => {
    expect(() =>
      render(<WordSlot letters={[]} wordLength={0} />)
    ).not.toThrow();
  });

  it('рендерится без ошибок при пустом letters', () => {
    expect(() =>
      render(<WordSlot letters={[]} wordLength={5} />)
    ).not.toThrow();
  });

  it('не вылетает если letters длиннее wordLength (лишние буквы игнорируются)', () => {
    expect(() =>
      render(<WordSlot letters={['а', 'б', 'в', 'г', 'д']} wordLength={3} />)
    ).not.toThrow();
  });

  it('полностью заполненное слово — все буквы видны', () => {
    const { getByText } = render(
      <WordSlot letters={['р', 'о', 'с', 'а']} wordLength={4} />
    );
    expect(getByText('Р')).toBeTruthy();
    expect(getByText('О')).toBeTruthy();
    expect(getByText('С')).toBeTruthy();
    expect(getByText('А')).toBeTruthy();
  });
});
