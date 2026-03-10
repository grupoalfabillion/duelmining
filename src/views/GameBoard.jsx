
import React, { useState, useEffect } from 'react';
import { Zap, Flag, Bomb, Trophy, XCircle, LogOut, Clock, Shield } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { useGameAudio } from '../hooks/useGameAudio';
import { NEON_GREEN, NEON_PINK, GAME_FEE_PERCENT } from '../constants';

export const GameBoard = ({ mode }) => {
  const { activeGame, setActiveGame, setAppState, addNotification, addMatchHistory, updateQuestProgress, setCurrentView, appState } = useGame();
  const { triggerEffect, playMusic, stopMusic } = useGameAudio();
  
  if (!activeGame) return null;

  const { board, status, turn, scores, cols, rows, bet, mines, timeLeft } = activeGame;
  const [isFlagMode, setIsFlagMode] = useState(false);

  // Iniciar música de batalha ao entrar no jogo
  useEffect(() => {
    if (status === 'PLAYING') {
       playMusic();
    } else {
       stopMusic();
    }
    return () => stopMusic();
  }, [status, playMusic, stopMusic]);

  useEffect(() => {
    let timer;
    if (status === 'PLAYING' && mode === 'PVP' && activeGame.isBot && turn === 1) {
       timer = setTimeout(() => {
          const hiddenCells = board.filter(c => c.state === 'hidden');
          if (hiddenCells.length > 0) {
              const randomCell = hiddenCells[Math.floor(Math.random() * hiddenCells.length)];
              handleCellClick(randomCell.id, true);
          }
       }, 1200);
    }
    return () => clearTimeout(timer);
  }, [status, turn, board, mode, activeGame.isBot]);

  useEffect(() => {
    let interval;
    if (status === 'PLAYING' && mode === 'SOLO' && timeLeft > 0) {
       interval = setInterval(() => {
          setActiveGame(prev => {
             if (prev.timeLeft <= 1) {
                clearInterval(interval);
                let newBoard = [...prev.board];
                newBoard.forEach(c => { if(c.isMine) c.state = 'revealed'; });
                triggerEffect('boom');
                setAppState(s => ({ ...s, stats: { ...s.stats, soloLosses: s.stats.soloLosses + 1, xp: (s.stats.xp || 0) + 5 }}));
                addNotification(`O tempo esgotou! Missão falhou.`, 'GAME');
                addMatchHistory('SOLO', 'LOSS', bet, 0);
                updateQuestProgress('PLAY_SOLO', 1);
                return { ...prev, timeLeft: 0, status: 'GAME_OVER', board: newBoard };
             }
             return { ...prev, timeLeft: prev.timeLeft - 1 };
          });
       }, 1000);
    }
    return () => clearInterval(interval);
  }, [status, mode, timeLeft, updateQuestProgress, bet, triggerEffect]);

  const revealEmptyCells = (boardCopy, startIndex) => {
    const stack = [startIndex];
    const visited = new Set([startIndex]);

    while(stack.length > 0) {
      const curr = stack.pop();
      const cell = boardCopy[curr];
      
      if (cell.state === 'hidden') {
        cell.state = 'revealed';
      }

      if (cell.neighbors === 0) {
        const r = Math.floor(curr / cols);
        const c = curr % cols;
        for(let dr=-1; dr<=1; dr++) {
          for(let dc=-1; dc<=1; dc++) {
            const nr = r+dr, nc = c+dc;
            if(nr>=0 && nr<rows && nc>=0 && nc<cols) {
              const idx = nr*cols + nc;
              if(!visited.has(idx) && boardCopy[idx].state === 'hidden' && !boardCopy[idx].isMine) {
                visited.add(idx);
                stack.push(idx);
              }
            }
          }
        }
      }
    }
  };

  const getThemeClasses = (state, isMine, exploded) => {
     const t = appState.activeTheme || 'default';
     if (state === 'hidden' || state === 'flagged') {
          if (t === 'cyberpunk') return 'bg-cyan-950/40 border-b-[3px] border-cyan-500/50 hover:bg-cyan-900/60 shadow-[0_4px_10px_rgba(6,182,212,0.1)]';
          if (t === 'bloodmoon') return 'bg-red-950/50 border-b-[3px] border-red-900/80 hover:bg-red-900/70 shadow-[0_4px_10px_rgba(220,38,38,0.1)]';
          if (t === 'gold') return 'bg-amber-900/40 border-b-[3px] border-amber-600/60 hover:bg-amber-800/60 shadow-[0_4px_10px_rgba(217,119,6,0.1)]';
          return 'bg-[#27272a] border-b-[3px] border-black/40 hover:bg-[#3f3f46]'; 
     }
     if (isMine && exploded) return 'bg-red-500/20 border-red-500/50 animate-pulse';
     if (isMine && !exploded) return 'bg-[#18181b]';
     
     if (t === 'cyberpunk') return 'bg-cyan-950/10 border border-cyan-500/20';
     if (t === 'bloodmoon') return 'bg-red-950/10 border border-red-500/20';
     if (t === 'gold') return 'bg-amber-950/10 border border-amber-500/20';
     return 'bg-[#18181b] border border-white/5'; 
  };

  useEffect(() => {
    // Preload boom sound for PVP
    if (mode === 'PVP') {
        const audio = new Audio('/assets/sounds/boom.mp3');
        audio.preload = 'auto';
    }
  }, [mode]);

  const handleCellClick = (id, isBotMove = false) => {
    if (status !== 'PLAYING') return;
    
    let newBoard = [...board];
    const cell = newBoard[id];

    if (isFlagMode && !isBotMove) {
       if (cell.state === 'hidden') { cell.state = 'flagged'; triggerEffect('click'); }
       else if (cell.state === 'flagged') { cell.state = 'hidden'; triggerEffect('click'); }
       setActiveGame(prev => ({ ...prev, board: newBoard }));
       return;
    }

    if (cell.state !== 'hidden') return;
    if (mode === 'PVP' && activeGame.isBot && turn === 1 && !isBotMove) return;

    if (mode === 'SOLO') {
      if (cell.isMine) {
        cell.exploded = true;
        newBoard.forEach(c => { if(c.isMine) c.state = 'revealed'; });
        triggerEffect('boom');
        setActiveGame(prev => ({ ...prev, status: 'GAME_OVER', board: newBoard }));
        setAppState(prev => ({ ...prev, stats: { ...prev.stats, soloLosses: prev.stats.soloLosses + 1, xp: (prev.stats.xp || 0) + 10 }}));
        addNotification(`Missão falhou. Perdeste ${bet.toFixed(2)} MPH.`, 'GAME');
        addMatchHistory('SOLO', 'LOSS', bet, 0);
        updateQuestProgress('PLAY_SOLO', 1);
      } else {
        const hiddenBefore = board.filter(c => c.state === 'hidden').length;
        revealEmptyCells(newBoard, id);
        const hiddenAfter = newBoard.filter(c => c.state === 'hidden').length;
        updateQuestProgress('REVEAL_CELLS', hiddenBefore - hiddenAfter);

        triggerEffect('click');
        
        const hiddenSafeCells = newBoard.filter(c => !c.isMine && c.state === 'hidden').length;
        const flaggedSafeCells = newBoard.filter(c => !c.isMine && c.state === 'flagged').length;
        if (hiddenSafeCells === 0 && flaggedSafeCells === 0) {
          triggerEffect('win');
          setActiveGame(prev => ({ ...prev, status: 'VICTORY', board: newBoard }));
          const prize = bet * (activeGame.mult || 1.8);
          addTransaction('WIN_SOLO', prize, 'MPH');
          setAppState(prev => ({ ...prev, stats: { ...prev.stats, soloWins: prev.stats.soloWins + 1, xp: (prev.stats.xp || 0) + 50 }}));
          addNotification(`Vitória Solo! Ganhaste ${prize.toFixed(2)} MPH e 50 XP.`, 'GAME');
          addMatchHistory('SOLO', 'WIN', bet, prize);
          updateQuestProgress('PLAY_SOLO', 1);
        } else {
          setActiveGame(prev => ({ ...prev, board: newBoard }));
        }
      }
    } else {
      cell.state = 'revealed';
      let newScores = [...scores];
      let nextTurn = turn;

      if (cell.isMine) {
        // Tocar som de explosão específico (boom.mp3) no PVP
        const boomAudio = new Audio('/assets/sounds/boom.mp3');
        boomAudio.volume = 1.0; // Aumentado para 100%
        boomAudio.play().catch(e => console.warn("Erro ao tocar boom.mp3", e));
        
        newScores[turn] += 1;
      } else {
        triggerEffect('click');
        nextTurn = turn === 0 ? 1 : 0;
        if (cell.neighbors === 0) {
          const hiddenBefore = board.filter(c => c.state === 'hidden').length;
          revealEmptyCells(newBoard, id);
          const hiddenAfter = newBoard.filter(c => c.state === 'hidden').length;
          if(!isBotMove) updateQuestProgress('REVEAL_CELLS', hiddenBefore - hiddenAfter);
        } else {
          if(!isBotMove) updateQuestProgress('REVEAL_CELLS', 1);
        }
      }

      const winTarget = Math.ceil(mines / 2);
      if (newScores[0] >= winTarget || newScores[1] >= winTarget) {
        const winner = newScores[0] >= winTarget ? 0 : 1;
        setActiveGame(prev => ({ ...prev, status: 'VICTORY', board: newBoard, scores: newScores, winner }));
        
        if (winner === 0) {
          triggerEffect('win');
          const prize = bet * 2 * (1 - GAME_FEE_PERCENT);
          addTransaction('WIN_PVP', prize, 'MPH');
          setAppState(prev => ({ ...prev, stats: { ...prev.stats, pvpWins: prev.stats.pvpWins + 1, xp: (prev.stats.xp || 0) + 100 }}));
          addNotification(`Vitória em PVP contra ${activeGame.opponent?.username}! Ganhaste ${prize.toFixed(2)} MPH e 100 XP.`, 'GAME');
          addMatchHistory('PVP', 'WIN', bet, prize, activeGame.opponent?.username);
          updateQuestProgress('WIN_PVP', 1);
        } else {
           triggerEffect('boom'); 
           setAppState(prev => ({ ...prev, stats: { ...prev.stats, pvpLosses: prev.stats.pvpLosses + 1, xp: (prev.stats.xp || 0) + 20 }}));
           addNotification(`Derrota em PVP contra ${activeGame.opponent?.username}. Perdeste ${bet.toFixed(2)} MPH.`, 'GAME');
           addMatchHistory('PVP', 'LOSS', bet, 0, activeGame.opponent?.username);
        }
      } else {
        setActiveGame(prev => ({ ...prev, board: newBoard, scores: newScores, turn: nextTurn }));
      }
    }
  };

  const getNumberColor = (n) => {
    const colors = ['','text-blue-400','text-green-400','text-yellow-400','text-purple-400','text-red-400','text-cyan-400','text-white','text-gray-400'];
    return colors[n] || 'text-white';
  };

  const handleSurrender = () => {
     if(window.confirm("Desejas abandonar a partida? Irás perder a aposta.")) {
        setActiveGame(prev => ({ ...prev, status: 'GAME_OVER' }));
        if (mode === 'SOLO') {
           setAppState(prev => ({ ...prev, stats: { ...prev.stats, soloLosses: prev.stats.soloLosses + 1 }}));
           addMatchHistory('SOLO', 'LOSS', bet, 0);
           updateQuestProgress('PLAY_SOLO', 1);
        } else {
           setAppState(prev => ({ ...prev, stats: { ...prev.stats, pvpLosses: prev.stats.pvpLosses + 1 }}));
           addMatchHistory('PVP', 'LOSS', bet, 0, activeGame.opponent?.username);
        }
        addNotification(`Abandonaste a partida. Perdeste ${bet} MPH.`, 'GAME');
     }
  };

  return (
    <div className="flex flex-col w-full min-h-max mt-2 pb-32 animate-in slide-in-from-bottom-8">
      {status === 'PLAYING' && (
          <div className="flex justify-end mb-2">
             <button onClick={handleSurrender} className="text-[10px] flex items-center gap-1 text-gray-500 hover:text-red-400 transition-colors bg-black/40 px-3 py-1.5 rounded-full border border-white/5">
               <LogOut size={12} /> Abandonar Partida
             </button>
          </div>
      )}

      <div className="bg-[#18181b] border border-white/10 rounded-2xl p-4 mb-4 flex justify-between items-center shadow-lg">
        {mode === 'SOLO' ? (
          <div className="w-full flex justify-between items-center">
            <div>
              <span className="text-[10px] text-gray-500 uppercase flex items-center gap-1">
                <Clock size={12} /> {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
              </span>
              <div className="text-sm font-bold text-white">Modo Solo</div>
            </div>
            <div className="flex gap-4">
               <div className="text-center">
                  <span className="text-[10px] text-gray-500 block">Aposta</span>
                  <span className="text-xs font-bold text-gray-300">{bet}</span>
               </div>
               <div className="text-center">
                  <span className="text-[10px] text-gray-500 block">Minas</span>
                  <span className="text-xs font-bold text-red-400">{mines - board.filter(c => c.state === 'flagged').length}</span>
               </div>
            </div>
          </div>
        ) : (
          <div className="w-full flex justify-between items-center relative">
            <div className={`flex flex-col items-center p-2 rounded-lg transition-colors ${turn === 0 && status === 'PLAYING' ? 'bg-[#27272a] border border-[#ff00ff]' : 'opacity-50'}`}>
              <div className="w-12 h-12 rounded-xl bg-gray-700 overflow-hidden border-2 border-[#ff00ff] mb-1 shadow-[0_0_15px_rgba(255,0,255,0.3)]">
                 <img 
                   src={activeGame.playerChar ? `/assets/persona/mp_p${activeGame.playerChar}.svg` : `https://api.dicebear.com/7.x/avataaars/svg?seed=${appState.profile.username}`} 
                   alt="P1" 
                   className="w-full h-full object-cover"
                 />
              </div>
              <span className="text-[10px] font-bold truncate w-20 text-center" style={{ color: NEON_PINK }}>{appState.profile.username}</span>
              <span className="text-xl font-black text-white drop-shadow-md">{scores[0]}</span>
            </div>
            
            <div className="flex flex-col items-center">
               <div className="bg-gray-800/80 px-3 py-1 rounded-full border border-white/10 mb-2">
                 <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">ALVO: {Math.ceil(mines/2)}</span>
               </div>
               <div className="text-xs font-bold text-gray-500 mb-1">VS</div>
            </div>

            <div className={`flex flex-col items-center p-2 rounded-lg transition-colors ${turn === 1 && status === 'PLAYING' ? 'bg-[#27272a] border border-[#39ff14]' : 'opacity-50'}`}>
              <div className="w-12 h-12 rounded-xl bg-gray-700 overflow-hidden border-2 border-[#39ff14] mb-1 shadow-[0_0_15px_rgba(57,255,20,0.3)]">
                 <img 
                   src={activeGame.opponent?.avatarId ? `/assets/persona/mp_p${activeGame.opponent.avatarId}.svg` : `https://api.dicebear.com/7.x/avataaars/svg?seed=${activeGame.opponent?.avatarSeed || 'P2'}`} 
                   alt="P2" 
                   className="w-full h-full object-cover"
                 />
              </div>
              <span className="text-[10px] font-bold truncate w-20 text-center" style={{ color: NEON_GREEN }}>{activeGame.opponent?.username || 'Rival'}</span>
              <span className="text-xl font-black text-white drop-shadow-md">{scores[1]}</span>
            </div>
          </div>
        )}
      </div>

      {status === 'PLAYING' && (
        <div className="flex justify-center mb-4 gap-4">
           <button 
              onClick={() => { setIsFlagMode(false); triggerEffect('click'); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors border ${!isFlagMode ? 'bg-[#27272a] border-white/20 text-white' : 'bg-transparent border-transparent text-gray-500 hover:text-gray-300'}`}
           >
              <Zap size={16} className={!isFlagMode ? "text-yellow-400" : ""} /> Escavar
           </button>
           <button 
              onClick={() => { setIsFlagMode(true); triggerEffect('click'); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors border ${isFlagMode ? 'bg-[#27272a] border-white/20 text-white' : 'bg-transparent border-transparent text-gray-500 hover:text-gray-300'}`}
           >
              <Flag size={16} className={isFlagMode ? "text-red-500" : ""} /> Bandeira
           </button>
        </div>
      )}

      <div className={`flex-1 flex items-center justify-center transition-all ${status === 'GAME_OVER' ? 'animate-shake' : ''}`}>
        <div 
          className={`grid gap-1 p-2 rounded-xl border transition-colors ${status === 'GAME_OVER' ? 'bg-red-950/40 border-red-500/50' : 'bg-black/50 border-white/5'}`}
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {board.map((cell) => (
            <button
              key={cell.id}
              disabled={status !== 'PLAYING'}
              onClick={() => handleCellClick(cell.id)}
              className={`w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-lg font-bold rounded transition-all duration-200 ${getThemeClasses(cell.state, cell.isMine, cell.exploded)}`}
            >
              {cell.state === 'flagged' && <Flag size={18} className={appState.activeTheme === 'cyberpunk' ? "text-cyan-400" : appState.activeTheme === 'gold' ? "text-yellow-400" : "text-red-500"} />}
              {cell.state === 'revealed' && (
                cell.isMine ? (
                  <Bomb size={20} className={cell.exploded ? "text-red-500" : "text-gray-500"} />
                ) : (
                  cell.neighbors > 0 ? <span className={getNumberColor(cell.neighbors)}>{cell.neighbors}</span> : ''
                )
              )}
            </button>
          ))}
        </div>
      </div>

      {status !== 'PLAYING' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4">
          <div className="bg-[#18181b] p-6 rounded-2xl border flex flex-col items-center text-center w-full max-w-sm animate-in zoom-in-95"
               style={{ borderColor: status === 'VICTORY' ? NEON_GREEN : 'red' }}>
            {status === 'VICTORY' ? (
              <>
                <Trophy size={48} style={{ color: NEON_GREEN }} className="mb-4" />
                <h2 className="text-2xl font-bold text-white mb-2">VITÓRIA!</h2>
                <p className="text-gray-400 text-sm mb-6">
                  {mode === 'SOLO' ? `Ganhaste ${(bet * (activeGame.mult || 1.8)).toFixed(0)} MPH` : `Jogador ${activeGame.winner + 1} venceu ${(bet * 2 * 0.85).toFixed(0)} MPH!`}
                </p>
              </>
            ) : (
              <>
                <XCircle size={48} className="text-red-500 mb-4" />
                <h2 className="text-2xl font-bold text-white mb-2">
                  {activeGame.timeLeft === 0 && mode === 'SOLO' ? 'TEMPO ESGOTADO!' : 'BOOM!'}
                </h2>
                <p className="text-gray-400 text-sm mb-6">
                  {activeGame.timeLeft === 0 && mode === 'SOLO' ? 'Ficaste sem tempo.' : 'Detonaste uma mina. Aposta perdida.'}
                </p>
              </>
            )}
            <div className="flex w-full gap-3">
              <button 
                onClick={() => setCurrentView('lobby')}
                className="flex-1 py-3 bg-[#27272a] rounded-xl text-sm font-bold hover:bg-[#3f3f46] transition-colors"
              >
                SAIR
              </button>
              <button 
                onClick={() => setCurrentView('lobby')} 
                className="flex-1 py-3 rounded-xl text-sm font-bold text-black transition-transform active:scale-95"
                style={{ backgroundColor: status === 'VICTORY' ? NEON_GREEN : NEON_PINK }}
              >
                JOGAR NOVAMENTE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
