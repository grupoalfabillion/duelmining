
import React from 'react';
import { useGame } from '../context/GameContext';
import { SubHeader } from '../components/SubHeader';
import { NEON_PINK, NEON_GREEN } from '../constants';

export const NotificationsView = () => {
  const { appState, setAppState, unreadNotificationsCount, setCurrentView } = useGame();

  const handleMarkAllRead = () => {
    setAppState(prev => ({
      ...prev,
      notifications: prev.notifications.map(n => ({ ...n, read: true }))
    }));
  };

  return (
    <div className="mt-4 animate-in fade-in pb-10 space-y-4">
      <div className="flex justify-between items-center mb-6">
        <SubHeader title="Notificações" onBack={() => setCurrentView('menu')} />
        {unreadNotificationsCount > 0 && (
          <button onClick={handleMarkAllRead} className="text-[10px] text-gray-400 hover:text-white mb-6">
            Marcar todas como lidas
          </button>
        )}
      </div>

      <div className="space-y-2">
        {appState.notifications.length === 0 ? (
          <div className="text-center text-gray-500 text-sm py-10">Nenhuma notificação encontrada.</div>
        ) : (
          appState.notifications.map(notif => (
            <div key={notif.id} className={`p-4 rounded-2xl border transition-colors ${notif.read ? 'bg-[#18181b] border-white/5' : 'bg-[#27272a] border-white/10'}`}>
              <div className="flex justify-between items-start mb-1">
                <span className="text-[10px] font-bold uppercase" style={{color: notif.type === 'GAME' ? NEON_PINK : NEON_GREEN}}>
                  {notif.type}
                </span>
                <span className="text-[10px] text-gray-500">{new Date(notif.date).toLocaleDateString()}</span>
              </div>
              <p className={`text-sm ${notif.read ? 'text-gray-400' : 'text-white'}`}>{notif.text}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
