
import React from 'react';
import { Target } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { SubHeader } from '../components/SubHeader';

export const QuestsView = () => {
  const { appState, setAppState, addTransaction, addNotification, setCurrentView } = useGame();

  const handleClaim = (quest) => {
     if (quest.progress >= quest.target && !quest.claimed) {
        addTransaction('QUEST_REWARD', quest.reward, 'MPH');
        setAppState(prev => ({
           ...prev,
           quests: prev.quests.map(q => q.id === quest.id ? { ...q, claimed: true } : q)
        }));
        addNotification(`Recompensa de Missão: +${quest.reward} MPH!`, 'SYSTEM');
     }
  };

  return (
    <div className="mt-4 animate-in fade-in pb-10 space-y-4">
      <SubHeader title="Missões Diárias" onBack={() => setCurrentView('home')} />
      <p className="text-xs text-gray-400 px-1 mb-4">Completa desafios a jogar para ganhares MPH extra todos os dias!</p>

      <div className="space-y-3">
         {appState.quests.map(q => {
            const isComplete = q.progress >= q.target;
            const percent = Math.min(100, (q.progress / q.target) * 100);
            return (
               <div key={q.id} className={`bg-[#18181b] p-4 rounded-2xl border transition-all ${q.claimed ? 'border-white/5 opacity-60' : isComplete ? 'border-yellow-500/50 shadow-[0_0_15px_rgba(250,204,21,0.1)]' : 'border-white/5'}`}>
                  <div className="flex justify-between items-start mb-2">
                     <div className="flex items-center gap-2">
                        <Target size={16} className={isComplete && !q.claimed ? "text-yellow-400" : "text-gray-500"} />
                        <span className={`text-sm font-bold ${isComplete && !q.claimed ? 'text-white' : 'text-gray-300'}`}>{q.desc}</span>
                     </div>
                     <span className="text-xs font-bold text-yellow-400">+{q.reward} MPH</span>
                  </div>
                  
                  <div className="flex items-center gap-3 mb-3">
                     <div className="flex-1 h-2 bg-black/50 rounded-full overflow-hidden">
                        <div className={`h-full transition-all duration-500 ${isComplete ? 'bg-yellow-400' : 'bg-purple-500'}`} style={{ width: `${percent}%` }} />
                     </div>
                     <span className="text-[10px] font-bold text-gray-400 w-8 text-right">{q.progress}/{q.target}</span>
                  </div>

                  <button 
                     onClick={() => handleClaim(q)}
                     disabled={!isComplete || q.claimed}
                     className={`w-full py-2 rounded-xl text-xs font-bold transition-all ${q.claimed ? 'bg-black/20 text-gray-600' : isComplete ? 'bg-yellow-500 text-black shadow-lg shadow-yellow-500/20 active:scale-95' : 'bg-[#27272a] text-gray-500'}`}
                  >
                     {q.claimed ? 'RESGATADO' : isComplete ? 'RESGATAR RECOMPENSA' : 'EM PROGRESSO'}
                  </button>
               </div>
            )
         })}
      </div>
    </div>
  );
};
