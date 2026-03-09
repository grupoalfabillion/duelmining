
import React, { useState, useEffect } from 'react';
import { Cpu, Coins, Info, Server, Activity } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { useGameAudio } from '../hooks/useGameAudio';
import { SubHeader } from '../components/SubHeader';
import { MiningTerminal } from '../components/MiningTerminal';
import { MiningCluster } from '../components/MiningCluster';
import { NEON_GREEN, NEON_PINK } from '../constants';

export const CloudMiningView = () => {
  const { appState, setAppState, addTransaction, addNotification, setCurrentView } = useGame();
  const { triggerEffect } = useGameAudio();
  const [renderTrigger, setRenderTrigger] = useState(0); // Estado para forçar atualização visual
  const [cycleTime, setCycleTime] = useState(180); // 3 minutos para próximo ciclo visual

  // Recuperar ou definir o timestamp do próximo ciclo
  const getNextCycle = () => {
    const saved = localStorage.getItem('mining_next_cycle');
    if (saved && parseInt(saved) > Date.now()) {
      return parseInt(saved);
    }
    const next = Date.now() + 180000; // 3 minutos
    localStorage.setItem('mining_next_cycle', next.toString());
    return next;
  };

  const [targetTime, setTargetTime] = useState(getNextCycle);

  // Efeito para salvar estado periodicamente e atualizar timer
  useEffect(() => {
     const interval = setInterval(() => {
        setRenderTrigger(prev => prev + 1);
        
        const now = Date.now();
        let remaining = Math.ceil((targetTime - now) / 1000);
        
        if (remaining <= 0) {
           const next = now + 180000;
           localStorage.setItem('mining_next_cycle', next.toString());
           setTargetTime(next);
           remaining = 180;
        }
        
        setCycleTime(remaining);
     }, 1000);
     return () => clearInterval(interval);
  }, [targetTime]);
  const shopRigs = [
    { 
      id: 'rig_basic', 
      name: 'GPU Starter', 
      baseHashRate: 40, 
      maxHashRate: 40, 
      cost: 1000, 
      maxPayout: 1200,
      color: 'text-blue-400',
      desc: 'Ideal para iniciantes. Retorno estável e baixo risco.'
    },
    { 
      id: 'rig_pro', 
      name: 'ASIC Pro Miner', 
      baseHashRate: 100, 
      maxHashRate: 100, 
      cost: 3500, 
      maxPayout: 6000,
      color: 'text-purple-400',
      desc: 'Equipamento profissional. Alta eficiência energética.'
    },
    { 
      id: 'rig_quantum', 
      name: 'Quantum Node', 
      baseHashRate: 300, 
      maxHashRate: 300, 
      cost: 10000, 
      maxPayout: 24000,
      color: 'text-yellow-400',
      desc: 'Tecnologia de ponta. Potencial de lucro massivo.'
    },
  ];

  const activeMachines = appState.cloudMining.machines || [];
  
  // Calcular produção total diária estimada
  const totalHashRate = activeMachines.reduce((acc, m) => {
     if (m.totalMined >= m.maxPayout) return acc;
     return acc + m.baseHashRate;
  }, 0);

  // Calcular total pendente
  const calculatePending = (machine) => {
     if (machine.totalMined >= machine.maxPayout) return 0;
     const now = Date.now();
     const lastUpdate = new Date(machine.lastUpdate || machine.boughtAt).getTime();
     const hoursSince = (now - lastUpdate) / (1000 * 60 * 60);
     // Removida a verificação de tempo mínimo para contagem contínua
     // if (hoursSince < 0.001) return machine.unclaimed || 0; 
     
     const variability = 1 + (Math.sin(now / 100000) * 0.2); 
     const currentRate = machine.baseHashRate * variability;
     const produced = (currentRate / 24) * hoursSince;
     const remainingCap = machine.maxPayout - machine.totalMined - (machine.unclaimed || 0);
     return (machine.unclaimed || 0) + Math.min(produced, remainingCap);
  };

  const totalPending = activeMachines.reduce((acc, m) => {
      // Recalcular pendente baseado no tempo real
      const now = Date.now();
      const lastUpdate = new Date(m.lastUpdate || m.boughtAt).getTime();
      const hoursSince = (now - lastUpdate) / (1000 * 60 * 60);
      const variability = 1 + (Math.sin(now / 100000) * 0.2);
      const currentRate = m.baseHashRate * variability;
      const produced = (currentRate / 24) * hoursSince;
      const remainingCap = m.maxPayout - m.totalMined - (m.unclaimed || 0);
      return acc + (m.unclaimed || 0) + Math.min(produced, remainingCap);
  }, 0);

  const handleBuyRig = (rig) => {
     if (appState.wallet.mph < rig.cost) return alert("Saldo MPH insuficiente!");
     if (window.confirm(`Comprar ${rig.name}?\n\nCusto: ${rig.cost} MPH\nRetorno Máx: ${rig.maxPayout} MPH`)) {
        addTransaction('CLOUD_MINING_BUY', -rig.cost, 'MPH');
        const newMachine = { 
           ...rig, 
           instanceId: Date.now(), 
           boughtAt: new Date().toISOString(), 
           lastUpdate: new Date().toISOString(),
           unclaimed: 0,
           totalMined: 0 
        };
        setAppState(prev => ({
           ...prev,
           cloudMining: { ...prev.cloudMining, machines: [...(prev.cloudMining.machines || []), newMachine] }
        }));
        triggerEffect('click');
        addNotification(`Máquina ${rig.name} adquirida!`, 'SYSTEM');
     }
  };

  const handleCollectAll = () => {
     let totalCollectedRaw = 0;
     const machinesSnapshot = activeMachines.map(m => {
        if (m.totalMined >= m.maxPayout) return { ...m, pending: 0 };
        return { ...m, pending: calculatePending(m) };
     });

     totalCollectedRaw = machinesSnapshot.reduce((acc, m) => acc + m.pending, 0);
     
     // Arredondar para baixo (apenas parte inteira ou 2 casas decimais)
     // Opção escolhida: 2 casas decimais (floor)
     const totalCollected = Math.floor(totalCollectedRaw * 100) / 100;

     if (totalCollected < 1) return alert("Mínimo 1.00 MPH para recolher.");
     
     const updatedMachines = activeMachines.map((m, i) => {
        const snap = machinesSnapshot[i];
        if (snap.pending <= 0) return m;
        // Subtrair apenas o que foi efetivamente coletado (proporcionalmente ou resetar pending)
        // Simples: resetar lastUpdate e considerar pending como coletado
        return { 
           ...m, 
           lastUpdate: new Date().toISOString(), 
           unclaimed: snap.pending - (Math.floor(snap.pending * 100) / 100), // Manter resto fracionário não coletado
           totalMined: m.totalMined + (Math.floor(snap.pending * 100) / 100)
        };
     });

     triggerEffect('win');
     addTransaction('CLOUD_MINING_REWARD', totalCollected, 'MPH');
     setAppState(prev => ({ ...prev, cloudMining: { machines: updatedMachines } }));
     addNotification(`Recolheste ${totalCollected.toFixed(2)} MPH!`, 'FINANCE');
  };

  return (
    <div className="mt-4 animate-in fade-in pb-10 space-y-4">
      <SubHeader title="Mineração Passiva" onBack={() => setCurrentView('home')} />
      
      {/* Novo Painel Cyberpunk */}
      <div className="bg-[#09090b] border border-white/10 rounded-2xl overflow-hidden shadow-2xl relative">
         <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-600 via-[#39ff14] to-purple-600 animate-pulse" />
         
         <div className="p-4 bg-gradient-to-b from-[#18181b] to-[#09090b]">
            <div className="flex justify-between items-center mb-4">
               <div className="flex items-center gap-2">
                  <Server size={18} style={{ color: NEON_GREEN }} />
                  <span className="text-xs font-bold text-white tracking-widest font-mono">INFRA GPU IA</span>
               </div>
               <div className="text-right">
                  <div className="text-[9px] text-gray-500 uppercase font-bold">Próximo Ciclo</div>
                  <div className="text-sm font-mono text-white font-bold">
                     {Math.floor(cycleTime / 60)}:{(cycleTime % 60).toString().padStart(2, '0')}
                  </div>
               </div>
            </div>

            <MiningTerminal activeMachines={activeMachines} />

            <div className="mt-4 grid grid-cols-2 gap-3">
               {activeMachines.length > 0 ? activeMachines.map((m, i) => (
                  <MiningCluster key={i} machine={m} pending={calculatePending(m)} />
               )) : (
                  <div className="col-span-2 text-center py-8 text-xs text-gray-600 font-mono border border-dashed border-white/10 rounded-xl">
                     NENHUM CLUSTER ATIVO
                  </div>
               )}
            </div>
         </div>

         {/* Barra de Lucro Não Realizado */}
         <div className="bg-[#18181b] border-t border-white/10 p-4 flex justify-between items-center">
            <div>
               <div className="text-[10px] text-gray-500 uppercase font-bold mb-1">Lucro Não Realizado</div>
               <div className="text-xl font-bold font-mono text-white flex items-center gap-2">
                  <Coins size={16} className="text-yellow-400" />
                  {totalPending.toFixed(4)} MPH
               </div>
            </div>
            <button 
               onClick={handleCollectAll}
               className="bg-[#39ff14] text-black font-bold text-xs px-6 py-3 rounded-lg shadow-[0_0_15px_rgba(57,255,20,0.4)] hover:bg-[#32e011] transition-all active:scale-95"
            >
               RECOLHER
            </button>
         </div>
      </div>

      {/* Loja de Máquinas */}
      <h3 className="text-sm font-bold text-gray-300 px-1 mt-6 mb-2 flex items-center gap-2">
         <Cpu size={16} className="text-purple-400" /> Mercado de Hardware
      </h3>
      <div className="space-y-3">
         {shopRigs.map(rig => (
            <div key={rig.id} className="bg-[#18181b] p-4 rounded-2xl border border-white/5 flex flex-col gap-3 relative overflow-hidden group hover:border-purple-500/30 transition-colors">
               <div className="flex justify-between items-start relative z-10">
                  <div className="flex items-center gap-3">
                     <div className={`p-2 rounded-lg bg-black/50 border border-white/10 ${rig.color}`}>
                        <Cpu size={24} />
                     </div>
                     <div>
                        <div className="text-sm font-bold text-white">{rig.name}</div>
                        <div className="text-[10px] text-gray-400">{rig.desc}</div>
                     </div>
                  </div>
                  <div className="text-xs font-bold text-yellow-400 bg-yellow-400/10 px-2 py-1 rounded-lg border border-yellow-400/20">{rig.cost} MPH</div>
               </div>
               
               <div className="grid grid-cols-2 gap-2 text-[10px] bg-black/20 p-2 rounded-lg relative z-10">
                  <div>
                     <span className="text-gray-500 block">Produção Média</span>
                     <span className="text-white font-bold">~{rig.baseHashRate} MPH/dia</span>
                  </div>
                  <div className="text-right">
                     <span className="text-gray-500 block">Retorno Máximo</span>
                     <span className="text-[#39ff14] font-bold">{rig.maxPayout} MPH</span>
                  </div>
               </div>

               <button onClick={() => handleBuyRig(rig)} className="w-full py-3 bg-purple-600/10 hover:bg-purple-600/30 text-purple-400 border border-purple-500/30 hover:border-purple-500/60 rounded-xl text-xs font-bold transition-all active:scale-95 relative z-10">
                  COMPRAR MÁQUINA
               </button>
            </div>
         ))}
      </div>
    </div>
  );
};
