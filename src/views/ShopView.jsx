
import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { SubHeader } from '../components/SubHeader';

export const ShopView = () => {
  const { appState, setAppState, addTransaction, addNotification, setCurrentView } = useGame();

  const themes = [
    { id: 'default', name: 'Original Dark', cost: 0, color: 'bg-zinc-800', border: 'border-white/20' },
    { id: 'cyberpunk', name: 'Cyberpunk Neon', cost: 1000, color: 'bg-cyan-950', border: 'border-cyan-500' },
    { id: 'bloodmoon', name: 'Blood Moon', cost: 2500, color: 'bg-red-950', border: 'border-red-600' },
    { id: 'gold', name: 'Ouro Puro', cost: 5000, color: 'bg-amber-900', border: 'border-amber-400' }
  ];

  const handleBuyOrEquip = (theme) => {
    const isOwned = appState.inventory.themes.includes(theme.id);
    
    if (isOwned) {
      setAppState(prev => ({ ...prev, activeTheme: theme.id }));
      addNotification(`Tema ${theme.name} equipado com sucesso!`, 'SYSTEM');
    } else {
      if (appState.wallet.mph < theme.cost) {
        return alert('Saldo MPH insuficiente para comprar este tema.');
      }
      if (window.confirm(`Desejas comprar o tema ${theme.name} por ${theme.cost} MPH?`)) {
        addTransaction('SHOP_PURCHASE', -theme.cost, 'MPH');
        setAppState(prev => ({
          ...prev,
          inventory: { ...prev.inventory, themes: [...prev.inventory.themes, theme.id] },
          activeTheme: theme.id
        }));
        addNotification(`Compraste o tema ${theme.name}!`, 'SYSTEM');
      }
    }
  };

  return (
    <div className="mt-4 animate-in fade-in pb-10 space-y-4">
      <SubHeader title="Loja de Skins" onBack={() => setCurrentView('home')} />
      <p className="text-xs text-gray-400 px-1 mb-4">Personaliza o teu tabuleiro de jogo comprando novos temas com MPH.</p>
      
      <div className="space-y-3">
        {themes.map(theme => {
           const isOwned = appState.inventory.themes.includes(theme.id);
           const isActive = appState.activeTheme === theme.id;
           
           return (
             <div key={theme.id} className={`bg-[#18181b] p-4 rounded-2xl border transition-all ${isActive ? 'border-[#39ff14] shadow-[0_0_15px_rgba(57,255,20,0.15)]' : 'border-white/5'}`}>
               <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-3">
                     <div className={`w-8 h-8 rounded-lg border-2 ${theme.color} ${theme.border}`} />
                     <div>
                       <h3 className="text-sm font-bold text-white">{theme.name}</h3>
                       {!isOwned ? (
                          <span className="text-[10px] font-bold text-yellow-400">{theme.cost} MPH</span>
                       ) : (
                          <span className="text-[10px] font-bold text-gray-400">Adquirido</span>
                       )}
                     </div>
                  </div>
                  {isActive && <CheckCircle2 size={20} className="text-[#39ff14]" />}
               </div>
               <button 
                 onClick={() => handleBuyOrEquip(theme)}
                 disabled={isActive}
                 className={`w-full py-2.5 rounded-xl text-xs font-bold transition-colors ${isActive ? 'bg-black/40 text-gray-600 cursor-not-allowed' : isOwned ? 'bg-[#27272a] text-white hover:bg-[#3f3f46]' : 'bg-purple-600 text-white hover:bg-purple-500'}`}
               >
                 {isActive ? 'EQUIPADO' : isOwned ? 'EQUIPAR TEMA' : 'COMPRAR TEMA'}
               </button>
             </div>
           )
        })}
      </div>
    </div>
  );
};
