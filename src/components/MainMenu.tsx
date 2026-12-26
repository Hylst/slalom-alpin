import React from 'react';
import { Play, Infinity, Wrench, HelpCircle, ShoppingBag, ArrowRight, Sparkles, Award, Heart, Code } from 'lucide-react';
import { GameMode, TrackMode, UserSaveData } from '../types/game';
import { CAREER_TRACKS } from '../data/tracks';
import { SHOP_ITEMS } from '../data/shopItems';
import { sound } from '../utils/audio';

interface MainMenuProps {
  setGameMode: (mode: GameMode) => void;
  setTrackMode: (mode: TrackMode) => void;
  saveData: UserSaveData;
}

export const MainMenu: React.FC<MainMenuProps> = ({ setGameMode, setTrackMode, saveData }) => {
  const unlockedCount = saveData.unlockedTracks.length;
  const totalCareer = CAREER_TRACKS.length;
  const currentSuit = SHOP_ITEMS.find(i => i.id === saveData.equippedSuit) || SHOP_ITEMS[0];
  const currentSkis = SHOP_ITEMS.find(i => i.id === saveData.equippedSkis) || SHOP_ITEMS[4];
  const currentSpray = SHOP_ITEMS.find(i => i.id === saveData.equippedSpray) || SHOP_ITEMS[8];

  const activateOnKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.currentTarget.click();
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-8 px-3 sm:px-8 max-w-7xl mx-auto flex flex-col justify-between items-center relative">
      {/* Fond décoratif montagne */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute bottom-0 left-0 right-0 h-96 bg-gradient-to-t from-blue-950/40 to-transparent" />
        <svg className="absolute bottom-0 w-full h-64 text-slate-900/60" viewBox="0 0 1200 300" preserveAspectRatio="none">
          <polygon points="0,300 0,180 150,60 400,200 650,30 900,220 1200,80 1200,300" fill="currentColor" />
          <polygon points="100,300 300,130 550,260 800,100 1200,240 1200,300" fill="rgba(15,23,42,0.85)" />
        </svg>
        {/* Flocons animés CSS */}
        <div className="absolute inset-0 opacity-30">
          {Array.from({ length: 30 }).map((_, i) => (
            <div key={i} className="absolute rounded-full bg-white animate-pulse"
              style={{
                width: `${2 + Math.random() * 4}px`,
                height: `${2 + Math.random() * 4}px`,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${2 + Math.random() * 4}s`
              }}
            />
          ))}
        </div>
      </div>

      {/* Titre héro */}
      <div className="text-center max-w-3xl mt-2 sm:mt-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-400 mb-4 text-xs sm:text-sm font-bold tracking-wide shadow-md">
          <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: '3s' }} />
          <span>Expérience de Slalom Alpin en 2.5D</span>
        </div>
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-black italic tracking-tight text-white mb-3 drop-shadow-2xl">
          DÉVALEZ LA <span className="bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-400 bg-clip-text text-transparent">PENTE.</span>
        </h1>
        <p className="text-base sm:text-lg text-slate-300 leading-relaxed px-2">
          Maîtrisez le passage de portes à haute vitesse, enchaînez des sauts spectaculaires, survivez au verglas et évitez les pénalités de temps dévastatrices.
        </p>
      </div>

      {/* Cartes de mode */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 w-full max-w-5xl my-8 sm:my-10">
        {/* Carrière */}
        <div role="button" tabIndex={0} onKeyDown={activateOnKey} onClick={() => { sound.playClick(); setTrackMode('career'); setGameMode('levels'); }}
          className="group relative bg-gradient-to-b from-slate-900 to-slate-950 hover:from-sky-950/80 hover:to-slate-900 border-2 border-slate-800 hover:border-sky-500 rounded-3xl p-6 sm:p-8 cursor-pointer transition-all duration-300 hover:-translate-y-2 shadow-xl hover:shadow-sky-500/20 flex flex-col justify-between overflow-hidden">
          <div className="absolute -right-6 -bottom-6 w-36 h-36 bg-sky-500/10 rounded-full blur-2xl group-hover:bg-sky-500/20 transition-all" />
          <div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-sky-500 text-white flex items-center justify-center mb-5 shadow-lg shadow-sky-500/30 group-hover:scale-110 transition-transform">
              <Play className="w-6 h-6 fill-current ml-0.5" />
            </div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl sm:text-2xl font-extrabold text-white group-hover:text-sky-300 transition-colors">Tour Carrière</h2>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">{unlockedCount}/{totalCareer}</span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              Conquérez 8 sommets alpins mythiques avec difficulté progressive, conditions météo variées et standards olympiques.
            </p>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-sky-400 font-bold group-hover:translate-x-1 transition-transform text-sm">
            <span>Choisir une Montagne</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>

        {/* Descente Infinie */}
        <div role="button" tabIndex={0} onKeyDown={activateOnKey} onClick={() => { sound.playClick(); setTrackMode('endless'); setGameMode('playing'); }}
          className="group relative bg-gradient-to-b from-slate-900 to-slate-950 hover:from-indigo-950/80 hover:to-slate-900 border-2 border-slate-800 hover:border-indigo-500 rounded-3xl p-6 sm:p-8 cursor-pointer transition-all duration-300 hover:-translate-y-2 shadow-xl hover:shadow-indigo-500/20 flex flex-col justify-between overflow-hidden">
          <div className="absolute -right-6 -bottom-6 w-36 h-36 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all" />
          <div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-indigo-500 text-white flex items-center justify-center mb-5 shadow-lg shadow-indigo-500/30 group-hover:scale-110 transition-transform">
              <Infinity className="w-6 h-6" />
            </div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl sm:text-2xl font-extrabold text-white group-hover:text-indigo-300 transition-colors">Descente Infinie</h2>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">∞ Slalom</span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              Une piste infinie générée au hasard où la vitesse augmente sans cesse. Testez votre endurance !
            </p>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-indigo-400 font-bold group-hover:translate-x-1 transition-transform text-sm">
            <span>Lancer la Descente Libre</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>

        {/* Labo Sandbox */}
        <div role="button" tabIndex={0} onKeyDown={activateOnKey} onClick={() => { sound.playClick(); setTrackMode('custom'); setGameMode('builder'); }}
          className="group relative bg-gradient-to-b from-slate-900 to-slate-950 hover:from-amber-950/80 hover:to-slate-900 border-2 border-slate-800 hover:border-amber-500 rounded-3xl p-6 sm:p-8 cursor-pointer transition-all duration-300 hover:-translate-y-2 shadow-xl hover:shadow-amber-500/20 flex flex-col justify-between overflow-hidden">
          <div className="absolute -right-6 -bottom-6 w-36 h-36 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-all" />
          <div>
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-amber-500 text-white flex items-center justify-center mb-5 shadow-lg shadow-amber-500/30 group-hover:scale-110 transition-transform">
              <Wrench className="w-6 h-6" />
            </div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl sm:text-2xl font-extrabold text-white group-hover:text-amber-300 transition-colors">Labo Personnalisé</h2>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">Créateur</span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              Concevez votre propre piste de slalom ! Ajustez la pente, la largeur des portes, la météo et les obstacles.
            </p>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-amber-400 font-bold group-hover:translate-x-1 transition-transform text-sm">
            <span>Ouvrir le Créateur</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Barre équipement & crédits */}
      <div className="w-full max-w-5xl bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center">
              <Award className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <p className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">Combinaison</p>
              <p className="text-sm font-extrabold text-white flex items-center gap-1.5">
                {currentSuit.name}
                <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: currentSuit.previewColor }} />
              </p>
            </div>
          </div>
          <div className="h-6 w-px bg-slate-800 hidden md:block" />
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">Skis</p>
              <p className="text-sm font-extrabold text-white">{currentSkis.name}</p>
            </div>
          </div>
          <div className="h-6 w-px bg-slate-800 hidden md:block" />
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <p className="text-[11px] text-slate-400 uppercase font-bold tracking-wider">Traînée</p>
              <p className="text-sm font-extrabold text-white">{currentSpray.name}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <button onClick={() => { sound.playClick(); setGameMode('how-to'); }}
            className="flex-1 md:flex-none flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-4 py-2.5 rounded-2xl transition-all hover:scale-105 active:scale-95 border border-slate-700 text-sm">
            <HelpCircle className="w-4 h-4 text-sky-400" />
            <span>Comment Jouer</span>
          </button>
          <button onClick={() => { sound.playClick(); setGameMode('shop'); }}
            className="flex-1 md:flex-none flex items-center justify-center gap-1.5 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-bold px-5 py-2.5 rounded-2xl transition-all hover:scale-105 active:scale-95 shadow-lg shadow-sky-500/25 text-sm">
            <ShoppingBag className="w-4 h-4" />
            <span>Boutique</span>
          </button>
        </div>
      </div>

      {/* Crédits */}
      <div className="mt-6 text-center opacity-60 hover:opacity-100 transition-opacity">
        <p className="text-xs text-slate-400 flex items-center justify-center gap-1.5">
          <Code className="w-3.5 h-3.5 text-sky-500" />
          Créé par <strong className="text-sky-400">Hylst - Geoffroy</strong> avec l'aide d'une IA · Graphismes générés par IA
          <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
        </p>
      </div>
    </div>
  );
};
