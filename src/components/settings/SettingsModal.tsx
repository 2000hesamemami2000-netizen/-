import React from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { BackgroundThemeId, CardFrameThemeId, GameSettings } from '../../types/game';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

interface SettingsModalProps {
  open: boolean;
  settings: GameSettings;
  onUpdate: (next: GameSettings) => void;
  onClose: () => void;
}

const BACKGROUNDS: { id: BackgroundThemeId; label: string; preview: string }[] = [
  { id: 'EMERALD_FOREST', label: 'جنگل زمردی (پیش‌فرض)', preview: 'from-[#0C3B28] to-[#04140D]' },
  { id: 'GOLDEN_TEMPLE', label: 'معبد طلایی', preview: 'from-[#36270B] to-[#120D04]' },
  { id: 'SHADOW_NIGHT', label: 'شب سایه‌زادگان', preview: 'from-[#28133A] to-[#0B0613]' },
  { id: 'ABYSSAL_OCEAN', label: 'اعماق اقیانوس', preview: 'from-[#09354B] to-[#03131C]' },
];

const FRAMES: { id: CardFrameThemeId; label: string }[] = [
  { id: 'ROYAL_GOLD', label: 'قاب طلای سلطنتی' },
  { id: 'ANCIENT_EMERALD', label: 'قاب زمرد باستانی' },
  { id: 'SHADOW_OBSIDIAN', label: 'قاب ابسیدین سایه' },
  { id: 'WAR_BRONZE', label: 'قاب برنز نبرد' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  onUpdate,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-2xl border-2 border-[#D4AF37]/70 bg-[#071A12] p-6 text-right shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن تنظیمات"
          className="float-left flex h-9 w-9 items-center justify-center rounded-lg bg-black/60 text-amber-100 hover:bg-black/90 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 className="font-display text-3xl text-[#FCE79C]">تنظیمات و شخصی‌سازی</h2>
        <p className="mt-1 text-xs text-emerald-200/75">
          پس‌زمینه میدان نبرد، سبک قاب کارت‌ها، زمان انتخاب و تنظیمات صدا را شخصی‌سازی کنید.
        </p>

        <div className="mt-6 space-y-6">
          {/* Audio */}
          <div className="space-y-3 rounded-xl border border-white/10 bg-black/30 p-4">
            <h3 className="text-sm font-bold text-amber-300">صدا و موسیقی</h3>

            <div className="flex items-center justify-between">
              <span className="text-xs text-white">افکت‌های صوتی نبرد</span>
              <button
                type="button"
                onClick={() => onUpdate({ ...settings, soundEnabled: !settings.soundEnabled })}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  settings.soundEnabled
                    ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40'
                    : 'bg-white/10 text-white/50'
                }`}
              >
                {settings.soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                <span>{settings.soundEnabled ? 'روشن' : 'خاموش'}</span>
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-white">موسیقی پس‌زمینه فانتزی</span>
              <button
                type="button"
                onClick={() => onUpdate({ ...settings, musicEnabled: !settings.musicEnabled })}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  settings.musicEnabled
                    ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40'
                    : 'bg-white/10 text-white/50'
                }`}
              >
                {settings.musicEnabled ? 'روشن' : 'خاموش'}
              </button>
            </div>

            <div>
              <div className="flex justify-between text-xs text-emerald-200/80 mb-1">
                <span>بلندی صدای افکت‌ها</span>
                <span className="font-mono-num">{Math.round(settings.sfxVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.sfxVolume}
                onChange={(e) => onUpdate({ ...settings, sfxVolume: Number(e.target.value) })}
                className="w-full accent-[#D4AF37]"
              />
            </div>
          </div>

          {/* Turn Timer & Animation Speed */}
          <div className="space-y-3 rounded-xl border border-white/10 bg-black/30 p-4">
            <h3 className="text-sm font-bold text-amber-300">تنظیمات مسابقه</h3>

            <div>
              <span className="text-xs text-white">مهلت انتخاب کارت در هر دور</span>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {([10, 15, 20, 40] as const).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => onUpdate({ ...settings, turnTimerSeconds: sec })}
                    className={`rounded-lg py-2 font-mono-num text-xs font-bold transition-colors ${
                      settings.turnTimerSeconds === sec
                        ? 'bg-[#D4AF37] text-[#051811]'
                        : 'bg-black/40 text-emerald-100/75 border border-white/10 hover:text-white'
                    }`}
                  >
                    {sec} ثانیه
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-white">حالت انیمیشن سریع</span>
              <button
                type="button"
                onClick={() => onUpdate({ ...settings, fastAnimations: !settings.fastAnimations })}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  settings.fastAnimations
                    ? 'bg-[#D4AF37] text-[#051811]'
                    : 'bg-white/10 text-white/70'
                }`}
              >
                {settings.fastAnimations ? 'فعال' : 'عادی'}
              </button>
            </div>
          </div>

          {/* Background Theme */}
          <div className="space-y-3 rounded-xl border border-white/10 bg-black/30 p-4">
            <h3 className="text-sm font-bold text-amber-300">شخصی‌سازی پس‌زمینه</h3>
            <div className="grid grid-cols-2 gap-2.5">
              {BACKGROUNDS.map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => onUpdate({ ...settings, backgroundTheme: bg.id })}
                  className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-right text-xs transition-colors ${
                    settings.backgroundTheme === bg.id
                      ? 'border-[#FCE79C] bg-[#0F2F21] text-[#FCE79C] font-bold'
                      : 'border-white/10 bg-black/35 text-emerald-100/80 hover:border-white/30'
                  }`}
                >
                  <span className={`h-6 w-6 shrink-0 rounded-lg bg-gradient-to-br ${bg.preview} border border-white/20`} />
                  <span className="truncate">{bg.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Card Frame Theme */}
          <div className="space-y-3 rounded-xl border border-white/10 bg-black/30 p-4">
            <h3 className="text-sm font-bold text-amber-300">شخصی‌سازی قاب کارت‌ها</h3>
            <div className="grid grid-cols-2 gap-2.5">
              {FRAMES.map((fr) => (
                <button
                  key={fr.id}
                  type="button"
                  onClick={() => onUpdate({ ...settings, cardFrameTheme: fr.id })}
                  className={`rounded-xl border px-3 py-2.5 text-xs transition-colors ${
                    settings.cardFrameTheme === fr.id
                      ? 'border-[#FCE79C] bg-[#0F2F21] text-[#FCE79C] font-bold'
                      : 'border-white/10 bg-black/35 text-emerald-100/80 hover:border-white/30'
                  }`}
                >
                  {fr.label}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile App Install */}
          <div className="space-y-2.5 rounded-xl border border-white/10 bg-black/30 p-4">
            <h3 className="text-sm font-bold text-amber-300">نصب اپلیکیشن موبایل (PWA)</h3>
            <p className="text-xs text-emerald-200/75">
              بازی را به‌صورت اپلیکیشن مستقل روی گوشی نصب کنید تا تمام‌صفحه و حتی در حالت آفلاین اجرا شود.
            </p>
            <PWAInstallButton variant="settings" />
          </div>
        </div>
      </div>
    </div>
  );
};
