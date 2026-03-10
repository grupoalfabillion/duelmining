import React, { useState } from 'react';
import { Trophy, Calendar, Users, ArrowRight, Medal, Crown, Heart, Globe, Play, Gamepad2 } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { useTranslation } from '../hooks/useTranslation';
import { NEON_PINK, NEON_GREEN } from '../constants';
import { useGameAudio } from '../hooks/useGameAudio';
import { LobbyView } from './LobbyView';

export const ArcadeView = () => {
    const { appState, setCurrentView, addTransaction } = useGame();
    const { t } = useTranslation();
    const { triggerEffect } = useGameAudio();
    const [activeTab, setActiveTab] = useState('lobby'); // 'lobby', 'rankings', 'tournaments'

    // Mock Data (In a real app, this would come from context or API)
    const rankings = {
        monthly: {
            pool: 12503,
            users: [
                { id: 1, name: "CryptoKing", avatar: "mp_p1", score: 15400 },
                { id: 2, name: "MinerX", avatar: "mp_p4", score: 12300 },
                { id: 3, name: "BitHunter", avatar: "mp_p2", score: 9800 },
                { id: 4, name: "SatoshiFan", avatar: "mp_p5", score: 8500 },
                { id: 5, name: "BlockMaster", avatar: "mp_p7", score: 7200 }
            ]
        },
        biweekly: {
            pool: 4201,
            users: [
                { id: 1, name: "SpeedRacer", avatar: "mp_p2", score: 5400 },
                { id: 2, name: "CryptoKing", avatar: "mp_p1", score: 4800 },
                { id: 3, name: "LuckyStrike", avatar: "mp_p3", score: 3200 }
            ]
        }
    };

    const tournaments = {
        pool: 15005,
        list: [
            { id: 1, name: "Torneio Brazil", participants: 12, status: 'open', entryFee: 500, prizePool: 5000, color: 'yellow' },
            { id: 2, name: "Torneio América", participants: 0, status: 'upcoming', entryFee: 500, prizePool: 8000, color: 'green' },
            { id: 3, name: "Torneio Nordeste", participants: 28, status: 'live', entryFee: 500, prizePool: 2000, color: 'blue' }
        ]
    };

    const ong = {
        name: "ONG Jardim das Borboletas",
        totalDonated: 45000,
        pool: 1201.00
    };

    const handleJoinTournament = (tournament) => {
        if (appState.wallet.mph < tournament.entryFee) {
            triggerEffect('defeat');
            alert("Saldo insuficiente!");
            return;
        }
        triggerEffect('click');
        addTransaction(`JOIN_TOURNAMENT_${tournament.id}`, -tournament.entryFee, 'MPH');
        alert(`Inscrito no ${tournament.name}! Boa sorte.`);
    };

    return (
        <div className="animate-in fade-in pb-20">
            {/* Navigation Tabs */}
            <div className="flex justify-center gap-2 mb-6 bg-[#18181b] p-1 rounded-xl border border-white/10">
                <button 
                    onClick={() => { triggerEffect('click'); setActiveTab('lobby'); }}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'lobby' ? 'bg-[#27272a] text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                >
                    {t('lobby')}
                </button>
                <button 
                    onClick={() => { triggerEffect('click'); setActiveTab('rankings'); }}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'rankings' ? 'bg-yellow-500 text-black shadow-lg shadow-yellow-500/20' : 'text-gray-400 hover:text-white'}`}
                >
                    {t('rankings')}
                </button>
                <button 
                    onClick={() => { triggerEffect('click'); setActiveTab('tournaments'); }}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'tournaments' ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20' : 'text-gray-400 hover:text-white'}`}
                >
                    {t('tournaments')}
                </button>
            </div>

            {/* Content Area */}
            {activeTab === 'lobby' && (
                <LobbyView />
            )}

            {activeTab === 'rankings' && (
                <div className="space-y-6">
                    <PvpRankings rankings={rankings} t={t} />
                    <OngSection ong={ong} t={t} />
                </div>
            )}

            {activeTab === 'tournaments' && (
                <div className="space-y-6">
                    <PvpTournaments tournaments={tournaments} t={t} onJoin={handleJoinTournament} />
                    <OngSection ong={ong} t={t} />
                </div>
            )}
        </div>
    );
};

