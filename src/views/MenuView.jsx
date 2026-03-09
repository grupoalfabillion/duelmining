
import React from 'react';
import { Users, Award, List, Bell, Settings, Headphones, ChevronRight, Copy } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { MenuItem } from '../components/MenuItem';

export const MenuView = () => {
  const { appState, setCurrentView, unreadNotificationsCount } = useGame();

  return (
    <div className="space-y-6 mt-4 animate-in fade-in pb-10">
      
      <div className="flex items-center gap-4 bg-[#18181b] p-4 rounded-2xl border border-white/5 relative overflow-hidden cursor-pointer active:scale-95 transition-transform" onClick={() => setCurrentView('profile')}>
        <div className="w-14 h-14 rounded-full bg-gray-700 border-2 border-[#ff00ff] overflow-hidden">
           <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${appState.profile.username}`} alt="Avatar" className="w-full h-full" />
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-bold text-white">{appState.profile.username}</h2>
          <span className="text-xs text-gray-400">Ver Perfil e Conquistas</span>
        </div>
        <ChevronRight size={20} className="text-gray-500" />
      </div>

      <div className="bg-[#18181b] rounded-2xl border border-white/5 overflow-hidden">
        <MenuItem icon={Users} label="A Minha Equipa (Rede)" color="text-blue-400" onClick={() => setCurrentView('team')} />
        <MenuItem icon={Award} label="Ranking Global" color="text-yellow-500" onClick={() => setCurrentView('ranking')} />
        <MenuItem icon={List} label="Relatórios e Histórico" color="text-yellow-400" onClick={() => setCurrentView('reports')} />
        <MenuItem icon={Bell} label={`Notificações ${unreadNotificationsCount > 0 ? `(${unreadNotificationsCount})` : ''}`} color="text-pink-400" onClick={() => setCurrentView('notifications')} />
        <MenuItem icon={Settings} label="Configurações" color="text-gray-300" onClick={() => setCurrentView('settings')} />
        <MenuItem icon={Headphones} label="Suporte Online" color="text-teal-400" onClick={() => setCurrentView('support')} />
      </div>

      <div className="bg-[#18181b] rounded-2xl p-4 border border-white/5">
        <h3 className="text-xs font-bold text-gray-400 mb-2 uppercase">Link de Convite</h3>
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-black/40 text-xs text-gray-300 p-3 rounded-xl border border-white/5 truncate">
            https://miningduel.com/ref/{appState.profile.username}
          </div>
          <button onClick={() => alert("Link copiado!")} className="p-3 bg-[#27272a] rounded-xl hover:bg-white/10 transition-colors">
            <Copy size={16} className="text-white" />
          </button>
        </div>
      </div>

      <button 
        onClick={() => {
          if(window.confirm("Desejas apagar todos os dados e regressar a conta?")) {
            localStorage.removeItem('mining-duel-db');
            window.location.reload();
          }
        }}
        className="w-full py-4 text-sm font-bold text-red-500 bg-red-500/10 rounded-2xl border border-red-500/20 hover:bg-red-500/20 transition-colors"
      >
        RESETAR CONTA
      </button>

    </div>
  );
};
