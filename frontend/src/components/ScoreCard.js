import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const MEDAL_COLOR = { 1: '#f59e0b', 2: '#94a3b8', 3: '#cd7f32' };

export default function ScoreCard({
  rank,
  username,
  totalScore,
  gamesWon,
  gamesPlayed,
  isMe,
}) {
  const winRate =
    gamesPlayed > 0 ? Math.round((gamesWon / gamesPlayed) * 100) : 0;

  return (
    <View style={[styles.card, isMe && styles.cardMe]}>
      {/* Rank */}
      <View style={styles.rankCol}>
        {rank <= 3 ? (
          <MaterialCommunityIcons name="medal" size={26} color={MEDAL_COLOR[rank]} />
        ) : (
          <Text style={styles.rankText}>#{rank}</Text>
        )}
      </View>

      {/* Middle */}
      <View style={styles.middle}>
        <Text style={[styles.username, isMe && styles.usernameMe]}>
          {username}
        </Text>
        <Text style={styles.stats}>
          {gamesPlayed} игр · {gamesWon} побед · {winRate}%
        </Text>
      </View>

      {/* Score */}
      <View style={styles.scoreCol}>
        <Text style={styles.score}>{totalScore}</Text>
        <Text style={styles.ptsLabel}>pts</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#13132e',
    borderRadius: 16,
    padding: 14,
    marginVertical: 4,
    marginHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  cardMe: {
    backgroundColor: 'rgba(124,58,237,0.10)',
    borderColor: 'rgba(124,58,237,0.35)',
    borderWidth: 1.5,
  },

  rankCol: {
    width: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: {
    fontSize: 13,
    color: '#888aaa',
    fontWeight: '600',
  },

  middle: {
    flex: 1,
    paddingHorizontal: 4,
  },
  username: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ededfd',
    marginBottom: 3,
  },
  usernameMe: {
    color: '#a78bfa',
  },
  stats: {
    fontSize: 12,
    color: '#3e3e5a',
  },

  scoreCol: {
    alignItems: 'flex-end',
    minWidth: 52,
  },
  score: {
    fontSize: 22,
    fontWeight: '800',
    color: '#f59e0b',
    lineHeight: 26,
  },
  ptsLabel: {
    fontSize: 11,
    color: '#3e3e5a',
    marginTop: 1,
  },
});
