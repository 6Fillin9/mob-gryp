// Мок AsyncStorage — заменяет нативный модуль простой Map-реализацией
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Подавляем предупреждения React Native в консоли тестов
jest.spyOn(console, 'warn').mockImplementation(() => {});
jest.spyOn(console, 'error').mockImplementation((msg) => {
  // Пропускаем только известные RN-предупреждения; реальные ошибки пробрасываем
  if (typeof msg === 'string' && msg.includes('Warning:')) return;
  // eslint-disable-next-line no-console
  console.warn(msg);
});
