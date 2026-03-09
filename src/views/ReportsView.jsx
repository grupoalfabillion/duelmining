
import React, { useState } from 'react';
import { PieChart, BarChart } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { SubHeader } from '../components/SubHeader';
import { NEON_GREEN } from '../constants';

export const ReportsView = () => {
  const { appState, setCurrentView } = useGame();
  const [reportTab, setReportTab] = useState('stats');
  const totalJogos = appState.stats.soloWins + appState.stats.soloLosses + appState.stats.pvpWins + appState.stats.pvpLosses;
  const winRate = totalJogos > 0 ? ((appState.stats.soloWins + appState.stats.pvpWins) / totalJogos) * 100 : 0;

  return (
    <div className="mt-4 animate-in fade-in pb-10 space-y-4">
      <SubHeader title="Relatórios e Histórico" onBack={() => setCurrentView('menu')} />

      <div className="flex bg-black/40 p-1 rounded-xl mb-4 border border-white/5">
         <button className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors ${reportTab === 'stats' ? 'bg-[#27272a] text-[#39ff14]' : 'text-gray-500'}`} onClick={() => setReportTab('stats')}>Estatísticas</button>
         <button className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors ${reportTab === 'history' ? 'bg-[#27272a] text-[#39ff14]' : 'text-gray-500'}`} onClick={() => setReportTab('history')}>Últimas Partidas</button>
      </div>

      {reportTab === 'stats' && (
        <>
          <div className="bg-[#18181b] rounded-2xl p-5 border border-white/5 flex items-center gap-6">
             <div className="relative w-20 h-20 flex items-center justify-center rounded-full border-4" style={{borderColor: NEON_GREEN}}>
               <span className="text-xl font-bold">{winRate.toFixed(0)}%</span>
               <PieChart size={40} className="absolute opacity-10" />
             </div>
             <div>
               <h3 className="text-sm font-bold text-gray-300">Taxa de Vitória Global</h3>
               <p className="text-xs text-gray-500 mt-1">Baseado em {totalJogos} jogos efetuados.</p>
             </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
             <div className="bg-[#18181b] p-4 rounded-2xl border border-white/5">
                <h4 className="text-[10px] text-gray-400 uppercase tracking-wider mb-2">Desempenho Solo</h4>
                <div className="flex justify-between text-sm">
                  <span className="text-green-400">{appState.stats.soloWins} W</span>
                  <span className="text-gray-600">/</span>
                  <span className="text-red-400">{appState.stats.soloLosses} L</span>
                </div>
             </div>
             <div className="bg-[#18181b] p-4 rounded-2xl border border-white/5">
                <h4 className="text-[10px] text-gray-400 uppercase tracking-wider mb-2">Desempenho PVP</h4>
                <div className="flex justify-between text-sm">
                  <span className="text-green-400">{appState.stats.pvpWins} W</span>
                  <span className="text-gray-600">/</span>
                  <span className="text-red-400">{appState.stats.pvpLosses} L</span>
                </div>
             </div>
          </div>

          <div className="bg-[#18181b] rounded-2xl p-4 border border-white/5">
             <h4 className="text-[10px] text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
               <BarChart size={14} /> Histórico Financeiro Recente
             </h4>
             <div className="space-y-3">
               {appState.wallet.history.slice(0, 5).map(tx => (
                  <div key={tx.id} className="flex justify-between text-xs">
                     <span className="text-gray-400">{new Date(tx.date).toLocaleDateString()} - {tx.type}</span>
                     <span className={tx.amount > 0 ? "text-green-400" : "text-gray-400"}>
                       {tx.amount > 0 ? '+' : ''}{tx.amount.toFixed(0)} {tx.currency}
                     </span>
                  </div>
               ))}
             </div>
          </div>
        </>
      )}

      {reportTab === 'history' && (
        <div className="bg-[#18181b] rounded-2xl border border-white/5 overflow-hidden">
           {appState.matchHistory && appState.matchHistory.length > 0 ? appState.matchHistory.map(match => (
              <div key={match.id} className="p-4 border-b border-white/5 flex items-center justify-between">
                 <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${match.result === 'WIN' ? 'bg-[#39ff14]' : 'bg-red-500'}`} style={{boxShadow: `0 0 5px ${match.result === 'WIN' ? NEON_GREEN : 'red'}`}} />
                    <div>
                       <div className="text-xs font-bold text-white">{match.mode} {match.mode === 'PVP' ? `vs ${match.opponent}` : ''}</div>
                       <div className="text-[10px] text-gray-500">{new Date(match.date).toLocaleTimeString()} - Aposta: {match.bet}</div>
                    </div>
                 </div>
                 <div className={`text-xs font-bold ${match.result === 'WIN' ? 'text-[#39ff14]' : 'text-red-500'}`}>
                    {match.result === 'WIN' ? `+${match.prize?.toFixed(0)} MPH` : `-${match.bet} MPH`}
                 </div>
              </div>
           )) : (
              <div className="p-6 text-center text-xs text-gray-500">Ainda não tens histórico de partidas.</div>
           )}
        </div>
      )}
    </div>
  );
};
