
import { pt } from './pt';
import { en } from './en';
import { es } from './es';

export const translations = {
  'pt-PT': pt,
  'pt-BR': pt,
  'en-US': en,
  'en': en,
  'es-ES': es,
  'es': es
};

export const getTranslation = (lang, key) => {
  const dict = translations[lang] || translations['pt-BR'];
  const keys = key.split('.');
  let value = dict;
  
  for (const k of keys) {
    if (value && value[k]) {
      value = value[k];
    } else {
      return key; // Retorna a chave se não encontrar
    }
  }
  
  return value;
};
