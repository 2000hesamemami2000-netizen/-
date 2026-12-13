import { BOTS } from '../data/bots';
import { STAT_LIST } from '../data/cards';
import { AnimalCard, BotId, StatKey } from '../types/game';

interface PairCandidate {
  pair: [AnimalCard, AnimalCard];
  score: number;
}

/**
 * Computes strategic value of a 2-card pair WITHOUT any access to opponent's hidden hand.
 * Evaluates average sum, attribute coverage (avoiding single-stat blind spots), and set momentum.
 */
function evaluatePair(
  a: AnimalCard,
  b: AnimalCard,
  difficultyLevel: 1 | 2 | 3 | 4,
  ownScore: number,
  opponentScore: number,
  roundsRemaining: number
): number {
  const baseSum = a.average + b.average;

  if (difficultyLevel === 1) {
    // Foxlet evaluates simply on raw average plus a bit of randomness
    return baseSum;
  }

  // Coverage across the 8 attributes: how strong is this pair across all 8 possible roulette outcomes?
  let statCoverage = 0;
  let highStatHits = 0;
  for (const s of STAT_LIST) {
    const key: StatKey = s.key;
    const combined = a.stats[key] + b.stats[key];
    statCoverage += combined;
    if (combined >= 160) highStatHits += 1;
  }
  const meanCoverage = statCoverage / STAT_LIST.length;

  // Variance penalty / synergy bonus for higher intelligence bots
  let tacticalAdjustment = 0;
  if (difficultyLevel >= 3) {
    const scoreDiff = ownScore - opponentScore;
    // If comfortably ahead with rounds left, slightly preserve ultra-high Legendary pairs
    if (scoreDiff >= 3 && roundsRemaining >= 2 && baseSum > 175) {
      tacticalAdjustment -= 12;
    }
    // If behind, prioritize high-ceiling pairs
    if (scoreDiff < 0) {
      tacticalAdjustment += highStatHits * 4;
    }
    tacticalAdjustment += highStatHits * 2.5;
  }

  return meanCoverage + tacticalAdjustment;
}

/**
 * Fair probabilistic AI decision engine adhering to the Natural Fluctuation Law:
 * - Never peeks at player's hidden hand or chosen cards.
 * - Never alters card stats.
 * - Even DRAGONIX has natural mistake probability & stochastic selection.
 */
export function chooseBotCards(
  botId: BotId,
  hand: AnimalCard[],
  context: {
    ownScore: number;
    opponentScore: number;
    roundNumber: number;
  }
): [AnimalCard, AnimalCard] {
  if (hand.length <= 2) {
    return [hand[0], hand[1]];
  }

  const bot = BOTS[botId];
  const roundsRemaining = Math.max(1, 6 - context.roundNumber);

  const candidates: PairCandidate[] = [];
  for (let i = 0; i < hand.length; i++) {
    for (let j = i + 1; j < hand.length; j++) {
      const a = hand[i];
      const b = hand[j];
      candidates.push({
        pair: [a, b],
        score: evaluatePair(
          a,
          b,
          bot.difficultyLevel,
          context.ownScore,
          context.opponentScore,
          roundsRemaining
        ),
      });
    }
  }

  candidates.sort((x, y) => y.score - x.score);

  // Natural Fluctuation Law: with probability (1 - p), bot makes a suboptimal/mistake pick
  const makeOptimalAttempt = Math.random() < bot.optimalProbability;

  if (!makeOptimalAttempt) {
    // Pick from mid-to-lower half of candidates (mistake / suboptimal choice)
    const lowerStart = Math.min(
      candidates.length - 1,
      Math.max(1, Math.floor(candidates.length * 0.35))
    );
    const pool = candidates.slice(lowerStart);
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    return chosen.pair;
  }

  // Softmax sampling among top candidates so even optimal attempts stay organic & non-robotic
  const topSlice = candidates.slice(0, Math.min(candidates.length, 6));
  const maxScore = topSlice[0].score;
  const temp = bot.decisionTemperature;
  const weights = topSlice.map((c) => Math.exp((c.score - maxScore) / temp));
  const totalWeight = weights.reduce((acc, w) => acc + w, 0);

  let r = Math.random() * totalWeight;
  for (let i = 0; i < topSlice.length; i++) {
    r -= weights[i];
    if (r <= 0) {
      return topSlice[i].pair;
    }
  }

  return topSlice[0].pair;
}

/**
 * Player Auto-Pick on Timeout (GDD Decision 12, Page 14):
 * - 2 selected cards -> keep both as is.
 * - 1 selected card  -> keep that 1 card, auto-pick 1 reasonable weak/medium card.
 * - 0 selected cards -> auto-pick 2 reasonable weak/medium cards (not blindly the absolute weakest).
 */
export function completePlayerSelectionOnTimeout(
  remainingHand: AnimalCard[],
  currentlySelected: AnimalCard[]
): {
  cards: [AnimalCard, AnimalCard];
  autoPickedCount: number;
} {
  if (currentlySelected.length >= 2) {
    return {
      cards: [currentlySelected[0], currentlySelected[1]],
      autoPickedCount: 0,
    };
  }

  const selectedIds = new Set(currentlySelected.map((c) => c.id));
  const available = remainingHand.filter((c) => !selectedIds.has(c.id));

  // Sort ascending by average strength
  const sortedAsc = [...available].sort((a, b) => a.average - b.average);

  // Select from weak-to-medium band (skip the absolute bottom card when >= 3 available so it isn't always the weakest)
  const pickFromWeakMediumBand = (pool: AnimalCard[]): AnimalCard => {
    if (pool.length === 1) return pool[0];
    const startIdx = pool.length >= 4 ? 1 : 0;
    const endIdx = Math.max(startIdx + 1, Math.ceil(pool.length * 0.65));
    const slice = pool.slice(startIdx, endIdx);
    return slice[Math.floor(Math.random() * slice.length)];
  };

  if (currentlySelected.length === 1) {
    const second = pickFromWeakMediumBand(sortedAsc);
    return {
      cards: [currentlySelected[0], second],
      autoPickedCount: 1,
    };
  }

  // 0 selected: pick 2 cards from weak/medium band
  const first = pickFromWeakMediumBand(sortedAsc);
  const rest = sortedAsc.filter((c) => c.id !== first.id);
  const second = pickFromWeakMediumBand(rest);

  return {
    cards: [first, second],
    autoPickedCount: 2,
  };
}
