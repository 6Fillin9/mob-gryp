/**
 * Fisher-Yates shuffle — returns a new shuffled array
 */
export function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function calcScore(timeLimit, timeTaken, difficulty) {
  const multipliers = { easy: 1, medium: 2, hard: 3 };
  const multiplier = multipliers[difficulty] ?? 1;
  // БАГ #1 (найден тестом): Math.max(0, NaN) === NaN, а не 0.
  // Если API вернул повреждённые числовые данные, результат должен быть 0.
  const raw = (timeLimit - timeTaken) * multiplier;
  return Number.isFinite(raw) ? Math.max(0, raw) : 0;
}
