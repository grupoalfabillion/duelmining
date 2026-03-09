
import React from 'react';
import { UserPlus, CheckCircle2, DollarSign } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { SubHeader } from '../components/SubHeader';
import { NEON_GREEN, NEON_PINK } from '../constants';

export const TeamView = () => {
  const { appState, setCurrentView } = useGame();
  
  const levels = [
    { lvl: 1, percent: '20%', count: 4 },
    { lvl: 2, percent: '10%', count: 3 },
    { lvl: 3, percent: '5%', count: 2 },
    { lvl: 4, percent: '5%', count: 2 },
    { lvl: 5, percent: '5%', count: 1 },
    { lvl: 6, percent: '3%', count: 0 },
    { lvl: 7, percent: '2%', count: 0 },
  ];

  return (
    <div className="mt-4 animate-in fade-in pb-10 space-y-4">
      <SubHeader title="A Minha Equipa" onBack={() => setCurrentView('menu')} />
      
      <div className="grid grid-cols-3 gap-2">
         <div className="bg-[#18181b] p-3 rounded-2xl border border-white/5 text-center">
           <UserPlus size={18} className="mx-auto mb-1 text-blue-400" />
           <div className="text-[10px] text-gray-400 uppercase">Total</div>
           <div className="text-lg font-bold">{appState.team.total}</div>
         </div>
         <div className="bg-[#18181b] p-3 rounded-2xl border border-white/5 text-center">
           <CheckCircle2 size={18} className="mx-auto mb-1" style={{color: NEON_GREEN}} />
           <div className="text-[10px] text-gray-400 uppercase">Ativos</div>
           <div className="text-lg font-bold">{appState.team.active}</div>
         </div>
         <div className="bg-[#18181b] p-3 rounded-2xl border border-white/5 text-center">
           <DollarSign size={18} className="mx-auto mb-1" style={{color: NEON_PINK}} />
           <div className="text-[10px] text-gray-400 uppercase">Ganhos</div>
           <div className="text-lg font-bold">${appState.team.earnings}</div>
         </div>
      </div>

      <div className="bg-[#18181b] rounded-2xl border border-white/5 overflow-hidden">
        <div className="p-4 border-b border-white/5">
           <h3 className="text-sm font-bold">Níveis de Comissão</h3>
        </div>
        {levels.map((l, i) => (
           <div key={i} className="flex justify-between items-center p-4 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
              <div className="flex items-center gap-3">
                 <div className="w-8 h-8 rounded-full bg-black/50 flex items-center justify-center text-xs font-bold border border-white/10">L{l.lvl}</div>
                 <div>
                    <div className="text-sm font-medium">Nível {l.lvl}</div>
                    <div className="text-[10px] text-gray-500">{l.count} membros</div>
                 </div>
              </div>
              <div className="font-bold" style={{color: NEON_GREEN}}>{l.percent}</div>
           </div>
        ))}
      </div>
    </div>
  );
};
