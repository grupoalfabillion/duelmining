
import { useCallback, useEffect, useRef } from 'react';
import { useGame } from '../context/GameContext';

// Frequências das notas (Escala Menor Harmônica de A para tensão de batalha)
const NOTES = {
  A2: 110.00, C3: 130.81, E3: 164.81, A3: 220.00,
  B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63,
  F4: 349.23, Gs4: 415.30, A4: 440.00
};

// Sequência de batalha (loop simples)
const BATTLE_THEME = [
  { note: 'A2', dur: 0.2, type: 'square' }, { note: null, dur: 0.2 },
  { note: 'A2', dur: 0.2, type: 'square' }, { note: null, dur: 0.2 },
  { note: 'C3', dur: 0.2, type: 'square' }, { note: 'A2', dur: 0.2, type: 'square' },
  { note: 'E3', dur: 0.4, type: 'sawtooth' },
  
  { note: 'A2', dur: 0.2, type: 'square' }, { note: null, dur: 0.2 },
  { note: 'A2', dur: 0.2, type: 'square' }, { note: null, dur: 0.2 },
  { note: 'F4', dur: 0.2, type: 'sawtooth' }, { note: 'E4', dur: 0.2, type: 'sawtooth' },
  { note: 'D4', dur: 0.4, type: 'triangle' },
];

