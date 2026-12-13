import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Clock, RotateCcw, ShieldAlert, Swords, Trophy } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { BOTS } from '../../data/bots';
import { STAT_META_MAP } from '../../data/cards';
import { chooseBotCards, completePlayerSelectionOnTimeout } from '../../engine/botAI';
import { dealHands, pickRandomStat, resolveRound } from '../../engine/gameLogic';
import {
  AnimalCard,
  BotId,
  GameSettings,
  RoundResolution,
  SetRecord,
  StatKey,
} from '../../types/game';
import { AnimalCardView } from '../cards/AnimalCard';
import { CardInspectModal } from '../cards/CardInspectModal';
import { AttributeRoulette } from './AttributeRoulette';

type ArenaPhase = 'SELECTING' | 'ROULETTE' | 'ROUND_RESULT' | 'SET_SUMMARY' | 'MATCH_OVER';

export interface MatchCompletionPayload {
  humanWon: boolean;
  humanSets: number;
  botSets: number;
  humanRoundPoints: number;
  botRoundPoints: number;
}

interface BattleArenaProps {
  botId: BotId;
  opponentDisplayName?: string;
  contextTitleFa: string;
  settings: GameSettings;
  allowRematch?: boolean;
  onExit: () => void;
  onMatchComplete: (result: MatchCompletionPayload) => number; // returns coins awarded
}

