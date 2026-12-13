import React from 'react';
import { X } from 'lucide-react';
import { RARITY_META, REALM_META, STAT_LIST } from '../../data/cards';
import { AnimalCard, CardFrameThemeId } from '../../types/game';
import { CreatureArt } from '../artwork/CreatureArt';

interface CardInspectModalProps {
  card: AnimalCard | null;
  frameTheme?: CardFrameThemeId;
  onClose: () => void;
}

export const CardInspectModal: React.FC<CardInspectModalProps> = ({ card, onClose }) => {
  if (!card) return null;

  const realm = REALM_META[card.realm];
  const rarity = RARITY_META[card.rarity];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border-2 border-[#D4AF37]/70 bg-[#071A12] text-right shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن جزئیات کارت"
          className="absolute top-3 left-3 z-10 flex h-9 w-9 items-center justify-center rounded-lg bg-black/60 text-amber-100 hover:bg-black/90 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="h-52 w-full border-b border-white/10">
          <CreatureArt card={card} className="h-full w-full" />
        </div>

        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-display text-2xl text-[#FCE79C]">
                {card.nameFa}
                {card.isExtinct && <span className="mr-1.5 text-amber-400">†</span>}
              </h3>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-emerald-200/80">
                <span>{card.nameEn}</span>
                <span aria-hidden="true">·</span>
                <span>{realm.nameFa}</span>
                <span aria-hidden="true">·</span>
                <span>{realm.categoryFa}</span>
                {card.isExtinct && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-300 font-semibold">منقرض‌شده</span>
                  </>
                )}
              </div>
            </div>

            <div className="text-left shrink-0">
              <div className="font-mono-num text-2xl font-extrabold" style={{ color: rarity.colorHex }}>
                {card.average.toFixed(1)}
              </div>
              <div className={`text-xs font-bold ${rarity.textClass}`}>
                {rarity.nameFa} ({rarity.rangeFa})
              </div>
            </div>
          </div>

          {/* Realm Trait */}
          <div className="mt-4 rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-xs">
            <span className="font-bold text-amber-200">ویژگی قلمرو ({realm.specialTraitTitleFa}): </span>
            <span className="text-emerald-100/80">{realm.specialTraitDescFa}</span>
          </div>

          {/* 8 Stats Bars */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {STAT_LIST.map((s) => {
              const val = card.stats[s.key];
              return (
                <div key={s.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-emerald-100/90 font-medium">{s.nameFa}</span>
                    <span className="font-mono-num font-bold text-[#FCE79C]">{val}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-black/50">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${val}%`,
                        background:
                          val >= 90
                            ? 'linear-gradient(90deg, #D4AF37, #FDE68A)'
                            : val >= 70
                            ? 'linear-gradient(90deg, #059669, #34D399)'
                            : 'linear-gradient(90deg, #475569, #94A3B8)',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
