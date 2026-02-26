/**
 * Мок expo-linear-gradient для Jest.
 * Заменяет LinearGradient обычным View — нет WebGL-зависимостей.
 */
import React from 'react';
import { View } from 'react-native';

export const LinearGradient = ({ children, style, testID, ...rest }) => (
  <View style={style} testID={testID ?? 'linear-gradient'} {...rest}>
    {children}
  </View>
);
