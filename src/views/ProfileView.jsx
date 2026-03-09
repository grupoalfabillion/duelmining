
import React from 'react';
import { Zap, Shield, Trophy, Star, Medal } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { SubHeader } from '../components/SubHeader';

export const ProfileView = () => {
  const { appState, setCurrentView } = useGame();
  const currentLevel = Math.floor(Math.sqrt((appState.stats.xp || 0) / 100)) + 1;
  const xpForNextLevel = Math.pow(currentLevel, 2) * 100;
  const xpForCurrentLevel = Math.pow(currentLevel - 1, 2) * 100;
  const progressPercent = ((appState.stats.xp - xpForCurrentLevel) / (xpForNextLevel - xpForCurrentLevel)) * 100;

  const badges = [
    { id: 'first_win', name: 'Primeira Gota', desc: 'Ganha 1 partida Solo', unlocked: appState.stats.soloWins >= 1, icon: <Zap size={16}/> },
    { id: 'pvp_rookie', name: 'Gladiador', desc: 'Joga 5 partidas PVP', unlocked: (appState.stats.pvpWins + appState.stats.pvpLosses) >= 5, icon: <Shield size={16}/> },
    { id: 'wealthy', name: 'Baleia', desc: 'Acumula 5000 MPH', unlocked: appState.wallet.mph >= 5000, icon: <Trophy size={16}/> },
    { id: 'veteran', name: 'Veterano', desc: 'Atinge Nível 5', unlocked: currentLevel >= 5, icon: <Star size={16}/> },
  ];

  return (
    <div className="mt-4 animate-in fade-in pb-10 space-y-4">
      <SubHeader title="O Meu Perfil" onBack={() => setCurrentView('home')} />
      
      <div className="bg-[#18181b] border border-white/5 rounded-3xl p-6 text-center relative overflow-hidden shadow-lg shadow-purple-500/10">
         <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-purple-600/20 to-transparent" />
         <div className="w-24 h-24 mx-auto rounded-full bg-gray-700 overflow-hidden border-4 border-[#ff00ff] relative z-10 mb-3 shadow-[0_0_15px_rgba(255,0,255,0.4)]">
            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${appState.profile.username}`} alt="Avatar" className="w-full h-full" />
         </div>
         <h2 className="text-2xl font-bold text-white mb-1 relative z-10">{appState.profile.username}</h2>
         <p className="text-xs text-gray-400 mb-6 relative z-10">Membro desde Fase MVP</p>

         <div className="bg-black/40 rounded-2xl p-4 border border-white/5 relative z-10">
            <div className="flex justify-between items-center mb-2">
               <span className="text-xs font-bold text-yellow-400">Nível {currentLevel}</span>
               <span className="text--[10px] text-gray-500">{appState.stats.xp} / {xpForNextLevel} XP</span>
            </div>
            <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
               <div className="h-full bg-yellow-400 transition-all duration-1000" style={{ width: `${progressPercent}%`, boxShadow: '0 0 10px rgba(250, 204, 21, 0.5)' }} />
            </div>
         </div>
      </div>

      <h3 className="text-sm font-bold text-gray-300 px-1 mt-6 mb-2 flex items-center gap-2"><Medal size={16} className="text-purple-400"/> Conquistas</h3>
      <div className="grid grid-cols-2 gap-3">
         {badges.map(b => (
            <div key={b.id} className={`p-4 rounded-2xl border flex flex-col items-center text-center transition-all ${b.unlocked ? 'bg-[#27272a] border-[#39ff14]/50 shadow-[0_0_10px_rgba(57,255,20,0.1)]' : 'bg-[#18181b] border-white/5 opacity-50 grayscale'}`}>
               <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${b.unlocked ? 'bg-[#39ff14]/20 text-[#39ff14]' : 'bg-gray-800 text-gray-500'}`}>
                  {b.icon}
               </div>
               <div className="text-xs font-bold text-white mb-1">{b.name}</div>
               <div className="text-[9px] text-gray-400">{b.desc}</div>
            </div>
         ))}
      </div>
    </div>
  );
};
