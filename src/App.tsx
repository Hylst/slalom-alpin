import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameMode, TrackMode, TrackDefinition, RunResult, FloatingText, Gate, UserSaveData } from './types/game';
import { CAREER_TRACKS } from './data/tracks';
import { loadUserData, saveUserData, addHighScore } from './utils/storage';
import { sound } from './utils/audio';
import { Navbar } from './components/Navbar';
import { MainMenu } from './components/MainMenu';
import { LevelSelect } from './components/LevelSelect';
import { CustomTrackBuilder } from './components/CustomTrackBuilder';
import { ShopModal } from './components/ShopModal';
import { TrophiesModal } from './components/TrophiesModal';
import { HowToPlayModal } from './components/HowToPlayModal';
import { GameCanvas } from './components/GameCanvas';
import { GameHUD } from './components/GameHUD';
import { RunSummaryModal } from './components/RunSummaryModal';

export const App: React.FC = () => {
  const [saveData, setSaveData] = useState<UserSaveData>(loadUserData);
  const [gameMode, setGameMode] = useState<GameMode>('menu');
  const [trackMode, setTrackMode] = useState<TrackMode>('career');
  const [activeTrack, setActiveTrack] = useState<TrackDefinition>(CAREER_TRACKS[0]);
  const [endlessTrack, setEndlessTrack] = useState<TrackDefinition>(CAREER_TRACKS[0]);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [touchSteer, setTouchSteer] = useState<'left' | 'right' | 'none'>('none');
  const [touchAction, setTouchAction] = useState<'tuck' | 'brake' | 'none'>('none');
  const [doTrickTrigger, setDoTrickTrigger] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const appRef = useRef<HTMLDivElement>(null);

  const [hudStats, setHudStats] = useState({
    timeElapsed: 0, speed: 0, maxSpeed: 100, gatesCleared: 0, gatesMissed: 0,
    carveCombo: 0, trickScore: 0, floatingTexts: [] as FloatingText[], nextGate: null as Gate | null,
    isAirborne: false, progressPercent: 0, onIce: false, onPowder: false
  });

  // Persist save
  useEffect(() => { saveUserData(saveData); }, [saveData]);

  // Start ambient music on first interaction
  useEffect(() => {
    const startAudio = () => {
      if (saveData.soundEnabled) { sound.enabled = true; sound.startMusic(); }
      window.removeEventListener('click', startAudio);
      window.removeEventListener('keydown', startAudio);
    };
    window.addEventListener('click', startAudio);
    window.addEventListener('keydown', startAudio);
    return () => { window.removeEventListener('click', startAudio); window.removeEventListener('keydown', startAudio); };
  }, []);

  // Fullscreen logic
  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      appRef.current?.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const onFSChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFSChange);
    return () => document.removeEventListener('fullscreenchange', onFSChange);
  }, []);

  const handleRunFinished = (result: RunResult) => {
    setRunResult(result);
    setSaveData(prev => {
      const nextCoins = prev.coins + result.coinsEarned;
      const prevBest = prev.bestTimes[result.trackId];
      const isNewPB = !prevBest || result.finalTime < prevBest;
      const nextBestTimes = isNewPB && result.isCompleted ? { ...prev.bestTimes, [result.trackId]: result.finalTime } : prev.bestTimes;
      const nextBestScores = isNewPB && result.isCompleted ? { ...prev.bestScores, [result.trackId]: result } : prev.bestScores;
      const nextUnlocked = new Set(prev.unlockedTracks);
      if (result.isCompleted) {
        const idx = CAREER_TRACKS.findIndex(t => t.id === result.trackId);
        if (idx !== -1 && idx < CAREER_TRACKS.length - 1) nextUnlocked.add(CAREER_TRACKS[idx + 1].id);
      }
      return { ...prev, coins: nextCoins, bestTimes: nextBestTimes, bestScores: nextBestScores, unlockedTracks: Array.from(nextUnlocked) };
    });
    if (result.isCompleted) {
      addHighScore(result.trackId, { playerName: 'Joueur (Vous)', finalTime: result.finalTime, date: new Date().toISOString().split('T')[0], medal: result.medalAwarded });
    }
    setIsPaused(false);
    setGameMode('summary');
  };

  const handleStartTrack = (track: TrackDefinition) => {
    setActiveTrack(track);
    setIsPaused(false);
    setHudStats({ timeElapsed: 0, speed: 0, maxSpeed: 100, gatesCleared: 0, gatesMissed: 0, carveCombo: 0, trickScore: 0, floatingTexts: [], nextGate: null, isAirborne: false, progressPercent: 0, onIce: false, onPowder: false });
    sound.setMusicVolume(0.03); // Lower music during gameplay
    setGameMode('playing');
  };

  const handleBackToMenu = () => {
    setIsPaused(false);
    sound.setMusicVolume(0.08); // Restore music volume
    setGameMode('menu');
  };

  const getEndlessTrack = (): TrackDefinition => ({
    id: 'track_endless', name: 'Descente Infinie', mountain: 'Vallée Sans Fin',
    difficulty: 'Extreme', description: 'Descente procédurale infinie avec vitesse croissante.',
    gateCount: 999, gateSpacing: 28, gateWidth: 0.30, slopeAngle: 1.35,
    timeLimitGold: 9999, timeLimitSilver: 9999, timeLimitBronze: 9999,
    unlockedByDefault: true, theme: 'sunset', obstacleDensity: 'medium', iceDensity: 'medium', boostDensity: 'high'
  });

  useEffect(() => {
    if (trackMode === 'endless') setEndlessTrack(getEndlessTrack());
  }, [trackMode]);

  const currentTrack = trackMode === 'endless' ? endlessTrack : activeTrack;

  return (
    <div ref={appRef} className="w-screen h-screen bg-slate-950 text-slate-100 flex flex-col overflow-hidden relative">
      <Navbar currentMode={gameMode} setGameMode={setGameMode} saveData={saveData} updateSaveData={setSaveData}
        isFullscreen={isFullscreen} toggleFullscreen={toggleFullscreen} />

      <main className="flex-1 relative overflow-y-auto overflow-x-hidden">
        {gameMode === 'menu' && <MainMenu setGameMode={setGameMode} setTrackMode={setTrackMode} saveData={saveData} />}
        {gameMode === 'levels' && <LevelSelect setGameMode={setGameMode} onSelectTrack={handleStartTrack} saveData={saveData} />}
        {gameMode === 'builder' && <CustomTrackBuilder setGameMode={setGameMode} onLaunchCustomTrack={handleStartTrack} />}
        {gameMode === 'shop' && <ShopModal setGameMode={setGameMode} saveData={saveData} updateSaveData={setSaveData} />}
        {gameMode === 'trophies' && <TrophiesModal setGameMode={setGameMode} saveData={saveData} />}
        {gameMode === 'how-to' && <HowToPlayModal setGameMode={setGameMode} />}

        {gameMode === 'playing' && (
          <div className="absolute inset-0 w-full h-full overflow-hidden">
            <GameCanvas track={currentTrack} saveData={saveData}
              onRunFinished={handleRunFinished} isPaused={isPaused} onUpdateHUD={setHudStats}
              touchSteer={touchSteer} touchAction={touchAction} doTrickTrigger={doTrickTrigger} />
            <GameHUD timeElapsed={hudStats.timeElapsed} timeLimitGold={trackMode === 'endless' ? 0 : currentTrack.timeLimitGold}
              speed={hudStats.speed} speedUnit={saveData.speedUnit} maxSpeed={hudStats.maxSpeed}
              gatesCleared={hudStats.gatesCleared} gatesMissed={hudStats.gatesMissed} totalGates={currentTrack.gateCount}
              carveCombo={hudStats.carveCombo} trickScore={hudStats.trickScore}
              isPaused={isPaused} onTogglePause={() => setIsPaused(!isPaused)}
              onRestart={() => handleStartTrack(currentTrack)} onQuitToMenu={handleBackToMenu}
              floatingTexts={hudStats.floatingTexts} nextGate={hudStats.nextGate}
              onTouchSteer={setTouchSteer} onTouchAction={setTouchAction}
              isAirborne={hudStats.isAirborne} onPerformTrick={() => setDoTrickTrigger(p => p + 1)}
              progressPercent={hudStats.progressPercent}
              onIce={hudStats.onIce} onPowder={hudStats.onPowder} />
          </div>
        )}

        {gameMode === 'summary' && runResult && (
          <RunSummaryModal result={runResult} saveData={saveData} setGameMode={setGameMode}
            onRetry={() => handleStartTrack(currentTrack)} onNextTrack={handleStartTrack} />
        )}
      </main>
    </div>
  );
};

export default App;