export const useGameAudio = () => {
  const { appState } = useGame();
  const audioCtxRef = useRef(null);
  const isMusicPlaying = useRef(false);
  const nextNoteTimeRef = useRef(0);
  const currentNoteIndexRef = useRef(0);
  const schedulerTimerRef = useRef(null);
  
  // Cache de áudio para evitar latência
  const audioCache = useRef({});

  const loadAudio = (key, path) => {
    if (!audioCache.current[key]) {
      const audio = new Audio(path);
      audio.preload = 'auto';
      audioCache.current[key] = audio;
    }
    return audioCache.current[key];
  };

  useEffect(() => {
    // Preload sounds
    // NOTA: Em produção (Vite), os assets na pasta public são servidos na raiz
    // O erro 404 ocorre porque o caminho '/assets/sounds/...' pode não estar correto se o base URL mudar
    // Mas localmente deveria funcionar. O problema pode ser que o browser tenta carregar antes do servidor estar pronto
    // ou o caminho relativo vs absoluto.
    const sounds = [
      { key: 'click', path: '/assets/sounds/click.mp3' },
      { key: 'punch', path: '/assets/sounds/punch.mp3' },
      { key: 'victory', path: '/assets/sounds/victory.mp3' },
      { key: 'defeat', path: '/assets/sounds/defeat.mp3' },
      { key: 'bgm', path: '/assets/sounds/bgm.mp3' }
    ];

    sounds.forEach(s => {
       if (!audioCache.current[s.key]) {
          const audio = new Audio(s.path);
          audio.preload = 'auto';
          // Adicionar listener de erro para debug
          audio.onerror = (e) => console.warn(`Falha ao carregar áudio: ${s.path}`, e);
          audioCache.current[s.key] = audio;
       }
    });
  }, []);

  // Inicializar AudioContext (Lazy load na primeira interação se possível)
  const initAudioContext = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        audioCtxRef.current = new AudioContext();
      }
    }
    // Tentar resumir se estiver suspenso (comum em navegadores)
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(err => console.warn("Audio resume failed", err));
    }
    return audioCtxRef.current;
  }, []);

  // Scheduler para tocar notas na sequência correta (FALLBACK)
  const scheduleNote = useCallback(() => {
    const ctx = audioCtxRef.current;
    if (!ctx || !isMusicPlaying.current) return;
    
    const musicVolume = appState.settings.musicVolume !== undefined ? appState.settings.musicVolume : 0.5;
    
    // Se o volume for 0, não precisamos agendar osciladores, mas mantemos o loop rodando
    if (musicVolume <= 0.01) {
       // Apenas avançar o tempo virtualmente para manter sincronia quando aumentar volume
       const lookahead = 0.1;
       while (nextNoteTimeRef.current < ctx.currentTime + lookahead) {
          const step = BATTLE_THEME[currentNoteIndexRef.current];
          nextNoteTimeRef.current += step.dur;
          currentNoteIndexRef.current = (currentNoteIndexRef.current + 1) % BATTLE_THEME.length;
       }
       schedulerTimerRef.current = requestAnimationFrame(scheduleNote);
       return;
    }

    // Agendar notas à frente (lookahead)
    while (nextNoteTimeRef.current < ctx.currentTime + 0.1) {
      const step = BATTLE_THEME[currentNoteIndexRef.current];
      
      if (step.note && NOTES[step.note]) {
        try {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          
          osc.type = step.type || 'square';
          osc.frequency.value = NOTES[step.note];
          
          // Envelope simples (Attack/Decay curto)
          gain.gain.setValueAtTime(0.001, nextNoteTimeRef.current);
          gain.gain.linearRampToValueAtTime(0.05 * musicVolume, nextNoteTimeRef.current + 0.05);
          gain.gain.exponentialRampToValueAtTime(0.001, nextNoteTimeRef.current + step.dur - 0.05);
          
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.start(nextNoteTimeRef.current);
          osc.stop(nextNoteTimeRef.current + step.dur);
        } catch (e) {
          console.error("Erro ao agendar nota", e);
        }
      }

      // Avançar tempo e índice
      nextNoteTimeRef.current += step.dur;
      currentNoteIndexRef.current = (currentNoteIndexRef.current + 1) % BATTLE_THEME.length;
    }
    
    schedulerTimerRef.current = requestAnimationFrame(scheduleNote);
  }, [appState.settings.musicVolume]);

  const playMusic = useCallback(() => {
    if (!appState.settings.sound) return;
    
    // Tentar usar o arquivo BGM primeiro
    try {
      const bgm = loadAudio('bgm', '/assets/sounds/bgm.mp3');
      bgm.volume = (appState.settings.musicVolume || 0.5);
      bgm.loop = true;
      bgm.play().then(() => {
        isMusicPlaying.current = true;
      }).catch(err => {
        // console.warn("Falha ao tocar BGM, usando synth fallback", err);
        // Fallback para synth
        const ctx = initAudioContext();
        if (ctx && !isMusicPlaying.current) {
           isMusicPlaying.current = true;
           nextNoteTimeRef.current = Math.max(ctx.currentTime + 0.1, nextNoteTimeRef.current); 
           scheduleNote();
        }
      });
    } catch (e) {
      console.warn("Erro no BGM", e);
    }
  }, [appState.settings.sound, appState.settings.musicVolume, initAudioContext, scheduleNote]);

  const stopMusic = useCallback(() => {
    isMusicPlaying.current = false;
    
    // Parar arquivo de áudio
    if (audioCache.current['bgm']) {
      audioCache.current['bgm'].pause();
      audioCache.current['bgm'].currentTime = 0;
    }

    if (schedulerTimerRef.current) {
      cancelAnimationFrame(schedulerTimerRef.current);
      schedulerTimerRef.current = null;
    }
  }, []);

  const toggleMusic = useCallback((play) => {
    if (play) playMusic();
    else stopMusic();
  }, [playMusic, stopMusic]);

  // Efeitos Sonoros (SFX)
  const triggerEffect = useCallback((type) => {
    // Vibração
    if (navigator.vibrate) {
       if (type === 'click') navigator.vibrate(15);
       else if (type === 'boom' || type === 'punch') navigator.vibrate([100, 50, 100, 50, 200]);
       else if (type === 'win') navigator.vibrate([50, 50, 50]);
    }
    
    if (!appState.settings.sound) return;
    
    const sfxVolume = appState.settings.sfxVolume !== undefined ? appState.settings.sfxVolume : 1.0;
    if (sfxVolume <= 0.01) return;

    // Mapeamento de sons reais
    const soundMap = {
      'click': '/assets/sounds/click.mp3',
      'punch': '/assets/sounds/punch.mp3',
      'boom': '/assets/sounds/punch.mp3', 
      'win': '/assets/sounds/victory.mp3',
      'defeat': '/assets/sounds/defeat.mp3'
    };

    if (soundMap[type]) {
      try {
        const audio = loadAudio(type, soundMap[type]);
        audio.volume = sfxVolume;
        audio.currentTime = 0;
        audio.play().catch(e => console.warn("Erro playback", e));
        return; 
      } catch (e) {
        console.warn("Erro ao tocar arquivo, usando fallback", e);
      }
    }
    
    // Fallback para osciladores (código antigo)
    const ctx = initAudioContext();
    if (!ctx) return;

    try {
       const osc = ctx.createOscillator();
       const gain = ctx.createGain();
       osc.connect(gain);
       gain.connect(ctx.destination);
       
       const now = ctx.currentTime;

       if (type === 'click') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(800, now);
          osc.frequency.exponentialRampToValueAtTime(300, now + 0.1);
          gain.gain.setValueAtTime(0.05 * sfxVolume, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
          osc.start(now); osc.stop(now + 0.1);
       } else if (type === 'boom') {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(150, now);
          osc.frequency.exponentialRampToValueAtTime(20, now + 0.5);
          gain.gain.setValueAtTime(0.2 * sfxVolume, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
          osc.start(now); osc.stop(now + 0.5);
       } else if (type === 'win') {
          osc.type = 'square';
          osc.frequency.setValueAtTime(400, now);
          osc.frequency.setValueAtTime(600, now + 0.1);
          osc.frequency.setValueAtTime(800, now + 0.2);
          gain.gain.setValueAtTime(0.1 * sfxVolume, now);
          gain.gain.linearRampToValueAtTime(0, now + 0.5);
          osc.start(now); osc.stop(now + 0.5);
       }
    } catch(e) { console.warn("Erro ao tocar som", e) }
  }, [appState.settings.sound, appState.settings.sfxVolume, initAudioContext]);

  return { triggerEffect, toggleMusic, playMusic, stopMusic };
};
