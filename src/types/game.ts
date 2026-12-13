export type RealmId =
  | 'AQUA_DOMINION'
  | 'TITAN_CLAN'
  | 'SKY_LEGION'
  | 'ANCIENT_ARMOR'
  | 'MYTHIC_LEGENDS';

export type StatKey =
  | 'power'
  | 'speed'
  | 'intelligence'
  | 'vision'
  | 'hearing'
  | 'smell'
  | 'size'
  | 'defense';

export type Rarity = 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary';

export type CardStats = Record<StatKey, number>;

export interface AnimalCard {
  id: string;
  index: number;
  nameFa: string;
  nameEn: string;
  realm: RealmId;
  isExtinct: boolean;
  stats: CardStats;
  average: number;
  rarity: Rarity;
  /** Optional custom image path so visual assets remain decoupled from game logic */
  customImageUrl?: string;
}

export interface RealmMeta {
  id: RealmId;
  nameFa: string;
  nameEn: string;
  categoryFa: string;
  specialTraitTitleFa: string;
  specialTraitDescFa: string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  badgeBgClass: string;
}

export type BotId = 'FOXLET' | 'WOLFRIN' | 'FALCONIX' | 'DRAGONIX';

export interface BotProfile {
  id: BotId;
  nameFa: string;
  nameEn: BotId;
  difficultyFa: string;
  difficultyLevel: 1 | 2 | 3 | 4;
  descriptionFa: string;
  /** Probability weight controlling optimal decision frequency (strictly < 1) */
  optimalProbability: number;
  /** Temperature for softmax selection to ensure natural fluctuation */
  decisionTemperature: number;
  colorHex: string;
  accentHex: string;
  titleFa: string;
}

export type TournamentId = 'CUP_1' | 'CUP_2' | 'CUP_3' | 'CUP_4' | 'CUP_5';

export type TournamentFormat = 'KNOCKOUT' | 'GROUP_AND_KNOCKOUT';

export interface TournamentCupConfig {
  id: TournamentId;
  order: number;
  nameFa: string;
  difficultyFa: string;
  opponentLevelFa: string;
  teamCount: number;
  format: TournamentFormat;
  groupCount?: number;
  groupSize?: number;
  qualifiersPerGroup?: number;
  knockoutRounds: number;
  totalMatches: number;
  winMatchCoins: number;
  championCoins: number;
  botPool: BotId[];
  descriptionFa: string;
}

export interface TournamentParticipant {
  id: string;
  nameFa: string;
  isHuman: boolean;
  botId: BotId; // For human, used as avatar/fallback reference or ignored
  seed: number;
  powerRating: number;
}

export interface GroupStandingRow {
  participantId: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  setsWon: number;
  setsLost: number;
  roundPointsFor: number;
  roundPointsAgainst: number;
  points: number; // 3 win, 1 draw, 0 loss
}

export interface TournamentMatchNode {
  id: string;
  stage: 'GROUP' | 'KNOCKOUT';
  groupIndex?: number;
  roundIndex: number; // 0-based within knockout or group round
  matchIndex: number;
  participantAId: string | null;
  participantBId: string | null;
  winnerId: string | null;
  isDraw?: boolean;
  setsA: number;
  setsB: number;
  roundPointsA: number;
  roundPointsB: number;
  status: 'PENDING' | 'READY' | 'COMPLETED';
  nextMatchId?: string;
  nextMatchSlot?: 'A' | 'B';
}

export interface TournamentGroup {
  index: number;
  nameFa: string;
  participantIds: string[];
  matches: TournamentMatchNode[];
  standings: GroupStandingRow[];
  completed: boolean;
}

export interface TournamentState {
  cupId: TournamentId;
  startedAt: number;
  completedAt?: number;
  status: 'IN_PROGRESS' | 'CHAMPION' | 'ELIMINATED';
  humanParticipantId: string;
  championId: string | null;
  participants: Record<string, TournamentParticipant>;
  groups: TournamentGroup[];
  knockoutMatches: TournamentMatchNode[];
  phase: 'GROUP' | 'KNOCKOUT' | 'FINISHED';
}

export interface RoundResolution {
  roundNumber: number;
  isExtraRound: boolean;
  statKey: StatKey;
  playerCards: [AnimalCard, AnimalCard];
  botCards: [AnimalCard, AnimalCard];
  playerTotal: number;
  botTotal: number;
  winner: 'PLAYER' | 'BOT' | 'DRAW';
  playerPointsAwarded: number;
  botPointsAwarded: number;
  playerAutoPickedCount: number;
}

export interface SetRecord {
  setNumber: number;
  rounds: RoundResolution[];
  playerScore: number;
  botScore: number;
  winner: 'PLAYER' | 'BOT';
}

export interface MatchRecord {
  id: string;
  timestamp: number;
  mode: 'FRIENDLY' | 'TOURNAMENT';
  cupId?: TournamentId;
  cupNameFa?: string;
  opponentNameFa: string;
  botId: BotId;
  playerSetsWon: number;
  botSetsWon: number;
  playerTotalRoundPoints: number;
  botTotalRoundPoints: number;
  winner: 'PLAYER' | 'BOT';
  coinsEarned: number;
}

export type BackgroundThemeId = 'EMERALD_FOREST' | 'GOLDEN_TEMPLE' | 'SHADOW_NIGHT' | 'ABYSSAL_OCEAN';
export type CardFrameThemeId = 'ROYAL_GOLD' | 'ANCIENT_EMERALD' | 'SHADOW_OBSIDIAN' | 'WAR_BRONZE';

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  sfxVolume: number;
  musicVolume: number;
  turnTimerSeconds: 10 | 15 | 20 | 40;
  backgroundTheme: BackgroundThemeId;
  cardFrameTheme: CardFrameThemeId;
  fastAnimations: boolean;
}

export interface PlayerProgress {
  coins: number;
  totalWins: number;
  totalLosses: number;
  botStats: Record<BotId, { wins: number; losses: number }>;
  cupChampionships: Record<TournamentId, number>;
  activeTournaments: Partial<Record<TournamentId, TournamentState>>;
  matchHistory: MatchRecord[];
  settings: GameSettings;
}

export type AppScreen =
  | 'HOME'
  | 'FRIENDLY_SETUP'
  | 'TOURNAMENT_HUB'
  | 'TOURNAMENT_VIEW'
  | 'BATTLE_ARENA'
  | 'CARD_CODEX'
  | 'HISTORY';
