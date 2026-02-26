/**
 * Модульные тесты: shuffle.js
 *
 * Тестируем две функции:
 *   shuffle()    — алгоритм Фишера-Йейтса
 *   calcScore()  — формула подсчёта очков
 */
import { shuffle, calcScore } from '../../src/utils/shuffle';

// ── shuffle() ────────────────────────────────────────────────────────────────

describe('shuffle()', () => {
  it('возвращает массив той же длины', () => {
    const arr = ['а', 'б', 'в', 'г', 'д'];
    expect(shuffle(arr)).toHaveLength(arr.length);
  });

  it('содержит ровно те же элементы (никакой не потерян, никакой не добавлен)', () => {
    const arr = ['к', 'о', 'т'];
    expect(shuffle(arr).sort()).toEqual([...arr].sort());
  });

  it('НЕ мутирует исходный массив', () => {
    const arr = ['а', 'б', 'в'];
    shuffle(arr);
    expect(arr).toEqual(['а', 'б', 'в']); // исходный не изменился
  });

  it('корректно обрабатывает пустой массив', () => {
    expect(shuffle([])).toEqual([]);
  });

  it('корректно обрабатывает массив из одного элемента', () => {
    expect(shuffle(['х'])).toEqual(['х']);
  });

  it('при повторных вызовах возвращает разные перестановки (вероятностный тест)', () => {
    const arr = ['а', 'б', 'в', 'г', 'д', 'е', 'ж'];
    const results = new Set();
    for (let i = 0; i < 20; i++) {
      results.add(shuffle(arr).join(''));
    }
    // Вероятность получить одинаковую перестановку 20 раз подряд = (1/5040)^19 ≈ 0
    expect(results.size).toBeGreaterThan(1);
  });
});

// ── calcScore() ───────────────────────────────────────────────────────────────

describe('calcScore()', () => {
  it('easy: множитель 1 → (60 - 30) * 1 = 30', () => {
    expect(calcScore(60, 30, 'easy')).toBe(30);
  });

  it('medium: множитель 2 → (60 - 20) * 2 = 80', () => {
    expect(calcScore(60, 20, 'medium')).toBe(80);
  });

  it('hard: множитель 3 → (60 - 10) * 3 = 150', () => {
    expect(calcScore(60, 10, 'hard')).toBe(150);
  });

  it('максимальный счёт: timeTaken = 0', () => {
    expect(calcScore(60, 0, 'hard')).toBe(180);
  });

  it('результат не может быть отрицательным (timeTaken > timeLimit)', () => {
    expect(calcScore(60, 70, 'easy')).toBe(0);
  });

  it('результат равен 0 когда timeTaken === timeLimit', () => {
    expect(calcScore(60, 60, 'medium')).toBe(0);
  });

  it('неизвестная сложность → множитель 1 по умолчанию', () => {
    expect(calcScore(60, 40, 'legendary')).toBe(20);
  });

  /**
   * ТЕСТ, ВЫЯВИВШИЙ БАГ:
   * Math.max(0, NaN) возвращает NaN, а не 0.
   * Если timeLimit или timeTaken придут как NaN (повреждённые данные API),
   * функция вернёт NaN вместо защитного значения 0.
   *
   * СТАТУС ДО ИСПРАВЛЕНИЯ: FAIL
   * СТАТУС ПОСЛЕ ИСПРАВЛЕНИЯ: PASS
   */
  it('[БАГ #1] NaN-параметры должны возвращать 0, а не NaN', () => {
    expect(calcScore(NaN, 30, 'easy')).toBe(0);
    expect(calcScore(60, NaN, 'easy')).toBe(0);
    expect(calcScore(NaN, NaN, 'hard')).toBe(0);
  });
});
