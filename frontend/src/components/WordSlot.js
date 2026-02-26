import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function WordSlot({ letters, wordLength }) {
  const slots = Array.from({ length: wordLength }, (_, i) => letters[i] ?? null);

  return (
    <View style={styles.container}>
      {slots.map((letter, index) => (
        <View
          key={index}
          style={[styles.slot, letter ? styles.slotFilled : styles.slotEmpty]}
        >
          {letter ? (
            <Text style={styles.letter}>{letter.toUpperCase()}</Text>
          ) : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginVertical: 16,
  },
  slot: {
    width: 50,
    height: 56,
    borderRadius: 10,
    margin: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  slotEmpty: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(124,58,237,0.5)',
  },
  slotFilled: {
    backgroundColor: 'rgba(124,58,237,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(124,58,237,0.35)',
    borderRadius: 10,
  },
  letter: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '800',
  },
});
