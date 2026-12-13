import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'hero' | 'settings';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'hero' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Suppress button when already running as an installed standalone PWA
  if (isInstalled) {
    if (variant === 'settings') {
      return (
        <div className="rounded-xl border border-emerald-400/35 bg-emerald-950/40 px-4 py-3 text-xs text-emerald-200">
          بازی هم‌اکنون در حالت اپلیکیشن نصب‌شده (Standalone) در حال اجرا است.
        </div>
      );
    }
    return null;
  }

  // Native Chromium / Android / Desktop install trigger
  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          variant === 'hero'
            ? 'flex items-center gap-2 rounded-xl border border-[#D4AF37]/60 bg-[#0D2E20] px-4 py-3 text-sm font-bold text-[#FCE79C] hover:bg-[#14422F] transition-colors cursor-pointer whitespace-nowrap'
            : 'flex w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2.5 text-xs font-extrabold text-[#051811] hover:bg-[#FCE79C] transition-colors cursor-pointer whitespace-nowrap'
        }
      >
        <Download className="h-4 w-4" />
        <span>نصب اپلیکیشن روی گوشی</span>
      </button>
    );
  }

  // iOS Safari or fallback manual installation guide
  if (isIOS || variant === 'settings') {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className={
            variant === 'hero'
              ? 'flex items-center gap-2 rounded-xl border border-[#D4AF37]/60 bg-[#0D2E20] px-4 py-3 text-sm font-bold text-[#FCE79C] hover:bg-[#14422F] transition-colors cursor-pointer whitespace-nowrap'
              : 'flex w-full items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/60 bg-[#0D2E20] px-4 py-2.5 text-xs font-bold text-[#FCE79C] hover:bg-[#14422F] transition-colors cursor-pointer whitespace-nowrap'
          }
        >
          <Smartphone className="h-4 w-4" />
          <span>{isIOS ? 'نصب اپلیکیشن روی آیفون' : 'راهنمای نصب روی گوشی'}</span>
        </button>

        {showGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setShowGuide(false)}
          >
            <div
              className="relative w-full max-w-md rounded-2xl border-2 border-[#D4AF37]/70 bg-[#071A12] p-6 text-right shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="بستن راهنما"
                className="float-left flex h-8 w-8 items-center justify-center rounded-lg bg-black/60 text-amber-100 hover:bg-black/90"
              >
                <X className="h-4 w-4" />
              </button>

              <h3 className="font-display text-2xl text-[#FCE79C]">
                نصب جنگ جنگل روی صفحه اصلی گوشی
              </h3>

              {isIOS ? (
                <div className="mt-4 space-y-3 text-xs sm:text-sm leading-relaxed text-emerald-100/90">
                  <p>برای نصب در آیفون یا آیپد (مرورگر Safari):</p>
                  <ol className="list-decimal space-y-2 pr-5">
                    <li>
                      در نوار پایین یا بالای Safari دکمه اشتراک‌گذاری (<Share className="inline h-3.5 w-3.5 text-[#FCE79C]" /> Share) را بزنید.
                    </li>
                    <li>
                      به پایین اسکرول کنید و گزینه <strong>Add to Home Screen</strong> را انتخاب نمایید.
                    </li>
                    <li>
                      روی <strong>Add</strong> بزنید تا آیکون «جنگ جنگل» به گوشی اضافه شود و تمام‌صفحه اجرا گردد.
                    </li>
                  </ol>
                </div>
              ) : (
                <div className="mt-4 space-y-3 text-xs sm:text-sm leading-relaxed text-emerald-100/90">
                  <p>برای نصب در اندروید (Chrome یا Edge):</p>
                  <ol className="list-decimal space-y-2 pr-5">
                    <li>منوی سه‌نقطه مرورگر را در گوشه بالا باز کنید.</li>
                    <li>
                      گزینه <strong>Install app</strong> یا <strong>Add to Home screen</strong> را انتخاب کنید.
                    </li>
                    <li>پس از نصب، بازی به‌صورت اپلیکیشن مستقل و قابل‌اجرا در حالت آفلاین در دسترس خواهد بود.</li>
                  </ol>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-5 w-full rounded-xl bg-[#D4AF37] py-2.5 text-xs font-extrabold text-[#051811] hover:bg-[#FCE79C] transition-colors cursor-pointer"
              >
                متوجه شدم
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
