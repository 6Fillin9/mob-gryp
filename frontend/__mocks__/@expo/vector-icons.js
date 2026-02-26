/**
 * Мок @expo/vector-icons для Jest.
 * SVG-иконки рендерятся как Text с именем иконки в качестве содержимого.
 */
import React from 'react';
import { Text } from 'react-native';

export const MaterialCommunityIcons = ({ name, size, color, style, testID }) => (
  <Text
    style={[{ fontSize: size, color }, style]}
    testID={testID ?? `icon-${name}`}
  >
    {name}
  </Text>
);

export default MaterialCommunityIcons;
