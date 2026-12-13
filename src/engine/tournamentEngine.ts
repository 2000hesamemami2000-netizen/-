import { BOTS } from '../data/bots';
import { AI_CONTESTANT_NAMES, TOURNAMENT_CUPS } from '../data/tournaments';
import {
  BotId,
  GroupStandingRow,
  TournamentCupConfig,
  TournamentGroup,
  TournamentId,
  TournamentMatchNode,
  TournamentParticipant,
  TournamentState,
} from '../types/game';
import { chooseBotCards } from './botAI';
import { dealHands, pickRandomStat, resolveRound, shuffleArray } from './gameLogic';

/**
 * Simulates a full 3-set match between two AI bots using actual card deals,
 * real AI card selection, and random attribute roulette so simulated tournament
 * results are mathematically consistent with live matches.
 */
export function simulateAiVsAiMatch(
  botA: BotId,
  botB: BotId,
  allowDraw = false
): {
  winnerSide: 'A' | 'B' | 'DRAW';
  setsA: number;
  setsB: number;
  roundPointsA: number;
  roundPointsB: number;
} {
  let setsA = 0;
  let setsB = 0;
  let totalRoundPointsA = 0;
  let totalRoundPointsB = 0;

  let setNum = 1;
  while (setsA < 2 && setsB < 2 && setNum <= 3) {
    const { playerHand: handAInit, botHand: handBInit } = dealHands(10);
    let handA = [...handAInit];
    let handB = [...handBInit];
    let setPtsA = 0;
    let setPtsB = 0;

    for (let r = 1; r <= 5; r++) {
      const pickedA = chooseBotCards(botA, handA, {
        ownScore: setPtsA,
        opponentScore: setPtsB,
        roundNumber: r,
      });
      const pickedB = chooseBotCards(botB, handB, {
        ownScore: setPtsB,
        opponentScore: setPtsA,
        roundNumber: r,
      });

      handA = handA.filter((c) => c.id !== pickedA[0].id && c.id !== pickedA[1].id);
      handB = handB.filter((c) => c.id !== pickedB[0].id && c.id !== pickedB[1].id);

      const stat = pickRandomStat();
      const res = resolveRound(r, false, stat, pickedA, pickedB);
      setPtsA += res.playerPointsAwarded;
      setPtsB += res.botPointsAwarded;
    }

    // Extra round tie-breaker if set is tied
    let extraCount = 0;
    while (setPtsA === setPtsB && extraCount < 6) {
      extraCount++;
      const { playerHand: exA, botHand: exB } = dealHands(6);
      const pickedA = chooseBotCards(botA, exA, {
        ownScore: setPtsA,
        opponentScore: setPtsB,
        roundNumber: 5,
      });
      const pickedB = chooseBotCards(botB, exB, {
        ownScore: setPtsB,
        opponentScore: setPtsA,
        roundNumber: 5,
      });
      const stat = pickRandomStat();
      const res = resolveRound(5 + extraCount, true, stat, pickedA, pickedB);
      setPtsA += res.playerPointsAwarded;
      setPtsB += res.botPointsAwarded;
    }

    if (setPtsA === setPtsB) {
      // Fallback coin toss if 6 consecutive extra rounds tied
      if (Math.random() < 0.5) setPtsA += 1;
      else setPtsB += 1;
    }

    totalRoundPointsA += setPtsA;
    totalRoundPointsB += setPtsB;

    if (setPtsA > setPtsB) setsA += 1;
    else setsB += 1;

    setNum++;
  }

  let winnerSide: 'A' | 'B' | 'DRAW' = setsA > setsB ? 'A' : 'B';
  if (allowDraw && setsA === setsB) {
    winnerSide = 'DRAW';
  }

  return {
    winnerSide,
    setsA,
    setsB,
    roundPointsA: totalRoundPointsA,
    roundPointsB: totalRoundPointsB,
  };
}

