export type GameMode = 'menu' | 'levels' | 'playing' | 'summary' | 'shop' | 'trophies' | 'builder' | 'how-to';

export type TrackMode = 'career' | 'endless' | 'custom';

export type MedalType = 'gold' | 'silver' | 'bronze' | 'none';

export type TimeOfDay = 'day' | 'sunset' | 'night';

export interface TrackDefinition {
  id: string;
  name: string;
  mountain: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Expert' | 'Extreme' | 'Olympic';
  description: string;
  gateCount: number;
  gateSpacing: number; // distance between consecutive gates
  gateWidth: number; // width between the two poles of a single gate
  slopeAngle: number; // base speed multiplier
  timeLimitGold: number;
  timeLimitSilver: number;
  timeLimitBronze: number;
  unlockedByDefault: boolean;
  theme: TimeOfDay;
  obstacleDensity: 'none' | 'low' | 'medium' | 'high';
  iceDensity: 'none' | 'low' | 'medium' | 'high';
  boostDensity: 'none' | 'low' | 'medium' | 'high';
}

export interface Gate {
  id: number;
  z: number;      // distance down the slope
  x: number;      // center x offset (-1 to 1 relative to track width)
  width: number;  // width of the gate opening
  color: 'blue' | 'red';
  passed: boolean; // has skier crossed this gate's z plane
  cleared: boolean; // correctly passed between flags
  missed: boolean;  // passed outside flags
  poleHit: 'none' | 'left' | 'right';
  scored: boolean;
}

export interface Obstacle {
  id: number;
  z: number;
  x: number;
  type: 'tree' | 'rock' | 'ice' | 'boost' | 'powder';
  radius: number;
}

export interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}

export interface SkiTrack {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  alpha: number;
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

export interface SkierStats {
  topSpeed: number; // max speed capability
  turnHandling: number; // turning sharpness
  acceleration: number; // boost from ramps & tucking
  boostPower: number; // speed bonus duration
}

export interface ShopItem {
  id: string;
  name: string;
  category: 'suit' | 'skis' | 'spray';
  price: number;
  unlocked: boolean;
  icon: string;
  previewColor: string; // Hex or CSS gradient
  statsBonus?: Partial<SkierStats>;
  description: string;
}

export interface RunResult {
  trackId: string;
  trackName: string;
  rawTime: number;
  penaltyTime: number; // +3s per missed gate
  finalTime: number;
  gatesCleared: number;
  gatesMissed: number;
  totalGates: number;
  topSpeedReached: number; // in MPH or km/h
  maxCarveCombo: number;
  trickScore: number;
  coinsEarned: number;
  medalAwarded: MedalType;
  isNewBest: boolean;
  isCompleted: boolean; // false if crashed out
}

export interface HighScoreEntry {
  playerName: string;
  finalTime: number;
  date: string;
  medal: MedalType;
}

export interface CustomTrackConfig {
  name: string;
  gateCount: number;
  gateWidth: number;
  slopeSteepness: number;
  obstacleDensity: 'none' | 'low' | 'medium' | 'high';
  theme: TimeOfDay;
}

export interface UserSaveData {
  coins: number;
  unlockedTracks: string[];
  bestTimes: Record<string, number>; // trackId -> best finalTime
  bestScores: Record<string, RunResult>;
  equippedSuit: string;
  equippedSkis: string;
  equippedSpray: string;
  purchasedItems: string[];
  soundEnabled: boolean;
  speedUnit: 'MPH' | 'KMH';
}
