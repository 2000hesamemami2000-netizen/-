import { GameSettings, PlayerProgress } from '../types/game';

const STORAGE_KEY = 'jungle_war_progress_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  musicEnabled: false,
  sfxVolume: 0.75,
  musicVolume: 0.35,
  turnTimerSeconds: 40,
  backgroundTheme: 'EMERALD_FOREST',
  cardFrameTheme: 'ROYAL_GOLD',
  fastAnimations: false,
};

export const DEFAULT_PROGRESS: PlayerProgress = {
  coins: 0,
  totalWins: 0,
  totalLosses: 0,
  botStats: {
    FOXLET: { wins: 0, losses: 0 },
    WOLFRIN: { wins: 0, losses: 0 },
    FALCONIX: { wins: 0, losses: 0 },
    DRAGONIX: { wins: 0, losses: 0 },
  },
  cupChampionships: {
    CUP_1: 0,
    CUP_2: 0,
    CUP_3: 0,
    CUP_4: 0,
    CUP_5: 0,
  },
  activeTournaments: {},
  matchHistory: [],
  settings: DEFAULT_SETTINGS,
};

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      botStats: {
        ...DEFAULT_PROGRESS.botStats,
        ...(parsed.botStats || {}),
      },
      cupChampionships: {
        ...DEFAULT_PROGRESS.cupChampionships,
        ...(parsed.cupChampionships || {}),
      },
      activeTournaments: parsed.activeTournaments || {},
      matchHistory: Array.isArray(parsed.matchHistory) ? parsed.matchHistory : [],
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings || {}),
      },
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota errors gracefully
  }
}
