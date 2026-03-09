
// --- CONSTANTES & CONFIGURAÇÕES ---
export const NEON_GREEN = '#39ff14';
export const NEON_PINK = '#ff00ff';
export const PURPLE_PRIMARY = '#8b5cf6';

export const GAME_FEE_PERCENT = 0.15;
export const USD_TO_MPH_RATE = 100;

// Lista de Bots
export const BOTS = [
  { id: 'bot1', username: 'CryptoNinja', avatarSeed: 'Ninja' },
  { id: 'bot2', username: 'Satoshi_Ghost', avatarSeed: 'Ghost' },
  { id: 'bot3', username: 'Whale_Watcher', avatarSeed: 'Whale' },
  { id: 'bot4', username: 'Blockchain_Bob', avatarSeed: 'Bob' },
  { id: 'bot5', username: 'Miner_X', avatarSeed: 'MinerX' },
  { id: 'bot6', username: 'DeFi_Degen', avatarSeed: 'Degen' },
  { id: 'bot7', username: 'Hodler_99', avatarSeed: 'Hodler' },
  { id: 'bot8', username: 'Gas_Guzzler', avatarSeed: 'Gas' },
  { id: 'bot9', username: 'SmartContract', avatarSeed: 'Smart' },
  { id: 'bot10', username: 'HashRate_King', avatarSeed: 'King' },
  { id: 'bot11', username: 'Node_Runner', avatarSeed: 'Node' },
  { id: 'bot12', username: 'Altcoin_Alice', avatarSeed: 'Alice' },
];

// --- DADOS INICIAIS (SEED) ---
export const INITIAL_STATE = {
  profile: { username: "Miner_01", id: "user_" + Math.random().toString(36).substr(2, 9) },
  wallet: { usd: 0, mph: 0, vaultUsd: 0, vaultMph: 0, history: [] },
  stats: { soloWins: 0, soloLosses: 0, pvpWins: 0, pvpLosses: 0, xp: 0 },
  team: { total: 12, active: 8, earnings: 150 },
  notifications: [
    { id: 1, type: 'SYSTEM', text: 'Bem-vindo ao Duel Mining! Comece depositando USD na sua carteira.', read: false, date: new Date().toISOString() },
    { id: 2, type: 'TEAM', text: 'Um novo mineiro juntou-se à tua equipa!', read: false, date: new Date(Date.now() - 86400000).toISOString() }
  ],
  settings: { language: 'pt-PT', sound: true, hasFinancialPassword: false, musicVolume: 0.5, sfxVolume: 1.0 }, // Added volume settings
  forum: [
    { 
      id: 1, 
      title: "Alguém para um duelo de 1000 MPH?", 
      author: "CryptoKing", 
      avatarSeed: "Ninja", 
      time: new Date(Date.now() - 120000).toISOString(), 
      content: "Estou no lobby à espera de um oponente digno. Apostas altas apenas!", 
      likes: 12, 
      comments: [
        { id: 101, author: "Miner_X", text: "Estou a entrar agora!", time: new Date(Date.now() - 60000).toISOString() }
      ],
      category: "PVP"
    },
    { 
      id: 2, 
      title: "Estratégia Solo: Como vencer sempre", 
      author: "MinesweeperPro", 
      avatarSeed: "Ghost", 
      time: new Date(Date.now() - 900000).toISOString(), 
      content: "Acabei de ganhar 5 partidas seguidas. O segredo é começar pelos cantos e usar as bandeiras com sabedoria.", 
      likes: 45, 
      comments: [], 
      category: "Strategy"
    },
    { 
      id: 3, 
      title: "Feedback sobre o novo design", 
      author: "Satoshi_N", 
      avatarSeed: "Whale", 
      time: new Date(Date.now() - 3600000).toISOString(), 
      content: "O visual cyberpunk está incrível. Mal posso esperar pelas pools de liquidez.", 
      likes: 102, 
      comments: [], 
      category: "General"
    },
  ],
  matchHistory: [],
  quests: [
    { id: 'q1', desc: 'Joga 3 partidas Solo', type: 'PLAY_SOLO', target: 3, progress: 0, reward: 150, claimed: false },
    { id: 'q2', desc: 'Vence 1 duelo PVP', type: 'WIN_PVP', target: 1, progress: 0, reward: 300, claimed: false },
    { id: 'q3', desc: 'Escava 50 blocos seguros', type: 'REVEAL_CELLS', target: 50, progress: 0, reward: 200, claimed: false }
  ],
  inventory: { themes: ['default'] },
  activeTheme: 'default',
  cloudMining: { machines: [] }, // Array de máquinas ativas
  exchange: {
    companyLiquidity: 10000, // Initial $10k USD worth of MPH
    maxLiquidity: 10000,
    restockRate: 2500,
    nextRestock: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    totalCompanyHoldings: 130000,
    orderBook: [], // User P2P orders
    currentPrice: 100, // 1 USD = 100 MPH (Standard)
  },
  lastDailyClaim: null,
  hasSeeded: true
};
