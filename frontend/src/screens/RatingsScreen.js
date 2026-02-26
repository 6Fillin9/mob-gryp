import React, { useState, useEffect, useRef } from 'react';
import {
  FlatList,
  Text,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import ScoreCard from '../components/ScoreCard';
import { scoresAPI } from '../services/api';
import { useAuth } from '../store/AuthContext';

export default function RatingsScreen() {
  const { user } = useAuth();
  const [scores,     setScores]     = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  // BUG #3 fix: isMounted guard prevents setState on unmounted component
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const fetchScores = async () => {
    try {
      const res = await scoresAPI.getLeaderboard();
      if (mountedRef.current) setScores(res.data);
    } catch { /* ignore */ }
  };

  useEffect(() => {
    fetchScores().finally(() => { if (mountedRef.current) setLoading(false); });
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchScores();
    if (mountedRef.current) setRefreshing(false);
  };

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
        <View style={styles.header}>
          <Text style={styles.title}>Таблица лидеров</Text>
          <Text style={styles.subtitle}>Топ-50 игроков</Text>
        </View>

        <FlatList
          data={scores}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item, index }) => (
            <ScoreCard
              rank={index + 1}
              username={item.username}
              totalScore={item.total_score}
              gamesWon={item.games_won}
              gamesPlayed={item.games_played}
              isMe={item.username === user?.username}
            />
          )}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#7c3aed"
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIconWrap}>
                <MaterialCommunityIcons name="trophy-outline" size={44} color="#3e3e5a" />
              </View>
              <Text style={styles.emptyTitle}>Пока нет результатов</Text>
              <Text style={styles.emptySub}>Сыграйте первую игру!</Text>
            </View>
          }
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16 },
  title:    { fontSize: 26, fontWeight: '800', color: '#ededfd' },
  subtitle: { fontSize: 13, color: '#888aaa', marginTop: 2 },

  emptyWrap: { alignItems: 'center', marginTop: 60 },
  emptyIconWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(255,255,255,0.04)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: '#ededfd' },
  emptySub:   { fontSize: 13, color: '#888aaa', marginTop: 6 },
});
