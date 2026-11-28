import React from 'react';
import { Play, Lock, Award, Clock, Trophy, ArrowLeft } from 'lucide-react';
import { GameMode, TrackDefinition, UserSaveData } from '../types/game';
import { CAREER_TRACKS } from '../data/tracks';
import { sound } from '../utils/audio';

interface LevelSelectProps {
  setGameMode: (mode: GameMode) => void;
  onSelectTrack: (track: TrackDefinition) => void;
  saveData: UserSaveData;
}

export const LevelSelect: React.FC<LevelSelectProps> = ({ setGameMode, onSelectTrack, saveData }) => {
  const getDiffBadge = (d: TrackDefinition['difficulty']) => {
    switch (d) {
      case 'Beginner': return { cls: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', label: 'Débutant' };
      case 'Intermediate': return { cls: 'bg-sky-500/20 text-sky-400 border-sky-500/30', label: 'Intermédiaire' };
      case 'Expert': return { cls: 'bg-amber-500/20 text-amber-400 border-amber-500/30', label: 'Expert' };
      case 'Extreme': return { cls: 'bg-rose-500/20 text-rose-400 border-rose-500/30', label: 'Extrême' };
      case 'Olympic': return { cls: 'bg-purple-500/20 text-purple-400 border-purple-500/30', label: 'Olympique' };
    }
  };

  const getMedalColor = (time: number | undefined, track: TrackDefinition) => {
    if (!time) return 'text-slate-600';
    if (time <= track.timeLimitGold) return 'text-amber-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.6)]';
    if (time <= track.timeLimitSilver) return 'text-slate-300 drop-shadow-[0_0_8px_rgba(203,213,225,0.6)]';
    if (time <= track.timeLimitBronze) return 'text-amber-700 drop-shadow-[0_0_8px_rgba(180,83,9,0.6)]';
    return 'text-slate-500';
  };

  return (
    <div className="min-h-screen pt-20 pb-12 px-3 sm:px-8 max-w-7xl mx-auto flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button onClick={() => { sound.playClick(); setGameMode('menu'); }}
            className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 px-3 py-2 rounded-2xl font-bold transition-all hover:scale-105 active:scale-95 text-sm">
            <ArrowLeft className="w-4 h-4 text-sky-400" /><span>Retour</span>
          </button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-wide">SOMMETS CARRIÈRE</h1>
            <p className="text-xs text-slate-400">Terminez chaque sommet pour débloquer le suivant</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-2xl">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-bold text-slate-300">{Object.keys(saveData.bestTimes).length} / {CAREER_TRACKS.length} terminés</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 flex-1">
        {CAREER_TRACKS.map((track, index) => {
          const isUnlocked = track.unlockedByDefault || saveData.unlockedTracks.includes(track.id);
          const bestTime = saveData.bestTimes[track.id];
          const badge = getDiffBadge(track.difficulty);

          return (
            <div key={track.id}
              className={`group relative rounded-2xl border-2 p-5 flex flex-col justify-between transition-all duration-300 overflow-hidden ${
                isUnlocked ? 'bg-gradient-to-b from-slate-900 to-slate-950 hover:from-sky-950/40 hover:to-slate-900 border-slate-800 hover:border-sky-500 shadow-xl' : 'bg-slate-950/80 border-slate-900 opacity-60'
              }`}>
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-black uppercase tracking-widest text-slate-500">Étape {String(index + 1).padStart(2, '0')}</span>
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${badge.cls}`}>{badge.label}</span>
                </div>
                <h2 className="text-lg font-black text-white mb-0.5 group-hover:text-sky-400 transition-colors">{track.name}</h2>
                <p className="text-[11px] font-semibold text-sky-400 uppercase tracking-widest mb-3">{track.mountain}</p>
                <p className="text-xs text-slate-300 leading-relaxed mb-4 line-clamp-2">{track.description}</p>
              </div>

              <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-3 mb-4">
                <div className="grid grid-cols-3 gap-1 text-center pb-2 border-b border-slate-800 mb-2">
                  <div><p className="text-[11px] uppercase font-bold text-amber-400">Or</p><p className="text-[11px] font-extrabold text-white">≤ {track.timeLimitGold}s</p></div>
                  <div><p className="text-[11px] uppercase font-bold text-slate-300">Argent</p><p className="text-[11px] font-extrabold text-white">≤ {track.timeLimitSilver}s</p></div>
                  <div><p className="text-[11px] uppercase font-bold text-amber-700">Bronze</p><p className="text-[11px] font-extrabold text-white">≤ {track.timeLimitBronze}s</p></div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-sky-400" />
                    <span className="text-[11px] font-bold text-slate-300">Meilleur :</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Award className={`w-3.5 h-3.5 ${getMedalColor(bestTime, track)}`} />
                    <span className="text-sm font-black text-white">{bestTime ? `${bestTime.toFixed(2)}s` : 'aucun'}</span>
                  </div>
                </div>
              </div>

              {isUnlocked ? (
                <button onClick={() => { sound.playClick(); onSelectTrack(track); }}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-extrabold text-sm flex items-center justify-center gap-1.5 shadow-lg shadow-sky-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer">
                  <Play className="w-4 h-4 fill-current" /><span>Dévaler !</span>
                </button>
              ) : (
                <div className="w-full py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-500 font-bold text-sm flex items-center justify-center gap-1.5 cursor-not-allowed">
                  <Lock className="w-4 h-4" /><span>Verrouillé</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
