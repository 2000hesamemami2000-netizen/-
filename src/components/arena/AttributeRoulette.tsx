import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../../audio/soundEngine';
import { STAT_LIST, STAT_META_MAP } from '../../data/cards';
import { StatKey } from '../../types/game';

interface AttributeRouletteProps {
  targetStat: StatKey;
  fastMode?: boolean;
  onComplete: () => void;
}

export const AttributeRoulette: React.FC<AttributeRouletteProps> = ({
  targetStat,
  fastMode = false,
  onComplete,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [locked, setLocked] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const targetIdx = STAT_LIST.findIndex((s) => s.key === targetStat);
    const totalSteps = fastMode ? 10 : 18 + (targetIdx >= 0 ? targetIdx : 0);
    let currentStep = 0;
    let timerId: number | undefined;

    const tick = () => {
      currentStep++;
      const idx = currentStep % STAT_LIST.length;
      setActiveIndex(idx);
      soundEngine.playWheelTick();

      if (currentStep >= totalSteps && idx === targetIdx) {
        setLocked(true);
        soundEngine.playStatReveal();
        timerId = window.setTimeout(() => {
          onCompleteRef.current();
        }, fastMode ? 450 : 950);
        return;
      }

      // Smooth deceleration curve
      const progress = currentStep / totalSteps;
      const delay = fastMode
        ? 55 + progress * 70
        : 65 + Math.pow(progress, 2.2) * 210;
      timerId = window.setTimeout(tick, delay);
    };

    timerId = window.setTimeout(tick, 90);
    return () => {
      if (timerId !== undefined) clearTimeout(timerId);
    };
  }, [targetStat, fastMode]);

  const currentStat = STAT_LIST[activeIndex];
  const lockedMeta = STAT_META_MAP[targetStat];

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#D4AF37]/50 bg-[#061A13]/95 px-6 py-5 shadow-2xl">
      <p className="text-xs font-medium text-amber-200/80">
        {locked ? 'ویژگی منتخب این دور آشکار شد' : 'گردونه انتخاب تصادفی ویژگی...'}
      </p>

      {/* Wheel Dial Strip */}
      <div className="mt-3 grid grid-cols-4 sm:grid-cols-8 gap-2 w-full max-w-2xl">
        {STAT_LIST.map((stat, idx) => {
          const isCurrent = idx === activeIndex;
          const isLockedMatch = locked && stat.key === targetStat;
          return (
            <div
              key={stat.key}
              className={`flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition-transform duration-150 ${
                isLockedMatch
                  ? 'scale-105 border-[#FCE79C] bg-[#D4AF37] text-[#061810] shadow-[0_0_24px_rgba(212,175,55,0.65)]'
                  : isCurrent
                  ? 'scale-105 border-emerald-400 bg-emerald-800/70 text-white'
                  : 'border-white/10 bg-black/30 text-emerald-100/50'
              }`}
            >
              <span className="text-xs font-bold whitespace-nowrap">{stat.nameFa}</span>
              <span className="mt-0.5 font-latin text-[9px] opacity-75">{stat.nameEn}</span>
            </div>
          );
        })}
      </div>

      {/* Center Display */}
      <div className="mt-4 flex items-center gap-3">
        <span className="text-sm text-emerald-200/75">معیار مقایسه:</span>
        <span
          className={`font-display text-2xl tracking-wide transition-colors ${
            locked ? 'text-[#FCE79C]' : 'text-emerald-300'
          }`}
        >
          {locked ? lockedMeta.nameFa : currentStat.nameFa}
        </span>
      </div>
    </div>
  );
};
