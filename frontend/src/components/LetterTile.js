import React from 'react';
import {
  Pressable,
  Text,
  View,
  StyleSheet,
  Platform,
  Vibration,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

/**
 * LetterTile — плитка буквы с платформо-специфичной обратной связью.
 *
 * Android: нативный ripple-эффект (Pressable + android_ripple)
 *          + тактильная вибрация (Vibration.vibrate) через встроенный
 *            Vibrator API Android.
 *
 * iOS / Web: полупрозрачность при нажатии (activeOpacity через Pressable
 *            + LinearGradient фон).
 *
 * Тень на Android реализована через elevation (нативный DrawableCompat),
 * на iOS — через shadowColor / shadowOffset / shadowOpacity / shadowRadius.
 */
export default function LetterTile({ letter, onPress, used, style }) {
  // ── Использованная плитка — не нажимаемая «призрак»-заглушка ──────────────
  if (used) {
    return (
      <View style={[styles.tile, styles.tileUsed, style]}>
        <Text style={styles.letterUsed}>{letter?.toUpperCase()}</Text>
      </View>
    );
  }

  // ── Обработчик нажатия с платформо-специфичной виброотдачей ───────────────
  const handlePress = () => {
    // Vibration.vibrate доступен на Android без дополнительных разрешений.
    // На iOS API существует, но работает только при включённом «тихом режиме»
    // и игнорируется в Expo Web → безопасно вызывать на всех платформах.
    if (Platform.OS === 'android') {
      Vibration.vibrate(25); // 25 мс — лёгкий тактильный «щелчок»
    }
    onPress?.();
  };

  return (
    // Pressable — современная замена TouchableOpacity и TouchableNativeFeedback.
    // Поддерживает android_ripple (нативный Material ripple) и pressed state.
    <Pressable
      onPress={handlePress}
      // android_ripple: цвет ряби и borderless=false (ограничен формой компонента)
      android_ripple={{ color: 'rgba(255,255,255,0.35)', borderless: false }}
      // На iOS / Web: уменьшаем непрозрачность при нажатии вместо ripple
      style={({ pressed }) => [
        style,
        Platform.OS !== 'android' && pressed && styles.pressedIos,
      ]}
    >
      {/* LinearGradient: диагональный фиолетовый градиент */}
      <LinearGradient
        colors={['#c4b5fd', '#8b5cf6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.tile}
      >
        <Text style={styles.letter}>{letter?.toUpperCase()}</Text>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: 58,
    height: 58,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 5,
    // iOS shadow — четыре отдельных проп
    shadowColor: 'rgba(124,58,237,0.28)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 8,
    // Android shadow — единый проп elevation (нативный Z-depth)
    elevation: 5,
  },
  tileUsed: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    shadowOpacity: 0,
    elevation: 0,
  },
  // Состояние нажатия для iOS/Web (аналог activeOpacity={0.75})
  pressedIos: {
    opacity: 0.72,
  },
  letter:     { color: '#ffffff', fontSize: 24, fontWeight: '800' },
  letterUsed: { color: 'rgba(255,255,255,0.15)', fontSize: 24, fontWeight: '800' },
});
