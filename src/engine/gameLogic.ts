import { ALL_CARDS, STAT_LIST } from '../data/cards';
import { AnimalCard, RoundResolution, StatKey } from '../types/game';

/** Fisher-Yates shuffle returning a new array */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Deals 10 unique cards to player and 10 unique cards to opponent from the 60 official cards.
 * For Extra Rounds (tie-breakers), deals 6 fresh unique cards each so strategic choice remains.
 */
export function dealHands(countPerSide = 10): {
  playerHand: AnimalCard[];
  botHand: AnimalCard[];
} {
  const deck = shuffleArray(ALL_CARDS);
  return {
    playerHand: deck.slice(0, countPerSide),
    botHand: deck.slice(countPerSide, countPerSide * 2),
  };
}

/** Uniformly selects 1 of the 8 official attributes (repeats across rounds allowed per GDD) */
export function pickRandomStat(): StatKey {
  const idx = Math.floor(Math.random() * STAT_LIST.length);
  return STAT_LIST[idx].key;
}

/** Resolves a single round comparing sum of selected 2 cards on the chosen stat */
export function resolveRound(
  roundNumber: number,
  isExtraRound: boolean,
  statKey: StatKey,
  playerCards: [AnimalCard, AnimalCard],
  botCards: [AnimalCard, AnimalCard],
  playerAutoPickedCount = 0
): RoundResolution {
  const playerTotal = playerCards[0].stats[statKey] + playerCards[1].stats[statKey];
  const botTotal = botCards[0].stats[statKey] + botCards[1].stats[statKey];

  let winner: 'PLAYER' | 'BOT' | 'DRAW' = 'DRAW';
  let playerPointsAwarded = 1;
  let botPointsAwarded = 1;

  if (playerTotal > botTotal) {
    winner = 'PLAYER';
    playerPointsAwarded = 3;
    botPointsAwarded = 0;
  } else if (botTotal > playerTotal) {
    winner = 'BOT';
    playerPointsAwarded = 0;
    botPointsAwarded = 3;
  }

  return {
    roundNumber,
    isExtraRound,
    statKey,
    playerCards,
    botCards,
    playerTotal,
    botTotal,
    winner,
    playerPointsAwarded,
    botPointsAwarded,
    playerAutoPickedCount,
  };
}
