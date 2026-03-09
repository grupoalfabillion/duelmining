
import React from 'react';
import { Bell } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { NEON_GREEN, NEON_PINK } from '../constants';

export const TopBar = () => {
  const { appState, setCurrentView, unreadNotificationsCount } = useGame();
  const currentLevel = Math.floor(Math.sqrt((appState.stats.xp || 0) / 100)) + 1;

  return (
    <header className="fixed top-0 w-full z-50 bg-[#09090b]/90 backdrop-blur-md border-b border-white/5 h-16 flex items-center justify-between px-4 max-w-md mx-auto left-0 right-0">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-gradient-to-tr from-purple-600 to-[#ff00ff] rounded flex items-center justify-center font-bold text-lg relative">
           D
           <div className="absolute -bottom-1 -right-1 bg-black rounded-full border border-white/20 w-4 h-4 flex items-center justify-center text-[8px] font-bold text-yellow-400">
             {currentLevel}
           </div>
        </div>
        <span className="font-bold tracking-wider text-white text-sm">
          DUEL <span style={{ color: NEON_GREEN }}>MINING</span>
        </span>
      </div>
      <div className="flex items-center gap-3">
        <button onClick={() => setCurrentView('notifications')} className="relative p-2 text-gray-400 hover:text-white transition-colors">
          <Bell size={20} />
          {unreadNotificationsCount > 0 && (
            <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full" style={{ backgroundColor: NEON_PINK, boxShadow: `0 0 5px ${NEON_PINK}` }} />
          )}
        </button>
        <button onClick={() => setCurrentView('profile')} className="flex items-center gap-2 bg-[#18181b] px-3 py-1.5 rounded-full border border-white/10 hover:border-white/20 transition-all cursor-pointer active:scale-95">
          <div className="text-[10px] text-gray-400">MPH</div>
          <div className="text-sm font-bold" style={{ color: NEON_GREEN }}>
            {appState.wallet.mph.toFixed(0)}
          </div>
          <div className="w-6 h-6 rounded-full bg-gray-700 overflow-hidden border border-[#ff00ff]">
            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${appState.profile.username}`} alt="Avatar" />
          </div>
        </button>
      </div>
    </header>
  );
};
