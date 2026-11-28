import React, { useEffect, useState } from 'react';
import { Award, Clock, Coins, RotateCcw, ArrowRight, ShieldAlert, Sparkles, Flame, Check, Home } from 'lucide-react';
import confetti from 'canvas-confetti';
import { GameMode, MedalType, RunResult, TrackDefinition, UserSaveData } from '../types/game';
import { CAREER_TRACKS } from '../data/tracks';
import { sound } from '../utils/audio';

interface Props { result: RunResult; saveData: UserSaveData; setGameMode: (m: GameMode) => void; onRetry: () => void; onNextTrack?: (t: TrackDefinition) => void; }

export const RunSummaryModal: React.FC<Props> = ({ result, saveData, setGameMode, onRetry, onNextTrack }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (result.medalAwarded === 'gold' || result.isNewBest) {
      sound.playFanfare();
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
      setTimeout(() => { confetti({ particleCount: 80, angle: 60, spread: 55, origin: { x: 0 } }); confetti({ particleCount: 80, angle: 120, spread: 55, origin: { x: 1 } }); }, 300);
    } else { sound.playCoin(); }
    setShow(true);
  }, [result]);

  const medalIcon = (m: MedalType) => {
    switch (m) {
      case 'gold': return <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-tr from-amber-500 via-yellow-300 to-amber-600 flex items-center justify-center shadow-2xl shadow-yellow-500/50 border-4 border-white animate-bounce"><Award className="w-12 h-12 text-slate-950 stroke-[2.5]" /></div>;
      case 'silver': return <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-tr from-slate-300 via-white to-slate-400 flex items-center justify-center shadow-2xl border-4 border-white"><Award className="w-12 h-12 text-slate-950 stroke-[2.5]" /></div>;
      case 'bronze': return <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-tr from-amber-800 via-amber-600 to-amber-900 flex items-center justify-center shadow-2xl border-4 border-white"><Award className="w-12 h-12 text-white stroke-[2.5]" /></div>;
      default: return <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-slate-800 flex items-center justify-center border-4 border-slate-700 text-slate-400 font-extrabold text-sm uppercase">Pas de médaille</div>;
    }
  };

  const medalLabel: Record<MedalType, string> = { gold: 'Médaille d\'Or décernée', silver: 'Médaille d\'Argent décernée', bronze: 'Médaille de Bronze décernée', none: 'Descente terminée' };
  const nextTrack = CAREER_TRACKS.findIndex(t => t.id === result.trackId) >= 0 && CAREER_TRACKS.findIndex(t => t.id === result.trackId) < CAREER_TRACKS.length - 1
    ? CAREER_TRACKS[CAREER_TRACKS.findIndex(t => t.id === result.trackId) + 1] : null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-5 sm:p-8 shadow-2xl relative overflow-hidden flex flex-col items-center">
        <div className="absolute top-0 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />

        <div className="text-center mb-4">
          <span className="text-[11px] font-black uppercase tracking-widest text-sky-400 block mb-0.5">{result.trackName}</span>
          <h1 className="text-2xl sm:text-4xl font-black italic tracking-wide text-white">
            {result.isCompleted ? 'DESCENTE TERMINÉE !' : 'CHUTE !'}
          </h1>
          {result.isNewBest && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 font-black text-[11px] uppercase tracking-wider mt-1.5 shadow-lg animate-pulse">
              <Sparkles className="w-3 h-3 fill-current" />Nouveau Record Personnel !
            </span>
          )}
        </div>

        <div className="my-3 flex flex-col items-center">{medalIcon(result.medalAwarded)}
          <span className="font-extrabold text-white text-sm capitalize mt-2 tracking-wider">{medalLabel[result.medalAwarded]}</span>
        </div>

        <div className={`w-full bg-slate-950/80 border border-slate-800/80 rounded-xl p-4 my-4 space-y-2.5 transition-all duration-500 ${show ? 'opacity-100' : 'opacity-0 translate-y-4'}`}>
          <div className="flex items-center justify-between text-sm pb-2 border-b border-slate-800">
            <span className="text-slate-400 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-sky-400" />Temps brut :</span>
            <span className="font-mono font-bold text-slate-200">{result.rawTime.toFixed(2)}s</span>
          </div>
          {result.gatesMissed > 0 && (
            <div className="flex items-center justify-between text-sm pb-2 border-b border-slate-800">
              <span className="text-rose-400 flex items-center gap-1.5 font-bold"><ShieldAlert className="w-3.5 h-3.5" />Pénalités ({result.gatesMissed} manquées) :</span>
              <span className="font-mono font-black text-rose-400">+{result.penaltyTime.toFixed(2)}s</span>
            </div>
          )}
          <div className="flex items-center justify-between text-base font-black pb-2 border-b border-slate-800">
            <span className="text-white">Temps final :</span>
            <span className="font-mono text-amber-400 text-lg">{result.finalTime.toFixed(2)}s</span>
          </div>
          <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
            <div className="flex items-center justify-between bg-slate-900/60 p-2 rounded-lg border border-slate-800/60">
              <span className="text-slate-400">Portes :</span>
              <span className="font-mono font-bold text-white flex items-center gap-0.5"><Check className="w-3 h-3 text-emerald-400" />{result.gatesCleared}/{result.totalGates}</span>
            </div>
            <div className="flex items-center justify-between bg-slate-900/60 p-2 rounded-lg border border-slate-800/60">
              <span className="text-slate-400">Vitesse max :</span>
              <span className="font-mono font-bold text-sky-400 flex items-center gap-0.5"><Flame className="w-3 h-3" />{result.topSpeedReached.toFixed(0)} {saveData.speedUnit}</span>
            </div>
            <div className="flex items-center justify-between bg-slate-900/60 p-2 rounded-lg border border-slate-800/60">
              <span className="text-slate-400">Combo max :</span>
              <span className="font-mono font-bold text-amber-400">{result.maxCarveCombo}x</span>
            </div>
            <div className="flex items-center justify-between bg-slate-900/60 p-2 rounded-lg border border-slate-800/60">
              <span className="text-slate-400">Figures :</span>
              <span className="font-mono font-bold text-purple-400">+{result.trickScore} pts</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 bg-gradient-to-r from-amber-500/20 via-orange-500/10 to-amber-500/20 border border-amber-500/40 px-5 py-2.5 rounded-xl mb-6">
          <Coins className="w-5 h-5 text-amber-400" />
          <span className="text-slate-200 font-bold text-sm">
            Gagné <strong className="text-amber-400 text-base font-black">{result.coinsEarned}</strong> pièces
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 w-full">
          <button onClick={() => { sound.playClick(); setGameMode('menu'); }}
            className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-4 py-3 rounded-xl transition-all hover:scale-105 active:scale-95 border border-slate-700 text-sm">
            <Home className="w-4 h-4 text-sky-400" /><span>Menu</span>
          </button>
          <button onClick={() => { sound.playClick(); onRetry(); }}
            className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white font-bold px-5 py-3 rounded-xl transition-all hover:scale-105 active:scale-95 border border-slate-700 text-sm">
            <RotateCcw className="w-4 h-4 text-amber-400" /><span>Réessayer</span>
          </button>
          {nextTrack && onNextTrack && (
            <button onClick={() => { sound.playClick(); onNextTrack(nextTrack); }}
              className="flex items-center justify-center gap-1.5 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-black px-6 py-3 rounded-xl transition-all hover:scale-105 active:scale-95 shadow-lg shadow-sky-500/30 text-sm">
              <span>Sommet Suivant</span><ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
