import React from 'react';
import { Award, Coins, History, Swords, Trophy } from 'lucide-react';
import { BOT_LIST, BOTS } from '../../data/bots';
import { TOURNAMENT_LIST } from '../../data/tournaments';
import { PlayerProgress } from '../../types/game';

interface HistoryViewProps {
  progress: PlayerProgress;
  onResetAllProgress: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  progress,
  onResetAllProgress,
}) => {
  const totalMatches = progress.totalWins + progress.totalLosses;
  const winRate = totalMatches > 0 ? Math.round((progress.totalWins / totalMatches) * 100) : 0;
  const totalTrophies = Object.values(progress.cupChampionships).reduce((a, b) => a + b, 0);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl text-[#FCE79C]">
            جدول سوابق و آمار نبردها
          </h1>
          <p className="mt-2 text-sm text-emerald-100/80">
            گزارش کامل پیروزی‌ها، سکه‌های کسب‌شده، عملکرد در برابر چهار ربات و تالار افتخارات جام‌های نبرد.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetAllProgress}
          className="rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-2 text-xs font-bold text-rose-300 hover:bg-rose-900/50 transition-colors cursor-pointer whitespace-nowrap"
        >
          پاکسازی کل سوابق
        </button>
      </div>

      {/* Summary Metrics */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#071D15]/90 p-4">
          <div className="flex items-center gap-2 text-xs text-emerald-200/75">
            <Coins className="h-4 w-4 text-[#D4AF37]" />
            <span>مجموع سکه‌ها</span>
          </div>
          <div className="mt-2 font-mono-num text-2xl font-extrabold text-[#FCE79C]">
            {progress.coins}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#071D15]/90 p-4">
          <div className="flex items-center gap-2 text-xs text-emerald-200/75">
            <Swords className="h-4 w-4 text-emerald-400" />
            <span>کل مسابقات</span>
          </div>
          <div className="mt-2 font-mono-num text-2xl font-extrabold text-white">
            {totalMatches}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#071D15]/90 p-4">
          <div className="flex items-center gap-2 text-xs text-emerald-200/75">
            <Award className="h-4 w-4 text-sky-400" />
            <span>نرخ پیروزی</span>
          </div>
          <div className="mt-2 font-mono-num text-2xl font-extrabold text-emerald-300">
            {winRate}%
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#071D15]/90 p-4">
          <div className="flex items-center gap-2 text-xs text-emerald-200/75">
            <Trophy className="h-4 w-4 text-amber-300" />
            <span>قهرمانی جام‌ها</span>
          </div>
          <div className="mt-2 font-mono-num text-2xl font-extrabold text-amber-300">
            {totalTrophies}
          </div>
        </div>
      </div>

      {/* Per-Bot & Per-Cup Breakdown */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#061A13]/90 p-5">
          <h2 className="font-display text-xl text-[#FCE79C]">عملکرد در برابر ربات‌ها</h2>
          <div className="mt-4 space-y-3">
            {BOT_LIST.map((bot) => {
              const st = progress.botStats[bot.id] || { wins: 0, losses: 0 };
              return (
                <div
                  key={bot.id}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm"
                >
                  <div>
                    <span className="font-bold text-white">{bot.nameFa}</span>
                    <span className="mr-2 font-latin text-xs text-emerald-200/65">
                      {bot.nameEn}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 font-mono-num text-xs">
                    <span className="text-emerald-300 font-bold">{st.wins} برد</span>
                    <span className="text-rose-300 font-bold">{st.losses} باخت</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#061A13]/90 p-5">
          <h2 className="font-display text-xl text-[#FCE79C]">افتخارات پنج جام مستقل</h2>
          <div className="mt-4 space-y-3">
            {TOURNAMENT_LIST.map((cup) => {
              const count = progress.cupChampionships[cup.id] || 0;
              return (
                <div
                  key={cup.id}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm"
                >
                  <span className="font-bold text-white">{cup.nameFa}</span>
                  <span className="font-mono-num text-xs font-bold text-[#FCE79C]">
                    {count} قهرمانی
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Match Log Table */}
      <div className="mt-6 rounded-2xl border border-white/10 bg-[#061A13]/90 p-5">
        <div className="mb-4 flex items-center gap-2">
          <History className="h-5 w-5 text-[#D4AF37]" />
          <h2 className="font-display text-xl text-[#FCE79C]">تاریخچه مسابقات اخیر</h2>
        </div>

        {progress.matchHistory.length === 0 ? (
          <p className="py-6 text-center text-xs text-emerald-200/65">
            هنوز مسابقه‌ای ثبت نشده است. اولین نبرد خود را آغاز کنید!
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-white/10 text-emerald-200/70">
                  <th className="py-2.5 text-right">نوع مسابقه</th>
                  <th className="py-2.5 text-right">رقیب</th>
                  <th className="py-2.5 text-center">دست‌ها</th>
                  <th className="py-2.5 text-center">امتیاز کل</th>
                  <th className="py-2.5 text-center">نتیجه</th>
                  <th className="py-2.5 text-left">سکه</th>
                </tr>
              </thead>
              <tbody>
                {progress.matchHistory.map((m) => (
                  <tr key={m.id} className="border-b border-white/5">
                    <td className="py-2.5 font-medium text-white">
                      {m.mode === 'TOURNAMENT' ? m.cupNameFa : 'نبرد دوستانه'}
                    </td>
                    <td className="py-2.5 text-emerald-100/85">
                      {m.opponentNameFa} ({BOTS[m.botId].nameFa})
                    </td>
                    <td className="py-2.5 text-center font-mono-num font-bold">
                      {m.playerSetsWon} - {m.botSetsWon}
                    </td>
                    <td className="py-2.5 text-center font-mono-num text-emerald-200/80">
                      {m.playerTotalRoundPoints} - {m.botTotalRoundPoints}
                    </td>
                    <td
                      className={`py-2.5 text-center font-bold ${
                        m.winner === 'PLAYER' ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
                      {m.winner === 'PLAYER' ? 'پیروزی' : 'شکست'}
                    </td>
                    <td className="py-2.5 text-left font-mono-num font-bold text-[#FCE79C]">
                      {m.coinsEarned > 0 ? `+${m.coinsEarned}` : '۰'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
