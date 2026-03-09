
import React from 'react';
import { Home, Gamepad2, Wallet, Menu, Trophy } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { NEON_GREEN, NEON_PINK, PURPLE_PRIMARY } from '../constants';

export const BottomNav = () => {
  const { currentView, setCurrentView, activeGame } = useGame();

  const handleGameClick = () => {
    if (activeGame && activeGame.status === 'PLAYING') {
       // Retorna para o jogo ativo se estiver a decorrer
       if (activeGame.gameType === 'HASH') setCurrentView('game-hash');
       else setCurrentView(activeGame.mode === 'SOLO' ? 'game-solo' : 'game-pvp');
    } else {
       // Caso contrário vai para o lobby
       setCurrentView('lobby');
    }
  };

  const NavItem = ({ id, icon: Icon, label }) => {
    const isActive = currentView === id;
    
    return (
      <button 
        onClick={() => setCurrentView(id)}
        className="flex flex-col items-center justify-center w-full h-full relative group"
      >
        {isActive && <div className="absolute top-0 w-8 h-1 rounded-b-full transition-all" style={{ backgroundColor: NEON_GREEN, boxShadow: `0 0 8px ${NEON_GREEN}` }} />}
        <Icon size={24} className={`mt-1 transition-colors ${isActive ? 'text-white' : 'text-gray-500'}`} style={isActive ? { color: NEON_GREEN } : {}} />
        <span className={`text-[10px] mt-1 font-medium ${isActive ? 'text-white' : 'text-gray-500'}`}>{label}</span>
      </button>
    );
  };

  const isGameRoute = currentView === 'lobby' || currentView.startsWith('game-');

  return (
    <nav className="fixed bottom-0 left-0 w-full h-20 bg-[#18181b]/95 backdrop-blur-xl border-t border-white/10 flex items-center justify-center z-50 pb-safe">
      <div className="flex w-full max-w-md mx-auto h-full justify-between items-center px-2 relative">
        <NavItem id="home" icon={Home} label="Home" />
        <NavItem id="arcade" icon={Trophy} label="Arcade" />
        
        <div className="relative -top-6">
          <button 
            onClick={handleGameClick}
            className="flex items-center justify-center w-16 h-16 rounded-2xl shadow-lg border-2 transform rotate-45 transition-transform hover:scale-105 active:scale-95"
            style={{ 
              background: `linear-gradient(135deg, ${PURPLE_PRIMARY}, ${NEON_PINK})`, 
              borderColor: isGameRoute ? NEON_GREEN : 'rgba(255,255,255,0.2)', 
              boxShadow: isGameRoute ? `0 0 20px ${NEON_GREEN}60` : `0 0 15px rgba(236, 72, 153, 0.5)` 
            }}
          >
            <Gamepad2 className="text-white -rotate-45 drop-shadow-md" size={32} />
          </button>
        </div>

        <NavItem id="wallet" icon={Wallet} label="Carteira" />
        <NavItem id="menu" icon={Menu} label="Menu" />
      </div>
    </nav>
  );
};
