import { useState, useEffect } from "react";
import { Flame, Clock, ArrowDown } from "lucide-react";

export default function FlashSaleBanner({
  darkMode,
  isPromoActive,
  onFilterPromo,
}) {
  const calculateTimeLeft = () => {
    const now = new Date();
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);
    const diff = Math.max(0, endOfDay - now);

    return {
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / 1000 / 60) % 60),
      seconds: Math.floor((diff / 1000) % 60),
    };
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const pad = (num) => String(num).padStart(2, "0");

  return (
    <div
      className={`mb-10 rounded-3xl p-5 sm:p-7 border relative overflow-hidden ${
        darkMode
          ? "bg-gradient-to-r from-amber-950/70 via-stone-900 to-stone-900 border-amber-800/50"
          : "bg-gradient-to-r from-amber-900 to-amber-800 text-white border-amber-700 shadow-lg"
      }`}
    >
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-amber-200 text-[11px] font-bold uppercase tracking-wider">
            <Flame className="w-3.5 h-3.5 text-amber-300 fill-current" />
            <span>Flash Deal Hari Ini &bull; Kuota Terbatas</span>
          </div>
          <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-white">
            Penawaran Spesial Koleksi Pilihan
          </h3>
          <p className="text-xs sm:text-sm text-amber-100/85">
            Harga promo otomatis berakhir saat hitung mundur habis. Amankan
            ukuranmu sebelum kehabisan!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-300 hidden sm:block" />
            <div className="flex items-center gap-1.5 text-center">
              <div className="bg-stone-950/70 backdrop-blur-xs px-3 py-2 rounded-xl border border-white/15 min-w-[52px]">
                <span className="text-lg sm:text-xl font-extrabold text-white block leading-none">
                  {pad(timeLeft.hours)}
                </span>
                <span className="text-[9px] uppercase tracking-wider text-amber-200/80">
                  Jam
                </span>
              </div>
              <span className="font-bold text-amber-200">:</span>
              <div className="bg-stone-950/70 backdrop-blur-xs px-3 py-2 rounded-xl border border-white/15 min-w-[52px]">
                <span className="text-lg sm:text-xl font-extrabold text-white block leading-none">
                  {pad(timeLeft.minutes)}
                </span>
                <span className="text-[9px] uppercase tracking-wider text-amber-200/80">
                  Menit
                </span>
              </div>
              <span className="font-bold text-amber-200">:</span>
              <div className="bg-stone-950/70 backdrop-blur-xs px-3 py-2 rounded-xl border border-white/15 min-w-[52px]">
                <span className="text-lg sm:text-xl font-extrabold text-amber-300 block leading-none">
                  {pad(timeLeft.seconds)}
                </span>
                <span className="text-[9px] uppercase tracking-wider text-amber-200/80">
                  Detik
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onFilterPromo}
            className={`px-4 py-2.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 shadow transition cursor-pointer ${
              isPromoActive
                ? "bg-amber-300 text-amber-950"
                : "bg-white text-amber-900 hover:bg-amber-50"
            }`}
          >
            <span>
              {isPromoActive ? "Tampilkan Semua" : "Lihat Item Promo"}
            </span>
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
