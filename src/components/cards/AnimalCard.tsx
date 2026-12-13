import React from 'react';
import { RARITY_META, REALM_META, STAT_LIST } from '../../data/cards';
import { AnimalCard, CardFrameThemeId, StatKey } from '../../types/game';
import { CreatureArt } from '../artwork/CreatureArt';

interface AnimalCardViewProps {
  card: AnimalCard;
  frameTheme?: CardFrameThemeId;
  selected?: boolean;
  selectionOrder?: number; // 1 or 2
  disabled?: boolean;
  faceDown?: boolean;
  highlightStat?: StatKey | null;
  compact?: boolean;
  onClick?: () => void;
  onInspect?: (e: React.MouseEvent) => void;
}

const FRAME_STYLES: Record<
  CardFrameThemeId,
  { border: string; outerBg: string; headerBg: string; accent: string }
> = {
  ROYAL_GOLD: {
    border: 'border-[#D4AF37]/75',
    outerBg: 'bg-gradient-to-b from-[#17281F] via-[#0D1C15] to-[#08120D]',
    headerBg: 'bg-gradient-to-l from-[#3C2F10]/90 via-[#1E2E22]/90 to-[#3C2F10]/90',
    accent: '#F5D061',
  },
  ANCIENT_EMERALD: {
    border: 'border-emerald-400/70',
    outerBg: 'bg-gradient-to-b from-[#0C3325] via-[#072017] to-[#04140E]',
    headerBg: 'bg-gradient-to-l from-emerald-950/95 via-emerald-900/70 to-emerald-950/95',
    accent: '#6EE7B7',
  },
  SHADOW_OBSIDIAN: {
    border: 'border-purple-400/65',
    outerBg: 'bg-gradient-to-b from-[#1E172A] via-[#130F1C] to-[#09070E]',
    headerBg: 'bg-gradient-to-l from-purple-950/90 via-slate-900/90 to-purple-950/90',
    accent: '#D8B4FE',
  },
  WAR_BRONZE: {
    border: 'border-amber-600/75',
    outerBg: 'bg-gradient-to-b from-[#2A1D12] via-[#1B120B] to-[#0F0A06]',
    headerBg: 'bg-gradient-to-l from-amber-950/95 via-stone-900/90 to-amber-950/95',
    accent: '#FBBF24',
  },
};

export const AnimalCardView: React.FC<AnimalCardViewProps> = ({
  card,
  frameTheme = 'ROYAL_GOLD',
  selected = false,
  selectionOrder,
  disabled = false,
  faceDown = false,
  highlightStat = null,
  compact = false,
  onClick,
  onInspect,
}) => {
  const frame = FRAME_STYLES[frameTheme];
  const realm = REALM_META[card.realm];
  const rarity = RARITY_META[card.rarity];

  if (faceDown) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden rounded-xl border-2 ${frame.border} bg-gradient-to-br from-[#0E2B1E] via-[#071811] to-[#040E0A] shadow-lg select-none ${
          compact ? 'h-36 w-24' : 'h-60 w-44'
        }`}
      >
        <div
          className="absolute inset-2 rounded-lg border border-[#D4AF37]/30"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 50%, rgba(212,175,55,0.16) 0%, transparent 65%)',
          }}
        />
        <svg viewBox="0 0 80 80" className={compact ? 'h-10 w-10' : 'h-16 w-16'} aria-hidden="true">
          <polygon
            points="40,6 70,23 70,57 40,74 10,57 10,23"
            fill="none"
            stroke="#D4AF37"
            strokeWidth="2"
            opacity="0.7"
          />
          <circle cx="40" cy="40" r="14" fill="none" stroke="#10B981" strokeWidth="1.5" opacity="0.65" />
          <path d="M40 20 L46 40 L40 60 L34 40 Z" fill="#D4AF37" opacity="0.75" />
        </svg>
        <span className="mt-1.5 font-latin text-[10px] tracking-widest text-[#D4AF37]/80">
          JUNGLE WAR
        </span>
      </div>
    );
  }

  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick && !disabled ? 0 : undefined}
      onClick={!disabled ? onClick : undefined}
      onKeyDown={(e) => {
        if (!disabled && onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      className={`group relative flex flex-col overflow-hidden rounded-xl border-2 text-right transition-transform duration-200 ${
        frame.outerBg
      } ${
        selected
          ? 'border-[#FCE79C] ring-2 ring-[#D4AF37]/80 -translate-y-2 shadow-[0_14px_30px_rgba(212,175,55,0.32)]'
          : `${frame.border} shadow-md`
      } ${
        onClick && !disabled
          ? 'cursor-pointer hover:-translate-y-1.5 hover:border-[#FDE68A]'
          : ''
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${
        compact ? 'w-full' : 'w-full'
      }`}
    >
      {/* Top Card Header */}
      <div className={`flex items-center justify-between gap-2 px-2.5 py-2 border-b border-white/10 ${frame.headerBg}`}>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <h4 className="truncate text-sm font-extrabold text-[#FDF8EE]">
              {card.nameFa}
              {card.isExtinct && <span className="mr-0.5 text-amber-300">†</span>}
            </h4>
          </div>
          <p className="truncate text-[10px] text-emerald-200/75">
            {realm.nameFa}
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-end">
          <span
            className="font-mono-num text-sm font-bold leading-none"
            style={{ color: rarity.colorHex }}
            title="امتیاز کلی کارت"
          >
            {card.average.toFixed(1)}
          </span>
          <span className={`text-[10px] font-semibold leading-tight ${rarity.textClass}`}>
            {rarity.nameFa}
          </span>
        </div>
      </div>

      {/* Artwork Window */}
      <div className={`relative w-full overflow-hidden border-b border-white/10 ${compact ? 'h-24' : 'h-32'}`}>
        <CreatureArt card={card} className="h-full w-full" />

        {selectionOrder && (
          <div className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#D4AF37] text-xs font-black text-[#07160F] shadow-md">
            {selectionOrder}
          </div>
        )}

        {onInspect && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onInspect(e);
            }}
            className="absolute bottom-1.5 left-1.5 rounded bg-black/70 px-2 py-0.5 text-[10px] font-medium text-amber-100 opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100 hover:bg-black/90"
          >
            جزئیات
          </button>
        )}
      </div>

      {/* 8 Official Stats Grid */}
      <div className="grid grid-cols-2 gap-x-2.5 gap-y-1 p-2.5 text-[11px]">
        {STAT_LIST.map((s) => {
          const val = card.stats[s.key];
          const isHighlighted = highlightStat === s.key;
          return (
            <div
              key={s.key}
              className={`flex items-center justify-between rounded px-1.5 py-0.5 transition-colors ${
                isHighlighted
                  ? 'bg-[#D4AF37]/25 text-[#FCE79C] ring-1 ring-[#D4AF37]/70 font-bold'
                  : 'text-emerald-100/85'
              }`}
            >
              <span className="truncate">{s.shortFa}</span>
              <span
                className={`font-mono-num font-bold ${
                  isHighlighted
                    ? 'text-[#FCE79C]'
                    : val >= 90
                    ? 'text-amber-300'
                    : val >= 75
                    ? 'text-emerald-300'
                    : 'text-slate-300'
                }`}
              >
                {val}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