function getRoundNameKnockout(totalTeamsInBracket: number, roundIndex: number): string {
  const teamsInRound = totalTeamsInBracket / Math.pow(2, roundIndex);
  if (teamsInRound <= 2) return 'فینال';
  if (teamsInRound === 4) return 'نیمه‌نهایی';
  if (teamsInRound === 8) return 'یک‌چهارم نهایی';
  if (teamsInRound === 16) return 'یک‌هشتم نهایی';
  if (teamsInRound === 32) return 'یک‌شانزدهم نهایی';
  return `مرحله ${roundIndex + 1}`;
}

export function getKnockoutRoundLabel(cup: TournamentCupConfig, roundIndex: number): string {
  const bracketSize =
    cup.format === 'KNOCKOUT'
      ? cup.teamCount
      : (cup.groupCount || 2) * (cup.qualifiersPerGroup || 2);
  return getRoundNameKnockout(bracketSize, roundIndex);
}

function buildKnockoutTree(
  bracketParticipantIds: (string | null)[],
  cupId: TournamentId
): TournamentMatchNode[] {
  const n = bracketParticipantIds.length;
  const totalRounds = Math.log2(n);
  const nodes: TournamentMatchNode[] = [];

  for (let r = 0; r < totalRounds; r++) {
    const matchesInRound = n / Math.pow(2, r + 1);
    for (let m = 0; m < matchesInRound; m++) {
      const id = `${cupId}_KO_R${r}_M${m}`;
      const nextRound = r + 1;
      const nextMatchId =
        nextRound < totalRounds ? `${cupId}_KO_R${nextRound}_M${Math.floor(m / 2)}` : undefined;
      const nextMatchSlot = nextMatchId ? (m % 2 === 0 ? 'A' : 'B') : undefined;

      const pA = r === 0 ? bracketParticipantIds[m * 2] : null;
      const pB = r === 0 ? bracketParticipantIds[m * 2 + 1] : null;

      nodes.push({
        id,
        stage: 'KNOCKOUT',
        roundIndex: r,
        matchIndex: m,
        participantAId: pA,
        participantBId: pB,
        winnerId: null,
        setsA: 0,
        setsB: 0,
        roundPointsA: 0,
        roundPointsB: 0,
        status: pA && pB ? 'READY' : 'PENDING',
        nextMatchId,
        nextMatchSlot,
      });
    }
  }

  return nodes;
}

export function computeGroupStandings(
  group: TournamentGroup,
  participants: Record<string, TournamentParticipant>
): GroupStandingRow[] {
  const rows: Record<string, GroupStandingRow> = {};
  for (const pid of group.participantIds) {
    rows[pid] = {
      participantId: pid,
      played: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      setsWon: 0,
      setsLost: 0,
      roundPointsFor: 0,
      roundPointsAgainst: 0,
      points: 0,
    };
  }

  for (const m of group.matches) {
    if (m.status !== 'COMPLETED' || !m.participantAId || !m.participantBId) continue;
    const a = rows[m.participantAId];
    const b = rows[m.participantBId];
    if (!a || !b) continue;

    a.played += 1;
    b.played += 1;
    a.setsWon += m.setsA;
    a.setsLost += m.setsB;
    b.setsWon += m.setsB;
    b.setsLost += m.setsA;
    a.roundPointsFor += m.roundPointsA;
    a.roundPointsAgainst += m.roundPointsB;
    b.roundPointsFor += m.roundPointsB;
    b.roundPointsAgainst += m.roundPointsA;

    if (m.isDraw) {
      a.draws += 1;
      b.draws += 1;
      a.points += 1;
      b.points += 1;
    } else if (m.winnerId === m.participantAId) {
      a.wins += 1;
      b.losses += 1;
      a.points += 3;
    } else if (m.winnerId === m.participantBId) {
      b.wins += 1;
      a.losses += 1;
      b.points += 3;
    }
  }

  const headToHeadWinner = (idA: string, idB: string): number => {
    const match = group.matches.find(
      (m) =>
        m.status === 'COMPLETED' &&
        ((m.participantAId === idA && m.participantBId === idB) ||
          (m.participantAId === idB && m.participantBId === idA))
    );
    if (!match || match.isDraw || !match.winnerId) return 0;
    return match.winnerId === idA ? -1 : 1;
  };

  return Object.values(rows).sort((a, b) => {
    // 1. Points (3 win, 1 draw, 0 loss)
    if (b.points !== a.points) return b.points - a.points;
    // 2. Match / set differential (تفاضل امتیاز مسابقات)
    const setDiffA = a.setsWon - a.setsLost;
    const setDiffB = b.setsWon - b.setsLost;
    if (setDiffB !== setDiffA) return setDiffB - setDiffA;
    const roundDiffA = a.roundPointsFor - a.roundPointsAgainst;
    const roundDiffB = b.roundPointsFor - b.roundPointsAgainst;
    if (roundDiffB !== roundDiffA) return roundDiffB - roundDiffA;
    // 3. Total points scored (مجموع امتیازهای کسب‌شده)
    if (b.roundPointsFor !== a.roundPointsFor) return b.roundPointsFor - a.roundPointsFor;
    // 4. Head-to-head (نتیجه رودررو)
    const h2h = headToHeadWinner(a.participantId, b.participantId);
    if (h2h !== 0) return h2h;
    // 5. Seed fallback (قرعه‌کشی تعیین‌شده در شروع جام)
    return (participants[a.participantId]?.seed ?? 99) - (participants[b.participantId]?.seed ?? 99);
  });
}

