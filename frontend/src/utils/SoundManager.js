/**
 * SoundManager — утилита для воспроизведения звуковых эффектов в игре.
 *
 * Использует библиотеку expo-av, которая предоставляет единый API
 * для работы с аудио на iOS, Android и Web.
 *
 * Звуки генерируются программно через Web Audio API (AudioContext)
 * без необходимости хранить аудиофайлы в репозитории.
 * Это работает в Expo Web (браузере) напрямую, а на нативных
 * платформах expo-av использует нативные аудиодвижки.
 */

import { Audio } from 'expo-av';
import { Platform } from 'react-native';

// Флаг глобального включения звука — синхронизируется с настройками пользователя
let soundEnabled = true;

/**
 * setSoundEnabled — переключает звук глобально.
 * Вызывается из SettingsScreen при изменении переключателя.
 * @param {boolean} enabled
 */
export function setSoundEnabled(enabled) {
  soundEnabled = enabled;
}

/**
 * playTone — воспроизводит короткий синтетический звуковой сигнал.
 * Работает через Web Audio API в браузере.
 * @param {number} frequency  — частота в Гц (высота тона)
 * @param {number} duration   — длительность в мс
 * @param {string} type       — форма волны: 'sine' | 'square' | 'triangle' | 'sawtooth'
 * @param {number} volume     — громкость от 0 до 1
 */
function playTone(frequency = 440, duration = 150, type = 'sine', volume = 0.3) {
  if (!soundEnabled) return;

  try {
    // Web Audio API доступен только в браузере (Platform.OS === 'web')
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.AudioContext) {
      // AudioContext — точка входа Web Audio API
      const ctx = new (window.AudioContext || window.webkitAudioContext)();

      // OscillatorNode генерирует периодический сигнал заданной частоты
      const oscillator = ctx.createOscillator();
      // GainNode управляет громкостью сигнала
      const gainNode = ctx.createGain();

      oscillator.type      = type;
      oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

      // Envelope: быстрая атака + постепенное затухание (чтобы звук не «щёлкал»)
      gainNode.gain.setValueAtTime(volume, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration / 1000);

      // Подключаем граф: oscillator → gain → выход (speakers)
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + duration / 1000);
    }
  } catch {
    // Звуковой контекст может быть заблокирован браузером до первого взаимодействия
    // Игнорируем ошибку — приложение продолжает работать без звука
  }
}

/**
 * Набор готовых звуковых эффектов для игры.
 * Каждая функция вызывает playTone с подобранными параметрами.
 */
export const SoundManager = {
  /**
   * tap — короткий щелчок при нажатии на плитку буквы.
   * Высокая частота (880 Гц) создаёт ощущение лёгкого касания.
   */
  tap() {
    playTone(880, 80, 'sine', 0.2);
  },

  /**
   * reset — нейтральный звук при сбросе ответа.
   * Нисходящий тон сигнализирует об «отмене» действия.
   */
  reset() {
    playTone(440, 100, 'triangle', 0.2);
    setTimeout(() => playTone(330, 100, 'triangle', 0.15), 80);
  },

  /**
   * win — победная мелодия (три восходящих тона).
   * Воспроизводится при правильном ответе.
   */
  win() {
    playTone(523, 150, 'sine', 0.35);          // C5
    setTimeout(() => playTone(659, 150, 'sine', 0.35), 150); // E5
    setTimeout(() => playTone(784, 300, 'sine', 0.4), 300);  // G5
  },

  /**
   * lose — нисходящий тон при истечении времени или неверном ответе.
   * Низкочастотный звук создаёт ощущение неудачи.
   */
  lose() {
    playTone(330, 200, 'sawtooth', 0.25);
    setTimeout(() => playTone(220, 300, 'sawtooth', 0.2), 200);
  },

  /**
   * hint — мягкий двойной сигнал при открытии подсказки.
   */
  hint() {
    playTone(660, 100, 'sine', 0.25);
    setTimeout(() => playTone(880, 150, 'sine', 0.2), 110);
  },

  /**
   * tick — предупреждение (последние 10 секунд таймера).
   * Короткий низкий звук, повторяется каждую секунду.
   */
  tick() {
    playTone(220, 60, 'square', 0.15);
  },
};

export default SoundManager;