// --- Sub Components ---

const PvpRankings = ({ rankings, t }) => {
    const [tab, setTab] = useState('monthly'); // 'monthly', 'biweekly'
    const currentRanking = tab === 'monthly' ? rankings.monthly : rankings.biweekly;
    const pool = currentRanking.pool;

    const getPrizeShare = (position) => {
        if (position === 1) return 0.40;
        if (position === 2) return 0.15;
        if (position === 3) return 0.10;
        if (position >= 4 && position <= 10) return 0.05;
        return 0;
    };

    return (
        <div className="bg-[#18181b] rounded-2xl border border-yellow-500/30 overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-yellow-500 to-amber-600" />
            <div className="p-4">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Trophy className="text-yellow-400" size={20} /> Ranking Global
                    </h3>
                    <div className="flex bg-black/40 rounded-lg p-1">
                        <button 
                            onClick={() => setTab('monthly')}
                            className={`px-3 py-1 text-[10px] rounded transition-all ${tab === 'monthly' ? 'bg-yellow-500 text-black font-bold' : 'text-gray-400'}`}
                        >
                            Mensal
                        </button>
                        <button 
                            onClick={() => setTab('biweekly')}
                            className={`px-3 py-1 text-[10px] rounded transition-all ${tab === 'biweekly' ? 'bg-yellow-500 text-black font-bold' : 'text-gray-400'}`}
                        >
                            Quinzenal
                        </button>
                    </div>
                </div>

                <div className="text-center mb-6 bg-gradient-to-b from-yellow-900/20 to-black/40 py-4 rounded-xl border border-yellow-500/20">
                    <p className="text-[10px] text-yellow-500 uppercase tracking-widest mb-1">Fundo de Prêmios</p>
                    <p className="text-3xl font-black text-yellow-400 drop-shadow-sm">{pool.toLocaleString()} MPH</p>
                </div>

                <div className="space-y-2">
                    {currentRanking.users.map((user, index) => {
                        const position = index + 1;
                        const prize = pool * getPrizeShare(position);
                        
                        let rankIcon = <span className="font-mono font-bold text-gray-500 w-6 text-center">{position}º</span>;
                        if (position === 1) rankIcon = <Crown size={20} className="text-yellow-400 w-6" />;
                        if (position === 2) rankIcon = <Medal size={20} className="text-gray-300 w-6" />;
                        if (position === 3) rankIcon = <Medal size={20} className="text-amber-600 w-6" />;

                        return (
                            <div key={user.id} className={`flex items-center justify-between p-3 rounded-xl border transition-all ${position === 1 ? 'bg-yellow-500/10 border-yellow-500/30 shadow-[0_0_10px_rgba(234,179,8,0.1)]' : 'bg-white/5 border-white/5'}`}>
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center justify-center w-8">
                                        {rankIcon}
                                    </div>
                                    <div className="w-8 h-8 rounded-lg bg-gray-700 overflow-hidden border border-white/10">
                                        <img src={`/assets/persona/${user.avatar}.svg`} alt="avatar" className="w-full h-full object-cover" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-white">{user.name}</p>
                                        <p className="text-[10px] text-gray-400">{user.score} pts</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] text-gray-500">Prêmio Est.</p>
                                    <p className="font-mono font-bold text-green-400 text-xs">+{prize.toFixed(0)} MPH</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

const PvpTournaments = ({ tournaments, t, onJoin }) => {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between mb-2 px-1">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Trophy className="text-purple-400" size={20} /> Torneios & Eventos
                </h3>
                <div className="text-right">
                    <p className="text-[10px] text-gray-400 uppercase tracking-wider">Fundo Acumulado</p>
                    <p className="text-sm font-mono font-bold text-purple-400">{(tournaments.pool || 0).toLocaleString()} MPH</p>
                </div>
            </div>

            <div className="grid gap-4">
                {tournaments.list.map((tournament) => {
                    const statusConfig = {
                        open: { 
                            label: 'ABERTO', 
                            color: 'text-green-400 border-green-500/30 bg-green-500/10',
                            gradient: 'from-green-900/20 to-black',
                            border: 'border-green-500/30'
                        },
                        live: { 
                            label: 'AO VIVO', 
                            color: 'text-red-400 border-red-500/30 bg-red-500/10 animate-pulse',
                            gradient: 'from-red-900/20 to-black',
                            border: 'border-red-500/30'
                        },
                        upcoming: { 
                            label: 'EM BREVE', 
                            color: 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10',
                            gradient: 'from-yellow-900/20 to-black',
                            border: 'border-yellow-500/30'
                        }
                    };

                    const config = statusConfig[tournament.status] || statusConfig.upcoming;

                    return (
                        <div key={tournament.id} className={`rounded-2xl border p-5 relative overflow-hidden bg-gradient-to-br ${config.gradient} ${config.border}`}>
                            <div className="absolute top-4 right-4">
                                <span className={`text-[10px] font-bold px-2 py-1 rounded border ${config.color}`}>
                                    {config.label}
                                </span>
                            </div>

                            <div className="mb-6">
                                <h4 className="text-lg font-bold text-white mb-2">{tournament.name}</h4>
                                <div className="flex gap-4 text-xs text-gray-400">
                                    <span className="flex items-center gap-1"><Users size={12}/> {tournament.participants} Participantes</span>
                                    <span className="flex items-center gap-1"><Calendar size={12}/> {tournament.status === 'live' ? 'Em andamento' : 'Em breve'}</span>
                                </div>
                            </div>

                            <div className="flex items-end justify-between mb-4">
                                <div>
                                    <p className="text-[10px] text-gray-500 mb-1">Entrada</p>
                                    <p className="text-xl font-mono font-bold text-white">{tournament.entryFee} MPH</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] text-gray-500 mb-1">Fundo de Prêmios</p>
                                    <p className="text-xl font-mono font-bold text-yellow-400">{tournament.prizePool} MPH</p>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-white/10 flex justify-between items-center">
                                <p className="text-[10px] text-gray-500">
                                    50% p/ Sorteio • 50% p/ Empresa
                                </p>
                                <button 
                                    disabled={tournament.status !== 'open'}
                                    onClick={() => onJoin(tournament)}
                                    className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all ${tournament.status === 'open' ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-500/20' : 'bg-white/5 text-gray-500 cursor-not-allowed'}`}
                                >
                                    {tournament.status === 'open' ? 'PARTICIPAR' : 'FECHADO'} {tournament.status === 'open' && <ArrowRight size={14} />}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const OngSection = ({ ong, t }) => {
    return (
        <div className="rounded-2xl bg-[#18181b] border border-pink-500/20 overflow-hidden relative p-5">
            <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500 blur-[60px] opacity-10 rounded-full pointer-events-none"></div>
            
            <div className="flex items-start gap-4 z-10 relative">
                <div className="bg-pink-500/10 p-3 rounded-xl border border-pink-500/20">
                    <Heart className="text-pink-500 animate-pulse" size={24} fill="currentColor" />
                </div>
                
                <div className="flex-1">
                    <h3 className="text-base font-bold text-white mb-1">Impacto Social</h3>
                    <p className="text-xs text-gray-400 mb-4 leading-relaxed">
                        10% de todas as taxas são doadas para a <span className="text-pink-400 font-bold underline decoration-pink-500/50">{ong.name}</span>.
                    </p>
                    
                    <div className="flex items-center gap-6 mb-4">
                        <div>
                            <p className="text-[9px] text-gray-500 uppercase tracking-wider mb-0.5">Total Doado</p>
                            <p className="text-base font-mono font-bold text-pink-400">
                                {ong.totalDonated.toLocaleString()} MPH
                            </p>
                        </div>
                        <div className="pl-6 border-l border-white/10">
                            <p className="text-[9px] text-gray-500 uppercase tracking-wider mb-0.5">Acumulado Atual</p>
                            <p className="text-base font-mono font-bold text-white">
                                {ong.pool.toFixed(2)} MPH
                            </p>
                        </div>
                    </div>
                    
                    <a 
                        href="https://www.instagram.com/jardimdasborboletas/" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[10px] text-pink-400 hover:text-pink-300 transition-colors bg-pink-500/5 px-2 py-1 rounded-full border border-pink-500/10"
                    >
                        <Globe size={10} /> @jardimdasborboletas
                    </a>
                </div>
            </div>
        </div>
    );
};
