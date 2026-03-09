
import { useCallback } from 'react';
import { useGame } from '../context/GameContext';
import { getTranslation } from '../locales';

export const useTranslation = () => {
  const { appState } = useGame();
  const lang = appState.settings.language || 'pt-PT';

  const t = useCallback((key) => {
    return getTranslation(lang, key);
  }, [lang]);

  return { t, lang };
};