/** Creates a brand-new independent tournament state for one of the 5 cups */
export function createTournament(cupId: TournamentId): TournamentState {
  const cup = TOURNAMENT_CUPS[cupId];
  const shuffledNames = shuffleArray(AI_CONTESTANT_NAMES);

  const humanId = `${cupId}_HUMAN`;
  const participants: Record<string, TournamentParticipant> = {
    [humanId]: {
      id: humanId,
      nameFa: 'شما (قهرمان)',
      isHuman: true,
      botId: 'DRAGONIX',
      seed: 1,
      powerRating: 100,
    },
  };

  const botIdsNeeded = cup.teamCount - 1;
  const aiIds: string[] = [];

  for (let i = 0; i < botIdsNeeded; i++) {
    const botId = cup.botPool[i % cup.botPool.length];
    const botMeta = BOTS[botId];
    const pid = `${cupId}_AI_${i + 1}`;
    aiIds.push(pid);
    const labelName =
      i < shuffledNames.length
        ? `${shuffledNames[i]} (${botMeta.nameFa})`
        : `رقیب ${i + 1} (${botMeta.nameFa})`;
    participants[pid] = {
      id: pid,
      nameFa: labelName,
      isHuman: false,
      botId,
      seed: i + 2,
      powerRating: botMeta.difficultyLevel * 25,
    };
  }

  const allIds = shuffleArray([humanId, ...aiIds]);

  if (cup.format === 'KNOCKOUT') {
    const knockoutMatches = buildKnockoutTree(allIds, cupId);
    return {
      cupId,
      startedAt: Date.now(),
      status: 'IN_PROGRESS',
      humanParticipantId: humanId,
      championId: null,
      participants,
      groups: [],
      knockoutMatches,
      phase: 'KNOCKOUT',
    };
  }

  // GROUP_AND_KNOCKOUT (Cup 3 = 2 groups of 3; Cup 5 = 16 groups of 3)
  const groupCount = cup.groupCount || 2;
  const groupSize = cup.groupSize || 3;
  const groups: TournamentGroup[] = [];

  // Ensure human is in Group A (index 0) for immediate visibility
  const others = allIds.filter((id) => id !== humanId);
  const orderedIds = [humanId, ...others];

  for (let g = 0; g < groupCount; g++) {
    const groupMembers = orderedIds.slice(g * groupSize, (g + 1) * groupSize);
    const [p0, p1, p2] = groupMembers;
    const matches: TournamentMatchNode[] = [
      {
        id: `${cupId}_G${g}_M0`,
        stage: 'GROUP',
        groupIndex: g,
        roundIndex: 0,
        matchIndex: 0,
        participantAId: p0,
        participantBId: p1,
        winnerId: null,
        setsA: 0,
        setsB: 0,
        roundPointsA: 0,
        roundPointsB: 0,
        status: 'READY',
      },
      {
        id: `${cupId}_G${g}_M1`,
        stage: 'GROUP',
        groupIndex: g,
        roundIndex: 1,
        matchIndex: 1,
        participantAId: p1,
        participantBId: p2,
        winnerId: null,
        setsA: 0,
        setsB: 0,
        roundPointsA: 0,
        roundPointsB: 0,
        status: 'READY',
      },
      {
        id: `${cupId}_G${g}_M2`,
        stage: 'GROUP',
        groupIndex: g,
        roundIndex: 2,
        matchIndex: 2,
        participantAId: p0,
        participantBId: p2,
        winnerId: null,
        setsA: 0,
        setsB: 0,
        roundPointsA: 0,
        roundPointsB: 0,
        status: 'READY',
      },
    ];

    const groupObj: TournamentGroup = {
      index: g,
      nameFa: `گروه ${String.fromCharCode(65 + g)}`,
      participantIds: groupMembers,
      matches,
      standings: [],
      completed: false,
    };
    groupObj.standings = computeGroupStandings(groupObj, participants);
    groups.push(groupObj);
  }

  const qualifierCount = groupCount * (cup.qualifiersPerGroup || 2);
  const emptyBracketSlots = Array<string | null>(qualifierCount).fill(null);
  const knockoutMatches = buildKnockoutTree(emptyBracketSlots, cupId);

  return {
    cupId,
    startedAt: Date.now(),
    status: 'IN_PROGRESS',
    humanParticipantId: humanId,
    championId: null,
    participants,
    groups,
    knockoutMatches,
    phase: 'GROUP',
  };
}

