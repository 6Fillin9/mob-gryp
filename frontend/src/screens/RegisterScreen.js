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
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../store/AuthContext';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();

  const [username,  setUsername]  = useState('');
  const [email,     setEmail]     = useState('');
  const [password,  setPassword]  = useState('');
  const [password2, setPassword2] = useState('');
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState('');

  const clearError = () => setError('');

  const handleRegister = async () => {
    setError('');
    if (!username.trim() || !password.trim() || !password2.trim()) {
      setError('Заполните все обязательные поля');
      return;
    }
    if (password !== password2) {
      setError('Пароли не совпадают');
      return;
    }
    setLoading(true);
    try {
      await register(username.trim(), email.trim(), password, password2);
    } catch (e) {
      const errorData = e.response?.data;
      const msg = errorData
        ? Object.values(errorData).flat().join('\n')
        : 'Ошибка регистрации';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#07071a', '#0e0e24', '#131338']} style={styles.bg}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.inner}
          keyboardShouldPersistTaps="handled"
        >
          {/* Back button */}
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backText}>← Назад</Text>
          </TouchableOpacity>

          {/* Logo circle */}
          <View style={styles.logoCircle}>
            <Text style={styles.logoEmoji}>✨</Text>
          </View>

          {/* Titles */}
          <Text style={styles.title}>Регистрация</Text>
          <Text style={styles.subtitle}>Создай аккаунт!</Text>

          {/* Error banner */}
          {!!error && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Username */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>ИМЯ ПОЛЬЗОВАТЕЛЯ *</Text>
            <TextInput
              style={styles.input}
              placeholder="username"
              placeholderTextColor="#3e3e5a"
              value={username}
              onChangeText={(v) => { setUsername(v); clearError(); }}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* Email */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              EMAIL{' '}
              <Text style={styles.optional}>(необязательно)</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="email@example.com"
              placeholderTextColor="#3e3e5a"
              value={email}
              onChangeText={(v) => { setEmail(v); clearError(); }}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          {/* Password */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>ПАРОЛЬ *</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor="#3e3e5a"
              value={password}
              onChangeText={(v) => { setPassword(v); clearError(); }}
              secureTextEntry
            />
          </View>

          {/* Confirm password */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>ПОВТОРИТЕ ПАРОЛЬ *</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor="#3e3e5a"
              value={password2}
              onChangeText={(v) => { setPassword2(v); clearError(); }}
              secureTextEntry
            />
          </View>

          {/* Submit */}
          <TouchableOpacity
            onPress={handleRegister}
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
                : <Text style={styles.submitText}>Создать аккаунт</Text>
              }
            </LinearGradient>
          </TouchableOpacity>

          {/* Switch to login */}
          <TouchableOpacity
            style={styles.switchLink}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.switchText}>
              {'Уже есть аккаунт? '}
              <Text style={styles.switchAccent}>Войти</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  inner: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28,
    paddingTop: 80,
    paddingBottom: 48,
  },

  /* Back */
  backBtn: {
    position: 'absolute',
    top: 52,
    left: 0,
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
  optional: {
    color: '#3e3e5a',
    fontWeight: '400',
    textTransform: 'none',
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
