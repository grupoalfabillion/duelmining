
import React, { createContext, useState, useEffect, useCallback, useContext } from 'react';
import { INITIAL_STATE } from '../constants';
import { safeStorageGet, safeStorageSet } from '../utils';

const GameContext = createContext();

export const GameProvider = ({ children }) => {
  const [currentView, setCurrentView] = useState('home');
  const [appState, setAppState] = useState(() => {
    const saved = safeStorageGet('mining-duel-db', INITIAL_STATE);
    // Detectar idioma do navegador se não houver preferência salva
    if (!saved.settings.language) {
      const browserLang = navigator.language;
      if (browserLang.startsWith('pt')) saved.settings.language = 'pt-BR';
      else if (browserLang.startsWith('es')) saved.settings.language = 'es-ES';
      else saved.settings.language = 'en-US';
    }
    return saved;
  });
  const [activeGame, setActiveGame] = useState(null);

  // Persistir sempre que o estado mudar
  useEffect(() => {
    safeStorageSet('mining-duel-db', appState);
  }, [appState]);

  const addTransaction = (type, amount, currency) => {
    const tx = { id: Date.now(), type, amount, currency, date: new Date().toISOString() };
    setAppState(prev => ({
      ...prev,
      wallet: {
        ...prev.wallet,
        [currency.toLowerCase()]: prev.wallet[currency.toLowerCase()] + amount,
        history: [tx, ...prev.wallet.history].slice(0, 50)
      }
    }));
  };

  const addMatchHistory = (mode, result, bet, prize, opponent = null) => {
    const record = { id: Date.now(), mode, result, bet, prize, opponent, date: new Date().toISOString() };
    setAppState(prev => ({
      ...prev,
      matchHistory: [record, ...(prev.matchHistory || [])].slice(0, 30)
    }));
  };

  const addNotification = (text, type = 'SYSTEM') => {
    setAppState(prev => ({
      ...prev,
      notifications: [{ id: Date.now(), type, text, read: false, date: new Date().toISOString() }, ...prev.notifications].slice(0, 50)
    }));
  };

  const updateQuestProgress = useCallback((type, amount = 1) => {
    setAppState(prev => {
       let updated = false;
       const newQuests = prev.quests.map(q => {
          if (q.type === type && q.progress < q.target && !q.claimed) {
             updated = true;
             return { ...q, progress: Math.min(q.target, q.progress + amount) };
          }
          return q;
       });
       if (updated) return { ...prev, quests: newQuests };
       return prev;
    });
  }, []);

  const unreadNotificationsCount = appState.notifications.filter(n => !n.read).length;

  const value = {
    currentView,
    setCurrentView,
    appState,
    setAppState,
    activeGame,
    setActiveGame,
    addTransaction,
    addMatchHistory,
    addNotification,
    updateQuestProgress,
    unreadNotificationsCount
  };

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
