import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ALL_CARDS, REALM_META, STAT_LIST } from '../../data/cards';
import { AnimalCard, CardFrameThemeId, Rarity, RealmId, StatKey } from '../../types/game';
import { AnimalCardView } from '../cards/AnimalCard';
import { CardInspectModal } from '../cards/CardInspectModal';

interface CardCodexProps {
  frameTheme: CardFrameThemeId;
}

export const CardCodex: React.FC<CardCodexProps> = ({ frameTheme }) => {
  const [search, setSearch] = useState('');
  const [realmFilter, setRealmFilter] = useState<RealmId | 'ALL'>('ALL');
  const [rarityFilter, setRarityFilter] = useState<Rarity | 'ALL'>('ALL');
  const [extinctOnly, setExtinctOnly] = useState(false);
  const [sortKey, setSortKey] = useState<'index' | 'average' | StatKey>('index');
  const [inspectCard, setInspectCard] = useState<AnimalCard | null>(null);

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_CARDS.filter((c) => {
      if (realmFilter !== 'ALL' && c.realm !== realmFilter) return false;
      if (rarityFilter !== 'ALL' && c.rarity !== rarityFilter) return false;
      if (extinctOnly && !c.isExtinct) return false;
      if (q && !c.nameFa.toLowerCase().includes(q) && !c.nameEn.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortKey === 'index') return a.index - b.index;
      if (sortKey === 'average') return b.average - a.average;
      return b.stats[sortKey] - a.stats[sortKey];
    });
  }, [search, realmFilter, rarityFilter, extinctOnly, sortKey]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl text-[#FCE79C]">
            دایرةالمعارف ۶۰ کارت رسمی
          </h1>
          <p className="mt-2 text-sm text-emerald-100/80">
            مرجع کامل جانوران پنج قلمرو، هشت ویژگی رسمی (قدرت، سرعت، هوش، بینایی، شنوایی، بویایی، جثه، دفاع) و گونه‌های منقرض‌شده (†).
          </p>
        </div>

        <span className="font-mono-num text-sm font-bold text-emerald-300">
          نمایش {filteredCards.length} از ۶۰ کارت
        </span>
      </div>

      {/* Filters Toolbar */}
      <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#061A13]/85 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-200/60" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجوی نام فارسی یا انگلیسی کارت..."
              className="w-full rounded-xl border border-white/15 bg-black/40 py-2 pr-9 pl-3 text-sm text-white placeholder:text-emerald-200/45 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <select
            value={rarityFilter}
            onChange={(e) => setRarityFilter(e.target.value as Rarity | 'ALL')}
            aria-label="فیلتر کمیابی"
            className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs font-medium text-white focus:border-[#D4AF37] focus:outline-none"
          >
            <option value="ALL">همه درجات کمیابی</option>
            <option value="Legendary">افسانه‌ای (۹۰ تا ۱۰۰)</option>
            <option value="Epic">حماسی (۸۰ تا ۸۹)</option>
            <option value="Rare">کمیاب (۷۰ تا ۷۹)</option>
            <option value="Uncommon">غیرمعمول (۶۰ تا ۶۹)</option>
            <option value="Common">معمولی (۰ تا ۵۹)</option>
          </select>

          <select
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as 'index' | 'average' | StatKey)}
            aria-label="مرتب‌سازی بر اساس"
            className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs font-medium text-white focus:border-[#D4AF37] focus:outline-none"
          >
            <option value="index">ترتیب دفترچه رسمی</option>
            <option value="average">بالاترین میانگین کلی</option>
            {STAT_LIST.map((s) => (
              <option key={s.key} value={s.key}>
                بیشترین {s.nameFa}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setExtinctOnly((v) => !v)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
              extinctOnly
                ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                : 'border-white/15 bg-black/40 text-emerald-100/75 hover:text-white'
            }`}
          >
            فقط منقرض‌شده (†)
          </button>
        </div>

        {/* Realm Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setRealmFilter('ALL')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
              realmFilter === 'ALL'
                ? 'bg-[#D4AF37] text-[#051811]'
                : 'bg-black/30 text-emerald-100/75 hover:text-white'
            }`}
          >
            همه قلمروها (۶۰)
          </button>
          {(Object.keys(REALM_META) as RealmId[]).map((rId) => {
            const r = REALM_META[rId];
            return (
              <button
                key={rId}
                type="button"
                onClick={() => setRealmFilter(rId)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                  realmFilter === rId
                    ? 'bg-[#D4AF37] text-[#051811]'
                    : 'bg-black/30 text-emerald-100/75 hover:text-white'
                }`}
              >
                {r.nameFa} ({r.categoryFa})
              </button>
            );
          })}
        </div>
      </div>

      {/* Cards Grid */}
      {filteredCards.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-white/10 bg-black/25 p-10 text-center text-sm text-emerald-200/70">
          هیچ کارتی با این فیلترها پیدا نشد.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filteredCards.map((card) => (
            <AnimalCardView
              key={card.id}
              card={card}
              frameTheme={frameTheme}
              highlightStat={sortKey !== 'index' && sortKey !== 'average' ? sortKey : null}
              onClick={() => setInspectCard(card)}
            />
          ))}
        </div>
      )}

      <CardInspectModal
        card={inspectCard}
        frameTheme={frameTheme}
        onClose={() => setInspectCard(null)}
      />
    </div>
  );
};
