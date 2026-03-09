
import React, { useState, useEffect, useRef } from 'react';

export const MiningTerminal = ({ activeMachines }) => {
  const [logs, setLogs] = useState([
    { id: 1, text: '> Inicializando protocolo MiningPoints...', color: 'text-gray-400' },
    { id: 2, text: '> Conectando ao servidor neural...', color: 'text-gray-400' }
  ]);
  const logContainerRef = useRef(null);

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  useEffect(() => {
    if (activeMachines.length === 0) return;

    const actions = [
      { text: '> Buscando blocos rentáveis (IA Scan)...', color: 'text-yellow-400' },
      { text: '> Hash encontrado! Validando...', color: 'text-[#39ff14]' },
      { text: '> Otimizando temperatura dos clusters...', color: 'text-blue-400' },
      { text: '> Sincronizando ledger distribuído...', color: 'text-gray-400' },
      { text: '> Recebendo recompensa parcial...', color: 'text-[#39ff14]' },
      { text: '> Ajustando voltagem da GPU...', color: 'text-purple-400' },
      { text: '> Novo bloco detectado na rede.', color: 'text-white' }
    ];

    const interval = setInterval(() => {
      const randomAction = actions[Math.floor(Math.random() * actions.length)];
      setLogs(prev => {
        const newLogs = [...prev, { id: Date.now(), ...randomAction }];
        if (newLogs.length > 6) return newLogs.slice(1);
        return newLogs;
      });
    }, 2500);

    return () => clearInterval(interval);
  }, [activeMachines]);

  return (
    <div className="bg-black/60 rounded-xl p-3 font-mono text-[10px] h-24 overflow-hidden flex flex-col border border-white/10 shadow-inner relative">
      <div className="absolute top-2 right-2 flex gap-1">
        <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
        <div className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse delay-75" />
        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse delay-150" />
      </div>
      <div ref={logContainerRef} className="flex-1 overflow-hidden flex flex-col justify-end">
        {logs.map(log => (
          <div key={log.id} className={`${log.color} mb-1 animate-in slide-in-from-left-2 fade-in duration-300`}>
            {log.text}
          </div>
        ))}
        <div className="text-[#39ff14] animate-pulse">_</div>
      </div>
    </div>
  );
};
