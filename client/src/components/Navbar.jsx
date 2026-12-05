import {
  ShoppingBag,
  Sun,
  Moon,
  Search,
  Sparkles,
  Heart,
  Ruler,
} from "lucide-react";

export default function Navbar({
  darkMode,
  setDarkMode,
  cartCount,
  wishlistCount,
  showWishlistOnly,
  setShowWishlistOnly,
  onOpenCart,
  onOpenSizeChart,
  searchQuery,
  setSearchQuery,
  storeSettings,
}) {
  const brandName = storeSettings?.brand_name || "ATELIER NUSA";
  const tagline = storeSettings?.tagline || "Everyday Wear";
  const promoBanner =
    storeSettings?.promo_banner ||
    "Gratis Ongkir ke Seluruh Pulau Jawa untuk Pembelian Minimal Rp 350.000 • Garansi Tukar Ukuran 7 Hari";

  return (
    <header className="sticky top-0 z-40">
      {/* Top Promo Strip */}
      {promoBanner && (
        <div className="bg-amber-800 text-amber-50 text-[11px] sm:text-xs py-2 px-4 text-center font-medium tracking-wide">
          {promoBanner}
        </div>
      )}

      {/* Main Navbar */}
      <div
        className={`border-b backdrop-blur-md transition-colors duration-300 ${
          darkMode
            ? "bg-stone-950/90 border-stone-800 text-stone-100"
            : "bg-[#FAF7F2]/90 border-stone-200/80 text-stone-900"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <a
            href="#top"
            onClick={() => setShowWishlistOnly(false)}
            className="flex items-center gap-2.5 group shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-700 text-white flex items-center justify-center shadow-sm group-hover:bg-amber-800 transition">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="font-editorial font-bold text-lg sm:text-xl tracking-tight block leading-none uppercase">
                {brandName}
              </span>
              <span className="text-[10px] tracking-[0.2em] uppercase opacity-60">
                {tagline}
              </span>
            </div>
          </a>

          {/* Navigasi Tengah */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium">
            <a href="#koleksi" className="hover:text-amber-700 transition">
              Koleksi
            </a>
            <a href="#lookbook" className="hover:text-amber-700 transition">
              Lookbook
            </a>
            <a href="#testimoni" className="hover:text-amber-700 transition">
              Ulasan
            </a>
            <button
              type="button"
              onClick={onOpenSizeChart}
              className="inline-flex items-center gap-1.5 hover:text-amber-700 transition cursor-pointer"
            >
              <Ruler className="w-3.5 h-3.5" />
              <span>Panduan Ukuran</span>
            </button>
          </nav>

          {/* Search & Actions */}
          <div className="flex items-center gap-2">
            <div className="relative hidden md:block">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kemeja, dress..."
                className={`pl-9 pr-3 py-1.5 text-sm rounded-full border outline-none transition w-44 xl:w-56 ${
                  darkMode
                    ? "bg-stone-900 border-stone-700 text-stone-100 focus:border-amber-500"
                    : "bg-white border-stone-300 text-stone-800 focus:border-amber-700"
                }`}
              />
            </div>

            {/* Tombol Size Chart Mobile */}
            <button
              type="button"
              onClick={onOpenSizeChart}
              title="Panduan Ukuran"
              className={`lg:hidden p-2.5 rounded-full border transition cursor-pointer ${
                darkMode
                  ? "bg-stone-900 border-stone-700 text-stone-200 hover:bg-stone-800"
                  : "bg-white border-stone-200 text-stone-700 hover:bg-stone-100"
              }`}
            >
              <Ruler className="w-4 h-4" />
            </button>

            {/* Tombol Filter Wishlist */}
            <button
              type="button"
              onClick={() => setShowWishlistOnly(!showWishlistOnly)}
              title="Produk Favorit"
              className={`relative p-2.5 rounded-full border transition cursor-pointer ${
                showWishlistOnly
                  ? "bg-rose-600 border-rose-600 text-white"
                  : darkMode
                    ? "bg-stone-900 border-stone-700 text-stone-200 hover:bg-stone-800"
                    : "bg-white border-stone-200 text-stone-700 hover:bg-stone-100"
              }`}
            >
              <Heart
                className={`w-4 h-4 ${showWishlistOnly ? "fill-current" : ""}`}
              />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 text-[10px] font-bold rounded-full bg-rose-600 text-white flex items-center justify-center border border-white dark:border-stone-950">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Toggle Dark/Light Mode */}
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              aria-label="Toggle tema"
              className={`p-2.5 rounded-full border transition cursor-pointer ${
                darkMode
                  ? "bg-stone-900 border-stone-700 text-amber-400 hover:bg-stone-800"
                  : "bg-white border-stone-200 text-stone-700 hover:bg-stone-100"
              }`}
            >
              {darkMode ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {/* Tombol Keranjang */}
            <button
              type="button"
              onClick={onOpenCart}
              className="relative flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-full bg-amber-700 hover:bg-amber-800 text-white text-xs sm:text-sm font-semibold shadow-sm transition cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Tas</span>
              {cartCount > 0 && (
                <span className="px-1.5 py-0.5 text-xs font-bold rounded-full bg-white text-amber-800">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden px-4 pb-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari koleksi kemeja, dress, celana..."
              className={`w-full pl-9 pr-4 py-2 text-xs rounded-full border outline-none transition ${
                darkMode
                  ? "bg-stone-900 border-stone-700 text-stone-100 focus:border-amber-500"
                  : "bg-white border-stone-300 text-stone-800 focus:border-amber-700"
              }`}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
