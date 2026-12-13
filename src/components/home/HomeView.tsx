import React from 'react';
import { BookOpen, Coins, Shield, Swords, Trophy } from 'lucide-react';
import { BOT_LIST } from '../../data/bots';
import { CARD_BY_ID, REALM_META } from '../../data/cards';
import { BotId, CardFrameThemeId, PlayerProgress, RealmId } from '../../types/game';
import { AnimalCardView } from '../cards/AnimalCard';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

interface HomeViewProps {
  progress: PlayerProgress;
  frameTheme: CardFrameThemeId;
  onStartFriendly: (botId: BotId) => void;
  onOpenTournaments: () => void;
  onOpenCodex: () => void;
  onOpenRules: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  progress,
  frameTheme,
  onStartFriendly,
  onOpenTournaments,
  onOpenCodex,
  onOpenRules,
}) => {
  const featuredCards = [
    CARD_BY_ID['simurgh'],
    CARD_BY_ID['fire_dragon'],
    CARD_BY_ID['orca'],
  ].filter(Boolean);

  const totalTrophies = Object.values(progress.cupChampionships).reduce((a, b) => a + b, 0);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/45 bg-gradient-to-bl from-[#0C3323]/95 via-[#071D14]/95 to-[#04110B]/95 p-6 sm:p-10 shadow-2xl">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3 text-xs text-amber-200/85">
              <span>بازی استراتژیک کارتی</span>
              <span aria-hidden="true">·</span>
              <span>۶۰ جانور و افسانه</span>
              <span aria-hidden="true">·</span>
              <span>۵ قلمرو</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-tight text-[#FCE79C] text-balance">
              نبرد فرمانروایان قلمروهای جنگل
            </h1>

            <p className="max-w-xl text-sm sm:text-base leading-relaxed text-emerald-100/85">
              در هر دست با ۱۰ کارت وارد میدان شوید، در ۵ دور پیاپی ۲ کارت مخفیانه برگزینید و با گردونه تصادفی هشت ویژگی، بر رقیب خود چیره شوید. چهار ربات منصفانه و پنج جام مستقل در انتظار تاج‌گذاری شما هستند.
            </p>

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onOpenTournaments}
                className="flex items-center gap-2 rounded-xl bg-[#D4AF37] px-6 py-3 text-sm font-extrabold text-[#051811] hover:bg-[#FCE79C] shadow-[0_0_28px_rgba(212,175,55,0.4)] transition-all cursor-pointer whitespace-nowrap"
              >
                <Trophy className="h-4 w-4" />
                <span>ورود به جام نبرد (۵ جام)</span>
              </button>

              <button
                type="button"
                onClick={() => onStartFriendly('WOLFRIN')}
                className="flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-950/60 px-6 py-3 text-sm font-bold text-emerald-100 hover:bg-emerald-900/70 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Swords className="h-4 w-4 text-emerald-300" />
                <span>شروع سریع نبرد دوستانه</span>
              </button>

              <button
                type="button"
                onClick={onOpenRules}
                className="flex items-center gap-2 rounded-xl border border-white/15 bg-black/35 px-4 py-3 text-sm font-medium text-emerald-100/90 hover:bg-black/60 transition-colors cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="h-4 w-4" />
                <span>آموزش قوانین</span>
              </button>

              <PWAInstallButton variant="hero" />
            </div>

            {/* Player Quick Stats Strip */}
            <div className="flex flex-wrap items-center gap-6 border-t border-white/10 pt-4 text-xs text-emerald-200/80">
              <div className="flex items-center gap-2">
                <Coins className="h-4 w-4 text-[#D4AF37]" />
                <span>سکه طلا:</span>
                <span className="font-mono-num text-sm font-extrabold text-[#FCE79C]">
                  {progress.coins}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-300" />
                <span>قهرمانی جام‌ها:</span>
                <span className="font-mono-num text-sm font-extrabold text-white">
                  {totalTrophies}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-emerald-300" />
                <span>پیروزی‌ها:</span>
                <span className="font-mono-num text-sm font-extrabold text-emerald-300">
                  {progress.totalWins}
                </span>
              </div>
            </div>
          </div>

          {/* Featured Legendary Trio Preview */}
          <div className="grid grid-cols-3 gap-3">
            {featuredCards.map((card, i) => (
              <div
                key={card.id}
                className={i === 1 ? 'translate-y-2' : i === 2 ? '-translate-y-2' : ''}
              >
                <AnimalCardView
                  card={card}
                  frameTheme={frameTheme}
                  compact
                  onClick={onOpenCodex}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4 AI Bots Friendly Match Selector */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl text-[#FCE79C]">
              بازی دوستانه با چهار ربات جنگ جنگل
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-emerald-200/80">
              تمام ربات‌ها بدون تقلب و دسترسی به دست مخفی شما تصمیم می‌گیرند و دارای نوسان طبیعی عملکرد هستند.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BOT_LIST.map((bot) => {
            const st = progress.botStats[bot.id] || { wins: 0, losses: 0 };
            return (
              <div
                key={bot.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#071D15]/90 p-5 shadow-md transition-transform duration-200 hover:-translate-y-1 hover:border-[#D4AF37]/60"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold" style={{ color: bot.colorHex }}>
                      سطح {bot.difficultyFa}
                    </span>
                    <span className="font-latin text-xs tracking-wider text-white/60">
                      {bot.nameEn}
                    </span>
                  </div>

                  <h3 className="mt-1.5 font-display text-2xl text-white">{bot.nameFa}</h3>
                  <p className="text-xs text-amber-200/75">{bot.titleFa}</p>

                  <p className="mt-3 text-xs leading-relaxed text-emerald-100/80">
                    {bot.descriptionFa}
                  </p>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="flex items-center justify-between border-t border-white/10 pt-3 font-mono-num text-xs text-emerald-200/75">
                    <span>برد: {st.wins}</span>
                    <span>باخت: {st.losses}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartFriendly(bot.id)}
                    className="w-full rounded-xl bg-[#D4AF37] py-2.5 text-xs font-extrabold text-[#051811] hover:bg-[#FCE79C] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    شروع نبرد با {bot.nameFa}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5 Official Realms Showcase */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl text-[#FCE79C]">پنج قلمرو رسمی کارت‌ها</h2>
            <p className="mt-1 text-xs sm:text-sm text-emerald-200/80">
              هر قلمرو دارای ۱۲ کارت منحصربه‌فرد و هویت تاکتیکی اختصاصی است.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCodex}
            className="text-xs font-bold text-[#FCE79C] hover:underline cursor-pointer whitespace-nowrap"
          >
            مشاهده همه ۶۰ کارت
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {(Object.keys(REALM_META) as RealmId[]).map((rId) => {
            const realm = REALM_META[rId];
            return (
              <div
                key={rId}
                onClick={onOpenCodex}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onOpenCodex();
                }}
                className="flex flex-col justify-between rounded-2xl border border-white/10 p-4 text-right transition-transform duration-200 hover:-translate-y-1 hover:border-[#D4AF37]/60 cursor-pointer"
                style={{
                  background: `linear-gradient(160deg, ${realm.primaryHex}55 0%, ${realm.secondaryHex}AA 100%)`,
                }}
              >
                <div>
                  <div className="font-latin text-[10px] tracking-widest opacity-70 text-white">
                    {realm.nameEn}
                  </div>
                  <h3 className="mt-1 font-display text-xl text-white">{realm.nameFa}</h3>
                  <div className="mt-0.5 text-xs text-amber-200/85">
                    ۱۲ کارت {realm.categoryFa}
                  </div>
                </div>

                <div className="mt-4 border-t border-white/10 pt-3">
                  <div className="text-xs font-bold text-[#FCE79C]">
                    {realm.specialTraitTitleFa}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-emerald-100/80">
                    {realm.specialTraitDescFa}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
