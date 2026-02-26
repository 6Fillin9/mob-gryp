import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { scoresAPI } from '../services/api';
import { useAuth } from '../store/AuthContext';

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  // BUG #1 fix: isMounted guard prevents setState on unmounted component
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    scoresAPI
      .getMyScore()
      .then((r) => { if (mountedRef.current) setStats(r.data); })
      .catch(() => {})
      .finally(() => { if (mountedRef.current) setLoading(false); });
  }, []);

  const winRate =
    stats && stats.games_played > 0
      ? Math.round((stats.games_won / stats.games_played) * 100)
      : 0;

  return (
    <LinearGradient colors={['#07071a', '#0e0e24', '#131338']} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll}>

          {/* ── Greeting row ── */}
          <View style={styles.greetingRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarLetter}>
                {user?.username?.[0]?.toUpperCase() ?? '?'}
              </Text>
            </View>
            <View style={styles.greetingText}>
              <Text style={styles.greetHi}>Привет,</Text>
              <Text style={styles.greetName}>{user?.username}</Text>
              <Text style={styles.greetSub}>Готов побить рекорд? 🎯</Text>
            </View>
          </View>

          {/* ── Stats card ── */}
          <View style={styles.statsCard}>
            <Text style={styles.sectionLabel}>МОЯ СТАТИСТИКА</Text>
            {loading ? (
              <ActivityIndicator
                color="#7c3aed"
                style={{ marginVertical: 14 }}
              />
            ) : (
              <View style={styles.statsRow}>
                {/* Score */}
                <View style={styles.statItem}>
                  <Text style={[styles.statNum, { color: '#f59e0b' }]}>
                    {stats?.total_score ?? 0}
                  </Text>
                  <Text style={styles.statLabel}>Очки</Text>
                </View>
                <View style={styles.statDivider} />
                {/* Games */}
                <View style={styles.statItem}>
                  <Text style={styles.statNum}>
                    {stats?.games_played ?? 0}
                  </Text>
                  <Text style={styles.statLabel}>Игр</Text>
                </View>
                <View style={styles.statDivider} />
                {/* Win rate */}
                <View style={styles.statItem}>
                  <Text style={[styles.statNum, { color: '#10b981' }]}>
                    {winRate}%
                  </Text>
                  <Text style={styles.statLabel}>Побед</Text>
                </View>
              </View>
            )}
          </View>

          {/* ── Play button ── */}
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.playWrapper}
            onPress={() => navigation.navigate('GameTab')}
          >
            <LinearGradient
              colors={['#9b5cf6', '#7c3aed', '#6d28d9']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.playBtn}
            >
              <MaterialCommunityIcons name="play-circle-outline" size={28} color="#fff" />
              <Text style={styles.playText}>Играть</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* ── Quick nav ── */}
          <View style={styles.quickRow}>
            <QuickCard
              iconName="trophy-outline"
              label="Рейтинг"
              onPress={() => navigation.navigate('RatingsTab')}
            />
            <QuickCard
              iconName="chart-areaspline"
              label="Прогресс"
              onPress={() => navigation.navigate('ProgressTab')}
            />
            <QuickCard
              iconName="tune-variant"
              label="Настройки"
              onPress={() => navigation.navigate('SettingsTab')}
            />
          </View>

        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

function QuickCard({ iconName, label, onPress }) {
  return (
    <TouchableOpacity
      style={styles.quickCard}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <MaterialCommunityIcons name={iconName} size={24} color="#5a5a7a" style={{ marginBottom: 4 }} />
      <Text style={styles.quickLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: 24,
    paddingBottom: 48,
  },

  /* Greeting */
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 28,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(124,58,237,0.10)',
    borderWidth: 1.5,
    borderColor: 'rgba(124,58,237,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  avatarLetter: {
    fontSize: 22,
    fontWeight: '800',
    color: '#a78bfa',
  },
  greetingText: {
    flex: 1,
  },
  greetHi: {
    fontSize: 14,
    color: '#888aaa',
  },
  greetName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#ededfd',
    lineHeight: 28,
  },
  greetSub: {
    fontSize: 13,
    color: '#3e3e5a',
    marginTop: 1,
  },

  /* Stats card */
  statsCard: {
    backgroundColor: '#13132e',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    padding: 20,
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#a78bfa',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNum: {
    fontSize: 28,
    fontWeight: '800',
    color: '#ededfd',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#3e3e5a',
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginVertical: 4,
  },

  /* Play button */
  playWrapper: {
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: 'rgba(124,58,237,0.28)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 18,
    elevation: 10,
  },
  playBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 22,
    gap: 10,
    borderRadius: 18,
  },
  playIcon: {
    fontSize: 26,
  },
  playText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#ffffff',
  },

  /* Quick nav */
  quickRow: {
    flexDirection: 'row',
    gap: 10,
  },
  quickCard: {
    flex: 1,
    backgroundColor: '#13132e',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  quickIcon: {
    fontSize: 22,
    marginBottom: 4,
  },
  quickLabel: {
    fontSize: 11,
    color: '#888aaa',
    fontWeight: '600',
  },
});
