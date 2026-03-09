
import React from 'react';
import { TopBar } from './components/TopBar';
import { BottomNav } from './components/BottomNav';
import { HomeView } from './views/HomeView';
import { ProfileView } from './views/ProfileView';
import { LobbyView } from './views/LobbyView';
import { GameBoard } from './views/GameBoard';
import { WalletView } from './views/WalletView';
import { ForumView } from './views/ForumView';
import { MenuView } from './views/MenuView';
import { TournamentView } from './views/TournamentView';
import { CloudMiningView } from './views/CloudMiningView';
import { QuestsView } from './views/QuestsView';
import { ShopView } from './views/ShopView';
import { TeamView } from './views/TeamView';
import { RankingView } from './views/RankingView';
import { ReportsView } from './views/ReportsView';
import { NotificationsView } from './views/NotificationsView';
import { SettingsView } from './views/SettingsView';
import { SupportView } from './views/SupportView';
import { HashHarvestGame } from './views/HashHarvestGame';
import { ArcadeView } from './views/ArcadeView';
import { useGame, GameProvider } from './context/GameContext';
import { GAME_FEE_PERCENT } from './constants';

const MainContent = () => {
  const { currentView, activeGame, setAppState, addTransaction, addNotification, addMatchHistory, updateQuestProgress, setCurrentView } = useGame();

  const handleHashGameOver = (score) => {
    try {
        // Lógica de Fim de Jogo para Hash Harvest
        const bet = activeGame?.bet || 0;
        let prize = 0;
        let result = 'LOSS';

        if (score.player > score.bot) {
            result = 'WIN';
            prize = bet * 2 * (1 - GAME_FEE_PERCENT);
            addTransaction('WIN_PVP', prize, 'MPH');
            setAppState(prev => ({ ...prev, stats: { ...prev.stats, pvpWins: prev.stats.pvpWins + 1, xp: (prev.stats.xp || 0) + 150 }}));
            addNotification(`Vitória em Hash Harvest! Ganhaste ${prize.toFixed(2)} MPH e 150 XP.`, 'GAME');
            addMatchHistory('PVP', 'WIN', bet, prize, activeGame?.opponent?.username);
            updateQuestProgress('WIN_PVP', 1);
        } else if (score.player < score.bot) {
            setAppState(prev => ({ ...prev, stats: { ...prev.stats, pvpLosses: prev.stats.pvpLosses + 1, xp: (prev.stats.xp || 0) + 20 }}));
            addNotification(`Derrota em Hash Harvest. Perdeste ${bet.toFixed(2)} MPH.`, 'GAME');
            addMatchHistory('PVP', 'LOSS', bet, 0, activeGame?.opponent?.username);
        } else {
            // Empate (Devolve aposta - taxa)
            result = 'DRAW';
            prize = bet * (1 - GAME_FEE_PERCENT); 
            addTransaction('REFUND', prize, 'MPH');
            addNotification(`Empate! Recebeste ${prize.toFixed(2)} MPH de volta.`, 'GAME');
            addMatchHistory('PVP', 'DRAW', bet, prize, activeGame?.opponent?.username);
        }
        
        setActiveGame(prev => ({ ...prev, status: 'FINISHED' }));
        setCurrentView('lobby');
    } catch (error) {
        console.error("Erro ao finalizar jogo:", error);
        setActiveGame(null);
        setCurrentView('lobby');
    }
  };

  return (
    <div className="bg-[#09090b] text-white min-h-screen pt-16 pb-20 font-sans selection:bg-[#39ff14]/30">
      <TopBar />
      
      <main className="p-4 max-w-md mx-auto min-h-[calc(100vh-144px)]">
        {currentView === 'home' && <HomeView />}
        {currentView === 'profile' && <ProfileView />}
        {currentView === 'lobby' && <LobbyView />}
        {currentView === 'arcade' && <ArcadeView />}
        {currentView === 'game-solo' && <GameBoard mode="SOLO" />}
        {currentView === 'game-pvp' && <GameBoard mode="PVP" />}
        {currentView === 'game-hash' && activeGame && (
            <HashHarvestGame 
                betAmount={activeGame.bet}
                playerChar={activeGame.playerChar}
                botChar={activeGame.opponent?.avatarId}
                difficulty="medium"
                onGameOver={handleHashGameOver}
            />
        )}
        {currentView === 'wallet' && <WalletView />}
        {currentView === 'forum' && <ForumView />}
        {currentView === 'menu' && <MenuView />}
        
        {currentView === 'tournament' && <TournamentView />}
        {currentView === 'mining' && <CloudMiningView />}
        {currentView === 'quests' && <QuestsView />}
        {currentView === 'shop' && <ShopView />}
        {currentView === 'team' && <TeamView />}
        {currentView === 'ranking' && <RankingView />}
        {currentView === 'reports' && <ReportsView />}
        {currentView === 'notifications' && <NotificationsView />}
        {currentView === 'settings' && <SettingsView />}
        {currentView === 'support' && <SupportView />}
      </main>

      <BottomNav />

      <style dangerouslySetInnerHTML={{__html: `
        .font-gaming { font-family: 'Inter', sans-serif; }
        .pb-safe { padding-bottom: env(safe-area-inset-bottom); }
        .animate-in { animation: fadeIn 0.3s ease-out forwards; }
        .slide-in-from-bottom-8 { animation: slideIn 0.3s ease-out forwards; }
        .slide-in-from-top-2 { animation: slideInTop 0.2s ease-out forwards; }
        .zoom-in-95 { animation: zoomIn 0.2s ease-out forwards; }
        
        .animate-shake {
          animation: shake 0.4s cubic-bezier(.36,.07,.19,.97) both;
        }

        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideIn { from { transform: translateY(2rem); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes slideInTop { from { transform: translateY(-0.5rem); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes zoomIn { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        @keyframes shake {
          10%, 90% { transform: translate3d(-2px, 0, 0); }
          20%, 80% { transform: translate3d(4px, 0, 0); }
          30%, 50%, 70% { transform: translate3d(-8px, 0, 0); }
          40%, 60% { transform: translate3d(8px, 0, 0); }
        }
      `}} />
    </div>
  );
};

export default function App() {
  return (
    <GameProvider>
      <MainContent />
    </GameProvider>
  );
}
