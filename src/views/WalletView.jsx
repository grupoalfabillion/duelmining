
import React, { useState } from 'react';
import { UserPlus, ShieldCheck, DollarSign, Zap, ArrowUpRight, ArrowRightLeft, ArrowDownRight } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { SubHeader } from '../components/SubHeader';
import { USD_TO_MPH_RATE, NEON_GREEN, NEON_PINK } from '../constants';

export const WalletView = () => {
  const { appState, setAppState, addTransaction, addNotification } = useGame();
  const [activeTab, setActiveTab] = useState('main'); 
  const [swapAmount, setSwapAmount] = useState('');
  const [swapDirection, setSwapDirection] = useState('USD_TO_MPH'); // 'USD_TO_MPH' or 'MPH_TO_USD'
  const [transferUser, setTransferUser] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [vaultAmount, setVaultAmount] = useState('');
  const [vaultCurrency, setVaultCurrency] = useState('usd'); 
  const [vaultAction, setVaultAction] = useState('deposit'); 

  // Use dynamic exchange rate from state, fallback to constant
  const currentExchangeRate = appState.exchange?.currentPrice || USD_TO_MPH_RATE;

  const handleDeposit = () => {
    addTransaction('DEPOSIT', 500, 'USD');
    addNotification('Depósito de 500 USD efetuado com sucesso.', 'FINANCE');
    alert("Depósito simulado de $500 concluído com sucesso!");
  };

  const handleSwap = () => {
    const val = parseFloat(swapAmount);
    if (isNaN(val) || val <= 0) return alert("Valor inválido");

    let fromCurrency, toCurrency, rate, amountOut, amountIn;

    if (swapDirection === 'USD_TO_MPH') {
        if (val > appState.wallet.usd) return alert("Saldo USD insuficiente");
        fromCurrency = 'USD';
        toCurrency = 'MPH';
        rate = currentExchangeRate;
        amountIn = -val;
        // 1 USD = RATE MPH (Taxa 2%)
        amountOut = val * rate * 0.98;
    } else {
        if (val > appState.wallet.mph) return alert("Saldo MPH insuficiente");
        fromCurrency = 'MPH';
        toCurrency = 'USD';
        rate = 1 / currentExchangeRate;
        amountIn = -val;
        // RATE MPH = 1 USD (Taxa 2%)
        amountOut = val * rate * 0.98;
    }

    const tx1 = { id: Date.now(), type: 'SWAP_OUT', amount: amountIn, currency: fromCurrency, date: new Date().toISOString() };
    const tx2 = { id: Date.now()+1, type: 'SWAP_IN', amount: amountOut, currency: toCurrency, date: new Date().toISOString() };
    
    setAppState(prev => ({
      ...prev,
      wallet: {
        ...prev.wallet,
        usd: prev.wallet.usd + (fromCurrency === 'USD' ? amountIn : amountOut),
        mph: prev.wallet.mph + (fromCurrency === 'MPH' ? amountIn : amountOut),
        history: [tx2, tx1, ...prev.wallet.history].slice(0, 50)
      }
    }));
    setSwapAmount('');
    addNotification(`Troca efetuada: ${amountIn} ${fromCurrency} por +${amountOut.toFixed(2)} ${toCurrency}`, 'FINANCE');
    alert(`Troca efetuada com sucesso! Recebeste ${amountOut.toFixed(2)} ${toCurrency}`);
  };

  const handleTransfer = () => {
     const val = parseFloat(transferAmount);
     if (!transferUser.trim() || isNaN(val) || val < 10) return alert("Valor mínimo de 10 USD e nome de utilizador obrigatório.");
     if (val > appState.wallet.usd) return alert("Saldo USD insuficiente.");

     addTransaction('TRANSFER', -val, 'USD');
     setAppState(prev => ({
       ...prev,
       wallet: { ...prev.wallet, usd: prev.wallet.usd - val }
     }));
     setTransferAmount('');
     setTransferUser('');
     addNotification(`Transferência de ${val} USD para ${transferUser} enviada.`, 'FINANCE');
     alert(`Transferência de ${val} USD enviada para ${transferUser}.`);
     setActiveTab('main');
  };

  const handleVault = () => {
     const val = parseFloat(vaultAmount);
     if (isNaN(val) || val <= 0) return alert("Valor inválido.");
     
     const isUsd = vaultCurrency === 'usd';
     const mainBalance = isUsd ? appState.wallet.usd : appState.wallet.mph;
     const vaultBalance = isUsd ? (appState.wallet.vaultUsd || 0) : (appState.wallet.vaultMph || 0);

     if (vaultAction === 'deposit' && val > mainBalance) return alert("Saldo insuficiente na conta principal.");
     if (vaultAction === 'withdraw' && val > vaultBalance) return alert("Saldo insuficiente no cofre.");

     const valChange = vaultAction === 'deposit' ? -val : val;
     const vaultChange = vaultAction === 'deposit' ? val : -val;

     setAppState(prev => ({
        ...prev,
        wallet: {
           ...prev.wallet,
           ...(isUsd 
               ? { usd: prev.wallet.usd + valChange, vaultUsd: (prev.wallet.vaultUsd || 0) + vaultChange } 
               : { mph: prev.wallet.mph + valChange, vaultMph: (prev.wallet.vaultMph || 0) + vaultChange })
        }
     }));
     addTransaction(`VAULT_${vaultAction.toUpperCase()}`, valChange, isUsd ? 'USD' : 'MPH');
     setVaultAmount('');
     alert(`Operação de cofre concluída com sucesso!`);
  };

  if (activeTab === 'transfer') {
     return (
       <div className="mt-4 animate-in fade-in pb-10 space-y-4">
          <SubHeader title="Transferência Interna" onBack={() => setActiveTab('main')} />
          <div className="bg-[#18181b] border border-white/5 rounded-2xl p-5">
             <p className="text-xs text-gray-400 mb-4">Transfere saldo USD para outros jogadores instantaneamente com 0% de taxa.</p>
             
             <label className="text-[10px] text-gray-500 uppercase font-bold mb-1 block">Nome de Utilizador</label>
             <div className="bg-black/40 rounded-xl px-4 py-3 border border-white/10 flex items-center mb-4">
               <UserPlus size={16} className="text-gray-400 mr-2" />
               <input type="text" placeholder="Ex: Satoshi_N" className="bg-transparent border-none outline-none text-white w-full text-sm font-bold" value={transferUser} onChange={e => setTransferUser(e.target.value)} />
             </div>

             <label className="text-[10px] text-gray-500 uppercase font-bold mb-1 block">Valor (Min. $10)</label>
             <div className="flex gap-2 mb-4">
               <div className="flex-1 bg-black/40 rounded-xl px-4 py-3 border border-white/10 flex items-center justify-between">
                 <input type="number" placeholder="0.00" className="bg-transparent border-none outline-none text-white w-full text-lg font-bold" value={transferAmount} onChange={e => setTransferAmount(e.target.value)} />
                 <span className="text-xs text-gray-500 font-bold">USD</span>
               </div>
               <button onClick={() => setTransferAmount(appState.wallet.usd.toString())} className="bg-[#27272a] px-3 rounded-xl text-[10px] font-bold text-gray-300 hover:text-white transition-colors">MAX</button>
             </div>

             <button onClick={handleTransfer} className="w-full py-4 rounded-xl font-bold text-sm tracking-wide transition-transform active:scale-95 text-white bg-blue-600 shadow-lg shadow-blue-600/30">
               ENVIAR TRANSFERÊNCIA
             </button>
          </div>
       </div>
     );
  }

  if (activeTab === 'vault') {
     return (
       <div className="mt-4 animate-in fade-in pb-10 space-y-4">
          <SubHeader title="Cofre de Segurança" onBack={() => setActiveTab('main')} />
          
          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="bg-[#18181b] p-4 rounded-2xl border border-white/5 text-center">
              <ShieldCheck size={24} className="mx-auto mb-2 text-gray-500" />
              <div className="text-[10px] text-gray-400 uppercase">Cofre USD</div>
              <div className="text-lg font-bold text-white">${(appState.wallet.vaultUsd || 0).toFixed(2)}</div>
            </div>
            <div className="bg-[#18181b] p-4 rounded-2xl border border-white/5 text-center" style={{ borderColor: 'rgba(57, 255, 20, 0.2)' }}>
              <ShieldCheck size={24} className="mx-auto mb-2" style={{ color: NEON_GREEN }} />
              <div className="text-[10px] text-gray-400 uppercase">Cofre MPH</div>
              <div className="text-lg font-bold" style={{ color: NEON_GREEN }}>{(appState.wallet.vaultMph || 0).toFixed(0)}</div>
            </div>
          </div>

          <div className="bg-[#18181b] border border-white/5 rounded-2xl p-5">
             <div className="flex bg-black/40 p-1 rounded-xl mb-4 border border-white/5">
                <button className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors ${vaultAction === 'deposit' ? 'bg-[#27272a] text-white' : 'text-gray-500'}`} onClick={() => setVaultAction('deposit')}>Guardar</button>
                <button className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors ${vaultAction === 'withdraw' ? 'bg-[#27272a] text-white' : 'text-gray-500'}`} onClick={() => setVaultAction('withdraw')}>Retirar</button>
             </div>

             <div className="flex gap-2 mb-4">
               <select className="bg-black/40 border border-white/10 rounded-xl px-3 text-xs text-white outline-none" value={vaultCurrency} onChange={e => setVaultCurrency(e.target.value)}>
                  <option value="usd">USD</option>
                  <option value="mph">MPH</option>
               </select>
               <div className="flex-1 bg-black/40 rounded-xl px-4 py-3 border border-white/10 flex items-center justify-between">
                 <input type="number" placeholder="0.00" className="bg-transparent border-none outline-none text-white w-full text-lg font-bold" value={vaultAmount} onChange={e => setVaultAmount(e.target.value)} />
               </div>
               <button onClick={() => {
                  const maxVal = vaultAction === 'deposit' 
                     ? (vaultCurrency === 'usd' ? appState.wallet.usd : appState.wallet.mph)
                     : (vaultCurrency === 'usd' ? (appState.wallet.vaultUsd || 0) : (appState.wallet.vaultMph || 0));
                  setVaultAmount(maxVal.toString());
               }} className="bg-[#27272a] px-3 rounded-xl text-[10px] font-bold text-gray-300 hover:text-white transition-colors">MAX</button>
             </div>

             <button onClick={handleVault} className="w-full py-4 rounded-xl font-bold text-sm tracking-wide transition-transform active:scale-95 text-black" style={{ backgroundColor: NEON_GREEN }}>
               CONFIRMAR {vaultAction === 'deposit' ? 'DEPÓSITO NO COFRE' : 'RETIRO DO COFRE'}
             </button>
          </div>
       </div>
     );
  }

  return (
    <div className="space-y-6 mt-4 animate-in fade-in">
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#18181b] p-4 rounded-2xl border border-white/5 relative overflow-hidden">
          <DollarSign className="absolute -right-2 -bottom-2 text-gray-800" size={64} />
          <span className="text-[10px] text-gray-400 uppercase tracking-widest relative z-10">Saldo USD</span>
          <div className="text-xl font-bold text-white relative z-10 mt-1">${appState.wallet.usd.toFixed(2)}</div>
        </div>
        <div className="bg-[#18181b] p-4 rounded-2xl border border-white/5 relative overflow-hidden" style={{ borderColor: 'rgba(57, 255, 20, 0.2)' }}>
          <Zap className="absolute -right-2 -bottom-2 opacity-10" size={64} style={{ color: NEON_GREEN }} />
          <span className="text-[10px] text-gray-400 uppercase tracking-widest relative z-10">Saldo MPH</span>
          <div className="text-xl font-bold relative z-10 mt-1" style={{ color: NEON_GREEN }}>{appState.wallet.mph.toFixed(0)}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button onClick={() => setActiveTab('vault')} className="bg-[#18181b] py-3 rounded-xl border border-white/5 text-xs font-bold flex items-center justify-center gap-2 hover:bg-[#27272a] transition-colors">
          <ShieldCheck size={16} className="text-yellow-500" />
          Cofre Seguro
        </button>
        <button onClick={() => setActiveTab('transfer')} className="bg-[#18181b] py-3 rounded-xl border border-white/5 text-xs font-bold flex items-center justify-center gap-2 hover:bg-[#27272a] transition-colors">
          <ArrowUpRight size={16} className="text-blue-400" />
          Transferência
        </button>
      </div>

      <div className="bg-[#18181b] border border-white/5 rounded-2xl p-5">
        <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
          <ArrowRightLeft size={16} style={{ color: NEON_PINK }} /> 
          {swapDirection === 'USD_TO_MPH' ? 'Trocar USD para MPH' : 'Trocar MPH para USD'}
        </h3>
        
        <div className="flex justify-center mb-4">
            <button 
                onClick={() => setSwapDirection(prev => prev === 'USD_TO_MPH' ? 'MPH_TO_USD' : 'USD_TO_MPH')}
                className="bg-[#27272a] p-2 rounded-full border border-white/10 hover:bg-white/10 transition-colors"
            >
                <ArrowRightLeft size={16} className={swapDirection === 'MPH_TO_USD' ? 'text-blue-400 rotate-180 transition-transform' : 'text-pink-500 transition-transform'} />
            </button>
        </div>

        <div className="flex gap-2 mb-2">
          <div className="flex-1 bg-black/40 rounded-xl px-4 py-3 border border-white/10 flex items-center justify-between">
            <input 
              type="number" 
              placeholder="0.00" 
              className="bg-transparent border-none outline-none text-white w-full text-lg font-bold"
              value={swapAmount}
              onChange={(e) => setSwapAmount(e.target.value)}
            />
            <span className="text-xs text-gray-500 font-bold">{swapDirection === 'USD_TO_MPH' ? 'USD' : 'MPH'}</span>
          </div>
          <button 
            onClick={() => setSwapAmount(swapDirection === 'USD_TO_MPH' ? appState.wallet.usd.toString() : appState.wallet.mph.toString())}
            className="bg-[#27272a] px-3 rounded-xl text-[10px] font-bold text-gray-300 hover:text-white transition-colors"
          >
            MAX
          </button>
        </div>
        <div className="text-center py-2">
          <span className="text-[10px] text-gray-500 block">Recebes (Taxa de 2% incluída):</span>
          <span className="text-sm font-bold" style={{ color: NEON_GREEN }}>
            {swapAmount && !isNaN(parseFloat(swapAmount)) ? 
                (swapDirection === 'USD_TO_MPH' 
                    ? (parseFloat(swapAmount) * currentExchangeRate * 0.98).toFixed(2) + ' MPH'
                    : (parseFloat(swapAmount) / currentExchangeRate * 0.98).toFixed(2) + ' USD')
            : '0.00'}
          </span>
        </div>
        <button 
          onClick={handleSwap}
          className="w-full mt-3 py-3 rounded-xl font-bold text-sm tracking-wide transition-transform active:scale-95 text-black"
          style={{ backgroundColor: NEON_GREEN }}
        >
          CONFIRMAR TROCA
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button onClick={handleDeposit} className="bg-[#27272a] py-4 rounded-2xl border border-white/5 text-sm font-bold flex flex-col items-center justify-center gap-2 hover:bg-[#3f3f46] transition-colors">
          <ArrowDownRight size={20} className="text-green-400" />
          Depositar USD
        </button>
        <button onClick={() => alert("Levantamento indisponível na fase MVP. Tenta mais tarde.")} className="bg-[#27272a] py-4 rounded-2xl border border-white/5 text-sm font-bold flex flex-col items-center justify-center gap-2 hover:bg-[#3f3f46] transition-colors">
          <ArrowUpRight size={20} className="text-red-400" />
          Levantar USD
        </button>
      </div>
    </div>
  );
};
