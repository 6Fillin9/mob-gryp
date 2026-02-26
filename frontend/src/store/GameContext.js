import React, { createContext, useContext, useState } from 'react';

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [currentWord, setCurrentWord] = useState(null);
  const [score, setScore] = useState(0);
  const [settings, setSettings] = useState({
    language: 'both',
    difficulty: 'all',
    time_limit: 60,
    sound_enabled: true,
  });

  const updateSettings = (newSettings) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  return (
    <GameContext.Provider value={{ currentWord, setCurrentWord, score, setScore, settings, updateSettings }}>
      {children}
    </GameContext.Provider>
  );
}

export const useGame = () => useContext(GameContext);
