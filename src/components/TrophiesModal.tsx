import React, { useState } from 'react';
import { X, Trophy, Award, Clock, User, Calendar, ShieldCheck, Flame, ShoppingBag, Sparkles } from 'lucide-react';
import { GameMode, MedalType, UserSaveData } from '../types/game';
import { CAREER_TRACKS } from '../data/tracks';
import { loadLeaderboards } from '../utils/storage';
import { sound } from '../utils/audio';

interface TrophiesModalProps { setGameMode: (mode: GameMode) => void; saveData: UserSaveData; }

export const TrophiesModal: React.FC<TrophiesModalProps> = ({ setGameMode, saveData }) => {
  const [tab, setTab] = useState<'leaderboards' | 'achievements'>('leaderboards');
  const [selTrack, setSelTrack] = useState('track_1');
  const boards = loadLeaderboards();
  const entries = boards[selTrack] || [];

  const medalIcon = (m: MedalType) => {
    const cls = m === 'gold' ? 'text-amber-400' : m === 'silver' ? 'text-slate-300' : m === 'bronze' ? 'text-amber-700' : 'text-slate-600';
    return <Award className={`w-4 h-4 ${cls}`} />;
  };

  const hasGold = Object.values(saveData.bestScores).some(r => r.medalAwarded === 'gold');
  const hasPerfect = Object.values(saveData.bestScores).some(r => r.gatesMissed === 0 && r.isCompleted);
  const maxSpeed = Math.max(...Object.values(saveData.bestScores).map(r => r.topSpeedReached), 0);
  const maxTrick = Math.max(...Object.values(saveData.bestScores).map(r => r.trickScore), 0);
  const purchasedSuits = saveData.purchasedItems.filter(i => i.startsWith('suit_')).length;

  const ACHV = [
    { title: 'Champion d\'Or', desc: 'Décrochez votre première médaille d\'Or sur n\'importe quel sommet.', ok: hasGold, icon: <Trophy className="w-6 h-6 text-amber-400" /> },
    { title: 'Slalom Parfait', desc: 'Terminez une piste à 100% de portes franchies sans aucune pénalité.', ok: hasPerfect, icon: <ShieldCheck className="w-6 h-6 text-emerald-400" /> },
    { title: 'Démon de Vitesse', desc: 'Atteignez 105 km/h (65 MPH) lors d\'une descente.', ok: maxSpeed >= 65, icon: <Flame className="w-6 h-6 text-rose-500" /> },
    { title: 'Fashionista d\'Altitude', desc: 'Achetez au moins 3 combinaisons dans la boutique.', ok: purchasedSuits >= 3, icon: <ShoppingBag className="w-6 h-6 text-purple-400" /> },
    { title: 'Acrobate Aérien', desc: 'Marquez plus de 1 000 points de figures en un seul run.', ok: maxTrick >= 1000, icon: <Sparkles className="w-6 h-6 text-sky-400" /> },
  ];

  return (
    <div className="min-h-screen pt-20 pb-12 px-3 sm:px-8 max-w-5xl mx-auto flex flex-col">
      <div className="flex items-center justify-between mb-6 bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-xl">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">RECORDS & TROPHÉES</h1>
          <p className="text-sm text-amber-400 font-semibold">Classements et badges alpins</p>
        </div>
        <button onClick={() => { sound.playClick(); setGameMode('menu'); }}
          className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-2xl transition-all hover:scale-105 active:scale-95 cursor-pointer">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex gap-3 mb-6 bg-slate-900/60 p-1.5 rounded-2xl border border-slate-800 self-start">
        <button onClick={() => { sound.playClick(); setTab('leaderboards'); }}
          className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-extrabold text-xs transition-all ${tab === 'leaderboards' ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30' : 'text-slate-400 hover:text-slate-200'}`}>
          <Trophy className="w-3.5 h-3.5" /><span>Classements</span>
        </button>
        <button onClick={() => { sound.playClick(); setTab('achievements'); }}
          className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-extrabold text-xs transition-all ${tab === 'achievements' ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/30' : 'text-slate-400 hover:text-slate-200'}`}>
          <Award className="w-3.5 h-3.5" /><span>Badges ({ACHV.filter(a => a.ok).length}/{ACHV.length})</span>
        </button>
      </div>

      {tab === 'leaderboards' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 flex-1">
          <div className="space-y-1.5 bg-slate-900/80 border border-slate-800 p-3 rounded-2xl h-fit">
            <h2 className="text-[11px] font-black uppercase tracking-widest text-slate-400 mb-3 px-1">Piste</h2>
            {CAREER_TRACKS.map(t => (
              <button key={t.id} onClick={() => { sound.playClick(); setSelTrack(t.id); }}
                className={`w-full text-left p-2.5 rounded-xl font-bold text-xs transition-all flex justify-between items-center ${selTrack === t.id ? 'bg-sky-600 text-white shadow-md' : 'bg-slate-950/60 hover:bg-slate-800 text-slate-300'}`}>
                <span className="truncate pr-1">{t.name}</span>
                {saveData.bestTimes[t.id] && <span className="text-[11px] font-black px-1.5 py-0.5 rounded bg-slate-900 text-amber-400">{saveData.bestTimes[t.id]?.toFixed(1)}s</span>}
              </button>
            ))}
          </div>
          <div className="md:col-span-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
              <div>
                <h3 className="text-lg font-black text-white">{CAREER_TRACKS.find(t => t.id === selTrack)?.name}</h3>
                <p className="text-[11px] font-semibold text-sky-400 uppercase tracking-widest">{CAREER_TRACKS.find(t => t.id === selTrack)?.mountain}</p>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-slate-400 font-mono bg-slate-950 px-2 py-1 rounded-lg border border-slate-800">
                <Clock className="w-3 h-3 text-sky-400" />
                <span>Or: {CAREER_TRACKS.find(t => t.id === selTrack)?.timeLimitGold}s</span>
              </div>
            </div>
            <div className="space-y-2">
              {entries.length === 0 ? (
                <div className="text-center py-8 text-slate-500 font-bold text-sm">Aucun temps enregistré. Soyez le premier !</div>
              ) : entries.map((e, i) => (
                <div key={i} className={`flex items-center justify-between p-3 rounded-xl border text-sm ${i === 0 ? 'bg-amber-500/10 border-amber-500/30 font-extrabold shadow-lg' : 'bg-slate-950/60 border-slate-800'}`}>
                  <div className="flex items-center gap-3">
                    <span className="font-black w-5 text-center font-mono text-xs">#{i + 1}</span>
                    <User className="w-4 h-4 text-sky-400 shrink-0" />
                    <div>
                      <p className="font-extrabold text-white text-sm">{e.playerName}</p>
                      <p className="text-[11px] text-slate-400 font-mono flex items-center gap-0.5"><Calendar className="w-2.5 h-2.5" /> {e.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-black text-white font-mono">{e.finalTime.toFixed(2)}s</span>
                    {medalIcon(e.medal)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'achievements' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ACHV.map((a, i) => (
            <div key={i} className={`p-5 rounded-2xl border-2 flex items-center gap-5 transition-all ${a.ok ? 'bg-gradient-to-r from-slate-900 via-sky-950/30 to-slate-900 border-sky-500/50 shadow-xl shadow-sky-500/10' : 'bg-slate-950/60 border-slate-900 opacity-50'}`}>
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 border ${a.ok ? 'bg-slate-900 border-sky-500/40' : 'bg-slate-900 border-slate-800'}`}>{a.icon}</div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-0.5">
                  <h3 className={`text-lg font-extrabold ${a.ok ? 'text-white' : 'text-slate-400'}`}>{a.title}</h3>
                  <span className={`text-[11px] font-black uppercase px-2 py-0.5 rounded-full border ${a.ok ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-slate-800 text-slate-500 border-slate-700'}`}>
                    {a.ok ? 'Débloqué ✓' : 'Verrouillé'}
                  </span>
                </div>
                <p className="text-slate-400 text-xs">{a.desc}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
