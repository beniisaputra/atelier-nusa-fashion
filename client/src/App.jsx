import { useState, useEffect, useMemo } from "react";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import FlashSaleBanner from "./components/FlashSaleBanner";
import ProductCard from "./components/ProductCard";
import CartDrawer from "./components/CartDrawer";
import SizeChartModal from "./components/SizeChartModal";
import AdminDashboard from "./components/AdminDashboard";
import { FALLBACK_PRODUCTS } from "./data/fallbackProducts";
import {
  X,
  Check,
  ShoppingBag,
  Star,
  Ruler,
  Heart,
  SlidersHorizontal,
  MessageCircle,
  ArrowUp,
  Sparkles,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const CATEGORIES = [
  "Semua",
  "Atasan",
  "Bawahan",
  "Dress",
  "Outerwear",
  "Aksesoris",
];

const TESTIMONIALS = [
  {
    name: "Nadia Putri",
    city: "Bandung",
    item: "Linen Oversized Shirt",
    text: "Bahannya beneran adem dan jatuh banget di badan. Dipakai seharian di luar ruangan tetap nyaman dan tidak gampang kusut.",
  },
  {
    name: "Rina Marlina",
    city: "Jakarta",
    item: "High-Waist Pleated Trousers",
    text: "Potongannya bikin kaki terlihat jenjang. Jahitan rapi setara brand mall, pengiriman juga cepat.",
  },
  {
    name: "Salsa Aulia",
    city: "Tasikmalaya",
    item: "Terracotta Midi Sundress",
    text: "Warnanya hangat dan elegan banget di kulit. Ukuran M pas sesuai panduan size chart di web.",
  },
];

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [isAdminView, setIsAdminView] = useState(
    () => window.location.hash === "#studio-admin",
  );
  const [refreshKey, setRefreshKey] = useState(0);

  const [storeSettings, setStoreSettings] = useState({
    brand_name: "ATELIER NUSA",
    tagline: "Everyday Wear",
    promo_banner:
      "Gratis Ongkir ke Seluruh Pulau Jawa untuk Pembelian Minimal Rp 350.000 • Garansi Tukar Ukuran 7 Hari",
    whatsapp_number: "6281234567890",
    bank_info: "BCA 1234567890 a.n. Atelier Nusa Studio",
    store_city: "Tasikmalaya, Jawa Barat",
  });

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [showWishlistOnly, setShowWishlistOnly] = useState(false);
  const [showPromoOnly, setShowPromoOnly] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem("atelier_wishlist");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSizeChartOpen, setIsSizeChartOpen] = useState(false);
  const [activeModalProduct, setActiveModalProduct] = useState(null);
  const [modalSize, setModalSize] = useState("M");
  const [modalColor, setModalColor] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    const onHashChange = () =>
      setIsAdminView(window.location.hash === "#studio-admin");
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    localStorage.setItem("atelier_wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 450);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch(`${API_URL}/api/settings`);
        const json = await res.json();
        if (json.success && json.data) {
          setStoreSettings(json.data);
        }
      } catch {
        // Tetap gunakan default settings saat offline/Vercel
      }
    };
    fetchSettings();
  }, [refreshKey]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (selectedCategory !== "Semua")
          params.append("category", selectedCategory);
        if (searchQuery.trim()) params.append("q", searchQuery.trim());

        const res = await fetch(`${API_URL}/api/products?${params.toString()}`);
        const json = await res.json();
        if (json.success) {
          setProducts(json.data);
        }
      } catch {
        let fallback = [...FALLBACK_PRODUCTS];
        if (selectedCategory !== "Semua") {
          fallback = fallback.filter((p) => p.category === selectedCategory);
        }
        if (searchQuery.trim()) {
          const kw = searchQuery.toLowerCase().trim();
          fallback = fallback.filter((p) => p.name.toLowerCase().includes(kw));
        }
        setProducts(fallback);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchProducts, 200);
    return () => clearTimeout(timer);
  }, [selectedCategory, searchQuery, refreshKey]);

  const displayedProducts = useMemo(() => {
    let list = [...products];
    if (showWishlistOnly) {
      list = list.filter((p) => wishlist.includes(p.id));
    }
    if (showPromoOnly) {
      list = list.filter((p) => p.originalPrice && p.originalPrice > p.price);
    }
    if (sortBy === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, showWishlistOnly, showPromoOnly, wishlist, sortBy]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 2500);
  };

  const handleToggleWishlist = (productId) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast("Dihapus dari daftar favorit");
        return prev.filter((id) => id !== productId);
      } else {
        showToast("Disimpan ke daftar favorit");
        return [...prev, productId];
      }
    });
  };

  const handleAddToCart = (itemToAdd) => {
    setCart((prev) => {
      const key = `${itemToAdd.id}-${itemToAdd.selectedSize}-${itemToAdd.selectedColor}`;
      const existingIndex = prev.findIndex(
        (i) => `${i.id}-${i.selectedSize}-${i.selectedColor}` === key,
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].qty += 1;
        return updated;
      }
      return [...prev, { ...itemToAdd, qty: 1 }];
    });
    showToast(
      `${itemToAdd.name} (${itemToAdd.selectedSize}) masuk ke tas belanja`,
    );
  };

  const handleAddLookbookSet = () => {
    const shirt = products[0];
    const trousers = products[1];
    if (shirt) {
      handleAddToCart({
        ...shirt,
        selectedSize: shirt.sizes[0] || "M",
        selectedColor: shirt.colors[0] || "Sand Beige",
      });
    }
    if (trousers) {
      handleAddToCart({
        ...trousers,
        selectedSize: trousers.sizes[0] || "M",
        selectedColor: trousers.colors[0] || "Espresso",
      });
    }
    setIsCartOpen(true);
  };

  const handleUpdateQty = (key, newQty) => {
    if (newQty <= 0) {
      handleRemoveItem(key);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        `${item.id}-${item.selectedSize}-${item.selectedColor}` === key
          ? { ...item, qty: newQty }
          : item,
      ),
    );
  };

  const handleRemoveItem = (key) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          `${item.id}-${item.selectedSize}-${item.selectedColor}` !== key,
      ),
    );
  };

  const openProductModal = (product) => {
    setActiveModalProduct(product);
    setModalSize(product.sizes[0] || "M");
    setModalColor(product.colors[0] || "");
  };

  if (isAdminView) {
    return (
      <AdminDashboard
        darkMode={darkMode}
        storeSettings={storeSettings}
        onExitAdmin={() => {
          window.history.replaceState(null, "", window.location.pathname);
          setIsAdminView(false);
        }}
        onProductsChanged={() => setRefreshKey((k) => k + 1)}
      />
    );
  }

  const totalCartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const waStylistUrl = `https://wa.me/${storeSettings.whatsapp_number}?text=${encodeURIComponent(
    `Halo ${storeSettings.brand_name}, saya ingin konsultasi ukuran & stok koleksi.`,
  )}`;

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        darkMode ? "bg-stone-950 text-stone-100" : "bg-[#FAF7F2] text-stone-900"
      }`}
    >
      <Navbar
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        cartCount={totalCartCount}
        wishlistCount={wishlist.length}
        showWishlistOnly={showWishlistOnly}
        setShowWishlistOnly={(val) => {
          setShowPromoOnly(false);
          setShowWishlistOnly(val);
        }}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenSizeChart={() => setIsSizeChartOpen(true)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        storeSettings={storeSettings}
      />

      <HeroSection darkMode={darkMode} />

      {/* Bagian Katalog Produk */}
      <main
        id="koleksi"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
      >
        <FlashSaleBanner
          darkMode={darkMode}
          isPromoActive={showPromoOnly}
          onFilterPromo={() => {
            setShowWishlistOnly(false);
            setSelectedCategory("Semua");
            setShowPromoOnly((prev) => !prev);
          }}
        />

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-500">
              {showWishlistOnly
                ? "Koleksi Favorit Anda"
                : showPromoOnly
                  ? "Penawaran Terbatas"
                  : "Katalog Pilihan"}
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold mt-1">
              {showWishlistOnly
                ? "Daftar Wishlist"
                : showPromoOnly
                  ? "Koleksi Flash Promo"
                  : "Koleksi Terbaru"}
            </h2>
          </div>

          {/* Filter Kategori & Sort Harga */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setShowWishlistOnly(false);
                  setShowPromoOnly(false);
                  setSelectedCategory(cat);
                }}
                className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                  !showWishlistOnly &&
                  !showPromoOnly &&
                  selectedCategory === cat
                    ? "bg-amber-700 text-white shadow-sm"
                    : darkMode
                      ? "bg-stone-900 text-stone-300 hover:bg-stone-800 border border-stone-800"
                      : "bg-white text-stone-700 hover:bg-stone-100 border border-stone-200"
                }`}
              >
                {cat}
              </button>
            ))}

            <div className="relative flex items-center">
              <SlidersHorizontal className="w-3.5 h-3.5 absolute left-3 opacity-60 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Urutkan produk"
                className={`pl-8 pr-4 py-2 rounded-full text-xs font-bold border outline-none cursor-pointer ${
                  darkMode
                    ? "bg-stone-900 border-stone-800 text-stone-200"
                    : "bg-white border-stone-200 text-stone-700"
                }`}
              >
                <option value="default">Urutkan: Terbaru</option>
                <option value="price-asc">Harga: Terendah</option>
                <option value="price-desc">Harga: Tertinggi</option>
              </select>
            </div>
          </div>
        </div>

        {/* Grid Produk */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-96 rounded-2xl bg-stone-200/70 dark:bg-stone-900 animate-pulse"
              />
            ))}
          </div>
        ) : displayedProducts.length === 0 ? (
          <div className="text-center py-16 space-y-3 opacity-80">
            <Heart className="w-10 h-10 mx-auto opacity-40" />
            <p className="font-semibold">
              {showWishlistOnly
                ? "Belum ada produk yang Anda simpan ke daftar favorit."
                : "Produk yang Anda cari tidak ditemukan."}
            </p>
            {(showWishlistOnly || showPromoOnly) && (
              <button
                type="button"
                onClick={() => {
                  setShowWishlistOnly(false);
                  setShowPromoOnly(false);
                }}
                className="px-5 py-2 rounded-full bg-amber-700 text-white text-xs font-bold cursor-pointer"
              >
                Lihat Semua Koleksi
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                darkMode={darkMode}
                isWishlisted={wishlist.includes(product.id)}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={handleAddToCart}
                onSelectProduct={openProductModal}
              />
            ))}
          </div>
        )}

        {/* Section Lookbook / Shop the Look */}
        <section
          id="lookbook"
          className={`mt-20 rounded-3xl p-8 sm:p-12 border ${
            darkMode
              ? "bg-stone-900/70 border-stone-800"
              : "bg-amber-900/5 border-amber-900/10"
          }`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-500">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Shop The Look</span>
              </div>
              <h3 className="font-editorial text-2xl sm:text-3xl font-bold">
                Mix &amp; Match Tanpa Ribet
              </h3>
              <p className="text-sm opacity-80 leading-relaxed">
                Padukan <strong>Linen Oversized Shirt</strong> dengan{" "}
                <strong>High-Waist Pleated Trousers</strong> untuk transisi
                mulus dari agenda kantor pagi hari hingga santai sore bersama
                teman.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleAddLookbookSet}
                  className="px-5 py-2.5 rounded-full bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold shadow-sm transition cursor-pointer"
                >
                  Beli 1 Set Outfit Ini
                </button>
                <button
                  type="button"
                  onClick={() => setIsSizeChartOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
                >
                  <Ruler className="w-4 h-4" />
                  <span>Panduan Ukuran</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 gap-4">
              <img
                src="https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80"
                alt="Lookbook 1"
                className="rounded-2xl aspect-4/3 object-cover w-full shadow-md"
              />
              <img
                src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=80"
                alt="Lookbook 2"
                className="rounded-2xl aspect-4/3 object-cover w-full shadow-md"
              />
            </div>
          </div>
        </section>

        {/* Section Ulasan Pelanggan */}
        <section id="testimoni" className="mt-20">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-500">
              Cerita Pelanggan
            </span>
            <h3 className="font-editorial text-2xl sm:text-3xl font-bold mt-1">
              Dipakai &amp; Disukai Sehari-hari
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((review, i) => (
              <div
                key={i}
                className={`p-6 rounded-2xl border space-y-3 ${
                  darkMode
                    ? "bg-stone-900/80 border-stone-800"
                    : "bg-white border-stone-200/80"
                }`}
              >
                <div className="flex gap-1 text-amber-500">
                  {[...Array(5)].map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm opacity-80 leading-relaxed">
                  &ldquo;{review.text}&rdquo;
                </p>
                <div className="pt-2 border-t border-stone-200/60 dark:border-stone-800">
                  <p className="text-xs font-bold">
                    {review.name}{" "}
                    <span className="font-normal opacity-60">
                      - {review.city}
                    </span>
                  </p>
                  <p className="text-[11px] text-amber-700 dark:text-amber-500 font-medium">
                    Membeli: {review.item}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer Bersih Tanpa Tombol Admin Publik */}
      <footer className="border-t border-stone-200 dark:border-stone-800 py-10 mt-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs opacity-75">
          <div>
            <span className="font-editorial font-bold text-base opacity-100 block uppercase">
              {storeSettings.brand_name}
            </span>
            <span>
              {storeSettings.tagline} &bull; Pengiriman dari{" "}
              {storeSettings.store_city}
            </span>
          </div>

          <span>
            &copy; 2026 {storeSettings.brand_name}. Seluruh hak cipta
            dilindungi.
          </span>
        </div>
      </footer>

      {/* Floating WhatsApp Stylist & Back to Top */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
        {showScrollTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            title="Kembali ke atas"
            className={`p-3 rounded-full shadow-lg border transition cursor-pointer ${
              darkMode
                ? "bg-stone-900 border-stone-700 text-stone-200 hover:bg-stone-800"
                : "bg-white border-stone-200 text-stone-700 hover:bg-stone-100"
            }`}
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        )}

        <a
          href={waStylistUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 px-4 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xl transition"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Tanya Stylist WA</span>
        </a>
      </div>

      {/* Modal Detail Produk */}
      {activeModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div
            className={`max-w-2xl w-full rounded-3xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 ${
              darkMode
                ? "bg-stone-900 text-stone-100"
                : "bg-white text-stone-900"
            }`}
          >
            <img
              src={activeModalProduct.image}
              alt={activeModalProduct.name}
              className="w-full h-72 md:h-full object-cover"
            />
            <div className="p-6 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold uppercase text-amber-700">
                    {activeModalProduct.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveModalProduct(null)}
                    className="p-1.5 rounded-full hover:bg-stone-200 dark:hover:bg-stone-800 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="font-editorial text-2xl font-bold mt-1">
                  {activeModalProduct.name}
                </h3>
                <p className="text-lg font-bold text-amber-700 dark:text-amber-500 mt-1">
                  Rp {activeModalProduct.price.toLocaleString("id-ID")}
                </p>
                <p className="text-xs opacity-75 mt-3 leading-relaxed">
                  {activeModalProduct.description}
                </p>

                <div className="mt-4">
                  <span className="text-xs font-bold block mb-1.5">
                    Pilih Warna:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {activeModalProduct.colors.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setModalColor(c)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                          modalColor === c
                            ? "bg-amber-700 text-white border-amber-700"
                            : "border-stone-300 dark:border-stone-700"
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold">Pilih Ukuran:</span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModalProduct(null);
                        setIsSizeChartOpen(true);
                      }}
                      className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
                    >
                      Lihat Size Chart
                    </button>
                  </div>
                  <div className="flex gap-2">
                    {activeModalProduct.sizes.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setModalSize(s)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                          modalSize === s
                            ? "bg-amber-700 text-white border-amber-700"
                            : "border-stone-300 dark:border-stone-700"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={activeModalProduct.stock <= 0}
                onClick={() => {
                  handleAddToCart({
                    ...activeModalProduct,
                    selectedSize: modalSize,
                    selectedColor: modalColor,
                  });
                  setActiveModalProduct(null);
                }}
                className="w-full py-3 rounded-xl bg-amber-700 hover:bg-amber-800 disabled:bg-stone-400 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {activeModalProduct.stock <= 0
                    ? "Stok Habis"
                    : "Masukkan ke Tas Belanja"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Panduan Ukuran */}
      <SizeChartModal
        isOpen={isSizeChartOpen}
        onClose={() => setIsSizeChartOpen(false)}
        darkMode={darkMode}
      />

      {/* Drawer Keranjang */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => {
          setCart([]);
          setRefreshKey((k) => k + 1);
        }}
        darkMode={darkMode}
        storeSettings={storeSettings}
      />

      {/* Toast Notifikasi */}
      {toastMessage && (
        <div className="fixed bottom-20 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl bg-stone-900 text-white text-xs font-semibold shadow-xl border border-stone-700">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
