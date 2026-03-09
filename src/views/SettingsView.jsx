
import React, { useState } from 'react';
import { Edit3, Globe, Volume2, Lock, Music } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { useGameAudio } from '../hooks/useGameAudio';
import { useTranslation } from '../hooks/useTranslation';
import { SubHeader } from '../components/SubHeader';

export const SettingsView = () => {
  const { appState, setAppState, addNotification, setCurrentView } = useGame();
  const { toggleMusic } = useGameAudio();
  const { t } = useTranslation();
  const [editName, setEditName] = useState(appState.profile.username);

  const handleSaveProfile = () => {
    if (!editName.trim() || editName.length < 3) return alert('O nome deve ter pelo menos 3 caracteres.');
    setAppState(prev => ({ ...prev, profile: { ...prev.profile, username: editName } }));
    addNotification('Perfil atualizado com sucesso.', 'SYSTEM');
    alert('Perfil atualizado com sucesso!');
  };

  const toggleSound = () => {
    setAppState(prev => ({...prev, settings: {...prev.settings, sound: !prev.settings.sound}}));
    if (appState.settings.sound) {
       toggleMusic(false);
    }
  };

  const handleLanguageChange = (e) => {
    setAppState(prev => ({
      ...prev,
      settings: { ...prev.settings, language: e.target.value }
    }));
  };

  const handleVolumeChange = (type, e) => {
    const val = parseFloat(e.target.value);
    setAppState(prev => ({
        ...prev, 
        settings: { 
            ...prev.settings, 
            [type]: val 
        }
    }));
  };

  return (
    <div className="mt-4 animate-in fade-in pb-10 space-y-4">
      <SubHeader title={t('settings.title')} onBack={() => setCurrentView('menu')} />

      <div className="bg-[#18181b] rounded-2xl border border-white/5 overflow-hidden mb-4">
        <div className="p-5 flex flex-col gap-4">
          <h3 className="text-sm font-bold flex items-center gap-2"><Edit3 size={16} className="text-purple-400"/> {t('settings.profile')}</h3>
          
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gray-700 overflow-hidden border-2 border-purple-500">
              <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${editName}`} alt="Preview" />
            </div>
            <div className="flex-1">
              <label className="text-[10px] text-gray-500 uppercase font-bold mb-1 block">{t('settings.username')}</label>
              <input 
                type="text" 
                value={editName}
                onChange={e => setEditName(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-purple-500 transition-colors"
              />
            </div>
          </div>
          
          <button 
            onClick={handleSaveProfile}
            className="w-full bg-purple-600 hover:bg-purple-500 py-3 rounded-xl text-xs font-bold transition-colors shadow-lg shadow-purple-600/20"
          >
            {t('settings.save_changes')}
          </button>
        </div>
      </div>

      <div className="bg-[#18181b] rounded-2xl border border-white/5 overflow-hidden">
        <div className="p-4 border-b border-white/5 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Globe size={18} className="text-blue-400" />
            <span className="text-sm font-medium">{t('settings.language')}</span>
          </div>
          <select 
            value={appState.settings.language || 'pt-BR'} 
            onChange={handleLanguageChange}
            className="bg-black/40 border border-white/10 text-xs rounded px-2 py-1 text-white outline-none"
          >
            <option value="pt-BR">Português (BR)</option>
            <option value="en-US">English</option>
            <option value="es-ES">Español</option>
          </select>
        </div>

        <div className="p-4 border-b border-white/5 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Volume2 size={18} className="text-yellow-400" />
            <span className="text-sm font-medium">{t('settings.sound_general')}</span>
          </div>
          <button 
            className={`w-10 h-5 rounded-full relative transition-colors ${appState.settings.sound ? 'bg-[#39ff14]' : 'bg-gray-600'}`}
            onClick={toggleSound}
          >
            <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${appState.settings.sound ? 'translate-x-5' : 'translate-x-1'}`} />
          </button>
        </div>

        {appState.settings.sound && (
            <>
                <div className="p-4 border-b border-white/5">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                            <Music size={18} className="text-pink-400" />
                            <span className="text-sm font-medium">{t('settings.music_vol')}</span>
                        </div>
                        <span className="text-xs text-gray-400">{Math.round((appState.settings.musicVolume || 0.5) * 100)}%</span>
                    </div>
                    <input 
                        type="range" 
                        min="0" max="1" step="0.05" 
                        value={appState.settings.musicVolume || 0.5} 
                        onChange={(e) => handleVolumeChange('musicVolume', e)}
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                    />
                </div>
                <div className="p-4 border-b border-white/5">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                            <Volume2 size={18} className="text-green-400" />
                            <span className="text-sm font-medium">{t('settings.sfx_vol')}</span>
                        </div>
                        <span className="text-xs text-gray-400">{Math.round((appState.settings.sfxVolume || 1.0) * 100)}%</span>
                    </div>
                    <input 
                        type="range" 
                        min="0" max="1" step="0.05" 
                        value={appState.settings.sfxVolume || 1.0} 
                        onChange={(e) => handleVolumeChange('sfxVolume', e)}
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                    />
                </div>
            </>
        )}

        <div className="p-4 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <Lock size={18} className="text-pink-400" />
            <span className="text-sm font-medium">{t('settings.financial_pass')}</span>
          </div>
          <p className="text-xs text-gray-500">{t('settings.financial_desc')}</p>
          <button className="bg-[#27272a] text-xs font-bold py-2 rounded-lg border border-white/5 hover:bg-white/10 transition-colors">
            {appState.settings.hasFinancialPassword ? t('settings.change_pass') : t('settings.config_pass')}
          </button>
        </div>
      </div>
    </div>
  );
};
