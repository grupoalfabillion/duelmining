import React, { useState, useEffect } from 'react';
import { RefreshCw, Users, Zap, Shield, Trophy, Timer, CheckCircle2, AlertTriangle, Play, Share2, Copy, Lock, Unlock, MessageSquare, Plus } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { useGameAudio } from '../hooks/useGameAudio';
import { generateBoard } from '../utils';
import { BOTS, GAME_FEE_PERCENT, NEON_PINK, NEON_GREEN, PURPLE_PRIMARY } from '../constants';

export const LobbyView = () => {
  const { appState, setAppState, setActiveGame, setCurrentView, addTransaction, addNotification } = useGame();
  const { triggerEffect } = useGameAudio();
  
  const [mode, setMode] = useState('PVP'); 
  const [bet, setBet] = useState(100);
  const [customBet, setCustomBet] = useState('');
  const [isMatching, setIsMatching] = useState(false);
  const [matchFound, setMatchFound] = useState(false);
  const [waitingForOpponent, setWaitingForOpponent] = useState(false);
  const [roomCode, setRoomCode] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  
  const [soloDifficulty, setSoloDifficulty] = useState('MEDIUM');
  const [selectedChar, setSelectedChar] = useState(1);
  const [selectedGame, setSelectedGame] = useState('MINES'); 

  const soloConfigs = {
    EASY: { mines: 10, mult: 1.5, name: 'Fácil' },
    MEDIUM: { mines: 15, mult: 2.0, name: 'Médio' },
    HARD: { mines: 20, mult: 3.0, name: 'Difícil' }
  };

  const CHARACTERS = Array.from({ length: 8 }, (_, i) => i + 1);

  const handleCustomBetChange = (e) => {
      const val = parseInt(e.target.value);
      setCustomBet(e.target.value);
      if (!isNaN(val) && val > 0) setBet(val);
  };

  const createRoom = () => {
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      setRoomCode(code);
      setWaitingForOpponent(true);
      addNotification(isPrivate ? "Sala Privada criada!" : "Sala adicionada ao Livro de Ofertas.", "SYSTEM");
  };

  const handleShare = () => {
      const text = `Vem jogar Duel Mining comigo! Sala: ${roomCode} | Aposta: ${bet} MPH`;
      navigator.clipboard.writeText(text);
      addNotification("Link copiado para a área de transferência!", "SYSTEM");
      triggerEffect('click');
  };

  const handlePostToForum = () => {
      const newPost = {
          id: Date.now(),
          title: isPrivate ? "Desafio Privado (Senha DM)" : `Duelo ${bet} MPH - ${selectedGame}`,
          author: appState.profile.username,
          avatarSeed: "Miner",
          time: new Date().toISOString(),
          content: `Criei uma sala para jogar ${selectedGame === 'HASH' ? 'Hash Harvest' : 'Duel Mining'}. Aposta: ${bet} MPH. Código: ${roomCode}. Quem encara?`,
          likes: 0,
          comments: [],
          category: "PVP"
      };
      
      setAppState(prev => ({
          ...prev,
          forum: [newPost, ...prev.forum]
      }));
      addNotification("Sala partilhada no Fórum!", "SYSTEM");
      triggerEffect('win');
  };

  const handleStart = () => {
    if (appState.wallet.mph < bet) {
      triggerEffect('defeat'); 
      alert("Saldo MPH insuficiente!");
      return;
    }
    
    triggerEffect('click');

    if (mode === 'PVP') {
       if (isPrivate) {
           createRoom();
           return;
       }

       setIsMatching(true);
       
       // Simulate matching delay
       setTimeout(() => {
          // Force match found for public games
          // Logic: High bets or random chance -> No match found -> Open Book
          // const randomChance = Math.random();
          // If bet is high (>1000) or random 30% chance -> No match immediately
          // if (bet > 1000 || randomChance > 0.7) {
          //    setIsMatching(false);
          //    createRoom();
          // } else {
              // Match Found Logic
              setMatchFound(true);
              triggerEffect('win'); 
              
              setTimeout(() => {
                setIsMatching(false);
                setMatchFound(false);
                
                const opponent = BOTS[Math.floor(Math.random() * BOTS.length)];
                const opponentChar = Math.floor(Math.random() * 8) + 1;
    
                addTransaction(`BET_PVP`, -bet, 'MPH');
                
                const gameConfig = selectedGame === 'HASH' ? {
                    mode: 'PVP',
                    gameType: 'HASH',
                    bet,
                    status: 'PLAYING',
                    isBot: true,
                    opponent: { ...opponent, avatarId: opponentChar },
                    playerChar: selectedChar
                } : {
                    mode: 'PVP',
                    gameType: 'MINES',
                    bet,
                    status: 'PLAYING',
                    rows: 8, cols: 8, mines: 15,
                    board: generateBoard(8, 8, 15),
                    turn: 0, 
                    scores: [0, 0],
                    isBot: true,
                    opponent: { ...opponent, avatarId: opponentChar },
                    playerChar: selectedChar
                };

                setActiveGame(gameConfig);
                setCurrentView(selectedGame === 'HASH' ? `game-hash` : `game-pvp`);
              }, 1500); 
          // }
       }, 3000); 
    } else {
       // Solo Mode Logic (Unchanged)
       const config = soloConfigs[soloDifficulty];
       addTransaction(`BET_SOLO`, -bet, 'MPH');
       setActiveGame({
          mode: 'SOLO',
          bet,
          status: 'PLAYING',
          rows: 8, cols: 8, mines: config.mines,
          mult: config.mult,
          board: generateBoard(8, 8, config.mines),
          turn: 0, 
          scores: [0, 0],
          timeLeft: 120
       });
       setCurrentView(`game-solo`);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in pb-20">
      {/* Mode Toggle */}
      <div className="flex justify-center p-1 bg-[#18181b] rounded-xl border border-white/10 mt-4">
        <button 
          className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${mode === 'SOLO' ? 'bg-[#27272a] text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
          onClick={() => { triggerEffect('click'); setMode('SOLO'); }}
        >
          <Zap size={16} className={mode === 'SOLO' ? 'text-blue-400' : ''} />
          SOLO RUN
        </button>
        <button 
          className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${mode === 'PVP' ? 'bg-[#27272a] text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
          onClick={() => { triggerEffect('click'); setMode('PVP'); }}
        >
          <Users size={16} className={mode === 'PVP' ? 'text-pink-500' : ''} />
          BATTLE PVP
        </button>
      </div>

      {mode === 'PVP' ? (
        <div className="space-y-6">
          {/* Game Selection */}
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase mb-3 ml-1">Escolha o Jogo</h3>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => { triggerEffect('click'); setSelectedGame('MINES'); }}
                className={`relative p-4 rounded-2xl border transition-all overflow-hidden group ${selectedGame === 'MINES' ? 'border-purple-500 bg-purple-900/20' : 'border-white/10 bg-[#18181b]'}`}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <Shield className={`mb-2 ${selectedGame === 'MINES' ? 'text-purple-400' : 'text-gray-500'}`} size={24} />
                <div className="text-left">
                  <div className={`font-bold text-sm ${selectedGame === 'MINES' ? 'text-white' : 'text-gray-400'}`}>Duel Mining</div>
                  <div className="text-[10px] text-gray-500">Clássico</div>
                </div>
                {selectedGame === 'MINES' && <div className="absolute top-2 right-2 w-2 h-2 bg-purple-500 rounded-full shadow-[0_0_10px_#a855f7]" />}
              </button>

              <button 
                onClick={() => { triggerEffect('click'); setSelectedGame('HASH'); }}
                className={`relative p-4 rounded-2xl border transition-all overflow-hidden group ${selectedGame === 'HASH' ? 'border-yellow-500 bg-yellow-900/20' : 'border-white/10 bg-[#18181b]'}`}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute top-2 right-2 text-[10px] bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded border border-yellow-500/30">Novo</div>
                <Zap className={`mb-2 ${selectedGame === 'HASH' ? 'text-yellow-400' : 'text-gray-500'}`} size={24} />
                <div className="text-left">
                  <div className={`font-bold text-sm ${selectedGame === 'HASH' ? 'text-white' : 'text-gray-400'}`}>Hash Harvest</div>
                  <div className="text-[10px] text-gray-500">Arcade</div>
                </div>
                {selectedGame === 'HASH' && <div className="absolute top-2 right-2 w-2 h-2 bg-yellow-500 rounded-full shadow-[0_0_10px_#eab308]" />}
              </button>
            </div>
          </div>

          {/* Character Selection */}
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase mb-3 ml-1">Escolha seu Personagem</h3>
            <div className="grid grid-cols-4 gap-2">
              {CHARACTERS.map((id) => (
                <button
                  key={id}
                  onClick={() => { triggerEffect('click'); setSelectedChar(id); }}
                  className={`relative aspect-square rounded-xl border-2 transition-all overflow-hidden ${selectedChar === id ? 'border-green-500 bg-green-500/10 shadow-[0_0_15px_rgba(34,197,94,0.3)] scale-105 z-10' : 'border-white/5 bg-[#18181b] hover:border-white/20'}`}
                >
                  <img src={`/assets/persona/mp_p${id}.svg`} alt={`Char ${id}`} className="w-full h-full object-cover p-1" />
                  {selectedChar === id && (
                    <div className="absolute inset-0 ring-2 ring-inset ring-green-500/50 rounded-xl" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Bet Selection */}
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase mb-3 ml-1">Valor da Aposta (MPH)</h3>
            <div className="grid grid-cols-3 gap-2">
              {[100, 500, 1000].map(val => (
                <button 
                  key={val}
                  onClick={() => { triggerEffect('click'); setBet(val); setCustomBet(''); }}
                  className={`py-3 rounded-xl text-sm font-bold border transition-all ${bet === val && !customBet ? 'bg-pink-600 border-pink-500 text-white shadow-[0_0_15px_rgba(236,72,153,0.4)]' : 'bg-[#18181b] text-gray-400 border-white/10 hover:border-pink-500/50'}`}
                >
                  {val}
                </button>
              ))}
            </div>
            
            <div className="mt-2 flex items-center bg-[#18181b] border border-white/10 rounded-xl px-4 py-2 focus-within:border-pink-500 transition-colors">
                 <span className="text-xs font-bold text-gray-500 mr-2">OUTRO:</span>
                 <input 
                    type="number" 
                    placeholder="0" 
                    value={customBet}
                    onChange={handleCustomBetChange}
                    className="bg-transparent border-none outline-none text-white font-bold w-full text-sm"
                 />
                 <span className="text-xs font-bold text-pink-500">MPH</span>
            </div>

            <p className="text-[10px] text-gray-500 mt-2 text-center">
              Taxa do Sistema: 15%. Vencedor leva {(bet * 2 * 0.85).toFixed(0)} MPH.
            </p>
          </div>

          <button 
             onClick={() => setIsPrivate(!isPrivate)}
             className={`w-full py-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${isPrivate ? 'bg-purple-900/20 border-purple-500 text-purple-400' : 'bg-[#18181b] border-white/10 text-gray-500'}`}
          >
             {isPrivate ? <Lock size={16} /> : <Unlock size={16} />}
             <span className="text-xs font-bold">{isPrivate ? 'SALA PRIVADA (COM SENHA)' : 'SALA PÚBLICA (MATCHMAKING)'}</span>
          </button>

          {/* Action Button */}
          <button 
            onClick={handleStart}
            disabled={isMatching}
            className="w-full py-4 rounded-xl font-black text-base tracking-wider transition-all active:scale-95 flex justify-center items-center gap-2 relative overflow-hidden group"
            style={{ 
              background: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)',
              boxShadow: isMatching ? 'none' : '0 0 30px rgba(236, 72, 153, 0.4)'
            }}
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
            {isMatching ? (
               matchFound ? (
                 <><CheckCircle2 className="animate-bounce" /> ADVERSÁRIO ENCONTRADO!</>
               ) : (
                 <><RefreshCw className="animate-spin" /> PROCURANDO OPONENTE...</>
               )
            ) : (
               <>CRIAR SALA DE APOSTA</>
            )}
          </button>
        </div>
      ) : (
        // SOLO MODE UI (Refined)
        <div className="space-y-6">
          <div className="bg-[#18181b] border border-white/5 rounded-2xl p-6 relative overflow-hidden">
             <div className="absolute top-0 left-0 w-1 h-full bg-blue-500" />
             <div className="flex justify-between items-start mb-4">
               <div>
                 <h2 className="text-lg font-bold text-white">Missão Solo</h2>
                 <p className="text-xs text-gray-400">Limpe o campo minado sem erros.</p>
               </div>
               <Trophy className="text-blue-500" size={24} />
             </div>

             <div className="space-y-4">
                <div>
                  <label className="text-[10px] text-gray-500 font-bold uppercase mb-2 block">Dificuldade</label>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(soloConfigs).map(([key, config]) => (
                      <button 
                        key={key}
                        onClick={() => { triggerEffect('click'); setSoloDifficulty(key); }}
                        className={`py-2 rounded-lg text-xs font-bold border transition-all ${soloDifficulty === key ? 'bg-blue-600/20 border-blue-500 text-white' : 'bg-black/20 border-white/5 text-gray-500'}`}
                      >
                        {config.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-gray-500 font-bold uppercase mb-2 block">Aposta</label>
                  <div className="flex gap-2">
                    {[10, 50, 100].map(val => (
                      <button 
                        key={val}
                        onClick={() => { triggerEffect('click'); setBet(val); }}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold border transition-colors ${bet === val ? 'bg-blue-600 text-white border-blue-500' : 'bg-black/20 text-gray-400 border-white/5'}`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>
             </div>

             <div className="mt-6 pt-4 border-t border-white/5 flex justify-between items-center">
               <span className="text-xs text-gray-400">Prêmio:</span>
               <span className="text-lg font-bold text-blue-400">{(bet * soloConfigs[soloDifficulty].mult).toFixed(0)} MPH</span>
             </div>
          </div>

          <button 
            onClick={handleStart}
            className="w-full py-4 rounded-xl font-bold text-sm tracking-wide bg-blue-600 hover:bg-blue-500 transition-colors shadow-lg shadow-blue-600/20 active:scale-95 flex items-center justify-center gap-2"
          >
            <Play size={18} fill="currentColor" />
            INICIAR MISSÃO
          </button>
        </div>
      )}

      {/* Waiting Room Overlay (Book) */}
      {waitingForOpponent && (
        <div className="fixed inset-0 z-50 bg-[#09090b]/95 backdrop-blur-md flex flex-col items-center justify-center animate-in fade-in duration-300 p-6">
           <div className="w-full max-w-sm bg-[#18181b] border border-white/10 rounded-3xl p-6 relative overflow-hidden shadow-2xl">
               <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-pink-500 to-purple-500" />
               
               <div className="flex justify-between items-center mb-6">
                   <h2 className="text-xl font-bold text-white flex items-center gap-2">
                       {isPrivate ? <Lock className="text-pink-500" size={20}/> : <RefreshCw className="text-green-500 animate-spin" size={20}/>}
                       {isPrivate ? 'Sala Privada' : 'Aguardando...'}
                   </h2>
                   <span className="text-xs font-mono bg-white/5 px-2 py-1 rounded text-gray-400 border border-white/5">#{roomCode}</span>
               </div>

               <div className="text-center mb-8">
                   <div className="w-24 h-24 rounded-full border-4 border-white/5 mx-auto mb-4 p-1 relative">
                       <img src={`/assets/persona/mp_p${selectedChar}.svg`} className="w-full h-full object-cover rounded-full opacity-50" />
                       <div className="absolute inset-0 flex items-center justify-center">
                           <div className="w-3 h-3 bg-pink-500 rounded-full animate-ping" />
                       </div>
                   </div>
                   <p className="text-gray-400 text-sm font-medium">Esperando adversário para aposta de</p>
                   <p className="text-4xl font-black text-white mt-2 tracking-tight">{bet} MPH</p>
               </div>

               <div className="space-y-3">
                   <button onClick={handleShare} className="w-full py-3 bg-white/5 hover:bg-white/10 rounded-xl flex items-center justify-center gap-2 text-sm font-bold transition-colors border border-white/5">
                       <Copy size={16} /> Copiar Código/Link
                   </button>
                   <button onClick={handlePostToForum} className="w-full py-3 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-500/30 rounded-xl flex items-center justify-center gap-2 text-sm font-bold transition-colors">
                       <MessageSquare size={16} /> Postar no Fórum
                   </button>
                   <button onClick={() => {
                       const text = `Entra na minha sala ${roomCode} no Duel Mining! Aposta: ${bet} MPH.`;
                       if (navigator.share) navigator.share({ title: 'Duel Mining', text, url: window.location.href });
                       else handleShare();
                   }} className="w-full py-3 bg-green-600/10 hover:bg-green-600/20 text-green-400 border border-green-500/30 rounded-xl flex items-center justify-center gap-2 text-sm font-bold transition-colors">
                       <Share2 size={16} /> Convidar Amigo
                   </button>
               </div>

               <button 
                 onClick={() => setWaitingForOpponent(false)}
                 className="mt-6 w-full text-xs text-red-500 hover:text-red-400 font-bold py-2 transition-colors"
               >
                 CANCELAR SALA
               </button>
           </div>
        </div>
      )}

      {/* Waiting Overlay */}
      {isMatching && !matchFound && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center animate-in fade-in duration-300">
           <div className="relative mb-8">
             <div className="w-24 h-24 rounded-full border-4 border-pink-500/30 flex items-center justify-center animate-[spin_3s_linear_infinite]">
               <div className="w-20 h-20 rounded-full border-4 border-t-pink-500 border-r-transparent border-b-purple-500 border-l-transparent animate-[spin_2s_linear_infinite_reverse]" />
             </div>
             <img 
               src={`/assets/persona/mp_p${selectedChar}.svg`} 
               alt="My Char" 
               className="absolute inset-0 w-16 h-16 m-auto object-cover animate-pulse" 
             />
           </div>
           
           <h2 className="text-2xl font-black text-white mb-2 tracking-widest uppercase">Aguardando</h2>
           <p className="text-pink-400 font-mono animate-pulse">PROCURANDO OPONENTE...</p>
           
           <div className="mt-8 p-4 bg-white/5 rounded-xl border border-white/10 max-w-xs w-full">
             <div className="flex justify-between text-xs text-gray-400 mb-2">
               <span>SUA APOSTA</span>
               <span className="text-white font-bold">{bet} MPH</span>
             </div>
             <div className="w-full bg-gray-800 h-1 rounded-full overflow-hidden">
               <div className="h-full bg-pink-500 w-1/3 animate-[loading_1s_ease-in-out_infinite]" />
             </div>
           </div>

           <button 
             onClick={() => { triggerEffect('click'); setIsMatching(false); }}
             className="mt-8 text-xs text-red-400 hover:text-red-300 underline"
           >
             CANCELAR E REEMBOLSAR
           </button>
        </div>
      )}
      
      {/* Match Found Overlay */}
      {matchFound && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center animate-in zoom-in-95 duration-300">
           <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-500 mb-12 italic tracking-tighter">VERSUS</h2>
           
           <div className="flex items-center gap-8">
             <div className="flex flex-col items-center gap-4 animate-in slide-in-from-left duration-500">
               <div className="w-24 h-24 rounded-xl border-2 border-green-500 bg-green-500/10 p-1 shadow-[0_0_20px_rgba(34,197,94,0.4)]">
                 <img src={`/assets/persona/mp_p${selectedChar}.svg`} className="w-full h-full object-cover" />
               </div>
               <span className="font-bold text-white">{appState.profile.username}</span>
             </div>

             <div className="w-1 h-20 bg-gray-800 rotate-12" />

             <div className="flex flex-col items-center gap-4 animate-in slide-in-from-right duration-500">
               <div className="w-24 h-24 rounded-xl border-2 border-red-500 bg-red-500/10 p-1 shadow-[0_0_20px_rgba(239,68,68,0.4)]">
                  <div className="w-full h-full bg-black/50 flex items-center justify-center">
                    <span className="text-2xl">?</span>
                  </div>
               </div>
               <span className="font-bold text-gray-400">...</span>
             </div>
           </div>
        </div>
      )}
    </div>
  );
};
