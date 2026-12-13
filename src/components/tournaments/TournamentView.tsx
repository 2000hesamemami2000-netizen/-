import React, { useState } from 'react';
import { ArrowRight, Crown, Play, RotateCcw, Swords, Trophy } from 'lucide-react';
import { BOTS } from '../../data/bots';
import { TOURNAMENT_CUPS } from '../../data/tournaments';
import { findNextHumanMatch, getKnockoutRoundLabel } from '../../engine/tournamentEngine';
import { TournamentMatchNode, TournamentState } from '../../types/game';

interface TournamentViewProps {
  tournament: TournamentState;
  onBack: () => void;
  onPlayHumanMatch: (match: TournamentMatchNode) => void;
  onSimulateRound: () => void;
  onRestartCup: () => void;
}

export const TournamentView: React.FC<TournamentViewProps> = ({
  tournament,
  onBack,
  onPlayHumanMatch,
  onSimulateRound,
  onRestartCup,
}) => {
  const cup = TOURNAMENT_CUPS[tournament.cupId];
  const nextHumanMatch = findNextHumanMatch(tournament);
  const [activeTab, setActiveTab] = useState<'GROUPS' | 'BRACKET'>(
    tournament.groups.length > 0 && tournament.phase === 'GROUP' ? 'GROUPS' : 'BRACKET'
  );
  const [groupFilter, setGroupFilter] = useState<'MY_GROUP' | 'ALL'>('MY_GROUP');

  // Group knockout matches by roundIndex
  const totalKoRounds = cup.knockoutRounds;
  const roundsMap: TournamentMatchNode[][] = [];
  for (let r = 0; r < totalKoRounds; r++) {
    roundsMap.push(
      tournament.knockoutMatches
        .filter((m) => m.roundIndex === r)
        .sort((a, b) => a.matchIndex - b.matchIndex)
    );
  }

  const getParticipantName = (id: string | null) => {
    if (!id) return 'در انتظار مشخص‌شدن';
    return tournament.participants[id]?.nameFa || 'نامشخص';
  };

  const nextOpponentName = nextHumanMatch
    ? getParticipantName(
        nextHumanMatch.participantAId === tournament.humanParticipantId
          ? nextHumanMatch.participantBId
          : nextHumanMatch.participantAId
      )
    : null;

  const nextOpponentBot = nextHumanMatch
    ? tournament.participants[
        nextHumanMatch.participantAId === tournament.humanParticipantId
          ? nextHumanMatch.participantBId || ''
          : nextHumanMatch.participantAId || ''
      ]?.botId
    : null;

  const humanGroupIndex = tournament.groups.findIndex((g) =>
    g.participantIds.includes(tournament.humanParticipantId)
  );

  const visibleGroups =
    tournament.groups.length > 4 && groupFilter === 'MY_GROUP' && humanGroupIndex !== -1
      ? [tournament.groups[humanGroupIndex]]
      : tournament.groups;

  const hasPendingAiMatchesInGroup =
    tournament.phase === 'GROUP' &&
    tournament.groups.some((g) =>
      g.matches.some(
        (m) =>
          m.status === 'READY' &&
          m.participantAId !== tournament.humanParticipantId &&
          m.participantBId !== tournament.humanParticipantId
      )
    );

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D4AF37]/45 bg-[#071D15]/90 p-5 shadow-lg">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-xs font-medium text-emerald-100 hover:bg-black/70 transition-colors whitespace-nowrap"
          >
            <ArrowRight className="h-4 w-4" />
            <span>بازگشت به جام‌ها</span>
          </button>
          <div>
            <div className="flex items-center gap-2 text-xs text-emerald-200/75">
              <span>{cup.teamCount} شرکت‌کننده</span>
              <span aria-hidden="true">·</span>
              <span>پاداش قهرمانی: {cup.championCoins} سکه</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl text-[#FCE79C]">{cup.nameFa}</h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {nextHumanMatch && (
            <button
              type="button"
              onClick={() => onPlayHumanMatch(nextHumanMatch)}
              className="flex items-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-2.5 text-sm font-extrabold text-[#051811] hover:bg-[#FCE79C] shadow-[0_0_24px_rgba(212,175,55,0.4)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="h-4 w-4" />
              <span>شروع مسابقه بعدی شما</span>
            </button>
          )}

          {hasPendingAiMatchesInGroup && (
            <button
              type="button"
              onClick={onSimulateRound}
              className="flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-900/40 px-4 py-2.5 text-xs font-bold text-emerald-200 hover:bg-emerald-800/60 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Swords className="h-4 w-4" />
              <span>شبیه‌سازی مسابقات ربات‌ها</span>
            </button>
          )}

          <button
            type="button"
            onClick={onRestartCup}
            className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-xs font-medium text-emerald-100 hover:bg-black/70 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" />
            <span>شروع مجدد جام</span>
          </button>
        </div>
      </div>

      {/* Action / Status Callout */}
      {tournament.status === 'CHAMPION' && (
        <div className="mt-5 flex flex-col items-center gap-2 rounded-2xl border-2 border-[#D4AF37] bg-gradient-to-l from-[#2E240A]/90 via-[#102E21]/95 to-[#2E240A]/90 p-6 text-center shadow-xl">
          <Crown className="h-10 w-10 text-[#FCE79C]" />
          <h2 className="font-display text-3xl text-[#FCE79C]">
            قهرمانی در {cup.nameFa}!
          </h2>
          <p className="text-sm text-emerald-100">
            شما تمام رقبای این جام را شکست دادید و جایزه {cup.championCoins} سکه طلا را دریافت کردید.
          </p>
        </div>
      )}

      {tournament.status === 'ELIMINATED' && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rose-500/45 bg-rose-950/35 p-5">
          <div>
            <h2 className="font-display text-2xl text-rose-300">حذف از این دوره جام</h2>
            <p className="mt-1 text-xs text-rose-100/80">
              {tournament.championId
                ? `قهرمان این دوره: ${getParticipantName(tournament.championId)}`
                : 'می‌توانید بلافاصله دوره تازه‌ای در این جام آغاز کنید.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onRestartCup}
            className="rounded-xl bg-[#D4AF37] px-5 py-2.5 text-sm font-extrabold text-[#051811] hover:bg-[#FCE79C] cursor-pointer whitespace-nowrap"
          >
            تلاش مجدد در جام
          </button>
        </div>
      )}

      {tournament.status === 'IN_PROGRESS' && nextHumanMatch && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-400/35 bg-[#0A291D]/85 px-5 py-4">
          <div className="flex items-center gap-3">
            <Trophy className="h-6 w-6 text-[#D4AF37] shrink-0" />
            <div>
              <p className="text-xs text-emerald-200/75">نبرد پیش روی شما</p>
              <p className="text-sm font-bold text-white">
                شما در برابر <span className="text-[#FCE79C]">{nextOpponentName}</span>
                {nextOpponentBot && (
                  <span className="mr-2 text-xs font-normal text-emerald-200/75">
                    (هوش مصنوعی: {BOTS[nextOpponentBot].nameFa} · سطح {BOTS[nextOpponentBot].difficultyFa})
                  </span>
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onPlayHumanMatch(nextHumanMatch)}
            className="rounded-xl bg-emerald-400 px-5 py-2 text-xs font-extrabold text-[#04160E] hover:bg-emerald-300 cursor-pointer whitespace-nowrap"
          >
            ورود به میدان نبرد
          </button>
        </div>
      )}

      {/* Stage Switcher Tabs */}
      {tournament.groups.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 rounded-xl bg-black/40 p-1 border border-white/10">
            <button
              type="button"
              onClick={() => setActiveTab('GROUPS')}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                activeTab === 'GROUPS'
                  ? 'bg-[#D4AF37] text-[#051811]'
                  : 'text-emerald-100/75 hover:text-white'
              }`}
            >
              جدول گروه‌ها ({tournament.groups.length} گروه)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('BRACKET')}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                activeTab === 'BRACKET'
                  ? 'bg-[#D4AF37] text-[#051811]'
                  : 'text-emerald-100/75 hover:text-white'
              }`}
            >
              نمودار مراحل حذفی
            </button>
          </div>

          {activeTab === 'GROUPS' && tournament.groups.length > 4 && (
            <div className="flex items-center gap-1 rounded-xl bg-black/40 p-1 border border-white/10">
              <button
                type="button"
                onClick={() => setGroupFilter('MY_GROUP')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                  groupFilter === 'MY_GROUP'
                    ? 'bg-emerald-700 text-white'
                    : 'text-emerald-100/70 hover:text-white'
                }`}
              >
                فقط گروه شما
              </button>
              <button
                type="button"
                onClick={() => setGroupFilter('ALL')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                  groupFilter === 'ALL'
                    ? 'bg-emerald-700 text-white'
                    : 'text-emerald-100/70 hover:text-white'
                }`}
              >
                همه ۱۶ گروه
              </button>
            </div>
          )}
        </div>
      )}

      {/* Groups View */}
      {activeTab === 'GROUPS' && tournament.groups.length > 0 && (
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {visibleGroups.map((group) => (
            <div
              key={group.index}
              className="rounded-2xl border border-white/10 bg-[#061A13]/90 p-4 shadow-md"
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display text-xl text-[#FCE79C]">{group.nameFa}</h3>
                <span className="text-xs text-emerald-200/75">
                  صعود ۲ تیم برتر · {group.completed ? 'تکمیل‌شده' : 'در جریان'}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-emerald-200/70">
                      <th className="py-2 text-right">رتبه</th>
                      <th className="py-2 text-right">شرکت‌کننده</th>
                      <th className="py-2 text-center">بازی</th>
                      <th className="py-2 text-center">برد</th>
                      <th className="py-2 text-center">باخت</th>
                      <th className="py-2 text-center">تفاضل</th>
                      <th className="py-2 text-left">امتیاز</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.standings.map((row, idx) => {
                      const p = tournament.participants[row.participantId];
                      const qualifies = idx < 2;
                      const diff = row.setsWon - row.setsLost;
                      return (
                        <tr
                          key={row.participantId}
                          className={`border-b border-white/5 ${
                            p?.isHuman ? 'bg-[#D4AF37]/15' : ''
                          }`}
                        >
                          <td className="py-2.5 font-mono-num">
                            <span
                              className={`font-bold ${
                                qualifies ? 'text-emerald-300' : 'text-rose-300'
                              }`}
                            >
                              {idx + 1}
                            </span>
                          </td>
                          <td className="py-2.5 font-semibold text-white">
                            {p?.nameFa}
                          </td>
                          <td className="py-2.5 text-center font-mono-num">{row.played}</td>
                          <td className="py-2.5 text-center font-mono-num text-emerald-300">
                            {row.wins}
                          </td>
                          <td className="py-2.5 text-center font-mono-num text-rose-300">
                            {row.losses}
                          </td>
                          <td className="py-2.5 text-center font-mono-num">
                            {diff > 0 ? `+${diff}` : diff}
                          </td>
                          <td className="py-2.5 text-left font-mono-num font-extrabold text-[#FCE79C]">
                            {row.points}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Group Matches List */}
              <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
                {group.matches.map((m) => {
                  const isHumanMatch =
                    m.participantAId === tournament.humanParticipantId ||
                    m.participantBId === tournament.humanParticipantId;
                  return (
                    <div
                      key={m.id}
                      className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs ${
                        isHumanMatch ? 'bg-[#D4AF37]/10 border border-[#D4AF37]/30' : 'bg-black/25'
                      }`}
                    >
                      <span className="truncate flex-1 text-right font-medium text-white">
                        {getParticipantName(m.participantAId)}
                      </span>
                      <span className="font-mono-num shrink-0 font-bold text-[#FCE79C]">
                        {m.status === 'COMPLETED' ? `${m.setsA} - ${m.setsB}` : 'در انتظار'}
                      </span>
                      <span className="truncate flex-1 text-left font-medium text-white">
                        {getParticipantName(m.participantBId)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Knockout Bracket View */}
      {(activeTab === 'BRACKET' || tournament.groups.length === 0) && (
        <div className="mt-6 overflow-x-auto pb-4">
          <div className="flex min-w-[780px] gap-5">
            {roundsMap.map((roundMatches, rIdx) => (
              <div key={rIdx} className="flex min-w-[235px] flex-1 flex-col gap-3">
                <div className="rounded-xl border border-[#D4AF37]/30 bg-black/40 px-3 py-2 text-center">
                  <h3 className="text-xs font-extrabold text-[#FCE79C]">
                    {getKnockoutRoundLabel(cup, rIdx)}
                  </h3>
                </div>

                <div className="flex flex-1 flex-col justify-around gap-3">
                  {roundMatches.map((m) => {
                    const pA = m.participantAId
                      ? tournament.participants[m.participantAId]
                      : null;
                    const pB = m.participantBId
                      ? tournament.participants[m.participantBId]
                      : null;
                    const isHumanReady =
                      m.status === 'READY' &&
                      (pA?.isHuman || pB?.isHuman);

                    return (
                      <div
                        key={m.id}
                        className={`rounded-xl border p-3 text-xs ${
                          isHumanReady
                            ? 'border-[#D4AF37] bg-[#0D2E20] shadow-[0_0_16px_rgba(212,175,55,0.2)]'
                            : 'border-white/10 bg-[#061A13]/90'
                        }`}
                      >
                        <div
                          className={`flex items-center justify-between gap-2 py-1 ${
                            m.winnerId && m.winnerId === m.participantAId
                              ? 'font-bold text-emerald-300'
                              : pA?.isHuman
                              ? 'text-[#FCE79C] font-semibold'
                              : 'text-white/80'
                          }`}
                        >
                          <span className="truncate">{pA ? pA.nameFa : 'در انتظار صعود'}</span>
                          <span className="font-mono-num font-bold">
                            {m.status === 'COMPLETED' ? m.setsA : '-'}
                          </span>
                        </div>

                        <div className="my-1 h-px bg-white/10" />

                        <div
                          className={`flex items-center justify-between gap-2 py-1 ${
                            m.winnerId && m.winnerId === m.participantBId
                              ? 'font-bold text-emerald-300'
                              : pB?.isHuman
                              ? 'text-[#FCE79C] font-semibold'
                              : 'text-white/80'
                          }`}
                        >
                          <span className="truncate">{pB ? pB.nameFa : 'در انتظار صعود'}</span>
                          <span className="font-mono-num font-bold">
                            {m.status === 'COMPLETED' ? m.setsB : '-'}
                          </span>
                        </div>

                        {isHumanReady && (
                          <button
                            type="button"
                            onClick={() => onPlayHumanMatch(m)}
                            className="mt-2.5 w-full rounded-lg bg-[#D4AF37] py-1.5 text-[11px] font-extrabold text-[#051811] hover:bg-[#FCE79C] cursor-pointer"
                          >
                            شروع مسابقه
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