/** Finds the next unplayed match involving the human player */
export function findNextHumanMatch(state: TournamentState): TournamentMatchNode | null {
  if (state.status !== 'IN_PROGRESS') return null;

  if (state.phase === 'GROUP') {
    for (const g of state.groups) {
      const m = g.matches.find(
        (match) =>
          match.status === 'READY' &&
          (match.participantAId === state.humanParticipantId ||
            match.participantBId === state.humanParticipantId)
      );
      if (m) return m;
    }
    return null;
  }

  if (state.phase === 'KNOCKOUT') {
    return (
      state.knockoutMatches.find(
        (match) =>
          match.status === 'READY' &&
          (match.participantAId === state.humanParticipantId ||
            match.participantBId === state.humanParticipantId)
      ) || null
    );
  }

  return null;
}

function advanceKnockoutWinner(
  knockoutMatches: TournamentMatchNode[],
  matchId: string,
  winnerId: string
): TournamentMatchNode[] {
  const updated = knockoutMatches.map((m) => ({ ...m }));
  const current = updated.find((m) => m.id === matchId);
  if (!current || !current.nextMatchId || !current.nextMatchSlot) return updated;

  const nextMatch = updated.find((m) => m.id === current.nextMatchId);
  if (!nextMatch) return updated;

  if (current.nextMatchSlot === 'A') {
    nextMatch.participantAId = winnerId;
  } else {
    nextMatch.participantBId = winnerId;
  }

  if (nextMatch.participantAId && nextMatch.participantBId) {
    nextMatch.status = 'READY';
  }

  return updated;
}

/**
 * Simulates all AI-only matches in the current active scope (or up to the human's next block)
 * and advances tournament progression cleanly.
 */
