import React from 'react';
import {
  ScrollView,
  Text,
  View,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const RULES = [
  {
    iconName: 'target',
    iconColor: '#a78bfa',
    title: 'Цель игры',
    text: 'Собери правильное слово из перемешанных букв до истечения времени.',
  },
  {
    iconName: 'gesture-tap-button',
    iconColor: '#a78bfa',
    title: 'Как играть',
    text: 'Нажимай на буквы в правильном порядке, затем нажми «Проверить».',
  },
  {
    iconName: 'refresh',
    iconColor: '#a78bfa',
    title: 'Сброс',
    text: 'Кнопка «Сброс» очищает все выбранные буквы.',
  },
  {
    iconName: 'lightbulb-on-outline',
    iconColor: '#f59e0b',
    title: 'Подсказка',
    text: 'Показывает значение слова. Используй один раз за слово.',
  },
  {
    iconName: 'timer-sand',
    iconColor: '#10b981',
    title: 'Таймер',
    text: 'Зелёный → жёлтый → красный. Когда время вышло — игра окончена.',
  },
  {
    iconName: 'trophy-outline',
    iconColor: '#f59e0b',
    title: 'Очки',
    text: 'Очки = (лимит − затраченное время) × множитель сложности (1 / 2 / 3).',
  },
  {
    iconName: 'tune-variant',
    iconColor: '#a78bfa',
    title: 'Настройки',
    text: 'Выбери язык, сложность и время в разделе Настройки.',
  },
];

export default function RulesScreen() {
  return (
    <LinearGradient colors={['#07071a', '#0e0e24', '#131338']} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll}>

          <Text style={styles.title}>Правила</Text>
          <Text style={styles.subtitle}>Как играть в Слова-Пазлы</Text>

          {RULES.map((rule) => (
            <View key={rule.title} style={styles.card}>
              <View style={[styles.iconWrap, { backgroundColor: rule.iconColor + '18' }]}>
                <MaterialCommunityIcons
                  name={rule.iconName}
                  size={22}
                  color={rule.iconColor}
                />
              </View>
              <View style={styles.cardBody}>
                <Text style={styles.cardTitle}>{rule.title}</Text>
                <Text style={styles.cardText}>{rule.text}</Text>
              </View>
            </View>
          ))}

        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 48 },

  title:    { fontSize: 28, fontWeight: '800', color: '#ededfd', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#888aaa', marginBottom: 24 },

  card: {
    flexDirection: 'row',
    gap: 14,
    backgroundColor: '#13132e',
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    alignItems: 'flex-start',
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  cardBody: { flex: 1 },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ededfd',
    marginBottom: 4,
  },
  cardText: {
    fontSize: 13,
    color: '#888aaa',
    lineHeight: 20,
  },
});
