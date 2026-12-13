import React, { useEffect, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { BattleArena, MatchCompletionPayload } from './components/arena/BattleArena';
import { CardCodex } from './components/codex/CardCodex';
import { HistoryView } from './components/history/HistoryView';
import { HomeView } from './components/home/HomeView';
import { RulesModal } from './components/rules/RulesModal';
import { SettingsModal } from './components/settings/SettingsModal';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';
import { TournamentHub } from './components/tournaments/TournamentHub';
import { TournamentView } from './components/tournaments/TournamentView';
import { BOTS } from './data/bots';
import { TOURNAMENT_CUPS } from './data/tournaments';
import {
  createTournament,
  recordHumanTournamentMatchResult,
  simulatePendingAiMatches,
} from './engine/tournamentEngine';
import { DEFAULT_PROGRESS, loadProgress, saveProgress } from './storage/persistence';
import {
  AppScreen,
  BackgroundThemeId,
  BotId,
  GameSettings,
  MatchRecord,
  PlayerProgress,
  TournamentId,
} from './types/game';

const BG_THEMES: Record<BackgroundThemeId, string> = {
  EMERALD_FOREST: 'bg-[radial-gradient(ellipse_at_top,_#0E3A27_0%,_#051811_55%,_#020B07_100%)]',
  GOLDEN_TEMPLE: 'bg-[radial-gradient(ellipse_at_top,_#34260C_0%,_#151005_55%,_#090702_100%)]',
  SHADOW_NIGHT: 'bg-[radial-gradient(ellipse_at_top,_#251338_0%,_#10081A_55%,_#06030B_100%)]',
  ABYSSAL_OCEAN: 'bg-[radial-gradient(ellipse_at_top,_#093246_0%,_#041824_55%,_#020B11_100%)]',
};

interface ActiveArenaSession {
  mode: 'FRIENDLY' | 'TOURNAMENT';
  botId: BotId;
  opponentNameFa: string;
  contextTitleFa: string;
  cupId?: TournamentId;
  tournamentMatchId?: string;
}

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [screen, setScreen] = useState<AppScreen>('HOME');
  const [selectedCupId, setSelectedCupId] = useState<TournamentId>('CUP_1');
  const [arenaSession, setArenaSession] = useState<ActiveArenaSession | null>(null);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Sync persistence and audio settings
  useEffect(() => {
    saveProgress(progress);
    soundEngine.configure({
      soundEnabled: progress.settings.soundEnabled,
      musicEnabled: progress.settings.musicEnabled,
      sfxVolume: progress.settings.sfxVolume,
      musicVolume: progress.settings.musicVolume,
    });
  }, [progress]);

  const handleUpdateSettings = (nextSettings: GameSettings) => {
    setProgress((prev) => ({
      ...prev,
      settings: nextSettings,
    }));
  };

  const handleStartFriendly = (botId: BotId) => {
    const bot = BOTS[botId];
    setArenaSession({
      mode: 'FRIENDLY',
      botId,
      opponentNameFa: `${bot.nameFa} (${bot.nameEn})`,
      contextTitleFa: 'نبرد دوستانه · ۳ دست (برد ۲ دست)',
    });
    setScreen('BATTLE_ARENA');
  };

  const handleEnterCup = (cupId: TournamentId) => {
    setSelectedCupId(cupId);
    setProgress((prev) => {
      if (prev.activeTournaments[cupId]) return prev;
      const fresh = createTournament(cupId);
      const advanced = simulatePendingAiMatches(fresh);
      return {
        ...prev,
        activeTournaments: {
          ...prev.activeTournaments,
          [cupId]: advanced,
        },
      };
    });
    setScreen('TOURNAMENT_VIEW');
  };

  const handleResetCup = (cupId: TournamentId) => {
    const fresh = simulatePendingAiMatches(createTournament(cupId));
    setProgress((prev) => ({
      ...prev,
      activeTournaments: {
        ...prev.activeTournaments,
        [cupId]: fresh,
      },
    }));
  };

  const handleSimulateCupRound = (cupId: TournamentId) => {
    setProgress((prev) => {
      const current = prev.activeTournaments[cupId];
      if (!current) return prev;
      return {
        ...prev,
        activeTournaments: {
          ...prev.activeTournaments,
          [cupId]: simulatePendingAiMatches(current),
        },
      };
    });
  };

  const handlePlayTournamentMatch = (cupId: TournamentId, matchId: string) => {
    const t = progress.activeTournaments[cupId];
    if (!t) return;
    const allMatches = [...t.groups.flatMap((g) => g.matches), ...t.knockoutMatches];
    const match = allMatches.find((m) => m.id === matchId);
    if (!match) return;

    const opponentId =
      match.participantAId === t.humanParticipantId
        ? match.participantBId
        : match.participantAId;
    if (!opponentId) return;

    const opp = t.participants[opponentId];
    const cup = TOURNAMENT_CUPS[cupId];

    setArenaSession({
      mode: 'TOURNAMENT',
      botId: opp.botId,
      opponentNameFa: opp.nameFa,
      contextTitleFa: cup.nameFa,
      cupId,
      tournamentMatchId: matchId,
    });
    setScreen('BATTLE_ARENA');
  };

  const handleMatchComplete = (result: MatchCompletionPayload): number => {
    if (!arenaSession) return 0;

    let coinsEarned = 0;
    const isFriendly = arenaSession.mode === 'FRIENDLY';

    if (isFriendly) {
      coinsEarned = result.humanWon ? 20 : 0;
    } else if (arenaSession.cupId) {
      const cup = TOURNAMENT_CUPS[arenaSession.cupId];
      if (result.humanWon) {
        coinsEarned += cup.winMatchCoins;
      }
    }

    setProgress((prev) => {
      const nextBotStats = { ...prev.botStats };
      const curBot = nextBotStats[arenaSession.botId] || { wins: 0, losses: 0 };
      nextBotStats[arenaSession.botId] = {
        wins: curBot.wins + (result.humanWon ? 1 : 0),
        losses: curBot.losses + (result.humanWon ? 0 : 1),
      };

      const nextActiveTournaments = { ...prev.activeTournaments };
      const nextChampionships = { ...prev.cupChampionships };
      let bonusChampionCoins = 0;

      if (arenaSession.mode === 'TOURNAMENT' && arenaSession.cupId && arenaSession.tournamentMatchId) {
        const currentT = nextActiveTournaments[arenaSession.cupId];
        if (currentT) {
          const updatedT = recordHumanTournamentMatchResult(
            currentT,
            arenaSession.tournamentMatchId,
            result
          );
          nextActiveTournaments[arenaSession.cupId] = updatedT;

          if (updatedT.status === 'CHAMPION' && currentT.status !== 'CHAMPION') {
            nextChampionships[arenaSession.cupId] = (nextChampionships[arenaSession.cupId] || 0) + 1;
            bonusChampionCoins = TOURNAMENT_CUPS[arenaSession.cupId].championCoins;
          }
        }
      }

      const totalCoinsEarned = coinsEarned + bonusChampionCoins;

      const record: MatchRecord = {
        id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        timestamp: Date.now(),
        mode: arenaSession.mode,
        cupId: arenaSession.cupId,
        cupNameFa: arenaSession.cupId ? TOURNAMENT_CUPS[arenaSession.cupId].nameFa : undefined,
        opponentNameFa: arenaSession.opponentNameFa,
        botId: arenaSession.botId,
        playerSetsWon: result.humanSets,
        botSetsWon: result.botSets,
        playerTotalRoundPoints: result.humanRoundPoints,
        botTotalRoundPoints: result.botRoundPoints,
        winner: result.humanWon ? 'PLAYER' : 'BOT',
        coinsEarned: totalCoinsEarned,
      };

      return {
        ...prev,
        coins: prev.coins + totalCoinsEarned,
        totalWins: prev.totalWins + (result.humanWon ? 1 : 0),
        totalLosses: prev.totalLosses + (result.humanWon ? 0 : 1),
        botStats: nextBotStats,
        cupChampionships: nextChampionships,
        activeTournaments: nextActiveTournaments,
        matchHistory: [record, ...prev.matchHistory].slice(0, 40),
      };
    });

    // Calculate immediate return display value for BattleArena
    if (arenaSession.mode === 'TOURNAMENT' && arenaSession.cupId && arenaSession.tournamentMatchId) {
      const currentT = progress.activeTournaments[arenaSession.cupId];
      if (currentT) {
        const previewT = recordHumanTournamentMatchResult(
          currentT,
          arenaSession.tournamentMatchId,
          result
        );
        if (previewT.status === 'CHAMPION' && currentT.status !== 'CHAMPION') {
          return coinsEarned + TOURNAMENT_CUPS[arenaSession.cupId].championCoins;
        }
      }
    }

    return coinsEarned;
  };

  const activeTournament = progress.activeTournaments[selectedCupId];

  const navigateTo = (target: AppScreen) => {
    setArenaSession(null);
    setScreen(target);
  };

  return (
    <div
      className={`min-h-screen w-full text-[#F5EFE6] transition-colors duration-500 ${
        BG_THEMES[progress.settings.backgroundTheme]
      }`}
    >
      {/* Top Navigation Bar (Strict 3-Zone Contract) */}
      <header className="sticky top-0 z-40 border-b border-[#D4AF37]/25 bg-[#04140D]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('HOME')}
            className="font-display text-2xl tracking-wide text-[#FCE79C] whitespace-nowrap shrink-0 cursor-pointer"
          >
            جنگ جنگل
          </button>

          {/* Zone 2: Clean Text Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-emerald-100/80">
            <button
              type="button"
              onClick={() => navigateTo('HOME')}
              className={`hover:text-[#FCE79C] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                screen === 'HOME' ? 'text-[#FCE79C] font-bold underline underline-offset-8' : ''
              }`}
            >
              خانه
            </button>
            <button
              type="button"
              onClick={() => navigateTo('TOURNAMENT_HUB')}
              className={`hover:text-[#FCE79C] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                screen === 'TOURNAMENT_HUB' || screen === 'TOURNAMENT_VIEW'
                  ? 'text-[#FCE79C] font-bold underline underline-offset-8'
                  : ''
              }`}
            >
              جام نبرد
            </button>
            <button
              type="button"
              onClick={() => navigateTo('CARD_CODEX')}
              className={`hover:text-[#FCE79C] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                screen === 'CARD_CODEX' ? 'text-[#FCE79C] font-bold underline underline-offset-8' : ''
              }`}
            >
              ۶۰ کارت
            </button>
            <button
              type="button"
              onClick={() => setRulesOpen(true)}
              className="hover:text-[#FCE79C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              آموزش قوانین
            </button>
            <button
              type="button"
              onClick={() => navigateTo('HISTORY')}
              className={`hover:text-[#FCE79C] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                screen === 'HISTORY' ? 'text-[#FCE79C] font-bold underline underline-offset-8' : ''
              }`}
            >
              سوابق و آمار
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="rounded-xl border border-[#D4AF37]/50 bg-[#0A291C] px-4 py-2 text-xs font-bold text-[#FCE79C] hover:bg-[#123D2B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              تنظیمات و صدا
            </button>
          </div>
        </div>

        {/* Mobile Compact Nav Row */}
        <div className="flex md:hidden items-center justify-around border-t border-white/10 px-2 py-2 text-xs text-emerald-100/80">
          <button type="button" onClick={() => navigateTo('HOME')} className="px-2 py-1 whitespace-nowrap">
            خانه
          </button>
          <button type="button" onClick={() => navigateTo('TOURNAMENT_HUB')} className="px-2 py-1 whitespace-nowrap">
            جام نبرد
          </button>
          <button type="button" onClick={() => navigateTo('CARD_CODEX')} className="px-2 py-1 whitespace-nowrap">
            ۶۰ کارت
          </button>
          <button type="button" onClick={() => setRulesOpen(true)} className="px-2 py-1 whitespace-nowrap">
            قوانین
          </button>
          <button type="button" onClick={() => navigateTo('HISTORY')} className="px-2 py-1 whitespace-nowrap">
            سوابق
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-12">
        {screen === 'HOME' && (
          <HomeView
            progress={progress}
            frameTheme={progress.settings.cardFrameTheme}
            onStartFriendly={handleStartFriendly}
            onOpenTournaments={() => setScreen('TOURNAMENT_HUB')}
            onOpenCodex={() => setScreen('CARD_CODEX')}
            onOpenRules={() => setRulesOpen(true)}
          />
        )}

        {screen === 'TOURNAMENT_HUB' && (
          <TournamentHub
            progress={progress}
            onSelectCup={handleEnterCup}
            onResetCup={handleResetCup}
          />
        )}

        {screen === 'TOURNAMENT_VIEW' && activeTournament && (
          <TournamentView
            tournament={activeTournament}
            onBack={() => setScreen('TOURNAMENT_HUB')}
            onPlayHumanMatch={(m) => handlePlayTournamentMatch(selectedCupId, m.id)}
            onSimulateRound={() => handleSimulateCupRound(selectedCupId)}
            onRestartCup={() => handleResetCup(selectedCupId)}
          />
        )}

        {screen === 'BATTLE_ARENA' && arenaSession && (
          <BattleArena
            botId={arenaSession.botId}
            opponentDisplayName={arenaSession.opponentNameFa}
            contextTitleFa={arenaSession.contextTitleFa}
            settings={progress.settings}
            allowRematch={arenaSession.mode === 'FRIENDLY'}
            onExit={() => {
              if (arenaSession.mode === 'TOURNAMENT' && arenaSession.cupId) {
                setSelectedCupId(arenaSession.cupId);
                setArenaSession(null);
                setScreen('TOURNAMENT_VIEW');
              } else {
                setArenaSession(null);
                setScreen('HOME');
              }
            }}
            onMatchComplete={handleMatchComplete}
          />
        )}

        {screen === 'CARD_CODEX' && (
          <CardCodex frameTheme={progress.settings.cardFrameTheme} />
        )}

        {screen === 'HISTORY' && (
          <HistoryView
            progress={progress}
            onResetAllProgress={() => {
              setProgress({
                ...DEFAULT_PROGRESS,
                settings: progress.settings,
              });
            }}
          />
        )}
      </main>

      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />
      <SettingsModal
        open={settingsOpen}
        settings={progress.settings}
        onUpdate={handleUpdateSettings}
        onClose={() => setSettingsOpen(false)}
      />
      <OfflineIndicator />
    </div>
  );
}
