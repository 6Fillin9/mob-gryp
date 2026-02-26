/**
 * babel.config.js — конфигурация Babel для Expo / React Native.
 *
 * Продакшн-оптимизации:
 *   NODE_ENV=production → babel-plugin-transform-remove-console удаляет
 *   все вызовы console.log/debug/info из финального бандла.
 *   console.error и console.warn сохраняются для мониторинга ошибок.
 *
 * Установка плагина:
 *   npm install --save-dev babel-plugin-transform-remove-console
 */
module.exports = function (api) {
  api.cache(true);

  const isProduction = process.env.NODE_ENV === 'production';

  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Обязательный плагин для react-native-reanimated (должен быть последним)
      'react-native-reanimated/plugin',
      // Удаляем console.log/debug/info только в продакшн-бандле
      ...(isProduction
        ? [['transform-remove-console', { exclude: ['error', 'warn'] }]]
        : []),
    ],
  };
};
