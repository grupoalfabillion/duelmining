
// --- FUNÇÕES UTILITÁRIAS ---
export const safeStorageGet = (key, fallback) => {
  try {
    const item = localStorage.getItem(key);
    if (!item) return fallback;
    const parsed = JSON.parse(item);
    return {
      ...fallback,
      ...parsed,
      stats: { xp: 0, ...fallback.stats, ...(parsed.stats || {}) },
      team: { ...fallback.team, ...(parsed.team || {}) },
      settings: { ...fallback.settings, ...(parsed.settings || {}) },
      notifications: parsed.notifications || fallback.notifications,
      forum: parsed.forum || fallback.forum,
      matchHistory: parsed.matchHistory || fallback.matchHistory || [],
      quests: parsed.quests || fallback.quests,
      inventory: parsed.inventory || fallback.inventory,
      cloudMining: parsed.cloudMining || fallback.cloudMining || { machines: [] },
      activeTheme: parsed.activeTheme || fallback.activeTheme
    };
  } catch (error) {
    return fallback;
  }
};

export const safeStorageSet = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn("LocalStorage indisponível", error);
  }
};

export const formatTimeAgo = (dateStr) => {
  const diff = Math.floor((new Date() - new Date(dateStr)) / 60000);
  if (diff < 1) return 'agora mesmo';
  if (diff < 60) return `${diff} min atrás`;
  if (diff < 1440) return `${Math.floor(diff/60)} h atrás`;
  return `${Math.floor(diff/1440)} d atrás`;
};

// --- MOTOR DE JOGO (MINESWEEPER) ---
export const generateBoard = (rows, cols, mines) => {
  let board = Array(rows * cols).fill(null).map((_, i) => ({
    id: i, isMine: false, neighbors: 0, state: 'hidden', exploded: false
  }));
  
  let placed = 0;
  while(placed < mines) {
    let idx = Math.floor(Math.random() * (rows * cols));
    if(!board[idx].isMine) {
      board[idx].isMine = true;
      placed++;
    }
  }
  
  for(let i=0; i<board.length; i++) {
    if(board[i].isMine) continue;
    let n = 0;
    const r = Math.floor(i / cols);
    const c = i % cols;
    for(let dr=-1; dr<=1; dr++) {
      for(let dc=-1; dc<=1; dc++) {
        const nr = r+dr, nc = c+dc;
        if(nr>=0 && nr<rows && nc>=0 && nc<cols) {
          if(board[nr*cols + nc].isMine) n++;
        }
      }
    }
    board[i].neighbors = n;
  }
  return board;
};