export const BattleArena: React.FC<BattleArenaProps> = ({
  botId,
  opponentDisplayName,
  contextTitleFa,
  settings,
  allowRematch = true,
  onExit,
  onMatchComplete,
}) => {
  const bot = BOTS[botId];
  const oppName = opponentDisplayName || `${bot.nameFa} (${bot.nameEn})`;

  const [matchKey, setMatchKey] = useState(0);
  const [phase, setPhase] = useState<ArenaPhase>('SELECTING');

  // Set & Round counters
  const [setNumber, setSetNumber] = useState(1);
  const [roundNumber, setRoundNumber] = useState(1);
  const [isExtraRound, setIsExtraRound] = useState(false);

  // Hands
  const [playerHand, setPlayerHand] = useState<AnimalCard[]>(() => dealHands(10).playerHand);
  const [botHand, setBotHand] = useState<AnimalCard[]>([]);

  // Selection state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [lockedPlayerCards, setLockedPlayerCards] = useState<[AnimalCard, AnimalCard] | null>(null);
  const [lockedBotCards, setLockedBotCards] = useState<[AnimalCard, AnimalCard] | null>(null);
  const [botReady, setBotReady] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number>(settings.turnTimerSeconds);

  // Resolution state
  const [rouletteStat, setRouletteStat] = useState<StatKey>('power');
  const [currentRoundResult, setCurrentRoundResult] = useState<RoundResolution | null>(null);
  const [autoPickedNoticeCount, setAutoPickedNoticeCount] = useState(0);

  // Scores
  const [playerSetScore, setPlayerSetScore] = useState(0);
  const [botSetScore, setBotSetScore] = useState(0);
  const [currentSetRounds, setCurrentSetRounds] = useState<RoundResolution[]>([]);
  const [completedSets, setCompletedSets] = useState<SetRecord[]>([]);
  const [playerSetsWon, setPlayerSetsWon] = useState(0);
  const [botSetsWon, setBotSetsWon] = useState(0);
  const [coinsAwarded, setCoinsAwarded] = useState(0);

  // Inspect modal
  const [inspectCard, setInspectCard] = useState<AnimalCard | null>(null);

  // Prevent duplicate completion callbacks
  const matchReportedRef = useRef(false);

  // Initialize a fresh set's 10+10 cards whenever matchKey or setNumber resets
  const initFreshSet = useCallback((newSetNum: number) => {
    const { playerHand: pH, botHand: bH } = dealHands(10);
    setSetNumber(newSetNum);
    setRoundNumber(1);
    setIsExtraRound(false);
    setPlayerHand(pH);
    setBotHand(bH);
    setSelectedIds([]);
    setLockedPlayerCards(null);
    setLockedBotCards(null);
    setBotReady(false);
    setPlayerSetScore(0);
    setBotSetScore(0);
    setCurrentSetRounds([]);
    setCurrentRoundResult(null);
    setAutoPickedNoticeCount(0);
    setTimeLeft(settings.turnTimerSeconds);
    setPhase('SELECTING');
  }, [settings.turnTimerSeconds]);

  // Initial deal on mount or rematch
  useEffect(() => {
    matchReportedRef.current = false;
    setCompletedSets([]);
    setPlayerSetsWon(0);
    setBotSetsWon(0);
    setCoinsAwarded(0);
    initFreshSet(1);
  }, [matchKey, initFreshSet]);

  // Keep latest refs for timer callback safety
  const selectionSnapshotRef = useRef({
    playerHand,
    botHand,
    selectedIds,
    lockedBotCards,
    playerSetScore,
    botSetScore,
    roundNumber,
  });
  selectionSnapshotRef.current = {
    playerHand,
    botHand,
    selectedIds,
    lockedBotCards,
    playerSetScore,
    botSetScore,
    roundNumber,
  };

  // Bot realistic hidden thinking timer in SELECTING phase
  useEffect(() => {
    if (phase !== 'SELECTING') return;
    setBotReady(false);
    setLockedBotCards(null);

    const thinkMs = settings.fastAnimations ? 450 : 1100 + Math.random() * 1400;
    const timer = window.setTimeout(() => {
      const snap = selectionSnapshotRef.current;
      if (snap.botHand.length < 2) return;
      const chosen = chooseBotCards(botId, snap.botHand, {
        ownScore: snap.botSetScore,
        opponentScore: snap.playerSetScore,
        roundNumber: snap.roundNumber,
      });
      setLockedBotCards(chosen);
      setBotReady(true);
    }, thinkMs);

    return () => clearTimeout(timer);
  }, [phase, roundNumber, setNumber, isExtraRound, botId, settings.fastAnimations]);

  const lockSelectionsAndSpin = useCallback(
    (playerPair: [AnimalCard, AnimalCard], autoPickedCount: number) => {
      const snap = selectionSnapshotRef.current;
      const botPair =
        snap.lockedBotCards ||
        chooseBotCards(botId, snap.botHand, {
          ownScore: snap.botSetScore,
          opponentScore: snap.playerSetScore,
          roundNumber: snap.roundNumber,
        });

      const chosenStat = pickRandomStat();
      setLockedPlayerCards(playerPair);
      setLockedBotCards(botPair);
      setBotReady(true);
      setAutoPickedNoticeCount(autoPickedCount);
      setRouletteStat(chosenStat);
      soundEngine.playConfirmLock();
      setPhase('ROULETTE');
    },
    [botId]
  );

  // Countdown Timer during SELECTING
  useEffect(() => {
    if (phase !== 'SELECTING') return;
    setTimeLeft(settings.turnTimerSeconds);

    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          const snap = selectionSnapshotRef.current;
          const currentSelected = snap.playerHand.filter((c) => snap.selectedIds.includes(c.id));
          const { cards, autoPickedCount } = completePlayerSelectionOnTimeout(
            snap.playerHand,
            currentSelected
          );
          lockSelectionsAndSpin(cards, autoPickedCount);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [phase, roundNumber, setNumber, isExtraRound, settings.turnTimerSeconds, lockSelectionsAndSpin]);

  const handleToggleCard = (card: AnimalCard) => {
    if (phase !== 'SELECTING') return;
    setSelectedIds((prev) => {
      if (prev.includes(card.id)) {
        soundEngine.playCardDeselect();
        return prev.filter((id) => id !== card.id);
      }
      if (prev.length >= 2) {
        // Replace the oldest selected card for fluid swapping
        soundEngine.playCardSelect();
        return [prev[1], card.id];
      }
      soundEngine.playCardSelect();
      return [...prev, card.id];
    });
  };

  const handleConfirmSelection = () => {
    if (phase !== 'SELECTING' || selectedIds.length !== 2) return;
    const c1 = playerHand.find((c) => c.id === selectedIds[0]);
    const c2 = playerHand.find((c) => c.id === selectedIds[1]);
    if (!c1 || !c2) return;
    lockSelectionsAndSpin([c1, c2], 0);
  };

  const handleRouletteComplete = useCallback(() => {
    if (!lockedPlayerCards || !lockedBotCards) return;

    const result = resolveRound(
      roundNumber,
      isExtraRound,
      rouletteStat,
      lockedPlayerCards,
      lockedBotCards,
      autoPickedNoticeCount
    );

    if (result.winner === 'PLAYER') soundEngine.playRoundWin();
    else if (result.winner === 'BOT') soundEngine.playRoundLose();
    else soundEngine.playRoundDraw();

    setCurrentRoundResult(result);
    setPlayerSetScore((prev) => prev + result.playerPointsAwarded);
    setBotSetScore((prev) => prev + result.botPointsAwarded);
    setCurrentSetRounds((prev) => [...prev, result]);
    setPhase('ROUND_RESULT');
  }, [
    lockedPlayerCards,
    lockedBotCards,
    roundNumber,
    isExtraRound,
    rouletteStat,
    autoPickedNoticeCount,
  ]);

  const handleContinueAfterRound = () => {
    if (!currentRoundResult) return;

    const nextPlayerHand = playerHand.filter(
      (c) =>
        c.id !== currentRoundResult.playerCards[0].id &&
        c.id !== currentRoundResult.playerCards[1].id
    );
    const nextBotHand = botHand.filter(
      (c) =>
        c.id !== currentRoundResult.botCards[0].id &&
        c.id !== currentRoundResult.botCards[1].id
    );

    // Check if normal 5 rounds finished
    if (roundNumber < 5) {
      setPlayerHand(nextPlayerHand);
      setBotHand(nextBotHand);
      setRoundNumber((r) => r + 1);
      setSelectedIds([]);
      setLockedPlayerCards(null);
      setLockedBotCards(null);
      setCurrentRoundResult(null);
      setPhase('SELECTING');
      return;
    }

    // Round 5 or Extra Round completed -> check Set Score tie!
    if (playerSetScore === botSetScore) {
      // Trigger Extra Round (دور اضافه) with fresh 6-card mini-hands
      const { playerHand: extraP, botHand: extraB } = dealHands(6);
      setIsExtraRound(true);
      setRoundNumber((r) => r + 1);
      setPlayerHand(extraP);
      setBotHand(extraB);
      setSelectedIds([]);
      setLockedPlayerCards(null);
      setLockedBotCards(null);
      setCurrentRoundResult(null);
      setPhase('SELECTING');
      return;
    }

    // Set has a winner!
    const setWinner: 'PLAYER' | 'BOT' = playerSetScore > botSetScore ? 'PLAYER' : 'BOT';
    const newSetRecord: SetRecord = {
      setNumber,
      rounds: currentSetRounds,
      playerScore: playerSetScore,
      botScore: botSetScore,
      winner: setWinner,
    };

    const nextCompletedSets = [...completedSets, newSetRecord];
    setCompletedSets(nextCompletedSets);

    const nextPlayerSetsWon = playerSetsWon + (setWinner === 'PLAYER' ? 1 : 0);
    const nextBotSetsWon = botSetsWon + (setWinner === 'BOT' ? 1 : 0);
    setPlayerSetsWon(nextPlayerSetsWon);
    setBotSetsWon(nextBotSetsWon);

    if (nextPlayerSetsWon >= 2 || nextBotSetsWon >= 2) {
      // Match Over!
      const humanWon = nextPlayerSetsWon >= 2;
      const totalHumanRoundPts = nextCompletedSets.reduce((acc, s) => acc + s.playerScore, 0);
      const totalBotRoundPts = nextCompletedSets.reduce((acc, s) => acc + s.botScore, 0);

      if (!matchReportedRef.current) {
        matchReportedRef.current = true;
        const awarded = onMatchComplete({
          humanWon,
          humanSets: nextPlayerSetsWon,
          botSets: nextBotSetsWon,
          humanRoundPoints: totalHumanRoundPts,
          botRoundPoints: totalBotRoundPts,
        });
        setCoinsAwarded(awarded);
        if (humanWon) {
          soundEngine.playMatchVictory();
          if (awarded > 0) soundEngine.playCoinChime();
        }
      }

      setPhase('MATCH_OVER');
    } else {
      setPhase('SET_SUMMARY');
    }
  };

  const selectedCards = selectedIds
    .map((id) => playerHand.find((c) => c.id === id))
    .filter((c): c is AnimalCard => Boolean(c));

  const timerRatio = Math.max(0, Math.min(100, (timeLeft / settings.turnTimerSeconds) * 100));

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-3 py-4 sm:px-6">
      {/* Top Match HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D4AF37]/40 bg-[#071D15]/90 px-4 py-3 shadow-lg backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/35 px-3 py-1.5 text-xs font-medium text-emerald-100 hover:bg-black/60 transition-colors whitespace-nowrap"
          >
            <ArrowRight className="h-4 w-4" />
            <span>خروج از مسابقه</span>
          </button>
          <div>
            <p className="text-xs text-amber-200/80">{contextTitleFa}</p>
            <h2 className="text-sm font-bold text-white">
              شما در برابر <span style={{ color: bot.colorHex }}>{oppName}</span>
            </h2>
          </div>
        </div>

        {/* Center Scoreboard: Sets & Current Set Points */}
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="text-center">
            <div className="text-[11px] text-emerald-200/70">دست‌ها (از ۳)</div>
            <div className="font-mono-num text-lg font-extrabold text-[#FCE79C]">
              {playerSetsWon} - {botSetsWon}
            </div>
          </div>

          <div className="h-8 w-px bg-white/10" />

          <div className="text-center">
            <div className="text-[11px] text-emerald-200/70">
              {isExtraRound ? `دور اضافه (دست ${setNumber})` : `دست ${setNumber} · دور ${roundNumber} از ۵`}
            </div>
            <div className="font-mono-num text-lg font-extrabold text-white">
              <span className="text-emerald-300">{playerSetScore}</span>
              <span className="mx-1.5 text-white/40">:</span>
              <span className="text-rose-300">{botSetScore}</span>
            </div>
          </div>
        </div>

        {/* Timer */}
        <div className="flex min-w-[140px] flex-col gap-1">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1 text-emerald-100/80">
              <Clock className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span>مهلت انتخاب</span>
            </span>
            <span
              className={`font-mono-num font-bold ${
                timeLeft <= 8 && phase === 'SELECTING' ? 'text-rose-400' : 'text-[#FCE79C]'
              }`}
            >
              {phase === 'SELECTING' ? `${timeLeft} ثانیه` : 'ثبت شد'}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/50">
            <div
              className={`h-full transition-all duration-500 ${
                timeLeft <= 8 ? 'bg-rose-500' : 'bg-[#D4AF37]'
              }`}
              style={{ width: phase === 'SELECTING' ? `${timerRatio}%` : '100%' }}
            />
          </div>
        </div>
      </div>

      {/* Opponent Zone (Top) */}
      <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#061811]/75 px-4 py-3 sm:flex-row">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl border font-latin text-sm font-bold"
            style={{ borderColor: bot.colorHex, color: bot.colorHex, backgroundColor: '#0A1F17' }}
          >
            {bot.nameEn.slice(0, 2)}
          </div>
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <span>{oppName}</span>
              <span aria-hidden="true">·</span>
              <span className="text-xs font-normal text-emerald-200/75">سطح {bot.difficultyFa}</span>
            </div>
            <p className="text-xs text-emerald-200/70">
              {phase === 'SELECTING'
                ? botReady
                  ? 'رقیب ۲ کارت خود را مخفیانه انتخاب کرد'
                  : 'رقیب در حال تحلیل کارت‌های خود است...'
                : 'کارت‌های انتخابی رقیب روی میز'}
            </p>
          </div>
        </div>

        {/* Opponent's Remaining Hidden Cards */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-1">
          {Array.from({ length: botHand.length }).map((_, i) => (
            <div
              key={i}
              className="h-11 w-7 rounded border border-[#D4AF37]/45 bg-gradient-to-b from-[#133A29] to-[#081A12] shadow-xs"
            />
          ))}
          <span className="mr-2 font-mono-num text-xs text-emerald-200/75">
            {botHand.length} کارت باقی‌مانده
          </span>
        </div>
      </div>

      {/* Center Battle Stage */}
      <div className="relative rounded-2xl border border-[#D4AF37]/30 bg-gradient-to-b from-[#082218]/90 via-[#051811]/95 to-[#071D15]/90 p-4 sm:p-6 shadow-xl">
        {isExtraRound && phase === 'SELECTING' && (
          <div className="mb-4 flex items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/15 px-4 py-2 text-sm font-bold text-amber-200">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>تساوی امتیاز در پایان ۵ دور! دور اضافه سرنوشت‌ساز با ۶ کارت تازه آغاز شد.</span>
          </div>
        )}

        {phase === 'SELECTING' && (
          <div className="flex flex-col items-center gap-4">
            <div className="text-center">
              <h3 className="text-base font-bold text-[#FCE79C]">
                ۲ کارت خود را برای دور {roundNumber} انتخاب کنید
              </h3>
              <p className="mt-1 text-xs text-emerald-200/75">
                ویژگی رقابت پس از ثبت نهایی کارت‌های هر دو طرف توسط گردونه مشخص می‌شود.
              </p>
            </div>

            {/* Staging Slots */}
            <div className="grid w-full max-w-xl grid-cols-2 gap-4">
              {[0, 1].map((slotIdx) => {
                const card = selectedCards[slotIdx];
                return (
                  <div
                    key={slotIdx}
                    className={`flex min-h-[118px] flex-col items-center justify-center rounded-xl border-2 border-dashed p-3 transition-colors ${
                      card
                        ? 'border-[#D4AF37] bg-[#0B2A1E]'
                        : 'border-emerald-500/30 bg-black/25'
                    }`}
                  >
                    {card ? (
                      <div className="flex w-full items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[11px] text-amber-300 font-bold">
                            کارت {slotIdx === 0 ? 'اول' : 'دوم'}
                          </div>
                          <div className="truncate text-sm font-extrabold text-white">
                            {card.nameFa}
                            {card.isExtinct && ' †'}
                          </div>
                          <div className="font-mono-num text-xs text-emerald-300">
                            میانگین: {card.average.toFixed(1)}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToggleCard(card)}
                          className="rounded-lg border border-white/15 bg-black/40 px-2.5 py-1 text-xs text-rose-300 hover:bg-black/70 whitespace-nowrap"
                        >
                          حذف
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-emerald-200/50">
                        جایگاه کارت {slotIdx === 0 ? 'اول' : 'دوم'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              disabled={selectedCards.length !== 2}
              onClick={handleConfirmSelection}
              className={`flex items-center gap-2 rounded-xl px-8 py-3 text-sm font-extrabold transition-all whitespace-nowrap ${
                selectedCards.length === 2
                  ? 'bg-[#D4AF37] text-[#051811] hover:bg-[#FCE79C] shadow-[0_0_24px_rgba(212,175,55,0.45)] cursor-pointer'
                  : 'bg-white/10 text-white/40 cursor-not-allowed'
              }`}
            >
              <Check className="h-4 w-4" />
              <span>تأیید انتخاب ({selectedCards.length}/۲)</span>
            </button>
          </div>
        )}

        {phase === 'ROULETTE' && lockedPlayerCards && lockedBotCards && (
          <div className="flex flex-col items-center gap-6">
            <AttributeRoulette
              targetStat={rouletteStat}
              fastMode={settings.fastAnimations}
              onComplete={handleRouletteComplete}
            />

            <div className="grid w-full max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
              <div className="flex flex-col items-center gap-2">
                <span className="text-xs font-bold text-emerald-300">کارت‌های شما</span>
                <div className="grid w-full grid-cols-2 gap-3">
                  {lockedPlayerCards.map((c) => (
                    <AnimalCardView
                      key={c.id}
                      card={c}
                      frameTheme={settings.cardFrameTheme}
                      compact
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-col items-center gap-2">
                <span className="text-xs font-bold text-rose-300">کارت‌های مخفی رقیب</span>
                <div className="flex items-center justify-center gap-3 py-2">
                  <AnimalCardView card={lockedBotCards[0]} frameTheme={settings.cardFrameTheme} faceDown />
                  <AnimalCardView card={lockedBotCards[1]} frameTheme={settings.cardFrameTheme} faceDown />
                </div>
              </div>
            </div>
          </div>
        )}

        {phase === 'ROUND_RESULT' && currentRoundResult && (
          <div className="flex flex-col items-center gap-5">
            {currentRoundResult.playerAutoPickedCount > 0 && (
              <div className="rounded-lg border border-amber-400/40 bg-amber-500/15 px-4 py-1.5 text-xs text-amber-200">
                به دلیل اتمام مهلت ۴۰ ثانیه‌ای، {currentRoundResult.playerAutoPickedCount} کارت به‌صورت خودکار برای شما ثبت شد.
              </div>
            )}

            {/* Result Banner */}
            <div className="text-center">
              <div className="text-xs text-emerald-200/80">
                ویژگی رقابت:{' '}
                <span className="font-bold text-[#FCE79C]">
                  {STAT_META_MAP[currentRoundResult.statKey].nameFa} (
                  {STAT_META_MAP[currentRoundResult.statKey].nameEn})
                </span>
              </div>
              <h3
                className={`mt-1 font-display text-3xl ${
                  currentRoundResult.winner === 'PLAYER'
                    ? 'text-emerald-300'
                    : currentRoundResult.winner === 'BOT'
                    ? 'text-rose-400'
                    : 'text-amber-300'
                }`}
              >
                {currentRoundResult.winner === 'PLAYER'
                  ? 'پیروزی در این دور (+۳ امتیاز)'
                  : currentRoundResult.winner === 'BOT'
                  ? 'شکست در این دور (+۰ امتیاز)'
                  : 'تساوی در این دور (+۱ امتیاز)'}
              </h3>
            </div>

            {/* Clash Cards Comparison */}
            <div className="grid w-full grid-cols-1 items-center gap-6 lg:grid-cols-[1fr_auto_1fr]">
              {/* Player Side */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between px-1">
                  <span className="text-sm font-bold text-emerald-300">کارت‌های شما</span>
                  <span className="font-mono-num text-base font-extrabold text-white">
                    {currentRoundResult.playerCards[0].stats[currentRoundResult.statKey]} +{' '}
                    {currentRoundResult.playerCards[1].stats[currentRoundResult.statKey]} ={' '}
                    <span className="text-[#FCE79C]">{currentRoundResult.playerTotal}</span>
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {currentRoundResult.playerCards.map((c) => (
                    <AnimalCardView
                      key={c.id}
                      card={c}
                      frameTheme={settings.cardFrameTheme}
                      highlightStat={currentRoundResult.statKey}
                      compact
                    />
                  ))}
                </div>
              </div>

              {/* VS Emblem */}
              <div className="flex flex-col items-center justify-center gap-1">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#D4AF37] bg-[#0B291E] text-[#FCE79C] shadow-lg">
                  <Swords className="h-5 w-5" />
                </div>
                <span className="font-mono-num text-xs text-emerald-200/75">
                  {currentRoundResult.playerTotal} - {currentRoundResult.botTotal}
                </span>
              </div>

              {/* Bot Side */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between px-1">
                  <span className="text-sm font-bold text-rose-300">کارت‌های {oppName}</span>
                  <span className="font-mono-num text-base font-extrabold text-white">
                    {currentRoundResult.botCards[0].stats[currentRoundResult.statKey]} +{' '}
                    {currentRoundResult.botCards[1].stats[currentRoundResult.statKey]} ={' '}
                    <span className="text-rose-300">{currentRoundResult.botTotal}</span>
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {currentRoundResult.botCards.map((c) => (
                    <AnimalCardView
                      key={c.id}
                      card={c}
                      frameTheme={settings.cardFrameTheme}
                      highlightStat={currentRoundResult.statKey}
                      compact
                    />
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleContinueAfterRound}
              className="mt-2 rounded-xl bg-[#D4AF37] px-8 py-3 text-sm font-extrabold text-[#051811] hover:bg-[#FCE79C] transition-colors shadow-lg cursor-pointer whitespace-nowrap"
            >
              {roundNumber < 5
                ? `ادامه به دور ${roundNumber + 1}`
                : playerSetScore === botSetScore
                ? 'شروع دور اضافه'
                : 'مشاهده نتیجه دست'}
            </button>
          </div>
        )}

        {phase === 'SET_SUMMARY' && (
          <div className="flex flex-col items-center gap-5 py-4 text-center">
            <h3 className="font-display text-3xl text-[#FCE79C]">
              پایان دست {setNumber} —{' '}
              {completedSets[completedSets.length - 1]?.winner === 'PLAYER'
                ? 'شما برنده دست شدید!'
                : 'رقیب برنده دست شد'}
            </h3>
            <p className="font-mono-num text-lg text-emerald-100">
              امتیاز دست: شما {playerSetScore} — {botSetScore} رقیب
            </p>
            <p className="text-sm text-emerald-200/80">
              نتیجه کلی مسابقه: شما {playerSetsWon} دست — {botSetsWon} دست رقیب (برد ۲ دست شرط پیروزی)
            </p>

            <div className="w-full max-w-2xl overflow-x-auto rounded-xl border border-white/10 bg-black/30 p-3">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-emerald-200/70">
                    <th className="py-2 text-right">دور</th>
                    <th className="py-2 text-right">ویژگی</th>
                    <th className="py-2 text-center">مجموع شما</th>
                    <th className="py-2 text-center">مجموع رقیب</th>
                    <th className="py-2 text-left">نتیجه</th>
                  </tr>
                </thead>
                <tbody>
                  {currentSetRounds.map((r, i) => (
                    <tr key={i} className="border-b border-white/5">
                      <td className="py-2 font-mono-num">
                        {r.isExtraRound ? `اضافه (${r.roundNumber})` : `دور ${r.roundNumber}`}
                      </td>
                      <td className="py-2">{STAT_META_MAP[r.statKey].nameFa}</td>
                      <td className="py-2 text-center font-mono-num font-bold text-emerald-300">
                        {r.playerTotal}
                      </td>
                      <td className="py-2 text-center font-mono-num font-bold text-rose-300">
                        {r.botTotal}
                      </td>
                      <td className="py-2 text-left font-bold">
                        {r.winner === 'PLAYER' ? 'برد (+۳)' : r.winner === 'BOT' ? 'باخت (۰)' : 'مساوی (+۱)'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              type="button"
              onClick={() => initFreshSet(setNumber + 1)}
              className="rounded-xl bg-[#D4AF37] px-8 py-3 text-sm font-extrabold text-[#051811] hover:bg-[#FCE79C] transition-colors cursor-pointer whitespace-nowrap"
            >
              شروع دست {setNumber + 1} (توزیع ۱۰ کارت تازه)
            </button>
          </div>
        )}

        {phase === 'MATCH_OVER' && (
          <div className="flex flex-col items-center gap-5 py-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#D4AF37] bg-[#0C2F21] text-[#FCE79C] shadow-xl">
              <Trophy className="h-8 w-8" />
            </div>
            <div>
              <h3
                className={`font-display text-4xl ${
                  playerSetsWon >= 2 ? 'text-[#FCE79C]' : 'text-rose-400'
                }`}
              >
                {playerSetsWon >= 2 ? 'پیروزی حماسی در مسابقه!' : 'شکست در این نبرد'}
              </h3>
              <p className="mt-2 font-mono-num text-base text-emerald-100">
                نتیجه نهایی دست‌ها: شما {playerSetsWon} — {botSetsWon} {oppName}
              </p>
              {coinsAwarded > 0 && (
                <p className="mt-2 font-mono-num text-sm font-bold text-amber-300">
                  پاداش دریافتی: +{coinsAwarded} سکه طلا
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {allowRematch && (
                <button
                  type="button"
                  onClick={() => setMatchKey((k) => k + 1)}
                  className="flex items-center gap-2 rounded-xl bg-[#D4AF37] px-6 py-2.5 text-sm font-extrabold text-[#051811] hover:bg-[#FCE79C] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>مسابقه مجدد</span>
                </button>
              )}
              <button
                type="button"
                onClick={onExit}
                className="rounded-xl border border-white/20 bg-black/40 px-6 py-2.5 text-sm font-bold text-white hover:bg-black/70 transition-colors cursor-pointer whitespace-nowrap"
              >
                بازگشت
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Player Hand Grid (Bottom) */}
      {(phase === 'SELECTING' || phase === 'ROULETTE' || phase === 'ROUND_RESULT') && (
        <div className="rounded-2xl border border-white/10 bg-[#061A13]/85 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-sm font-bold text-emerald-100">
              دست شما ({playerHand.length} کارت موجود)
            </h4>
            <span className="text-xs text-emerald-200/70">
              برای مشاهده نمودار کامل هر کارت روی «جزئیات» کلیک کنید
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {playerHand.map((card) => {
              const selIdx = selectedIds.indexOf(card.id);
              const isSelected = selIdx !== -1;
              return (
                <AnimalCardView
                  key={card.id}
                  card={card}
                  frameTheme={settings.cardFrameTheme}
                  selected={isSelected}
                  selectionOrder={isSelected ? selIdx + 1 : undefined}
                  disabled={phase !== 'SELECTING'}
                  onClick={() => handleToggleCard(card)}
                  onInspect={() => setInspectCard(card)}
                />
              );
            })}
          </div>
        </div>
      )}

      <CardInspectModal
        card={inspectCard}
        frameTheme={settings.cardFrameTheme}
        onClose={() => setInspectCard(null)}
      />
    </div>
  );
};