export function simulatePendingAiMatches(state: TournamentState): TournamentState {
  if (state.status !== 'IN_PROGRESS') return state;

  const next: TournamentState = {
    ...state,
    groups: state.groups.map((g) => ({
      ...g,
      matches: g.matches.map((m) => ({ ...m })),
      standings: [...g.standings],
    })),
    knockoutMatches: state.knockoutMatches.map((m) => ({ ...m })),
  };

  if (next.phase === 'GROUP') {
    for (const g of next.groups) {
      for (const m of g.matches) {
        if (m.status !== 'READY' || !m.participantAId || !m.participantBId) continue;
        const pA = next.participants[m.participantAId];
        const pB = next.participants[m.participantBId];
        if (!pA || !pB || pA.isHuman || pB.isHuman) continue;

        const sim = simulateAiVsAiMatch(pA.botId, pB.botId, false);
        m.setsA = sim.setsA;
        m.setsB = sim.setsB;
        m.roundPointsA = sim.roundPointsA;
        m.roundPointsB = sim.roundPointsB;
        m.winnerId = sim.winnerSide === 'A' ? pA.id : pB.id;
        m.status = 'COMPLETED';
      }
      g.standings = computeGroupStandings(g, next.participants);
      g.completed = g.matches.every((m) => m.status === 'COMPLETED');
    }

    // Check if ALL groups are completed -> seed knockout stage!
    if (next.groups.every((g) => g.completed)) {
      const qualifiers: string[] = [];
      // Cross-seed: Group 0 #1 vs Group 1 #2, Group 1 #1 vs Group 0 #2, etc.
      for (let i = 0; i < next.groups.length; i += 2) {
        const g1 = next.groups[i];
        const g2 = next.groups[i + 1];
        if (g1 && g2) {
          qualifiers.push(g1.standings[0].participantId);
          qualifiers.push(g2.standings[1].participantId);
          qualifiers.push(g2.standings[0].participantId);
          qualifiers.push(g1.standings[1].participantId);
        } else if (g1) {
          qualifiers.push(g1.standings[0].participantId);
          qualifiers.push(g1.standings[1].participantId);
        }
      }

      // Populate Round 0 of knockoutMatches
      const r0Matches = next.knockoutMatches.filter((m) => m.roundIndex === 0);
      for (let i = 0; i < r0Matches.length; i++) {
        r0Matches[i].participantAId = qualifiers[i * 2] ?? null;
        r0Matches[i].participantBId = qualifiers[i * 2 + 1] ?? null;
        r0Matches[i].status =
          r0Matches[i].participantAId && r0Matches[i].participantBId ? 'READY' : 'PENDING';
      }

      const humanQualified = qualifiers.includes(next.humanParticipantId);
      next.phase = 'KNOCKOUT';
      if (!humanQualified) {
        next.status = 'ELIMINATED';
        next.completedAt = Date.now();
        // Finish simulating the rest of the knockout stage so the player sees the champion
        return simulateRemainingKnockoutToCompletion(next);
      }
    }

    return next;
  }

  if (next.phase === 'KNOCKOUT') {
    let changed = true;
    while (changed) {
      changed = false;
      for (const m of next.knockoutMatches) {
        if (m.status !== 'READY' || !m.participantAId || !m.participantBId) continue;
        const pA = next.participants[m.participantAId];
        const pB = next.participants[m.participantBId];
        if (!pA || !pB || pA.isHuman || pB.isHuman) continue;

        const sim = simulateAiVsAiMatch(pA.botId, pB.botId, false);
        const winnerId = sim.winnerSide === 'A' ? pA.id : pB.id;
        m.setsA = sim.setsA;
        m.setsB = sim.setsB;
        m.roundPointsA = sim.roundPointsA;
        m.roundPointsB = sim.roundPointsB;
        m.winnerId = winnerId;
        m.status = 'COMPLETED';

        if (m.nextMatchId) {
          next.knockoutMatches = advanceKnockoutWinner(next.knockoutMatches, m.id, winnerId);
        } else {
          // Final match completed
          next.championId = winnerId;
          next.phase = 'FINISHED';
          next.status = winnerId === next.humanParticipantId ? 'CHAMPION' : 'ELIMINATED';
          next.completedAt = Date.now();
        }
        changed = true;
      }
    }
  }

  return next;
}

