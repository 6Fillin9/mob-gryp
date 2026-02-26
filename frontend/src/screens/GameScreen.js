import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  BackHandler,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import LetterTile from '../components/LetterTile';
import WordSlot from '../components/WordSlot';
import Timer from '../components/Timer';
import AppModal from '../components/AppModal';
import { wordsAPI, gameAPI, settingsAPI } from '../services/api';
import { shuffle, calcScore } from '../utils/shuffle';

const DIFF_LABEL = { easy: 'Лёгкий', medium: 'Средний', hard: 'Сложный' };
const DIFF_COLOR = { easy: '#10b981', medium: '#f59e0b', hard: '#ef4444' };
const LANG_LABEL = { ru: '🇷🇺 RU', en: '🇬🇧 EN' };

export default function GameScreen({ navigation }) {
  const [wordData,         setWordData]         = useState(null);
  const [shuffledLetters,  setShuffledLetters]  = useState([]);
  const [usedIndices,      setUsedIndices]      = useState([]);
  const [answer,           setAnswer]           = useState([]);
  const [loading,          setLoading]          = useState(true);
  const [timerRunning,     setTimerRunning]     = useState(false);
  const [gameOver,         setGameOver]         = useState(false);
  const [hintUsed,         setHintUsed]         = useState(false);
  const [startTime,        setStartTime]        = useState(null);
  const [timeLimit,        setTimeLimit]        = useState(60);
  const [modal,            setModal]            = useState({ visible: false });

  const gameOverRef   = useRef(false);
  const initialLoaded = useRef(false);
  // BUG #8 fix: track mount state to guard async state updates
  const mountedRef    = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    gameOverRef.current = gameOver;
  }, [gameOver]);

  const showModal = (title, message, buttons) =>
    setModal({ visible: true, title, message, buttons });
  const hideModal = () => setModal((m) => ({ ...m, visible: false }));

  const loadWord = useCallback(async () => {
    setLoading(true);
    setGameOver(false);
    gameOverRef.current = false;
    setHintUsed(false);
    setAnswer([]);
    setUsedIndices([]);
    setTimerRunning(false);
    try {
      const [settingsRes, wordRes] = await Promise.all([
        settingsAPI.get(),
        wordsAPI.getRandom(),
      ]);
      setTimeLimit(settingsRes.data.time_limit ?? 60);
      const data = wordRes.data;
      setWordData(data);
      setShuffledLetters(shuffle(data.word.split('')));
      setStartTime(Date.now());
      setTimerRunning(true);
    } catch {
      // BUG #6 fix: provide retry button so the user isn't stuck on error
      showModal('Ошибка', 'Не удалось загрузить слово. Проверьте подключение.', [
        { text: 'Повторить', onPress: loadWord },
      ]);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!initialLoaded.current) {
        initialLoaded.current = true;
        loadWord();
      } else if (gameOverRef.current) {
        loadWord();
      }
    }, [loadWord])
  );

  // ── Android BackHandler ────────────────────────────────────────────────────
  // На Android аппаратная кнопка «Назад» по умолчанию закрывает экран.
  // В игровом экране это нежелательно: можно потерять активный раунд.
  // BackHandler.addEventListener перехватывает событие:
  //   return true  — событие обработано, дефолтное поведение отменено
  //   return false — передаём управление дальше (стандартный переход назад)
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'android') return; // Только на Android

      const onBackPress = () => {
        if (gameOverRef.current) {
          // Игра завершена — разрешаем стандартный переход назад
          return false;
        }
        // Активный раунд — показываем диалог подтверждения
        showModal(
          'Выйти из игры?',
          'Текущий раунд будет прерван.',
          [
            { text: 'Остаться', onPress: () => {} },
            {
              text: 'Выйти',
              onPress: () => {
                // Останавливаем таймер перед уходом
                setTimerRunning(false);
                setGameOver(true);
              },
            },
          ]
        );
        return true; // Отменяем дефолтное действие «назад»
      };

      BackHandler.addEventListener('hardwareBackPress', onBackPress);
      // Функция очистки: удаляем слушатель при потере фокуса экрана
      return () => BackHandler.removeEventListener('hardwareBackPress', onBackPress);
    }, [])
  );

  const addLetter = (letter, index) => {
    if (usedIndices.includes(index) || gameOver) return;
    setUsedIndices((prev) => [...prev, index]);
    setAnswer((prev) => [...prev, letter]);
  };

  const resetAnswer = () => {
    setUsedIndices([]);
    setAnswer([]);
  };

  const checkAnswer = async () => {
    // BUG #7 fix: guard against null startTime (component not yet ready)
    if (!wordData || !startTime) return;
    const userWord = answer.join('').toLowerCase();
    const correct  = wordData.word.toLowerCase();

    if (userWord === correct) {
      setTimerRunning(false);
      setGameOver(true);
      const timeTaken = Math.round((Date.now() - startTime) / 1000);
      const pts = calcScore(timeLimit, timeTaken, wordData.difficulty);
      try {
        await gameAPI.createSession({
          word: wordData.id,
          completed: true,
          time_taken: timeTaken,
          score: pts,
        });
      } catch { /* ignore — show result anyway */ }
      // BUG #8 fix: don't update state if component unmounted during await
      if (!mountedRef.current) return;
      showModal(
        '🎉 Победа!',
        `Слово «${wordData.word.toUpperCase()}» угадано!\n+${pts} очков`,
        [
          { text: 'Ещё раз',  onPress: loadWord },
          { text: 'Рейтинг', onPress: () => navigation.navigate('RatingsTab') },
        ]
      );
    } else {
      showModal('Неверно ❌', 'Попробуй ещё раз!', [
        { text: 'OK', onPress: resetAnswer },
      ]);
    }
  };

  const handleTimeUp = async () => {
    setTimerRunning(false);
    setGameOver(true);
    try {
      await gameAPI.createSession({
        word: wordData.id,
        completed: false,
        time_taken: timeLimit,
        score: 0,
      });
    } catch { /* ignore */ }
    // BUG #8 fix: don't update state if component unmounted during await
    if (!mountedRef.current) return;
    showModal(
      '⏰ Время вышло!',
      `Правильный ответ: ${wordData?.word?.toUpperCase()}`,
      [{ text: 'Ещё раз', onPress: loadWord }]
    );
  };

  const useHint = () => {
    if (!wordData || hintUsed) return;
    setHintUsed(true);
    showModal('💡 Подсказка', wordData.hint || 'Подсказки нет');
  };

  /* ── Loading state ── */
  if (loading) {
    return (
      <LinearGradient colors={['#07071a', '#0e0e24', '#131338']} style={styles.center}>
        <ActivityIndicator size="large" color="#7c3aed" />
        <Text style={styles.loadingText}>Загружаем слово…</Text>
      </LinearGradient>
    );
  }

  const wordLen   = wordData?.word?.length ?? 0;
  const diffColor = DIFF_COLOR[wordData?.difficulty] ?? '#7c3aed';

  return (
    <LinearGradient colors={['#07071a', '#0e0e24', '#131338']} style={{ flex: 1 }}>
      <SafeAreaView style={styles.container}>

        {/* ── Header ── */}
        <View style={styles.header}>
          {/* Left: badges */}
          <View style={styles.badges}>
            {/* Language badge */}
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {LANG_LABEL[wordData?.language] ?? '🌍'}
              </Text>
            </View>
            {/* Difficulty badge */}
            <View style={[styles.badge, { borderColor: diffColor + '50' }]}>
              <View style={[styles.diffDot, { backgroundColor: diffColor }]} />
              <Text style={[styles.badgeText, { color: diffColor }]}>
                {DIFF_LABEL[wordData?.difficulty] ?? wordData?.difficulty}
              </Text>
            </View>
          </View>

          {/* Right: timer */}
          <View style={styles.timerWrapper}>
            {/* BUG #4 fix: key=startTime forces Timer to remount on each new game,
                ensuring timeLeft resets even when duration (timeLimit) hasn't changed */}
            <Timer
              key={startTime}
              duration={timeLimit}
              onExpire={handleTimeUp}
              running={timerRunning}
            />
          </View>
        </View>

        {/* ── Instruction + progress ── */}
        <View style={styles.instructionRow}>
          <Text style={styles.instruction}>Составь слово из букв</Text>
          <View style={styles.progressPill}>
            <Text style={styles.progressText}>
              {answer.length} / {wordLen}
            </Text>
          </View>
        </View>

        {/* ── Word slots ── */}
        <WordSlot letters={answer} wordLength={wordLen} />

        {/* ── Letter tiles ── */}
        <View style={styles.tilesContainer}>
          {shuffledLetters.map((letter, i) => (
            <LetterTile
              key={i}
              letter={letter}
              used={usedIndices.includes(i)}
              onPress={() => addLetter(letter, i)}
            />
          ))}
        </View>

        {/* ── Actions ── */}
        <View style={styles.actions}>
          {/* Reset */}
          <TouchableOpacity
            style={[styles.actionBtn, gameOver && styles.dimmed]}
            onPress={resetAnswer}
            disabled={gameOver}
          >
            <MaterialCommunityIcons name="refresh" size={22} color="#888aaa" />
            <Text style={styles.actionLabel}>Сброс</Text>
          </TouchableOpacity>

          {/* Check */}
          <TouchableOpacity
            onPress={checkAnswer}
            disabled={answer.length !== wordLen || gameOver}
            activeOpacity={0.85}
            style={[
              styles.checkWrapper,
              (answer.length !== wordLen || gameOver) && styles.checkDisabled,
            ]}
          >
            <LinearGradient
              colors={['#9b5cf6', '#7c3aed', '#6d28d9']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                styles.checkBtn,
                (answer.length !== wordLen || gameOver) && { opacity: 0.35 },
              ]}
            >
              <MaterialCommunityIcons name="check-circle-outline" size={22} color="#fff" />
              <Text style={[styles.actionLabel, { color: '#fff' }]}>Проверить</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Hint */}
          <TouchableOpacity
            style={[styles.actionBtn, (hintUsed || gameOver) && styles.dimmed]}
            onPress={useHint}
            disabled={hintUsed || gameOver}
          >
            <MaterialCommunityIcons name="lightbulb-on-outline" size={22} color="#888aaa" />
            <Text style={styles.actionLabel}>Подсказка</Text>
          </TouchableOpacity>
        </View>

        {/* ── New game (after game over) ── */}
        {gameOver && (
          <TouchableOpacity style={styles.newGameBtn} onPress={loadWord} activeOpacity={0.8}>
            <MaterialCommunityIcons name="play-circle-outline" size={18} color="#a78bfa" style={{ marginRight: 6 }} />
            <Text style={styles.newGameText}>Новая игра</Text>
          </TouchableOpacity>
        )}

      </SafeAreaView>

      <AppModal {...modal} onDismiss={hideModal} />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#888aaa',
    marginTop: 14,
    fontSize: 15,
  },

  container: {
    flex: 1,
    paddingHorizontal: 16,
  },

  /* Header */
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    marginBottom: 8,
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 99,
    backgroundColor: '#13132e',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.11)',
  },
  diffDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    color: '#ededfd',
    fontSize: 13,
    fontWeight: '700',
  },
  timerWrapper: {
    flex: 1,
    alignItems: 'flex-end',
    paddingLeft: 12,
  },

  /* Instruction row */
  instructionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  instruction: {
    color: '#3e3e5a',
    fontSize: 13,
  },
  progressPill: {
    backgroundColor: 'rgba(124,58,237,0.10)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  progressText: {
    color: '#a78bfa',
    fontSize: 13,
    fontWeight: '700',
  },

  /* Tiles */
  tilesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginVertical: 10,
    paddingHorizontal: 8,
  },

  /* Actions */
  actions: {
    flexDirection: 'row',
    width: '100%',
    marginTop: 12,
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: '#13132e',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  checkWrapper: {
    flex: 1.4,
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: 'rgba(124,58,237,0.28)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 6,
  },
  checkDisabled: {
    shadowOpacity: 0,
    elevation: 0,
  },
  checkBtn: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
    borderRadius: 14,
  },
  dimmed: {
    opacity: 0.3,
  },
  actionIcon: {
    fontSize: 20,
    marginBottom: 3,
  },
  actionLabel: {
    color: '#888aaa',
    fontSize: 11,
    fontWeight: '700',
  },

  /* New game */
  newGameBtn: {
    alignSelf: 'center',
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(124,58,237,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(124,58,237,0.35)',
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 28,
  },
  newGameText: {
    color: '#a78bfa',
    fontSize: 15,
    fontWeight: '700',
  },
});
