import React, { useState } from 'react';
import { X, Play, Sliders, Sun, Moon, Sunset, TreePine, Gauge } from 'lucide-react';
import { GameMode, CustomTrackConfig, TrackDefinition } from '../types/game';
import { sound } from '../utils/audio';

interface Props { setGameMode: (m: GameMode) => void; onLaunchCustomTrack: (t: TrackDefinition) => void; }

export const CustomTrackBuilder: React.FC<Props> = ({ setGameMode, onLaunchCustomTrack }) => {
  const [c, setC] = useState<CustomTrackConfig>({ name: 'Ma Piste Légendaire', gateCount: 25, gateWidth: 0.30, slopeSteepness: 1.25, obstacleDensity: 'medium', theme: 'day' });

  const launch = () => {
    sound.playClick();
    onLaunchCustomTrack({
      id: `custom_${Date.now()}`, name: c.name || 'Piste Custom', mountain: 'Sommet Personnel',
      difficulty: c.slopeSteepness > 1.6 ? 'Olympic' : c.slopeSteepness > 1.4 ? 'Extreme' : c.gateWidth < 0.25 ? 'Expert' : 'Intermediate',
      description: `Descente personnalisée avec ${c.gateCount} portes et un multiplicateur de pente de ${c.slopeSteepness}x.`,
      gateCount: c.gateCount, gateSpacing: Math.max(22, 45 - c.slopeSteepness * 10), gateWidth: c.gateWidth, slopeAngle: c.slopeSteepness,
      timeLimitGold: Math.round(c.gateCount * 1.15), timeLimitSilver: Math.round(c.gateCount * 1.35), timeLimitBronze: Math.round(c.gateCount * 1.65),
      unlockedByDefault: true, theme: c.theme, obstacleDensity: c.obstacleDensity,
      iceDensity: c.obstacleDensity === 'high' ? 'high' : c.obstacleDensity === 'medium' ? 'medium' : 'low',
      boostDensity: c.obstacleDensity === 'none' ? 'low' : c.obstacleDensity
    });
  };

  const densLabels: Record<string, string> = { none: 'Aucun', low: 'Faible', medium: 'Moyen', high: 'Élevé' };

  return (
    <div className="min-h-screen pt-20 pb-12 px-3 sm:px-8 max-w-4xl mx-auto flex flex-col">
      <div className="flex items-center justify-between mb-6 bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center shadow-lg"><Sliders className="w-6 h-6 text-white" /></div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">LABO PERSONNALISÉ</h1>
            <p className="text-sm text-amber-400 font-semibold">Concevez & Skiez votre propre piste</p>
          </div>
        </div>
        <button onClick={() => { sound.playClick(); setGameMode('menu'); }} className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-2xl transition-all hover:scale-105 active:scale-95 cursor-pointer"><X className="w-5 h-5" /></button>
      </div>

      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-xl space-y-6 flex-1 flex flex-col justify-between">
        <div className="space-y-5">
          <div>
            <label className="text-[11px] font-black uppercase tracking-widest text-slate-400 block mb-1.5">Nom de la Piste</label>
            <input type="text" value={c.name} onChange={e => setC({ ...c, name: e.target.value })} maxLength={28}
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-white font-extrabold text-sm focus:outline-none focus:border-amber-500 transition-colors" placeholder="Entrez un nom..." />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-2xl">
              <div className="flex justify-between items-center mb-2"><span className="text-xs font-bold text-slate-300">Nombre de portes</span><span className="font-mono text-amber-400 font-black text-sm">{c.gateCount}</span></div>
              <input type="range" min={8} max={60} value={c.gateCount} onChange={e => setC({ ...c, gateCount: +e.target.value })} className="w-full accent-amber-500" />
              <div className="flex justify-between text-[11px] text-slate-500 font-mono mt-0.5"><span>8 (Sprint)</span><span>60 (Marathon)</span></div>
            </div>
            <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-2xl">
              <div className="flex justify-between items-center mb-2"><span className="text-xs font-bold text-slate-300">Largeur portes</span><span className="font-mono text-sky-400 font-black text-sm">{(c.gateWidth * 100).toFixed(0)}%</span></div>
              <input type="range" min={0.18} max={0.50} step={0.01} value={c.gateWidth} onChange={e => setC({ ...c, gateWidth: +e.target.value })} className="w-full accent-sky-500" />
              <div className="flex justify-between text-[11px] text-slate-500 font-mono mt-0.5"><span>18% (Élite)</span><span>50% (Large)</span></div>
            </div>
            <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-2xl">
              <div className="flex justify-between items-center mb-2"><span className="text-xs font-bold text-slate-300">Pente / Vitesse</span><span className="font-mono text-rose-500 font-black text-sm">{c.slopeSteepness}x</span></div>
              <input type="range" min={0.8} max={2.0} step={0.05} value={c.slopeSteepness} onChange={e => setC({ ...c, slopeSteepness: +e.target.value })} className="w-full accent-rose-500" />
              <div className="flex justify-between text-[11px] text-slate-500 font-mono mt-0.5"><span>0.8x (Doux)</span><span>2.0x (Extrême)</span></div>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-black uppercase tracking-widest text-slate-400 block mb-2">Atmosphère</label>
            <div className="grid grid-cols-3 gap-3">
              {([['day', 'Jour Clair', <Sun key="s" className="w-5 h-5 text-amber-300" />], ['sunset', 'Coucher de Soleil', <Sunset key="ss" className="w-5 h-5 text-orange-300" />], ['night', 'Nuit & Projecteurs', <Moon key="m" className="w-5 h-5 text-indigo-300" />]] as const).map(([v, l, ic]) => (
                <button key={v} type="button" onClick={() => setC({ ...c, theme: v })}
                  className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1.5 font-bold text-xs transition-all ${c.theme === v ? 'bg-sky-600 border-sky-400 text-white shadow-lg' : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'}`}>
                  {ic}<span>{l}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-black uppercase tracking-widest text-slate-400 block mb-2">Densité d'obstacles</label>
            <div className="grid grid-cols-4 gap-3">
              {(['none', 'low', 'medium', 'high'] as const).map(d => (
                <button key={d} type="button" onClick={() => setC({ ...c, obstacleDensity: d })}
                  className={`p-2.5 rounded-xl border flex items-center justify-center gap-1.5 font-bold capitalize text-xs transition-all ${c.obstacleDensity === d ? 'bg-emerald-600 border-emerald-400 text-white shadow-lg' : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'}`}>
                  <TreePine className="w-3.5 h-3.5 text-emerald-400" /><span>{densLabels[d]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-mono"><Gauge className="w-3.5 h-3.5 text-sky-400" /><span>Objectif Or: ~{Math.round(c.gateCount * 1.15)}s</span></div>
          <button onClick={launch} className="py-3 px-7 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-black text-base flex items-center gap-2 shadow-lg shadow-amber-500/25 transition-all hover:scale-105 active:scale-95 cursor-pointer">
            <Play className="w-5 h-5 fill-current" /><span>Lancer la Piste !</span>
          </button>
        </div>
      </div>
    </div>
  );
};
