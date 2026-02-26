import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Switch,
  ActivityIndicator,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { settingsAPI } from '../services/api';
import { useGame } from '../store/GameContext';
import { useAuth } from '../store/AuthContext';

const LANGUAGE_OPTIONS = [
  { value: 'ru',   label: 'Русский',  iconName: 'alpha-r-circle-outline' },
  { value: 'en',   label: 'English',  iconName: 'alpha-e-circle-outline' },
  { value: 'both', label: 'Оба',      iconName: 'earth'                  },
];

const DIFFICULTY_OPTIONS = [
  { value: 'easy',   label: 'Лёгкий',  dotColor: '#10b981' },
  { value: 'medium', label: 'Средний', dotColor: '#f59e0b' },
  { value: 'hard',   label: 'Сложный', dotColor: '#ef4444' },
  { value: 'all',    label: 'Все',     dotColor: '#a78bfa' },
];

const TIME_OPTIONS = [30, 60, 90, 120];

export default function SettingsScreen({ navigation }) {
  const { updateSettings } = useGame();
  const { logout, user }   = useAuth();

  const [settings,   setSettings]   = useState(null);
  const [loading,    setLoading]     = useState(true);
  const [saving,     setSaving]      = useState(false);
  const [loadError,  setLoadError]   = useState(false);
  const [saveStatus, setSaveStatus]  = useState(null); // 'ok' | 'err' | null

  const loadSettings = () => {
    setLoading(true);
    setLoadError(false);
    settingsAPI
      .get()
      .then((r) => setSettings(r.data))
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadSettings(); }, []);

  const save = async () => {
    setSaving(true);
    setSaveStatus(null);
    try {
      await settingsAPI.update(settings);
      updateSettings(settings);
      setSaveStatus('ok');
    } catch {
      setSaveStatus('err');
    } finally {
      setSaving(false);
      setTimeout(() => setSaveStatus(null), 3000);
    }
  };

  /* ── Loading ── */
  if (loading) {
    return (
      <LinearGradient colors={['#07071a', '#0e0e24', '#131338']} style={styles.center}>
        <ActivityIndicator size="large" color="#7c3aed" />
        <Text style={styles.loadingText}>Загрузка настроек…</Text>
      </LinearGradient>
    );
  }

  /* ── Error ── */
  if (loadError || !settings) {
    return (
      <LinearGradient colors={['#07071a', '#0e0e24', '#131338']} style={styles.center}>
        <MaterialCommunityIcons name="alert-circle-outline" size={52} color="#f59e0b" style={{ marginBottom: 16 }} />
        <Text style={styles.errorTitle}>Не удалось загрузить настройки</Text>
        <Text style={styles.errorSub}>Проверьте подключение к серверу</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={loadSettings}>
          <Text style={styles.retryText}>Повторить</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.logoutBtnCenter} onPress={logout}>
          <Text style={styles.logoutText}>Выйти из аккаунта</Text>
        </TouchableOpacity>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#07071a', '#0e0e24', '#131338']} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Header ── */}
          <Text style={styles.title}>Настройки</Text>
          {user ? <Text style={styles.userName}>@{user.username}</Text> : null}

          {/* ── Language ── */}
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>ЯЗЫК СЛОВ</Text>
            <View style={styles.optionRow}>
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = settings.language === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.value}
                    style={[styles.chip, styles.chipRow, active && styles.chipActive]}
                    onPress={() => setSettings((s) => ({ ...s, language: opt.value }))}
                  >
                    <MaterialCommunityIcons
                      name={opt.iconName}
                      size={15}
                      color={active ? '#fff' : '#888aaa'}
                      style={{ marginRight: 5 }}
                    />
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* ── Difficulty ── */}
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>СЛОЖНОСТЬ</Text>
            <View style={styles.optionRow}>
              {DIFFICULTY_OPTIONS.map((opt) => {
                const active = settings.difficulty === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.value}
                    style={[styles.chip, styles.chipRow, active && styles.chipActive]}
                    onPress={() => setSettings((s) => ({ ...s, difficulty: opt.value }))}
                  >
                    <View style={[styles.dot, { backgroundColor: opt.dotColor }]} />
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* ── Time limit ── */}
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>ВРЕМЯ НА СЛОВО</Text>
            <View style={styles.optionRow}>
              {TIME_OPTIONS.map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[
                    styles.chip,
                    styles.timeChip,
                    settings.time_limit === t && styles.chipActive,
                  ]}
                  onPress={() =>
                    setSettings((s) => ({ ...s, time_limit: t }))
                  }
                >
                  <Text
                    style={[
                      styles.chipText,
                      settings.time_limit === t && styles.chipTextActive,
                    ]}
                  >
                    {t}с
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ── Sound ── */}
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>ЗВУК</Text>
            <View style={styles.soundRow}>
              <View>
                <Text style={styles.soundLabel}>Звуковые эффекты</Text>
                <Text style={styles.soundSub}>Звуки кнопок и результата</Text>
              </View>
              <Switch
                value={settings.sound_enabled}
                onValueChange={(v) =>
                  setSettings((s) => ({ ...s, sound_enabled: v }))
                }
                trackColor={{ false: '#2a2a45', true: '#7c3aed' }}
                thumbColor={settings.sound_enabled ? '#fff' : '#888aaa'}
              />
            </View>
          </View>

          {/* ── Save status banner ── */}
          {saveStatus === 'ok' && (
            <View style={[styles.banner, styles.bannerOk]}>
              <MaterialCommunityIcons name="check-circle-outline" size={16} color="#10b981" style={{ marginRight: 6 }} />
              <Text style={[styles.bannerText, { color: '#10b981' }]}>Настройки сохранены!</Text>
            </View>
          )}
          {saveStatus === 'err' && (
            <View style={[styles.banner, styles.bannerErr]}>
              <MaterialCommunityIcons name="close-circle-outline" size={16} color="#ef4444" style={{ marginRight: 6 }} />
              <Text style={[styles.bannerText, { color: '#ef4444' }]}>Не удалось сохранить</Text>
            </View>
          )}

          {/* ── Save button ── */}
          <TouchableOpacity
            onPress={save}
            disabled={saving}
            activeOpacity={0.85}
            style={styles.saveWrapper}
          >
            <LinearGradient
              colors={['#9b5cf6', '#7c3aed', '#6d28d9']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.saveBtn}
            >
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <View style={styles.saveBtnInner}>
                  <MaterialCommunityIcons name="content-save-outline" size={18} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.saveBtnText}>Сохранить настройки</Text>
                </View>
              )}
            </LinearGradient>
          </TouchableOpacity>

          {/* ── Rules button ── */}
          <TouchableOpacity
            style={styles.rulesBtn}
            onPress={() => navigation.navigate('Rules')}
          >
            <MaterialCommunityIcons name="book-open-page-variant" size={16} color="#a78bfa" style={{ marginRight: 7 }} />
            <Text style={styles.rulesBtnText}>Правила игры</Text>
          </TouchableOpacity>

          {/* ── Logout ── */}
          <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
            <Text style={styles.logoutText}>Выйти из аккаунта</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    color: '#a78bfa',
    marginTop: 14,
    fontSize: 15,
  },
  errorTitle: {
    color: '#ededfd',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorSub: {
    color: '#888aaa',
    fontSize: 14,
    marginBottom: 28,
    textAlign: 'center',
  },
  retryBtn: {
    backgroundColor: '#7c3aed',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 36,
    marginBottom: 14,
  },
  retryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },

  scroll: {
    padding: 20,
    paddingBottom: 48,
  },

  /* Header */
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#ededfd',
    marginBottom: 4,
  },
  userName: {
    fontSize: 14,
    color: '#888aaa',
    marginBottom: 24,
  },

  /* Section card */
  card: {
    backgroundColor: '#13132e',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#a78bfa',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 14,
  },
  optionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.11)',
  },
  chipRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  timeChip: {
    minWidth: 58,
    alignItems: 'center',
  },
  chipActive: {
    backgroundColor: '#7c3aed',
    borderColor: '#7c3aed',
  },
  chipText: {
    color: '#888aaa',
    fontSize: 13,
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },

  /* Sound row */
  soundRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  soundLabel: {
    color: '#ededfd',
    fontSize: 15,
    fontWeight: '600',
  },
  soundSub: {
    color: '#3e3e5a',
    fontSize: 12,
    marginTop: 2,
  },

  /* Banner */
  banner: {
    flexDirection: 'row',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  bannerOk: {
    backgroundColor: 'rgba(16,185,129,0.14)',
    borderColor: 'rgba(16,185,129,0.30)',
  },
  bannerErr: {
    backgroundColor: 'rgba(239,68,68,0.14)',
    borderColor: 'rgba(239,68,68,0.30)',
  },
  bannerText: {
    fontSize: 14,
    fontWeight: '600',
  },

  /* Save button */
  saveWrapper: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 10,
    shadowColor: 'rgba(124,58,237,0.28)',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 6,
  },
  saveBtn: {
    borderRadius: 16,
    padding: 17,
    alignItems: 'center',
  },
  saveBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },

  /* Rules button */
  rulesBtn: {
    flexDirection: 'row',
    backgroundColor: '#13132e',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    marginBottom: 10,
  },
  rulesBtnText: {
    color: '#a78bfa',
    fontSize: 15,
  },

  /* Logout */
  logoutBtn: {
    alignItems: 'center',
    padding: 12,
  },
  logoutBtnCenter: {
    alignItems: 'center',
    padding: 12,
  },
  logoutText: {
    color: '#ef4444',
    fontSize: 15,
    fontWeight: '600',
  },
});
