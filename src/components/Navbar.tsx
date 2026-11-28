import React from 'react';
import { Volume2, VolumeX, ShoppingBag, Trophy, Home, Coins, Gauge, Maximize, Minimize, Music } from 'lucide-react';
import { GameMode, UserSaveData } from '../types/game';
import { sound } from '../utils/audio';

interface NavbarProps {
  currentMode: GameMode;
  setGameMode: (mode: GameMode) => void;
  saveData: UserSaveData;
  updateSaveData: (updater: (prev: UserSaveData) => UserSaveData) => void;
  isFullscreen: boolean;
  toggleFullscreen: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentMode,
  setGameMode,
  saveData,
  updateSaveData,
  isFullscreen,
  toggleFullscreen
}) => {
  const toggleSound = () => {
    const next = !saveData.soundEnabled;
    sound.enabled = next;
    if (next) { sound.playClick(); sound.startMusic(); } else { sound.stopMusic(); }
    updateSaveData(prev => ({ ...prev, soundEnabled: next }));
  };

  const toggleUnit = () => {
    sound.playClick();
    updateSaveData(prev => ({ ...prev, speedUnit: prev.speedUnit === 'MPH' ? 'KMH' : 'MPH' }));
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-slate-950/85 backdrop-blur-xl border-b border-sky-900/40 py-2.5 px-3 sm:px-6 flex justify-between items-center shadow-2xl shadow-black/30">
      <div
        className="flex items-center gap-2.5 cursor-pointer group"
        onClick={() => { sound.playClick(); setGameMode('menu'); }}
      >
        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-blue-700 flex items-center justify-center shadow-lg shadow-sky-500/30 group-hover:scale-110 transition-transform">
          <span className="text-xl sm:text-2xl font-black text-white italic drop-shadow-md">⛷</span>
        </div>
        <div className="hidden sm:block">
          <h1 className="text-sm font-extrabold tracking-wider bg-gradient-to-r from-white via-sky-200 to-sky-400 bg-clip-text text-transparent leading-tight">
            SLALOM ALPIN
          </h1>
          <p className="text-[11px] font-semibold text-sky-500/80 tracking-widest uppercase">par Hylst - Geoffroy</p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2.5">
        {/* Pièces */}
        <div className="flex items-center gap-1.5 bg-slate-900/90 border border-amber-500/30 px-2.5 py-1 rounded-full shadow-inner">
          <Coins className="w-4 h-4 text-amber-400" />
          <span className="font-bold text-amber-400 text-xs sm:text-sm">{saveData.coins.toLocaleString()}</span>
        </div>

        {currentMode !== 'menu' && (
          <button onClick={() => { sound.playClick(); setGameMode('menu'); }} aria-label="Menu"
            className="flex items-center gap-1 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all hover:scale-105 active:scale-95" title="Menu">
            <Home className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden md:inline">Menu</span>
          </button>
        )}

        <button onClick={toggleUnit}
          className="flex items-center gap-1 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sky-300 px-2.5 py-1.5 rounded-xl text-[11px] font-bold tracking-wider transition-all hover:scale-105 active:scale-95" title="Unité de vitesse">
          <Gauge className="w-3.5 h-3.5 text-sky-400" />
          <span>{saveData.speedUnit}</span>
        </button>

        <button onClick={() => { sound.playClick(); setGameMode('shop'); }} aria-label="Garage"
          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all hover:scale-105 active:scale-95 border ${
            currentMode === 'shop' ? 'bg-sky-600 border-sky-400 text-white shadow-lg shadow-sky-500/30' : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
          }`}>
          <ShoppingBag className="w-3.5 h-3.5 text-sky-400" />
          <span className="hidden sm:inline">Garage</span>
        </button>

        <button onClick={() => { sound.playClick(); setGameMode('trophies'); }} aria-label="Records"
          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all hover:scale-105 active:scale-95 border ${
            currentMode === 'trophies' ? 'bg-amber-600 border-amber-400 text-white shadow-lg shadow-amber-500/30' : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
          }`}>
          <Trophy className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden sm:inline">Records</span>
        </button>

        {/* Plein Écran */}
        <button onClick={toggleFullscreen}
          className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 transition-all hover:scale-105 active:scale-95" title="Plein écran">
          {isFullscreen ? <Minimize className="w-4 h-4 text-sky-400" /> : <Maximize className="w-4 h-4 text-sky-400" />}
        </button>

        {/* Son */}
        <button onClick={toggleSound}
          className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 transition-all hover:scale-105 active:scale-95" title={saveData.soundEnabled ? "Couper le son" : "Activer le son"}>
          {saveData.soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-rose-400" />}
        </button>

        {/* Musique Toggle */}
        <button onClick={() => {
          sound.musicEnabled = !sound.musicEnabled;
          if (sound.musicEnabled) sound.startMusic(); else sound.stopMusic();
        }}
          className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 transition-all hover:scale-105 active:scale-95" title="Musique d'ambiance">
          <Music className="w-4 h-4 text-purple-400" />
        </button>
      </div>
    </header>
  );
};
