
import React from 'react';
import { Crown, Timer, Gamepad2, Award } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { SubHeader } from '../components/SubHeader';

export const TournamentView = () => {
  const { appState, setCurrentView } = useGame();

  // Mock Leaderboard para o Torneio
  const tournamentLeaderboard = [
    { rank: 1, name: "Satoshi_Ghost", score: 8500, prize: "2500 MPH" },
    { rank: 2, name: "CryptoNinja", score: 8120, prize: "1500 MPH" },
    { rank: 3, name: appState.profile.username, score: appState.stats.xp * 2, prize: "1000 MPH", isMe: true },
    { rank: 4, name: "Miner_X", score: 6200, prize: "-" },
    { rank: 5, name: "Whale_Watcher", score: 5900, prize: "-" },
  ].sort((a, b) => b.score - a.score).map((item, index) => ({...item, rank: index + 1}));

  return (
    <div className="mt-4 animate-in fade-in pb-10 space-y-6">
      <SubHeader title="Taça Semanal" onBack={() => setCurrentView('home')} />
      
      {/* Banner do Torneio */}
      <div className="bg-gradient-to-br from-purple-900/60 to-[#18181b] border border-purple-500/50 rounded-3xl p-6 text-center relative overflow-hidden shadow-[0_0_20px_rgba(139,92,246,0.2)]">
        <Crown size={48} className="mx-auto mb-2 text-yellow-400" />
        <h2 className="text-2xl font-bold text-white mb-1">Prémio Global</h2>
        <div className="text-4xl font-bold text-[#39ff14] mb-4 tracking-wider">5.000 MPH</div>
        
        <div className="flex items-center justify-center gap-2 text-sm text-gray-300 bg-black/40 py-2 rounded-xl border border-white/10 w-max mx-auto px-4">
           <Timer size={16} className="text-pink-400" /> Termina em: <span className="font-bold text-white">2d 14h 32m</span>
        </div>
        
        <div className="absolute -left-10 -top-10 w-32 h-32 bg-purple-600/20 blur-3xl rounded-full" />
        <div className="absolute -right-10 -bottom-10 w-32 h-32 bg-pink-600/20 blur-3xl rounded-full" />
      </div>

      {/* Informação e Ação */}
      <div className="flex gap-3">
         <button onClick={() => setCurrentView('lobby')} className="flex-1 py-4 bg-[#39ff14] hover:bg-[#32e011] text-black font-bold rounded-2xl shadow-[0_0_15px_rgba(57,255,20,0.4)] transition-all active:scale-95 flex items-center justify-center gap-2">
            <Gamepad2 size={20} /> JOGAR AGORA
         </button>
      </div>

      {/* Tabela de Classificação do Torneio */}
      <div className="bg-[#18181b] rounded-2xl border border-white/5 overflow-hidden">
         <div className="p-4 border-b border-white/5 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2"><Award size={16} className="text-yellow-400"/> Tabela Atual</h3>
         </div>
         {tournamentLeaderboard.map((user) => (
            <div key={user.name} className={`flex items-center justify-between p-4 border-b border-white/5 last:border-0 ${user.isMe ? 'bg-[#27272a] border-l-4 border-l-[#39ff14]' : ''}`}>
               <div className="flex items-center gap-4">
                  <div className={`w-6 font-bold text-center ${user.rank === 1 ? 'text-yellow-400 text-lg' : user.rank === 2 ? 'text-gray-300' : user.rank === 3 ? 'text-amber-600' : 'text-gray-500'}`}>
                     {user.rank}º
                  </div>
                  <div>
                     <div className={`text-sm font-bold ${user.isMe ? 'text-[#39ff14]' : 'text-white'}`}>{user.name} {user.isMe && '(Tu)'}</div>
                     <div className="text-[10px] text-gray-500">{user.score} Pontos do Torneio</div>
                  </div>
               </div>
               <div className="text-right">
                  <div className="text-xs font-bold text-purple-400">{user.prize}</div>
               </div>
            </div>
         ))}
      </div>
    </div>
  );
};
