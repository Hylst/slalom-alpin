import React from 'react';
import { X, ArrowLeft, ArrowRight, ArrowUp, ArrowDown, ShieldAlert, Sparkles, Award, Rocket, Zap, Heart, Code } from 'lucide-react';
import { GameMode } from '../types/game';
import { sound } from '../utils/audio';

interface HowToPlayModalProps { setGameMode: (mode: GameMode) => void; }

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ setGameMode }) => {
  return (
    <div className="min-h-screen pt-20 pb-12 px-3 sm:px-8 max-w-4xl mx-auto flex flex-col">
      <div className="flex items-center justify-between mb-6 bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-xl">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">COMMENT JOUER</h1>
          <p className="text-sm text-sky-400 font-semibold">Maîtrisez les mécaniques du slalom alpin</p>
        </div>
        <button onClick={() => { sound.playClick(); setGameMode('menu'); }}
          className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-2xl transition-all hover:scale-105 active:scale-95 cursor-pointer">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-5">
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-lg">
          <h2 className="text-lg font-extrabold text-white mb-5 flex items-center gap-2">
            <Zap className="w-5 h-5 text-sky-400" /><span>Contrôles du Skieur</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-slate-950/80 border border-slate-800/80 p-4 rounded-2xl">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Clavier (PC)</h3>
              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Diriger / Carver</span>
                  <div className="flex gap-1 font-mono">
                    <span className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded-lg text-xs flex items-center"><ArrowLeft className="w-3 h-3 mr-0.5"/> A</span>
                    <span className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded-lg text-xs flex items-center">D <ArrowRight className="w-3 h-3 ml-0.5"/></span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Position de vitesse (Tuck)</span>
                  <span className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-mono flex items-center"><ArrowUp className="w-3 h-3 mr-0.5"/> W</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Freinage Chasse-neige</span>
                  <span className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-mono flex items-center"><ArrowDown className="w-3 h-3 mr-0.5"/> S</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Figure aérienne</span>
                  <span className="px-2 py-0.5 bg-sky-600 border border-sky-400 text-white rounded-lg text-xs font-bold">ESPACE</span>
                </div>
              </div>
            </div>
            <div className="bg-slate-950/80 border border-slate-800/80 p-4 rounded-2xl">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Mobile / Tactile</h3>
              <p className="text-slate-300 text-sm leading-relaxed mb-3">
                Utilisez les boutons directionnels tactiles à l'écran pour diriger votre skieur dans les portes du slalom.
              </p>
              <div className="flex gap-2 flex-wrap">
                <span className="px-2.5 py-1 bg-slate-800 text-slate-300 text-[11px] rounded-xl border border-slate-700 font-semibold">← CARVER →</span>
                <span className="px-2.5 py-1 bg-amber-500/20 text-amber-300 text-[11px] rounded-xl border border-amber-500/30 font-semibold">⚡ TUCK</span>
                <span className="px-2.5 py-1 bg-rose-500/20 text-rose-300 text-[11px] rounded-xl border border-rose-500/30 font-semibold">🛑 FREIN</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-lg">
          <h2 className="text-lg font-extrabold text-white mb-5 flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" /><span>Règles des Portes & Pénalités</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-2xl flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500 text-emerald-400 flex items-center justify-center font-black text-lg mb-2">✓</div>
              <h3 className="font-bold text-white text-sm mb-1">Porte Franchie</h3>
              <p className="text-[11px] text-slate-400 leading-relaxed">Passez <strong className="text-emerald-400">entre</strong> les deux piquets. Construit votre combo et maintient l'élan.</p>
            </div>
            <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-2xl flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500 text-rose-400 flex items-center justify-center mb-2"><ShieldAlert className="w-5 h-5" /></div>
              <h3 className="font-bold text-white text-sm mb-1">Porte Manquée (+3.0s)</h3>
              <p className="text-[11px] text-slate-400 leading-relaxed">Passer à côté d'une porte ajoute <strong className="text-rose-400">+3.0 secondes</strong> de pénalité !</p>
            </div>
            <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-2xl flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500 text-amber-400 flex items-center justify-center mb-2"><Rocket className="w-5 h-5" /></div>
              <h3 className="font-bold text-white text-sm mb-1">Piquets & Obstacles</h3>
              <p className="text-[11px] text-slate-400 leading-relaxed">Toucher un piquet ralentit. Les <strong className="text-amber-400">rampes boost</strong> vous propulsent en l'air !</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-sky-950/80 via-blue-900/50 to-indigo-950/80 border border-sky-500/30 p-5 rounded-3xl flex items-center gap-3">
          <Sparkles className="w-7 h-7 text-sky-400 shrink-0 animate-bounce" />
          <div>
            <h4 className="font-bold text-white text-sm mb-1">Conseil de Pro</h4>
            <p className="text-xs text-slate-300">Anticipez vos virages en avance ! Améliorez votre équipement dans le <strong className="text-sky-400">Garage</strong> pour gagner en maniabilité et en accélération.</p>
          </div>
        </div>

        <div className="text-center pt-2 opacity-60">
          <p className="text-xs text-slate-400 flex items-center justify-center gap-1.5">
            <Code className="w-3.5 h-3.5 text-sky-500" />
            Créé par <strong className="text-sky-400">Hylst - Geoffroy</strong> avec l'aide d'une IA · Graphismes générés par IA
            <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
          </p>
        </div>
      </div>
    </div>
  );
};
