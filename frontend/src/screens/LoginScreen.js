import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../store/AuthContext';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  const handleLogin = async () => {
    setError('');
    if (!username.trim() || !password.trim()) {
      setError('Заполните все поля');
      return;
    }
    setLoading(true);
    try {
      await login(username.trim(), password);
    } catch (e) {
      setError(
        e.response?.data?.error ||
        'Неверные данные. Проверьте логин и пароль.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#07071a', '#0e0e24', '#131338']} style={styles.bg}>
      {/*
        На Android: устанавливаем светлые иконки статус-бара для этого экрана.
        Актуально если пользователь возвращается с другого приложения, где
        StatusBar мог быть изменён.
      */}
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      {/*
        KeyboardAvoidingView — поднимает форму над клавиатурой.
        behavior зависит от платформы:
          iOS     → 'padding': добавляет padding снизу, весь экран поднимается
          Android → 'height':  уменьшает height компонента (padding не работает
                               корректно из-за windowSoftInputMode)
      */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.kav}
      >
        <View style={styles.inner}>
          {/* Back button */}
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backText}>← Назад</Text>
          </TouchableOpacity>

          {/* Logo circle */}
          <View style={styles.logoCircle}>
            <Text style={styles.logoEmoji}>🔐</Text>
          </View>

          {/* Titles */}
          <Text style={styles.title}>Вход</Text>
          <Text style={styles.subtitle}>Рады видеть снова!</Text>

          {/* Error banner */}
          {!!error && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Username */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>ИМЯ ПОЛЬЗОВАТЕЛЯ</Text>
            <TextInput
              style={styles.input}
              placeholder="username"
              placeholderTextColor="#3e3e5a"
              value={username}
              onChangeText={(v) => { setUsername(v); setError(''); }}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* Password */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>ПАРОЛЬ</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor="#3e3e5a"
              value={password}
              onChangeText={(v) => { setPassword(v); setError(''); }}
              secureTextEntry
            />
          </View>

          {/* Submit */}
          <TouchableOpacity
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
            style={styles.submitWrapper}
          >
            <LinearGradient
              colors={['#9b5cf6', '#7c3aed', '#6d28d9']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.submitBtn}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.submitText}>Войти</Text>
              }
            </LinearGradient>
          </TouchableOpacity>

          {/* Switch to register */}
          <TouchableOpacity
            style={styles.switchLink}
            onPress={() => navigation.navigate('Register')}
          >
            <Text style={styles.switchText}>
              {'Нет аккаунта? '}
              <Text style={styles.switchAccent}>Зарегистрироваться</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg:  { flex: 1 },
  kav: { flex: 1 },
  inner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28,
    paddingTop: 64,
  },

  /* Back */
  backBtn: {
    position: 'absolute',
    top: 52,
    left: 20,
    padding: 8,
  },
  backText: {
    fontSize: 14,
    color: '#a78bfa',
  },

  /* Logo */
  logoCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(124,58,237,0.10)',
    borderWidth: 1.5,
    borderColor: 'rgba(124,58,237,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  logoEmoji: { fontSize: 28 },

  /* Titles */
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#ededfd',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: '#888aaa',
    marginBottom: 28,
  },

  /* Error */
  errorBanner: {
    width: '100%',
    backgroundColor: 'rgba(239,68,68,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.38)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },

  /* Inputs */
  inputGroup: {
    width: '100%',
    marginBottom: 14,
  },
  inputLabel: {
    color: '#888aaa',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
  input: {
    width: '100%',
    backgroundColor: '#13132e',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.11)',
    paddingVertical: 14,
    paddingHorizontal: 16,
    color: '#ededfd',
    fontSize: 15,
  },

  /* Submit */
  submitWrapper: {
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 8,
    marginBottom: 20,
    shadowColor: 'rgba(124,58,237,0.28)',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 6,
  },
  submitBtn: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },

  /* Switch link */
  switchLink: { padding: 6 },
  switchText: {
    fontSize: 14,
    color: '#888aaa',
  },
  switchAccent: {
    color: '#a78bfa',
    fontWeight: '700',
  },
});
