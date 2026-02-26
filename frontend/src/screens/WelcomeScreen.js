import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function WelcomeScreen({ navigation }) {
  return (
    <LinearGradient
      colors={['#07071a', '#0e0e24', '#131338']}
      style={styles.gradient}
    >
      {/* TOP SECTION */}
      <View style={styles.top}>
        {/* Logo mark */}
        <View style={styles.logoCircle}>
          <Text style={styles.logoText}>СП</Text>
        </View>

        {/* App name */}
        <Text style={styles.appName}>Слова-Пазлы</Text>
        <Text style={styles.subtitle}>Собери слово — побей рекорд</Text>

        {/* Stats row */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>42</Text>
            <Text style={styles.statLabel}>слова</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>3</Text>
            <Text style={styles.statLabel}>уровня</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>2</Text>
            <Text style={styles.statLabel}>языка</Text>
          </View>
        </View>
      </View>

      {/* BOTTOM SECTION */}
      <View style={styles.bottom}>
        {/* Login button */}
        <TouchableOpacity
          onPress={() => navigation.navigate('Login')}
          activeOpacity={0.85}
          style={styles.primaryBtnWrapper}
        >
          <LinearGradient
            colors={['#9b5cf6', '#7c3aed', '#6d28d9']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.primaryBtn}
          >
            <Text style={styles.primaryBtnText}>Войти</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Register button */}
        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={() => navigation.navigate('Register')}
          activeOpacity={0.8}
        >
          <Text style={styles.secondaryBtnText}>Создать аккаунт</Text>
        </TouchableOpacity>

        {/* Rules link */}
        <TouchableOpacity
          style={styles.rulesLink}
          onPress={() => navigation.navigate('Rules')}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons name="book-open-page-variant" size={16} color="#a78bfa" style={{ marginRight: 6 }} />
          <Text style={styles.rulesLinkText}>Правила</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 72,
    paddingHorizontal: 28,
  },

  /* TOP */
  top: {
    alignItems: 'center',
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(124,58,237,0.10)',
    borderWidth: 2,
    borderColor: 'rgba(124,58,237,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 38,
    fontWeight: '800',
    color: '#a78bfa',
  },
  appName: {
    fontSize: 36,
    fontWeight: '800',
    color: '#ededfd',
    marginTop: 20,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#888aaa',
    textAlign: 'center',
    marginBottom: 32,
  },

  /* Stats card */
  statsCard: {
    flexDirection: 'row',
    backgroundColor: '#13132e',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    paddingVertical: 16,
    paddingHorizontal: 20,
    width: '100%',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNum: {
    fontSize: 24,
    fontWeight: '800',
    color: '#a78bfa',
  },
  statLabel: {
    fontSize: 12,
    color: '#888aaa',
    marginTop: 3,
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginVertical: 4,
  },

  /* BOTTOM */
  bottom: {
    width: '100%',
  },
  primaryBtnWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
    shadowColor: 'rgba(124,58,237,0.28)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 8,
  },
  primaryBtn: {
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
  },
  primaryBtnText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#ffffff',
  },
  secondaryBtn: {
    backgroundColor: '#191938',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.11)',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  secondaryBtnText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#888aaa',
  },
  rulesLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  rulesLinkText: {
    fontSize: 14,
    color: '#a78bfa',
  },
});
