/**
 * platformUtils.js — вспомогательные функции и стили, адаптированные
 * под каждую платформу (Android / iOS / Web).
 *
 * Использует Platform API из React Native:
 *   Platform.OS      → 'android' | 'ios' | 'web'
 *   Platform.Version → числовой API level (Android) или строка версии (iOS)
 *   Platform.select  → удобный словарь платформо-специфичных значений
 */

import { Platform, Dimensions } from 'react-native';

// ── Определение платформы ────────────────────────────────────────────────────
export const IS_ANDROID = Platform.OS === 'android';
export const IS_IOS     = Platform.OS === 'ios';
export const IS_WEB     = Platform.OS === 'web';

// ── Версия Android API (только на Android) ───────────────────────────────────
// Используется для проверки доступности конкретных API:
// API 21 (Lollipop) — минимальная поддержка Expo SDK 50
// API 29+ (Android 10) — edge-to-edge и улучшенный vibration pattern
export const ANDROID_API = IS_ANDROID ? Platform.Version : null;

// ── Высота строки состояния ──────────────────────────────────────────────────
// На Android StatusBar может быть прозрачным (translucent),
// тогда приложение рисует контент под ним — нужно добавить отступ сверху.
// На iOS высота статус-бара управляется SafeAreaView автоматически.
export const STATUS_BAR_HEIGHT = Platform.select({
  android: 24,  // Стандартная высота на большинстве Android-устройств
  ios:      0,  // SafeAreaView сам добавляет нужный отступ
  default:  0,
});

// ── Стиль тени — кроссплатформенный хелпер ───────────────────────────────────
// Android: только elevation (нативный DrawableCompat z-order shadow)
// iOS:     shadowColor + shadowOffset + shadowOpacity + shadowRadius
// Web:     boxShadow через стиль (React Native Web поддерживает)
//
// Использование:
//   const styles = StyleSheet.create({ card: { ...shadow(8), ... } });
export function shadow(level = 4) {
  return Platform.select({
    android: {
      elevation: level,
    },
    ios: {
      shadowColor:   '#000',
      shadowOffset:  { width: 0, height: level / 2 },
      shadowOpacity: 0.18,
      shadowRadius:  level,
    },
    default: {
      // Web: React Native Web поддерживает boxShadow
      boxShadow: `0px ${level / 2}px ${level}px rgba(0,0,0,0.18)`,
    },
  });
}

// ── Стиль акцентной тени (фиолетовое свечение) ───────────────────────────────
export function accentShadow(level = 8) {
  return Platform.select({
    android: { elevation: level },
    ios: {
      shadowColor:   'rgba(124,58,237,0.35)',
      shadowOffset:  { width: 0, height: level / 2 },
      shadowOpacity: 1,
      shadowRadius:  level * 1.5,
    },
    default: {
      boxShadow: `0px ${level / 2}px ${level * 1.5}px rgba(124,58,237,0.35)`,
    },
  });
}

// ── Поведение KeyboardAvoidingView ───────────────────────────────────────────
// iOS: 'padding' — экран поднимается целиком
// Android: 'height' — только высота компонента уменьшается
// Объясняется разным поведением нативной клавиатуры на каждой платформе.
export const KAV_BEHAVIOR = Platform.select({
  ios:     'padding',
  android: 'height',
  default: 'height',
});

// ── Размеры экрана (с учётом ориентации) ─────────────────────────────────────
const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
export const SCREEN_WIDTH  = SCREEN_W;
export const SCREEN_HEIGHT = SCREEN_H;

// Определяем: маленький экран (< 380 pt ширина — бюджетные Android-устройства)
// На таких экранах уменьшаем размер плиток букв
export const IS_SMALL_SCREEN = SCREEN_W < 380;

// ── Размер плитки буквы — адаптивный ─────────────────────────────────────────
// Маленький экран → плитка 48pt, нормальный → 58pt
export const TILE_SIZE = IS_SMALL_SCREEN ? 48 : 58;

// ── Платформо-специфичные шрифты ─────────────────────────────────────────────
// Android по умолчанию использует Roboto, iOS — SF Pro.
// fontFamily: null — системный шрифт (рекомендуется для основного текста)
export const FONT_FAMILY_REGULAR = Platform.select({
  android: 'Roboto',
  ios:     'System',
  default: undefined,
});

export const FONT_FAMILY_BOLD = Platform.select({
  android: 'Roboto',
  ios:     'System',
  default: undefined,
});
