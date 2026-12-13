import React from 'react';
import { Award, Coins, Play, RotateCcw, Trophy, Users } from 'lucide-react';
import { TOURNAMENT_LIST } from '../../data/tournaments';
import { PlayerProgress, TournamentId } from '../../types/game';

interface TournamentHubProps {
  progress: PlayerProgress;
  onSelectCup: (cupId: TournamentId) => void;
  onResetCup: (cupId: TournamentId) => void;
}

export const TournamentHub: React.FC<TournamentHubProps> = ({
  progress,
  onSelectCup,
  onResetCup,
}) => {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl text-[#FCE79C]">
            جام نبرد (Battle Cup)
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-emerald-100/80">
            پنج جام کاملاً مستقل با قوانین، ساختارهای گروهی یا حذفی و پاداش‌های اختصاصی. پیشرفت هر جام جداگانه ذخیره می‌شود و قهرمانی در یک جام به معنای قهرمانی در جام دیگر نیست.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#D4AF37]/45 bg-[#082218]/90 px-4 py-2.5">
          <Coins className="h-5 w-5 text-[#D4AF37]" />
          <span className="text-xs text-emerald-200/80">موجودی سکه:</span>
          <span className="font-mono-num text-lg font-extrabold text-[#FCE79C]">
            {progress.coins}
          </span>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {TOURNAMENT_LIST.map((cup) => {
          const active = progress.activeTournaments[cup.id];
          const championships = progress.cupChampionships[cup.id] || 0;

          let statusLabel = 'آماده شروع';
          let statusColor = 'text-emerald-300';
          if (active) {
            if (active.status === 'CHAMPION') {
              statusLabel = 'قهرمان شدید';
              statusColor = 'text-[#FCE79C]';
            } else if (active.status === 'ELIMINATED') {
              statusLabel = 'حذف‌شده در این دوره';
              statusColor = 'text-rose-300';
            } else {
              statusLabel =
                active.phase === 'GROUP' ? 'در جریان · مرحله گروهی' : 'در جریان · مرحله حذفی';
              statusColor = 'text-sky-300';
            }
          }

          return (
            <div
              key={cup.id}
              className="flex flex-col justify-between rounded-2xl border border-[#D4AF37]/35 bg-[#071D15]/90 p-5 shadow-lg transition-transform duration-200 hover:-translate-y-1 hover:border-[#D4AF37]/70"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-emerald-200/75">
                      <span>سطح {cup.difficultyFa}</span>
                      <span aria-hidden="true">·</span>
                      <span>حریفان: {cup.opponentLevelFa}</span>
                    </div>
                    <h2 className="mt-1 font-display text-2xl text-[#FCE79C]">
                      {cup.nameFa}
                    </h2>
                  </div>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-black/35 text-[#D4AF37]">
                    <Trophy className="h-5 w-5" />
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-emerald-100/80">
                  {cup.descriptionFa}
                </p>

                {/* Metrics Grid */}
                <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl border border-white/10 bg-black/30 p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1 text-emerald-200/70">
                      <Users className="h-3.5 w-3.5" />
                      <span>شرکت‌کنندگان</span>
                    </span>
                    <span className="font-mono-num font-bold text-white">{cup.teamCount} تیم</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-emerald-200/70">پاداش قهرمانی</span>
                    <span className="font-mono-num font-bold text-[#FCE79C]">
                      +{cup.championCoins} سکه
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-emerald-200/70">تعداد کل مسابقات</span>
                    <span className="font-mono-num font-bold text-white">{cup.totalMatches}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1 text-emerald-200/70">
                      <Award className="h-3.5 w-3.5" />
                      <span>قهرمانی شما</span>
                    </span>
                    <span className="font-mono-num font-bold text-emerald-300">
                      {championships} بار
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-emerald-200/65">وضعیت فعلی:</span>
                  <span className={`font-bold ${statusColor}`}>{statusLabel}</span>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelectCup(cup.id)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2.5 text-sm font-extrabold text-[#051811] hover:bg-[#FCE79C] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Play className="h-4 w-4" />
                  <span>{active ? 'ادامه / مشاهده جام' : 'ورود به جام'}</span>
                </button>

                {active && (
                  <button
                    type="button"
                    onClick={() => onResetCup(cup.id)}
                    title="شروع دوره جدید در این جام"
                    className="flex items-center justify-center rounded-xl border border-white/15 bg-black/40 p-2.5 text-emerald-200 hover:bg-black/70 hover:text-white transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
