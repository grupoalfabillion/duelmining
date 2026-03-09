
import React, { useState, useEffect } from 'react';
import { Cpu, Thermometer, Activity } from 'lucide-react';
import { NEON_GREEN } from '../constants';

export const MiningCluster = ({ machine, onCollect, pending }) => {
  const [load, setLoad] = useState(0);
  const [temp, setTemp] = useState(40);
  
  useEffect(() => {
    const interval = setInterval(() => {
      // Simular flutuação de carga e temperatura
      setLoad(Math.floor(Math.random() * 30) + 70); // 70-100%
      setTemp(Math.floor(Math.random() * 15) + 55); // 55-70°C
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const progress = Math.min(100, (machine.totalMined / machine.maxPayout) * 100);
  const isExpired = machine.totalMined >= machine.maxPayout;

  return (
    <div className={`relative bg-[#09090b] border border-white/10 rounded-xl p-3 overflow-hidden group transition-all hover:border-[#39ff14]/30 ${isExpired ? 'opacity-60 grayscale' : ''}`}>
      {/* Background Grid Effect */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10" />
      <div className="absolute top-0 right-0 w-20 h-20 bg-[#39ff14]/5 blur-2xl rounded-full" />

      <div className="relative z-10 flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isExpired ? 'bg-red-500' : 'bg-[#39ff14] animate-pulse'}`} />
          <span className={`text-xs font-bold font-mono ${machine.color}`}>{machine.name}</span>
        </div>
        <span className="text-[9px] font-mono text-gray-500">#{machine.instanceId.toString().slice(-4)}</span>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-3 relative z-10">
        <div className="bg-black/40 rounded-lg p-2 border border-white/5">
          <div className="flex items-center gap-1 text-[9px] text-gray-400 mb-1">
            <Activity size={10} /> GPU LOAD
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1 bg-gray-800 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 transition-all duration-1000" style={{ width: `${isExpired ? 0 : load}%` }} />
            </div>
            <span className="text-[10px] font-bold text-blue-400">{isExpired ? 0 : load}%</span>
          </div>
        </div>

        <div className="bg-black/40 rounded-lg p-2 border border-white/5">
          <div className="flex items-center gap-1 text-[9px] text-gray-400 mb-1">
            <Thermometer size={10} /> TEMP
          </div>
          <div className="text-[10px] font-bold text-orange-400 text-right">{isExpired ? 0 : temp}°C</div>
        </div>
      </div>

      <div className="flex justify-between items-end relative z-10">
        <div>
          <div className="text-[9px] text-gray-500 font-mono mb-0.5">HASHRATE</div>
          <div className="text-xs font-bold text-white font-mono">{machine.baseHashRate} MH/s</div>
        </div>
        <div className="text-right">
           <div className="text-[9px] text-gray-500 font-mono mb-0.5">PENDENTE</div>
           <div className="text-xs font-bold font-mono" style={{ color: NEON_GREEN }}>
             +{pending.toFixed(4)}
           </div>
        </div>
      </div>
      
      {/* Barra de Vida Útil (ROI) */}
      <div className="absolute bottom-0 left-0 w-full h-1 bg-gray-900">
         <div className="h-full bg-gradient-to-r from-purple-600 to-[#39ff14]" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
};