function simulateRemainingKnockoutToCompletion(state: TournamentState): TournamentState {
  const next: TournamentState = {
    ...state,
    knockoutMatches: state.knockoutMatches.map((m) => ({ ...m })),
  };

  let changed = true;
  while (changed) {
    changed = false;
    for (const m of next.knockoutMatches) {
      if (m.status !== 'READY' || !m.participantAId || !m.participantBId) continue;
      const pA = next.participants[m.participantAId];
      const pB = next.participants[m.participantBId];
      if (!pA || !pB) continue;

      const sim = simulateAiVsAiMatch(pA.botId, pB.botId, false);
      const winnerId = sim.winnerSide === 'A' ? pA.id : pB.id;
      m.setsA = sim.setsA;
      m.setsB = sim.setsB;
      m.roundPointsA = sim.roundPointsA;
      m.roundPointsB = sim.roundPointsB;
      m.winnerId = winnerId;
      m.status = 'COMPLETED';

      if (m.nextMatchId) {
        next.knockoutMatches = advanceKnockoutWinner(next.knockoutMatches, m.id, winnerId);
      } else {
        next.championId = winnerId;
        next.phase = 'FINISHED';
        next.completedAt = Date.now();
      }
      changed = true;
    }
  }

  return next;
}

/** Records the outcome of a human-played tournament match and advances the tournament */
export function recordHumanTournamentMatchResult(
  state: TournamentState,
  matchId: string,
  result: {
    humanWon: boolean;
    humanSets: number;
    botSets: number;
    humanRoundPoints: number;
    botRoundPoints: number;
  }
): TournamentState {
  let next: TournamentState = {
    ...state,
    groups: state.groups.map((g) => ({
      ...g,
      matches: g.matches.map((m) => ({ ...m })),
      standings: [...g.standings],
    })),
    knockoutMatches: state.knockoutMatches.map((m) => ({ ...m })),
  };

  if (next.phase === 'GROUP') {
    for (const g of next.groups) {
      const m = g.matches.find((item) => item.id === matchId);
      if (m) {
        const humanIsA = m.participantAId === next.humanParticipantId;
        const botId = humanIsA ? m.participantBId! : m.participantAId!;
        m.setsA = humanIsA ? result.humanSets : result.botSets;
        m.setsB = humanIsA ? result.botSets : result.humanSets;
        m.roundPointsA = humanIsA ? result.humanRoundPoints : result.botRoundPoints;
        m.roundPointsB = humanIsA ? result.botRoundPoints : result.humanRoundPoints;
        m.winnerId = result.humanWon ? next.humanParticipantId : botId;
        m.status = 'COMPLETED';
        g.standings = computeGroupStandings(g, next.participants);
        g.completed = g.matches.every((item) => item.status === 'COMPLETED');
        break;
      }
    }
    next = simulatePendingAiMatches(next);
    return next;
  }

  if (next.phase === 'KNOCKOUT') {
    const m = next.knockoutMatches.find((item) => item.id === matchId);
    if (m) {
      const humanIsA = m.participantAId === next.humanParticipantId;
      const botId = humanIsA ? m.participantBId! : m.participantAId!;
      const winnerId = result.humanWon ? next.humanParticipantId : botId;

      m.setsA = humanIsA ? result.humanSets : result.botSets;
      m.setsB = humanIsA ? result.botSets : result.humanSets;
      m.roundPointsA = humanIsA ? result.humanRoundPoints : result.botRoundPoints;
      m.roundPointsB = humanIsA ? result.botRoundPoints : result.humanRoundPoints;
      m.winnerId = winnerId;
      m.status = 'COMPLETED';

      if (m.nextMatchId) {
        next.knockoutMatches = advanceKnockoutWinner(next.knockoutMatches, m.id, winnerId);
        if (!result.humanWon) {
          next.status = 'ELIMINATED';
          next.completedAt = Date.now();
          next = simulateRemainingKnockoutToCompletion(next);
          return next;
        }
        next = simulatePendingAiMatches(next);
      } else {
        // Final match!
        next.championId = winnerId;
        next.phase = 'FINISHED';
        next.status = result.humanWon ? 'CHAMPION' : 'ELIMINATED';
        next.completedAt = Date.now();
      }
    }
  }

  return next;
}
