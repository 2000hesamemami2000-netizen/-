import React from 'react';
import { X } from 'lucide-react';

interface RulesModalProps {
  open: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-2xl border-2 border-[#D4AF37]/70 bg-[#071A12] p-6 text-right shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن آموزش قوانین"
          className="sticky top-0 float-left flex h-9 w-9 items-center justify-center rounded-lg bg-black/60 text-amber-100 hover:bg-black/90 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 className="font-display text-3xl text-[#FCE79C]">
          آموزش جامع قوانین جنگ جنگل
        </h2>

        <div className="mt-5 space-y-5 text-sm leading-relaxed text-emerald-100/90">
          <section className="rounded-xl border border-white/10 bg-black/30 p-4">
            <h3 className="font-bold text-amber-300">۱. ساختار مسابقه، دست و دور</h3>
            <ul className="mt-2 list-disc space-y-1.5 pr-5 text-xs sm:text-sm">
              <li><strong>دور:</strong> یک بار انتخاب مخفیانه ۲ کارت توسط هر طرف و مقایسه مجموع یکی از ۸ ویژگی.</li>
              <li><strong>دست:</strong> شامل ۵ دور کامل است. در ابتدای هر دست به هر بازیکن ۱۰ کارت داده می‌شود و دقیقاً تمام ۱۰ کارت در ۵ دور مصرف می‌شوند.</li>
              <li><strong>مسابقه:</strong> حداکثر ۳ دست دارد؛ اولین بازیکنی که <strong>۲ دست</strong> را ببرد، قهرمان مسابقه است.</li>
            </ul>
          </section>

          <section className="rounded-xl border border-white/10 bg-black/30 p-4">
            <h3 className="font-bold text-amber-300">۲. زمان انتخاب و انتخاب خودکار</h3>
            <ul className="mt-2 list-disc space-y-1.5 pr-5 text-xs sm:text-sm">
              <li>مهلت پیش‌فرض انتخاب کارت ۴۰ ثانیه است (قابل تنظیم روی ۱۰، ۱۵، ۲۰ یا ۴۰ ثانیه).</li>
              <li>تا پیش از زدن دکمه «تأیید»، می‌توانید کارت‌ها را تعویض کنید.</li>
              <li>اگر زمان تمام شود: دو کارت انتخاب‌شده ثبت می‌شوند؛ اگر فقط یک کارت انتخاب کرده باشید، آن کارت حفظ و کارت دوم به‌صورت خودکار انتخاب می‌شود؛ اگر هیچ کارتی نگزیده باشید، سیستم دو کارت از میان گزینه‌های ضعیف تا متوسط انتخاب می‌کند.</li>
            </ul>
          </section>

          <section className="rounded-xl border border-white/10 bg-black/30 p-4">
            <h3 className="font-bold text-amber-300">۳. گردونه ویژگی و امتیازدهی</h3>
            <ul className="mt-2 list-disc space-y-1.5 pr-5 text-xs sm:text-sm">
              <li>هشت ویژگی رسمی عبارت‌اند از: <strong>قدرت، سرعت، هوش، بینایی، شنوایی، بویایی، جثه و دفاع</strong> (توجه: ویژگی دفاع جایگزین حمله شده است).</li>
              <li>پس از قفل شدن انتخاب هر دو طرف، گردونه به‌صورت تصادفی (شانس برابر ۱/۸) یک ویژگی را آشکار می‌کند.</li>
              <li>امتیاز هر دور: <strong>برد = ۳ امتیاز</strong>، <strong>مساوی = ۱ امتیاز</strong>، <strong>باخت = ۰ امتیاز</strong>.</li>
              <li>اگر امتیاز دو طرف در پایان ۵ دور برابر شود، <strong>دور اضافه</strong> برگزار شده و در صورت تساوی مجدد تا تعیین برنده تکرار می‌شود.</li>
            </ul>
          </section>

          <section className="rounded-xl border border-white/10 bg-black/30 p-4">
            <h3 className="font-bold text-amber-300">۴. پنج قلمرو و کمیابی کارت‌ها</h3>
            <p className="mt-2 text-xs sm:text-sm">
              ۶۰ کارت بازی در ۵ قلمرو (تاجداران ژرفا، غولان زمین، سایه‌بالان آسمان، زره پوشان باستان، سایه‌زادگان افسانه) قرار دارند. حیوانات منقرض‌شده با علامت † مشخص شده‌اند. کمیابی کارت‌ها بر اساس میانگین هشت ویژگی تعیین می‌شود: معمولی (۰–۵۹)، غیرمعمول (۶۰–۶۹)، کمیاب (۷۰–۷۹)، حماسی (۸۰–۸۹) و افسانه‌ای (۹۰–۱۰۰).
            </p>
          </section>

          <section className="rounded-xl border border-white/10 bg-black/30 p-4">
            <h3 className="font-bold text-amber-300">۵. هوش مصنوعی منصفانه و جام‌های نبرد</h3>
            <p className="mt-2 text-xs sm:text-sm">
              چهار ربات روباهک، گرگین، شاهین‌هوش و اژدرفراز بدون تقلب، بدون دستکاری امتیاز کارت‌ها و بدون دسترسی به دست مخفی شما بازی می‌کنند و حتی قوی‌ترین ربات نیز احتمال خطا دارد. در ۵ جام مستقل، شما فقط مسابقات خودتان را بازی می‌کنید و سایر نبردها با شبیه‌سازی احتمالاتی واقعی محاسبه می‌شوند. هر پیروزی ۲۰ سکه و قهرمانی در جام‌ها ۵۰ تا ۵۰۰ سکه جایزه دارد.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
