/**
 * HUD en jeu – Slalom Alpin
 * Créé par Hylst - Geoffroy avec l'aide d'une IA
 */
import React, { useCallback } from 'react';
import { Pause, Clock, Flag, Zap, Flame, ShieldAlert, RotateCcw, Play, Home, Snowflake, Wind } from 'lucide-react';
import { FloatingText, Gate } from '../types/game';
import { sound } from '../utils/audio';

interface GameHUDProps {
  timeElapsed: number; timeLimitGold: number; speed: number; speedUnit: string; maxSpeed: number;
  gatesCleared: number; gatesMissed: number; totalGates: number; carveCombo: number; trickScore: number;
  isPaused: boolean; onTogglePause: () => void; onRestart: () => void; onQuitToMenu: () => void;
  floatingTexts: FloatingText[];  // kept for compat but rendered on canvas
  nextGate: Gate | null;
  onTouchSteer: (d: 'left' | 'right' | 'none') => void;
  onTouchAction: (a: 'tuck' | 'brake' | 'none') => void;
  isAirborne: boolean; onPerformTrick: () => void;
  progressPercent: number;
  onIce: boolean; onPowder: boolean;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  timeElapsed, timeLimitGold, speed, speedUnit, maxSpeed,
  gatesCleared, gatesMissed, totalGates, carveCombo, trickScore,
  isPaused, onTogglePause, onRestart, onQuitToMenu,
  nextGate, onTouchSteer, onTouchAction, isAirborne, onPerformTrick,
  progressPercent, onIce, onPowder,
}) => {
  const speedRatio = Math.min(speed / maxSpeed, 1);
  const diff = timeElapsed - timeLimitGold;
  const speedKmh = Math.round(speed);
  const speedColor = speedRatio > 0.88 ? '#ef4444' : speedRatio > 0.65 ? '#f59e0b' : '#38bdf8';

  const handleTouchSteer = useCallback((dir: 'left' | 'right' | 'none') => onTouchSteer(dir), [onTouchSteer]);
  const handleTouchAction = useCallback((a: 'tuck' | 'brake' | 'none') => onTouchAction(a), [onTouchAction]);

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-2 sm:p-4 z-20 select-none">

      {/* ── TOP BAR ─────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-2">

        {/* Timer + Gold pace */}
        <div className="pointer-events-auto bg-slate-950/90 border border-slate-800/80 backdrop-blur-md rounded-xl px-3 py-2 shadow-xl flex items-center gap-2.5 min-w-[160px]">
          <Clock className="w-4 h-4 text-sky-400 shrink-0" style={{ animation: 'spin 4s linear infinite' }} />
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-xl font-black text-white tracking-tight leading-none">
                {timeElapsed.toFixed(2)}
              </span>
              <span className="text-slate-400 text-xs font-bold">s</span>
              {gatesMissed > 0 && (
                <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-rose-500/25 text-rose-400 border border-rose-500/40 font-black flex items-center gap-0.5 animate-pulse ml-1">
                  <ShieldAlert className="w-2.5 h-2.5" />+{(gatesMissed * 3).toFixed(0)}s
                </span>
              )}
            </div>
            {timeLimitGold > 0 && (
              <div className="flex items-center gap-1 mt-0.5">
                <span className="text-[11px] text-slate-500 font-mono">Or {timeLimitGold}s:</span>
                <span className={`text-[11px] font-black font-mono ${diff <= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {diff <= 0 ? `${diff.toFixed(1)}s` : `+${diff.toFixed(1)}s`}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Center: Combo + surface warning + next gate */}
        <div className="flex flex-col items-center gap-1">
          {carveCombo > 1 && (
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black px-3 py-1 rounded-full text-[11px] uppercase tracking-wider shadow-lg animate-bounce flex items-center gap-1">
              <Zap className="w-3 h-3 fill-current" />{carveCombo}x Combo !
            </div>
          )}
          {onIce && (
            <div className="bg-sky-500/20 border border-sky-400/40 text-sky-300 text-[11px] font-black px-2.5 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
              <Snowflake className="w-2.5 h-2.5" /> VERGLAS !
            </div>
          )}
          {onPowder && (
            <div className="bg-white/15 border border-white/30 text-white text-[11px] font-black px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <Wind className="w-2.5 h-2.5" /> POUDREUSE
            </div>
          )}
          {nextGate && !nextGate.passed && (
            <div className="bg-slate-950/80 backdrop-blur-md border border-slate-700 px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold flex items-center gap-1.5">
              <span className="text-slate-400">Prochaine :</span>
              <span className={`flex items-center gap-0.5 ${nextGate.color === 'blue' ? 'text-sky-400' : 'text-rose-500'}`}>
                <Flag className="w-2.5 h-2.5 fill-current" />
                {nextGate.color === 'blue' ? 'Bleue' : 'Rouge'}
              </span>
            </div>
          )}
        </div>

        {/* Gates counter + Pause */}
        <div className="flex items-center gap-1.5">
          <div className="pointer-events-auto bg-slate-950/90 border border-slate-800/80 backdrop-blur-md rounded-xl px-3 py-2 shadow-xl hidden sm:flex items-center gap-2">
            <Flag className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <p className="font-mono text-lg font-black text-white leading-none">
                {gatesCleared}
                <span className="text-[11px] font-bold text-slate-500 ml-0.5">/{totalGates}</span>
              </p>
              <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider">Portes</p>
            </div>
          </div>
          <button onClick={() => { sound.playClick(); onTogglePause(); }}
            aria-label={isPaused ? 'Reprendre la partie' : 'Mettre en pause'}
            title={isPaused ? 'Reprendre la partie' : 'Mettre en pause'}
            className="pointer-events-auto p-2.5 bg-slate-950/90 hover:bg-slate-900 border border-slate-800 rounded-xl shadow-xl transition-all hover:scale-105 active:scale-95 cursor-pointer">
            {isPaused
              ? <Play  className="w-5 h-5 text-emerald-400 fill-current" />
              : <Pause className="w-5 h-5 text-sky-400 fill-current" />
            }
          </button>
        </div>
      </div>

      {/* ── AIRBORNE TRICK BUTTON ─────────────────────────────────────── */}
      {isAirborne && (
        <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
          <button onClick={() => { sound.playJump(); onPerformTrick(); }}
            className="pointer-events-auto bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-600 text-white font-black px-8 py-4 rounded-2xl text-lg shadow-2xl shadow-purple-500/50 animate-bounce tracking-wider border-2 border-white/30 cursor-pointer hover:scale-105 transition-transform">
            <Zap className="w-5 h-5 inline mr-2 fill-current" />FIGURE !<span className="text-xs ml-2 opacity-70">[ESPACE]</span>
          </button>
        </div>
      )}

      {/* ── PROGRESS BAR (track position) ────────────────────────────── */}
      <div className="absolute top-16 left-1/2 -translate-x-1/2 w-36 sm:w-48 pointer-events-none">
        <div className="flex items-center justify-between mb-0.5">
          <span className="text-[8px] text-slate-500 font-mono uppercase tracking-wider">Départ</span>
          <span className="text-[8px] text-slate-500 font-mono uppercase tracking-wider">Arrivée</span>
        </div>
        <div className="h-1.5 bg-slate-800/80 rounded-full overflow-hidden border border-slate-700/50">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progressPercent}%`,
              background: `linear-gradient(90deg, #38bdf8, ${progressPercent > 75 ? '#22c55e' : '#38bdf8'})`
            }}
          />
        </div>
        <div className="text-center mt-0.5">
          <span className="text-[8px] font-mono text-slate-400">{progressPercent.toFixed(0)}%</span>
        </div>
      </div>

      {/* ── BOTTOM: Touch controls + Speedometer ─────────────────────── */}
      <div className="flex items-end justify-between gap-2">

        {/* Mobile touch controls */}
        <div className="pointer-events-auto sm:hidden flex flex-col gap-1.5">
          <div className="flex gap-1.5">
            <button
              onTouchStart={() => handleTouchSteer('left')} onTouchEnd={() => handleTouchSteer('none')}
              onMouseDown={() => handleTouchSteer('left')}  onMouseUp={() => handleTouchSteer('none')}
              className="w-[72px] h-[72px] bg-slate-900/85 border-2 border-sky-500/60 rounded-2xl text-sky-300 font-extrabold flex flex-col items-center justify-center gap-0.5 shadow-lg active:bg-sky-600 active:text-white touch-none text-xl">
              ◀<span className="text-[8px] font-bold uppercase tracking-wider">Gauche</span>
            </button>
            <button
              onTouchStart={() => handleTouchAction('tuck')} onTouchEnd={() => handleTouchAction('none')}
              onMouseDown={() => handleTouchAction('tuck')} onMouseUp={() => handleTouchAction('none')}
              className="w-[72px] h-[72px] bg-slate-900/85 border-2 border-amber-500/60 rounded-2xl text-amber-300 font-extrabold flex flex-col items-center justify-center gap-0.5 shadow-lg active:bg-amber-600 active:text-white touch-none">
              ⚡<span className="text-[8px] font-bold uppercase tracking-wider">Tuck</span>
            </button>
          </div>
          <div className="flex gap-1.5">
            <button
              onTouchStart={() => handleTouchAction('brake')} onTouchEnd={() => handleTouchAction('none')}
              onMouseDown={() => handleTouchAction('brake')} onMouseUp={() => handleTouchAction('none')}
              className="w-[72px] h-[72px] bg-slate-900/85 border-2 border-rose-500/60 rounded-2xl text-rose-300 font-extrabold flex flex-col items-center justify-center gap-0.5 shadow-lg active:bg-rose-600 active:text-white touch-none">
              🛑<span className="text-[8px] font-bold uppercase tracking-wider">Frein</span>
            </button>
            <button
              onTouchStart={() => handleTouchSteer('right')} onTouchEnd={() => handleTouchSteer('none')}
              onMouseDown={() => handleTouchSteer('right')}  onMouseUp={() => handleTouchSteer('none')}
              className="w-[72px] h-[72px] bg-slate-900/85 border-2 border-sky-500/60 rounded-2xl text-sky-300 font-extrabold flex flex-col items-center justify-center gap-0.5 shadow-lg active:bg-sky-600 active:text-white touch-none text-xl">
              ▶<span className="text-[8px] font-bold uppercase tracking-wider">Droite</span>
            </button>
          </div>
        </div>

        {/* Keyboard hint (desktop only) */}
        <div className="hidden sm:flex items-center gap-3 bg-slate-950/60 border border-slate-800/40 rounded-xl px-3 py-2 text-[11px] font-mono text-slate-500">
          <span><span className="text-slate-300">A/D</span> Diriger</span>
          <span><span className="text-amber-400">W</span> Tuck</span>
          <span><span className="text-rose-400">S</span> Frein</span>
          <span><span className="text-purple-400">Espace</span> Figure</span>
        </div>

        {/* Speedometer */}
        <div className="pointer-events-auto bg-slate-950/92 border border-slate-800/90 backdrop-blur-md rounded-2xl p-3 sm:p-4 shadow-2xl flex items-center gap-3">
          {/* Circular gauge */}
          <div className="relative w-14 h-14 sm:w-18 sm:h-18 flex items-center justify-center" style={{ width: 64, height: 64 }}>
            <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
              {/* Track */}
              <circle cx="40" cy="40" r="30" fill="none" stroke="rgba(30,41,59,0.9)" strokeWidth="9" />
              {/* Speed arc */}
              <circle cx="40" cy="40" r="30" fill="none"
                stroke={speedColor} strokeWidth="9"
                strokeDasharray={`${speedRatio * 188.5} 188.5`}
                strokeLinecap="round"
                style={{ transition: 'stroke-dasharray 0.08s linear, stroke 0.15s' }} />
              {/* Boost arc highlight */}
              {speedRatio > 0.95 && (
                <circle cx="40" cy="40" r="30" fill="none"
                  stroke="rgba(255,255,255,0.25)" strokeWidth="3"
                  strokeDasharray="20 168.5" strokeLinecap="round" />
              )}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-0">
              <span className="font-mono font-black text-white leading-none" style={{ fontSize: speedKmh >= 100 ? 16 : 18 }}>
                {speedKmh}
              </span>
              <span className="text-[8px] font-bold tracking-wide" style={{ color: speedColor }}>{speedUnit}</span>
            </div>
          </div>

          {/* Stats panel */}
          <div className="space-y-1.5 min-w-[90px]">
            {/* Speed bar */}
            <div>
              <div className="flex items-center justify-between mb-0.5">
                <span className="text-[11px] text-slate-400 font-bold flex items-center gap-0.5">
                  <Flame className={`w-2.5 h-2.5 ${speedRatio > 0.85 ? 'text-rose-500 animate-pulse' : 'text-slate-600'}`} />
                  Vitesse
                </span>
                <span className="text-[11px] font-mono text-slate-300">{Math.round(speedRatio * 100)}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-75"
                  style={{ width: `${speedRatio * 100}%`, backgroundColor: speedColor }} />
              </div>
            </div>

            {/* Gates (mobile) */}
            <div className="sm:hidden flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-bold flex items-center gap-0.5">
                <Flag className="w-2.5 h-2.5 text-emerald-400" />Portes
              </span>
              <span className="text-[11px] font-mono font-black text-white">{gatesCleared}/{totalGates}</span>
            </div>

            {/* Combo (if active) */}
            {carveCombo > 1 && (
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-amber-400 font-bold">Combo</span>
                <span className="text-[11px] font-mono font-black text-amber-400">{carveCombo}x</span>
              </div>
            )}

            {/* Trick score */}
            {trickScore > 0 && (
              <div className="text-[11px] font-mono font-black text-purple-400 flex items-center gap-0.5">
                <span>★</span><span>{trickScore} pts</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── PAUSE OVERLAY ──────────────────────────────────────────────── */}
      {isPaused && (
        <div className="absolute inset-0 pointer-events-auto bg-slate-950/92 backdrop-blur-xl z-50 flex items-center justify-center p-4">
          <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-7 sm:p-10 max-w-sm w-full text-center shadow-2xl">
            <div className="text-5xl mb-1">⛷</div>
            <h2 className="text-3xl sm:text-4xl font-black text-white italic mb-1">PAUSE</h2>
            <p className="text-sm text-slate-400 mb-6">Recalibrez votre trajectoire…</p>

            {/* Quick stats during pause */}
            <div className="grid grid-cols-2 gap-2 mb-6 text-xs">
              <div className="bg-slate-900 rounded-xl p-2.5 border border-slate-800">
                <p className="text-slate-500 mb-0.5">Temps</p>
                <p className="font-mono font-black text-white">{timeElapsed.toFixed(2)}s</p>
              </div>
              <div className="bg-slate-900 rounded-xl p-2.5 border border-slate-800">
                <p className="text-slate-500 mb-0.5">Portes</p>
                <p className="font-mono font-black text-white">{gatesCleared}/{totalGates}</p>
              </div>
              {gatesMissed > 0 && (
                <div className="bg-rose-950/50 rounded-xl p-2.5 border border-rose-800/40 col-span-2">
                  <p className="text-rose-400 font-black text-xs">+{(gatesMissed * 3).toFixed(0)}s de pénalité ({gatesMissed} porte{gatesMissed > 1 ? 's' : ''} manquée{gatesMissed > 1 ? 's' : ''})</p>
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              <button onClick={() => { sound.playClick(); onTogglePause(); }}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-extrabold flex items-center justify-center gap-2 shadow-lg shadow-sky-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer text-sm">
                <Play className="w-4 h-4 fill-current" />Reprendre la Descente
              </button>
              <button onClick={() => { sound.playClick(); onRestart(); }}
                className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer text-sm">
                <RotateCcw className="w-4 h-4" />Recommencer
              </button>
              <button onClick={() => { sound.playClick(); onQuitToMenu(); }}
                className="w-full py-3 rounded-2xl bg-transparent hover:bg-slate-800/50 text-rose-400 font-extrabold flex items-center justify-center gap-2 border border-slate-800 transition-all cursor-pointer text-sm">
                <Home className="w-4 h-4" />Quitter au Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
