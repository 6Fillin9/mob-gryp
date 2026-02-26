/**
 * app.config.js — динамическая конфигурация Expo.
 *
 * Дополняет статический app.json значениями из переменных окружения.
 * Переменные с префиксом EXPO_PUBLIC_ инлайнятся в бандл на этапе сборки
 * и доступны через process.env.EXPO_PUBLIC_XXX в JS-коде.
 *
 * Как задать переменные:
 *   — Локально:       создайте файл .env (см. .env.example)
 *   — В EAS Build:    eas secret:create / eas.json env-секции
 *   — В CI/CD:        установите в переменных окружения пайплайна
 *
 * Документация: https://docs.expo.dev/guides/environment-variables/
 */

import 'dotenv/config'; // поддержка .env файла (expo поднимет автоматически)

export default ({ config }) => ({
  ...config, // базовая конфигурация из app.json

  // ── Переопределение версии из env ────────────────────────────────────────
  // Полезно для автоматической расстановки версий в CI/CD
  version:     process.env.APP_VERSION     ?? config.version,
  // Android versionCode должен увеличиваться при каждом релизе в Google Play
  android: {
    ...config.android,
    versionCode: Number(process.env.ANDROID_VERSION_CODE ?? config.android.versionCode ?? 1),
  },
  ios: {
    ...config.ios,
    buildNumber: process.env.IOS_BUILD_NUMBER ?? config.ios.buildNumber ?? '1',
  },

  // ── Дополнительные runtime-значения ──────────────────────────────────────
  extra: {
    ...config.extra,
    // URL бэкенда — задаётся через env, по умолчанию localhost (разработка)
    apiUrl: process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000/api',
    // Окружение: 'development' | 'staging' | 'production'
    appEnv: process.env.APP_ENV ?? 'development',
  },
});
