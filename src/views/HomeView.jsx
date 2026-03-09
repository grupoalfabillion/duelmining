
import React from 'react';
import { Gift, ChevronRight, Zap, Shield, Cpu, Target, ShoppingCart, MessageSquare } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { useGameAudio } from '../hooks/useGameAudio';
import { useTranslation } from '../hooks/useTranslation';
import { ExchangeComponent } from '../components/ExchangeComponent';
import { NEON_GREEN, NEON_PINK } from '../constants';

export const HomeView = () => {
  const { appState, setAppState, addTransaction, addNotification, setCurrentView } = useGame();
  const { triggerEffect } = useGameAudio();
  const { t } = useTranslation();
  const canClaimDaily = !appState.lastDailyClaim || new Date(appState.lastDailyClaim).toDateString() !== new Date().toDateString();

  const handleDailyClaim = () => {
    triggerEffect('win');
    addTransaction('DAILY_REWARD', 50, 'MPH');
    setAppState(prev => ({ 
      ...prev, 
      lastDailyClaim: new Date().toISOString(),
      stats: { ...prev.stats, xp: (prev.stats.xp || 0) + 20 }
    }));
    addNotification('Recebeste a tua recompensa diária de 50 MPH e 20 XP!', 'SYSTEM');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* EXCHANGE COMPONENT (New Hero) */}
      <ExchangeComponent />

      {/* Moved Tournament Banner to bottom (or removed if redundant) - User asked to relocate */}
      {/* Keeping a smaller version here as a banner */}
      <div 
        onClick={() => setCurrentView('arcade')}
        className="rounded-xl p-4 relative overflow-hidden mt-4 border cursor-pointer active:scale-95 transition-transform"
        style={{ background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, #18181b 100%)', borderColor: 'rgba(255, 0, 255, 0.3)' }}
      >
        <div className="relative z-10 flex justify-between items-center">
          <div>
            <span className="inline-block px-2 py-1 rounded-md text-[9px] font-bold mb-1 border uppercase tracking-wider" style={{ backgroundColor: 'rgba(57, 255, 20, 0.1)', color: NEON_GREEN, borderColor: 'rgba(57, 255, 20, 0.2)' }}>
              {t('home.tournament_active')}
            </span>
            <h3 className="text-lg font-bold text-white leading-tight">
              {t('home.tournament_title')} <span style={{ color: NEON_GREEN }}>5.000 MPH</span>
            </h3>
          </div>
          <ChevronRight className="text-white/50" />
        </div>
        <div className="absolute -right-10 -bottom-10 w-32 h-32 rounded-full blur-3xl opacity-30" style={{ backgroundColor: NEON_PINK }} />
      </div>

      {canClaimDaily && (
        <button 
          onClick={handleDailyClaim}
          className="w-full flex items-center justify-between p-4 rounded-2xl border border-yellow-500/50 bg-gradient-to-r from-yellow-500/10 to-amber-600/10 hover:from-yellow-500/20 hover:to-amber-600/20 transition-all shadow-lg shadow-yellow-500/10 animate-pulse"
        >
          <div className="flex items-center gap-3">
            <Gift size={24} className="text-yellow-500" />
            <div className="text-left">
              <h3 className="font-bold text-sm text-yellow-500">{t('home.daily_reward')}</h3>
              <p className="text-[10px] text-gray-400">{t('home.daily_desc')}</p>
            </div>
          </div>
          <ChevronRight size={20} className="text-yellow-500" />
        </button>
      )}

      <div className="grid grid-cols-2 gap-3">
        <button onClick={() => setCurrentView('lobby')} className="bg-[#18181b] border border-white/5 rounded-2xl p-4 text-left hover:border-[#ff00ff]/50 transition-colors">
          <Zap size={24} className="text-yellow-400 mb-2" />
          <h3 className="font-bold text-sm">{t('home.solo_mode')}</h3>
          <p className="text-[10px] text-gray-400">{t('home.solo_desc')}</p>
        </button>
        <button onClick={() => setCurrentView('lobby')} className="bg-[#18181b] border border-white/5 rounded-2xl p-4 text-left hover:border-[#ff00ff]/50 transition-colors">
          <Shield size={24} className="text-red-400 mb-2" />
          <h3 className="font-bold text-sm">{t('home.pvp_mode')}</h3>
          <p className="text-[10px] text-gray-400">{t('home.pvp_desc')}</p>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
         <button onClick={() => setCurrentView('mining')} className="bg-gradient-to-br from-blue-900/40 to-[#18181b] border border-blue-500/30 rounded-2xl p-3 flex flex-col items-center justify-center gap-2 hover:border-blue-400 transition-all shadow-[0_0_15px_rgba(59,130,246,0.05)]">
            <Cpu size={24} className="text-blue-400" />
            <span className="text-[10px] font-bold text-center">{t('home.cloud_mining')}</span>
         </button>
         <button onClick={() => setCurrentView('quests')} className="bg-gradient-to-br from-green-900/40 to-[#18181b] border border-green-500/30 rounded-2xl p-3 flex flex-col items-center justify-center gap-2 hover:border-green-400 transition-all shadow-[0_0_15px_rgba(57,255,20,0.05)]">
            <Target size={24} className="text-[#39ff14]" />
            <span className="text-[10px] font-bold text-center">{t('home.quests')}</span>
         </button>
         <button onClick={() => setCurrentView('shop')} className="bg-gradient-to-br from-purple-900/40 to-[#18181b] border border-purple-500/30 rounded-2xl p-3 flex flex-col items-center justify-center gap-2 hover:border-purple-400 transition-all shadow-[0_0_15px_rgba(139,92,246,0.05)]">
            <ShoppingCart size={24} className="text-purple-400" />
            <span className="text-[10px] font-bold text-center">{t('home.shop')}</span>
         </button>
         <button onClick={() => setCurrentView('forum')} className="bg-gradient-to-br from-orange-900/40 to-[#18181b] border border-orange-500/30 rounded-2xl p-3 flex flex-col items-center justify-center gap-2 hover:border-orange-400 transition-all shadow-[0_0_15px_rgba(249,115,22,0.05)]">
            <MessageSquare size={24} className="text-orange-400" />
            <span className="text-[10px] font-bold text-center">{t('home.forum')}</span>
         </button>
      </div>

      <div className="bg-[#18181b] rounded-2xl p-4 border border-white/5">
        <h2 className="text-xs font-bold text-gray-400 mb-4 uppercase tracking-wider">{t('home.recent_history')}</h2>
        <div className="space-y-3">
          {appState.wallet.history.slice(0, 3).length === 0 ? (
             <p className="text-xs text-gray-500 text-center py-4">{t('home.no_activity')}</p>
          ) : appState.wallet.history.slice(0, 3).map((tx) => (
            <div key={tx.id} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${tx.amount > 0 ? 'bg-green-500' : 'bg-red-500'}`} style={tx.amount > 0 ? {backgroundColor: NEON_GREEN, boxShadow: `0 0 5px ${NEON_GREEN}`} : {}} />
                <div className="flex flex-col">
                  <span className="text-xs font-medium text-white capitalize">{tx.type.replace('_', ' ')}</span>
                  <span className="text-[10px] text-gray-500">{new Date(tx.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
              </div>
              <span className={`text-xs font-bold ${tx.amount > 0 ? '' : 'text-gray-400'}`} style={tx.amount > 0 ? {color: NEON_GREEN} : {}}>
                {tx.amount > 0 ? '+' : ''}{tx.amount} {tx.currency}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
