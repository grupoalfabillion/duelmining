import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Zap, ArrowRight, Lock, Activity, Users, ShoppingCart } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { NEON_GREEN, NEON_PINK, USD_TO_MPH_RATE } from '../constants';
import { useGameAudio } from '../hooks/useGameAudio';

export const ExchangeComponent = () => {
    const { appState, setAppState, addTransaction, addNotification } = useGame();
    const { triggerEffect } = useGameAudio();

    const [activeTab, setActiveTab] = useState('market'); // 'market' | 'p2p'
    const [action, setAction] = useState('buy'); // 'buy' | 'sell'
    const [amount, setAmount] = useState('');
    const [price, setPrice] = useState(appState.exchange?.currentPrice || 100);

    // Force correction of exchange rate on mount if out of bounds
    useEffect(() => {
        if (appState.exchange?.currentPrice > 110) {
            setAppState(prev => ({
                ...prev,
                exchange: { ...prev.exchange, currentPrice: 110 }
            }));
        }
    }, []);

    // Mock Market Data Simulation
    useEffect(() => {
        const interval = setInterval(() => {
            // Flutuação leve de preço (100 a 220 MPH por USD)
            // Se o valor sobe, significa que 1 USD compra MAIS MPH (preço cai)
            // O user disse: "podendo sofrer leve variação 10%... e nenhum limite para menos MPH ($1 ~= 190; 180...)"
            // Vamos simular uma flutuação.
            const base = 100;
            const volatility = Math.random() > 0.5 ? 1 : -1;
            const change = Math.floor(Math.random() * 5) * volatility;
            
            setAppState(prev => {
                let newRate = (prev.exchange?.currentPrice || 100) + change;
                
                // TRAVA DE SEGURANÇA (BACKEND LOGIC)
                // O valor máximo de MPH por USD é 110 (Trava de desvalorização)
                // O valor mínimo (valorização) é livre (definido aqui como 50 para evitar extremos na simulação)
                if (newRate > 110) newRate = 110;
                if (newRate < 50) newRate = 50; 
                
                return {
                    ...prev,
                    exchange: { ...prev.exchange, currentPrice: newRate }
                };
            });
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    const companyLiquidity = appState.exchange?.companyLiquidity || 0;
    const maxLiquidity = 10000;
    const liquidityPercent = (companyLiquidity / maxLiquidity) * 100;
    const currentRate = appState.exchange?.currentPrice || 100;

    const handleTrade = () => {
        const val = parseFloat(amount);
        if (isNaN(val) || val <= 0) return alert("Valor inválido");

        const burnRate = 0.02; // 2% tax

        if (action === 'buy') {
            // Comprar MPH com USD
            if (val > appState.wallet.usd) return alert("Saldo USD insuficiente");
            
            // Verifica liquidez da empresa
            if (companyLiquidity > 0) {
                // Compra da empresa
                const purchaseAmountUSD = Math.min(val, companyLiquidity);
                const mphReceived = purchaseAmountUSD * currentRate;
                const netMph = mphReceived * (1 - burnRate);

                // Deduz do saldo do user
                addTransaction('EXCHANGE_BUY', -purchaseAmountUSD, 'USD');
                addTransaction('EXCHANGE_BUY', netMph, 'MPH'); // Net amount

                // Atualiza liquidez da empresa
                setAppState(prev => ({
                    ...prev,
                    exchange: { 
                        ...prev.exchange, 
                        companyLiquidity: prev.exchange.companyLiquidity - purchaseAmountUSD 
                    }
                }));

                triggerEffect('win');
                addNotification(`Comprou ${netMph.toFixed(0)} MPH (Taxa 2%)`, 'FINANCE');

                // Se sobrou valor (comprou tudo da empresa e ainda quer mais), o resto vai pro book (futuro)
                if (val > purchaseAmountUSD) {
                    alert(`Comprou ${purchaseAmountUSD} USD da empresa. Liquidez esgotada! Use o P2P para o resto.`);
                }
            } else {
                // Liquidez 0 -> Apenas P2P
                alert("Liquidez da empresa esgotada! Use o Order Book (P2P).");
            }
        } else {
            // Vender MPH por USD
            if (val > appState.wallet.mph) return alert("Saldo MPH insuficiente");
            
            // Venda direta para a "Empresa" (Market Maker) ou P2P? 
            // O user disse "book para venda a mercado". 
            // Vamos assumir que venda rápida liquida instantaneamente se houver liquidez de USD do lado da empresa (que tem $130k totais).
            // Simplificação: Venda instantânea sempre disponível por enquanto, ou cria ordem no book.
            
            const usdReceived = val / currentRate;
            const netUsd = usdReceived * (1 - burnRate);

            addTransaction('EXCHANGE_SELL', -val, 'MPH');
            addTransaction('EXCHANGE_SELL', netUsd, 'USD');

            triggerEffect('click');
            addNotification(`Vendeu ${val} MPH por ${netUsd.toFixed(2)} USD`, 'FINANCE');
        }
        setAmount('');
    };

    return (
        <div className="bg-[#18181b] rounded-3xl border border-white/10 overflow-hidden relative">
            {/* Header / Ticker */}
            <div className="p-4 border-b border-white/5 flex justify-between items-center bg-black/20">
                <div className="flex items-center gap-2">
                    <Activity className="text-blue-400" size={20} />
                    <div>
                        <h2 className="text-sm font-bold text-white">MPH Exchange</h2>
                        <div className="flex items-center gap-1 text-[10px] text-gray-400">
                            <span className={currentRate > 100 ? "text-green-400" : "text-red-400"}>
                                1 USD = {currentRate.toFixed(0)} MPH
                            </span>
                            <span className="text-gray-600">|</span>
                            <span>Vol: 24h $1.2M</span>
                        </div>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-[10px] text-gray-500 uppercase">Liquidez Oficial</p>
                    <p className="text-xs font-mono font-bold text-blue-400">${companyLiquidity.toFixed(2)}</p>
                </div>
            </div>

            {/* Liquidity Bar */}
            <div className="w-full h-1 bg-gray-800">
                <div 
                    className="h-full bg-blue-500 shadow-[0_0_10px_#3b82f6]" 
                    style={{ width: `${liquidityPercent}%`, transition: 'width 1s' }} 
                />
            </div>

            {/* Main Trading Area */}
            <div className="p-5">
                {/* Tabs */}
                <div className="flex bg-black/40 p-1 rounded-xl mb-4 border border-white/5">
                    <button 
                        onClick={() => setActiveTab('market')}
                        className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'market' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}
                    >
                        Market (Rápido)
                    </button>
                    <button 
                        onClick={() => setActiveTab('p2p')}
                        className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'p2p' ? 'bg-[#27272a] text-white' : 'text-gray-500 hover:text-white'}`}
                    >
                        Order Book (P2P)
                    </button>
                </div>

                {activeTab === 'market' ? (
                    <div className="space-y-4 animate-in fade-in">
                        <div className="flex justify-between items-center mb-2">
                            <button 
                                onClick={() => setAction('buy')}
                                className={`flex-1 py-2 border-b-2 text-sm font-bold transition-colors ${action === 'buy' ? 'border-green-500 text-green-500' : 'border-transparent text-gray-500'}`}
                            >
                                COMPRAR
                            </button>
                            <button 
                                onClick={() => setAction('sell')}
                                className={`flex-1 py-2 border-b-2 text-sm font-bold transition-colors ${action === 'sell' ? 'border-red-500 text-red-500' : 'border-transparent text-gray-500'}`}
                            >
                                VENDER
                            </button>
                        </div>

                        <div className="bg-black/20 rounded-xl p-4 border border-white/5">
                            <div className="flex justify-between text-xs text-gray-400 mb-2">
                                <span>{action === 'buy' ? 'Pagar (USD)' : 'Vender (MPH)'}</span>
                                <span>Saldo: {action === 'buy' ? appState.wallet.usd.toFixed(2) : appState.wallet.mph.toFixed(0)}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <input 
                                    type="number" 
                                    placeholder="0.00" 
                                    value={amount}
                                    onChange={e => setAmount(e.target.value)}
                                    className="bg-transparent text-2xl font-bold text-white w-full outline-none"
                                />
                                <button 
                                    onClick={() => setAmount(action === 'buy' ? appState.wallet.usd : appState.wallet.mph)}
                                    className="text-[10px] bg-white/10 px-2 py-1 rounded text-blue-400 font-bold"
                                >
                                    MAX
                                </button>
                            </div>
                        </div>

                        <div className="flex justify-between items-center px-2">
                            <span className="text-xs text-gray-500">Preço Aproximado</span>
                            <span className="text-sm font-bold text-white">1 USD ≈ {currentRate.toFixed(0)} MPH</span>
                        </div>

                        <button 
                            onClick={handleTrade}
                            className={`w-full py-4 rounded-xl font-bold text-sm shadow-lg transition-transform active:scale-95 ${
                                action === 'buy' 
                                    ? 'bg-green-600 hover:bg-green-500 shadow-green-900/20 text-white' 
                                    : 'bg-red-600 hover:bg-red-500 shadow-red-900/20 text-white'
                            }`}
                        >
                            {action === 'buy' ? 'COMPRAR MPH' : 'VENDER MPH'}
                        </button>

                        <p className="text-[10px] text-center text-gray-500">
                            Taxa de Queima: 2% (Burn Protocol)
                        </p>
                    </div>
                ) : (
                    <div className="animate-in fade-in h-[280px] flex flex-col">
                        {/* P2P Order Book Simulation */}
                        <div className="flex justify-between text-[10px] text-gray-500 mb-2 px-2 uppercase font-bold">
                            <span>Preço (USD)</span>
                            <span>Quant (MPH)</span>
                            <span>Total</span>
                        </div>
                        <div className="flex-1 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                            {/* Sell Orders (Red) */}
                            {[...Array(5)].map((_, i) => {
                                const p = (1/currentRate) * (1 + (i*0.01));
                                const q = 1000 + (i*500);
                                return (
                                    <div key={`sell-${i}`} className="flex justify-between text-xs py-1 px-2 hover:bg-white/5 rounded cursor-pointer group">
                                        <span className="text-red-400 font-mono">{p.toFixed(4)}</span>
                                        <span className="text-white">{q}</span>
                                        <span className="text-gray-500 group-hover:text-white transition-colors">${(p*q).toFixed(2)}</span>
                                    </div>
                                )
                            })}
                            
                            <div className="py-2 border-y border-white/5 my-2 text-center text-xs font-bold text-blue-400">
                                {currentRate.toFixed(0)} MPH / USD
                            </div>

                            {/* Buy Orders (Green) */}
                            {[...Array(5)].map((_, i) => {
                                const p = (1/currentRate) * (1 - (i*0.01));
                                const q = 2000 + (i*150);
                                return (
                                    <div key={`buy-${i}`} className="flex justify-between text-xs py-1 px-2 hover:bg-white/5 rounded cursor-pointer group">
                                        <span className="text-green-400 font-mono">{p.toFixed(4)}</span>
                                        <span className="text-white">{q}</span>
                                        <span className="text-gray-500 group-hover:text-white transition-colors">${(p*q).toFixed(2)}</span>
                                    </div>
                                )
                            })}
                        </div>
                        
                        <div className="mt-3 pt-3 border-t border-white/10">
                            <button className="w-full py-3 bg-[#27272a] hover:bg-[#3f3f46] rounded-xl text-xs font-bold text-white transition-colors">
                                CRIAR OFERTA
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
