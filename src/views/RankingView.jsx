
import React from 'react';
import { Award } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { SubHeader } from '../components/SubHeader';

export const RankingView = () => {
  const { setCurrentView } = useGame();

  const rankingData = [
    { rank: 1, name: "Satoshi_Ghost", wins: 142, xp: 12500 },
    { rank: 2, name: "CryptoNinja", wins: 120, xp: 11200 },
    { rank: 3, name: "Miner_X", wins: 98, xp: 9800 },
    { rank: 4, name: "Whale_Watcher", wins: 85, xp: 8500 },
    { rank: 5, name: "Blockchain_Bob", wins: 72, xp: 7200 },
  ];

  return (
    <div className="mt-4 animate-in fade-in pb-10 space-y-4">
      <SubHeader title="Ranking Global" onBack={() => setCurrentView('menu')} />
      
      <div className="bg-[#18181b] rounded-2xl border border-white/5 overflow-hidden">
         <div className="p-4 border-b border-white/5 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2"><Award size={16} className="text-yellow-400"/> Top Jogadores</h3>
         </div>
         {rankingData.map((user) => (
            <div key={user.rank} className="flex items-center justify-between p-4 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
               <div className="flex items-center gap-4">
                  <div className={`w-6 font-bold text-center ${user.rank === 1 ? 'text-yellow-400 text-lg' : user.rank === 2 ? 'text-gray-300' : user.rank === 3 ? 'text-amber-600' : 'text-gray-500'}`}>
                     {user.rank}º
                  </div>
                  <div>
                     <div className="text-sm font-bold text-white">{user.name}</div>
                     <div className="text-[10px] text-gray-500">{user.xp} XP</div>
                  </div>
               </div>
               <div className="text-right">
                  <div className="text-xs font-bold text-green-400">{user.wins} Vitórias</div>
               </div>
            </div>
         ))}
      </div>
    </div>
  );
};
