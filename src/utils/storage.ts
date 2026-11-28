import { HighScoreEntry, UserSaveData } from '../types/game';

const SAVE_KEY = 'alpine_slalom_save_v2';
const LEADERBOARD_KEY = 'alpine_slalom_leaderboard_v2';

export const DEFAULT_SAVE: UserSaveData = {
  coins: 150,
  unlockedTracks: ['track_1'],
  bestTimes: {},
  bestScores: {},
  equippedSuit: 'suit_default',
  equippedSkis: 'skis_default',
  equippedSpray: 'spray_default',
  purchasedItems: ['suit_default', 'skis_default', 'spray_default'],
  soundEnabled: true,
  speedUnit: 'KMH'
};

export const DEFAULT_LEADERBOARD: Record<string, HighScoreEntry[]> = {
  track_1: [
    { playerName: 'Jean-Claude K.', finalTime: 18.42, date: '2026-01-14', medal: 'gold' },
    { playerName: 'Alexis P.', finalTime: 19.80, date: '2026-02-01', medal: 'gold' },
    { playerName: 'Marie D.', finalTime: 22.15, date: '2026-02-10', medal: 'silver' },
  ],
  track_3: [
    { playerName: 'Lucas M.', finalTime: 24.90, date: '2026-02-05', medal: 'gold' },
    { playerName: 'Émilie R.', finalTime: 28.20, date: '2026-02-12', medal: 'silver' },
  ]
};

export function loadUserData(): UserSaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return DEFAULT_SAVE;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SAVE, ...parsed };
  } catch (e) {
    console.error('Échec du chargement', e);
    return DEFAULT_SAVE;
  }
}

export function saveUserData(data: UserSaveData) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Échec de la sauvegarde', e);
  }
}

export function loadLeaderboards(): Record<string, HighScoreEntry[]> {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return DEFAULT_LEADERBOARD;
    return JSON.parse(raw);
  } catch (e) {
    console.error('Échec chargement classement', e);
    return DEFAULT_LEADERBOARD;
  }
}

export function addHighScore(trackId: string, entry: HighScoreEntry) {
  const boards = loadLeaderboards();
  if (!boards[trackId]) boards[trackId] = [];
  boards[trackId].push(entry);
  boards[trackId].sort((a, b) => a.finalTime - b.finalTime);
  boards[trackId] = boards[trackId].slice(0, 10);
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(boards));
  } catch (e) {
    console.error('Échec sauvegarde classement', e);
  }
}
