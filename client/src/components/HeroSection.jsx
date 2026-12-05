import {
  ArrowRight,
  ShieldCheck,
  Truck,
  RefreshCw,
  Sparkles,
} from "lucide-react";

export default function HeroSection({ darkMode }) {
  return (
    <section
      id="top"
      className="relative overflow-hidden pt-8 pb-16 lg:pt-14 lg:pb-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Teks Hero */}
          <div className="lg:col-span-6 space-y-6">
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide border ${
                darkMode
                  ? "bg-amber-950/50 border-amber-800/60 text-amber-300"
                  : "bg-amber-100/80 border-amber-200 text-amber-900"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>KOLEKSI MUSIM INI 2026 &bull; LINEN &amp; KATUN ALAMI</span>
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.12]">
              Gaya Timeless untuk{" "}
              <span className="italic text-amber-700 dark:text-amber-500">
                Kenyamanan
              </span>{" "}
              Setiap Hari.
            </h1>

            <p className="text-sm sm:text-base opacity-75 max-w-xl leading-relaxed">
              Potongan minimalis dengan palet warna bumi yang hangat dan mudah
              dipadupadankan. Dirancang khusus untuk iklim tropis agar tetap
              sejuk, ringan, dan percaya diri.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#koleksi"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-amber-700 hover:bg-amber-800 text-white font-semibold text-sm shadow-md transition"
              >
                <span>Jelajahi Katalog</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#lookbook"
                className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-full border font-semibold text-sm transition ${
                  darkMode
                    ? "border-stone-700 hover:bg-stone-900 text-stone-200"
                    : "border-stone-300 hover:bg-stone-100 text-stone-800"
                }`}
              >
                Lihat Inspirasi Gaya
              </a>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-stone-300/40 dark:border-stone-800">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <span className="text-xs opacity-80 leading-snug">
                  Jahitan Butik &amp; Bahan Adem
                </span>
              </div>
              <div className="flex items-start gap-2">
                <RefreshCw className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <span className="text-xs opacity-80 leading-snug">
                  Garansi Tukar Ukuran 7 Hari
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Truck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <span className="text-xs opacity-80 leading-snug">
                  Kirim Cepat Seluruh Indonesia
                </span>
              </div>
            </div>
          </div>

          {/* Visual Hero Grid */}
          <div className="lg:col-span-6 relative">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="rounded-3xl overflow-hidden shadow-lg aspect-3/4">
                  <img
                    src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80"
                    alt="Koleksi Fashion Utama"
                    className="w-full h-full object-cover hover:scale-105 transition duration-500"
                  />
                </div>
              </div>
              <div className="space-y-4 pt-8">
                <div className="rounded-3xl overflow-hidden shadow-lg aspect-3/4">
                  <img
                    src="https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=800&q=80"
                    alt="Detail Bahan Linen"
                    className="w-full h-full object-cover hover:scale-105 transition duration-500"
                  />
                </div>
              </div>
            </div>

            {/* Floating Badge */}
            <div
              className={`hidden sm:flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl border absolute bottom-4 left-4 backdrop-blur-md ${
                darkMode
                  ? "bg-stone-900/90 border-stone-700 text-stone-100"
                  : "bg-white/95 border-stone-200 text-stone-900"
              }`}
            >
              <div className="w-10 h-10 rounded-full bg-amber-700 text-white font-bold text-xs flex items-center justify-center">
                4.9★
              </div>
              <div>
                <p className="text-xs font-bold">1.200+ Pelanggan Puas</p>
                <p className="text-[11px] opacity-65">
                  Bahan adem &amp; jahitan rapi
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
