import { useState } from "react";
import { Plus, Eye, Heart, Flame } from "lucide-react";

const COLOR_HEX_MAP = {
  "Sand Beige": "#D8C7B1",
  Olive: "#6B705C",
  "Broken White": "#F5F3EE",
  Espresso: "#4A3728",
  Cream: "#EFE6D5",
  Charcoal: "#363636",
  Terracotta: "#C06C54",
  "Sage Green": "#9CAF88",
  Oatmeal: "#DFD7C8",
  Mocha: "#7F624D",
  "Warm White": "#FAF8F5",
  Taupe: "#9C8D7E",
  Black: "#1C1917",
  "Cognac Brown": "#8F4726",
};

export default function ProductCard({
  product,
  darkMode,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
}) {
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || "M");
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || "");

  const stock = product.stock !== undefined ? Number(product.stock) : 12;
  const isOutOfStock = stock <= 0;
  const isLowStock = stock > 0 && stock <= 5;

  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) *
            100,
        )
      : 0;

  const handleQuickAdd = () => {
    if (isOutOfStock) return;
    onAddToCart({
      ...product,
      selectedSize,
      selectedColor,
      qty: 1,
    });
  };

  return (
    <div
      className={`group rounded-2xl border overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
        darkMode
          ? "bg-stone-900/90 border-stone-800"
          : "bg-white border-stone-200/80"
      }`}
    >
      {/* Gambar Produk */}
      <div className="relative aspect-4/5 overflow-hidden bg-stone-200 dark:bg-stone-800">
        <img
          src={product.image}
          alt={product.name}
          onClick={() => onSelectProduct(product)}
          className={`w-full h-full object-cover group-hover:scale-105 transition duration-500 cursor-pointer ${
            isOutOfStock ? "grayscale opacity-60" : ""
          }`}
        />

        {/* Badges Kiri Atas */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.badge && (
            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-amber-700 text-white shadow">
              {product.badge}
            </span>
          )}
          {discountPercent > 0 && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-rose-600 text-white shadow">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Overlay Stok Habis */}
        {isOutOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/45">
            <span className="px-4 py-1.5 rounded-full bg-stone-900 text-white text-xs font-extrabold tracking-wider uppercase">
              Stok Habis
            </span>
          </div>
        )}

        {/* Tombol Favorit & Quick View */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            title={isWishlisted ? "Hapus dari Favorit" : "Simpan ke Favorit"}
            className={`p-2.5 rounded-full shadow transition cursor-pointer ${
              isWishlisted
                ? "bg-rose-600 text-white"
                : "bg-white/90 text-stone-800 hover:bg-rose-600 hover:text-white"
            }`}
          >
            <Heart
              className={`w-4 h-4 ${isWishlisted ? "fill-current" : ""}`}
            />
          </button>

          <button
            type="button"
            onClick={() => onSelectProduct(product)}
            title="Lihat Detail"
            className="p-2.5 rounded-full bg-white/90 text-stone-900 hover:bg-amber-700 hover:text-white opacity-0 group-hover:opacity-100 transition shadow cursor-pointer"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Info Produk */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-500">
              {product.category}
            </span>
            <span className="text-[11px] opacity-60">{selectedColor}</span>
          </div>

          <h3
            onClick={() => onSelectProduct(product)}
            className="font-bold text-base mt-0.5 cursor-pointer hover:text-amber-700 transition"
          >
            {product.name}
          </h3>

          {/* Harga */}
          <div className="flex items-center gap-2 mt-1">
            <span className="font-extrabold text-base">
              Rp {product.price.toLocaleString("id-ID")}
            </span>
            {product.originalPrice && (
              <span className="text-xs line-through opacity-50">
                Rp {product.originalPrice.toLocaleString("id-ID")}
              </span>
            )}
          </div>

          {/* Low-Stock Alert (Urgensi) */}
          {isLowStock && (
            <div className="mt-2.5 space-y-1">
              <div className="flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400">
                <Flame className="w-3.5 h-3.5 fill-current animate-pulse" />
                <span>Stok menipis — sisa {stock} pcs lagi!</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-rose-100 dark:bg-rose-950 overflow-hidden">
                <div
                  className="h-full bg-rose-600 rounded-full"
                  style={{ width: `${Math.min(100, stock * 18)}%` }}
                />
              </div>
            </div>
          )}

          {/* Bulatan Warna Visual */}
          <div className="flex items-center gap-2 mt-3">
            {product.colors.map((color) => {
              const hex = COLOR_HEX_MAP[color] || "#C8B6A6";
              const isSelected = selectedColor === color;
              return (
                <button
                  key={color}
                  type="button"
                  title={color}
                  onClick={() => setSelectedColor(color)}
                  className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                    isSelected
                      ? "scale-115 ring-2 ring-amber-700 ring-offset-2 dark:ring-offset-stone-900 border-white"
                      : "border-stone-300 dark:border-stone-600 opacity-80 hover:opacity-100"
                  }`}
                  style={{ backgroundColor: hex }}
                />
              );
            })}
          </div>
        </div>

        {/* Pilihan Ukuran & Tombol Beli */}
        <div className="space-y-2.5 pt-2.5 border-t border-stone-200/60 dark:border-stone-800">
          <div className="flex items-center justify-between text-xs">
            <span className="opacity-65">Ukuran:</span>
            <div className="flex gap-1">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`px-2 py-0.5 rounded text-xs font-semibold transition cursor-pointer ${
                    selectedSize === size
                      ? "bg-amber-700 text-white"
                      : darkMode
                        ? "bg-stone-800 text-stone-300 hover:bg-stone-700"
                        : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleQuickAdd}
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              isOutOfStock
                ? "bg-stone-300 dark:bg-stone-800 text-stone-500 cursor-not-allowed"
                : "bg-stone-900 hover:bg-amber-700 dark:bg-amber-700 dark:hover:bg-amber-600 text-white cursor-pointer"
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>{isOutOfStock ? "Stok Habis" : "Tambah ke Tas"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
