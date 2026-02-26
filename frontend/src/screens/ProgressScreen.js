import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { scoresAPI } from '../services/api';
import { useAuth } from '../store/AuthContext';

export default function ProgressScreen() {
  const { user } = useAuth();
  const [myScore,    setMyScore]    = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  // BUG #2 fix: isMounted guard prevents setState on unmounted component
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const fetchScore = async () => {
    try {
      const res = await scoresAPI.getMyScore();
      if (mountedRef.current) setMyScore(res.data);
    } catch { /* ignore */ }
  };

  useEffect(() => {
    fetchScore().finally(() => { if (mountedRef.current) setLoading(false); });
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchScore();
    if (mountedRef.current) setRefreshing(false);
  };

  const winRate =
    myScore && myScore.games_played > 0
      ? Math.round((myScore.games_won / myScore.games_played) * 100)
      : 0;

  if (loading) {
    return (
      <LinearGradient colors={['#07071a', '#0e0e24', '#131338']} style={styles.center}>
        <ActivityIndicator size="large" color="#7c3aed" />
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#07071a', '#0e0e24', '#131338']} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#7c3aed"
            />
          }
        >
          {/* ── Header ── */}
          <Text style={styles.title}>Статистика</Text>
          {user ? <Text style={styles.userName}>@{user.username}</Text> : null}

          {/* ── Hero card ── */}
          <View style={styles.heroCard}>
            <View style={styles.heroIconWrap}>
              <MaterialCommunityIcons name="trophy" size={40} color="#f59e0b" />
            </View>
            <Text style={styles.heroScore}>{myScore?.total_score ?? 0}</Text>
            <Text style={styles.heroLabel}>Всего очков</Text>
          </View>

          {/* ── Stats grid ── */}
          <View style={styles.grid}>
            <StatBox
              iconName="gamepad-variant-outline"
              iconColor="#a78bfa"
              value={myScore?.games_played ?? 0}
              label="Игр сыграно"
            />
            <StatBox
              iconName="check-circle-outline"
              iconColor="#a78bfa"
              value={myScore?.games_won ?? 0}
              label="Побед"
            />
            <StatBox
              iconName="trending-up"
              iconColor="#10b981"
              value={`${winRate}%`}
              label="Процент побед"
              successAccent
            />
            <StatBox
              iconName="clock-fast"
              iconColor="#a78bfa"
              value={myScore?.best_time ? `${myScore.best_time}s` : '—'}
              label="Лучшее время"
            />
          </View>

          {/* ── Win rate bar ── */}
          {myScore && myScore.games_played > 0 && (
            <View style={styles.barCard}>
              <View style={styles.barHeader}>
                <Text style={styles.barLabel}>Процент побед</Text>
                <Text style={styles.barValue}>{winRate}%</Text>
              </View>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${winRate}%` }]} />
              </View>
            </View>
          )}

          <Text style={styles.hint}>Потяните вниз для обновления</Text>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

function StatBox({ iconName, iconColor, value, label, successAccent }) {
  return (
    <View style={[styles.box, successAccent && styles.boxSuccess]}>
      <MaterialCommunityIcons
        name={iconName}
        size={28}
        color={iconColor}
        style={{ marginBottom: 10 }}
      />
      <Text style={[styles.boxValue, successAccent && styles.boxValueSuccess]}>
        {value}
      </Text>
      <Text style={styles.boxLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scroll: { padding: 20, paddingBottom: 48 },

  title:    { fontSize: 26, fontWeight: '800', color: '#ededfd', marginBottom: 4 },
  userName: { fontSize: 14, color: '#888aaa', marginBottom: 20 },

  heroCard: {
    backgroundColor: 'rgba(124,58,237,0.10)',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(124,58,237,0.35)',
    marginBottom: 16,
  },
  heroIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(245,158,11,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  heroScore: {
    fontSize: 56,
    fontWeight: '800',
    color: '#ededfd',
    lineHeight: 62,
  },
  heroLabel: { fontSize: 14, color: '#a78bfa', marginTop: 6 },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  box: {
    width: '47%',
    backgroundColor: '#13132e',
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  boxSuccess: { borderColor: 'rgba(16,185,129,0.2)' },
  boxValue: {
    fontSize: 28,
    fontWeight: '800',
    color: '#ededfd',
    marginBottom: 4,
  },
  boxValueSuccess: { color: '#10b981' },
  boxLabel: { fontSize: 12, color: '#888aaa', textAlign: 'center' },

  barCard: {
    backgroundColor: '#13132e',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    marginBottom: 16,
  },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  barLabel: { fontSize: 13, fontWeight: '600', color: '#888aaa' },
  barValue: { fontSize: 13, fontWeight: '700', color: '#ededfd' },
  track: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: { height: 8, backgroundColor: '#7c3aed', borderRadius: 4 },

  hint: { fontSize: 12, color: '#3e3e5a', textAlign: 'center', marginTop: 8 },
});
