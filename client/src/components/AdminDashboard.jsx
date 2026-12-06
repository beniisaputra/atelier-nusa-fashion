import { useState, useEffect } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Package,
  ShoppingBag,
  LogOut,
  ArrowLeft,
  Upload,
  Lock,
  CheckCircle2,
  Settings,
  Printer,
  Download,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";
import PrintableShippingLabel from "./PrintableShippingLabel";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const CATEGORIES = ["Atasan", "Bawahan", "Dress", "Outerwear", "Aksesoris"];

export default function AdminDashboard({
  darkMode,
  storeSettings,
  onExitAdmin,
  onProductsChanged,
}) {
  const [adminToken, setAdminToken] = useState(
    () => sessionStorage.getItem("fashion_admin_token") || "",
  );
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");

  const [activeTab, setActiveTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [printingOrder, setPrintingOrder] = useState(null);
  const [updatingStockId, setUpdatingStockId] = useState(null);

  const [settingsForm, setSettingsForm] = useState({
    brand_name: storeSettings?.brand_name || "ATELIER NUSA",
    tagline: storeSettings?.tagline || "Everyday Wear",
    promo_banner: storeSettings?.promo_banner || "",
    whatsapp_number: storeSettings?.whatsapp_number || "6281234567890",
    bank_info: storeSettings?.bank_info || "",
    store_city: storeSettings?.store_city || "",
  });
  const [settingsSaved, setSettingsSaved] = useState(false);

  // State Form Produk
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Atasan");
  const [price, setPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [badge, setBadge] = useState("");
  const [stock, setStock] = useState("12");
  const [sizes, setSizes] = useState("S,M,L,XL");
  const [colors, setColors] = useState("Sand Beige,Black");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/products`);
      const json = await res.json();
      if (json.success) setProducts(json.data);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    if (!adminToken) return;
    try {
      const res = await fetch(`${API_URL}/api/admin/orders`, {
        headers: { "x-admin-key": adminToken },
      });
      const json = await res.json();
      if (json.success) setOrders(json.data);
    } catch (err) {
      console.error("Gagal memuat order:", err);
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch(`${API_URL}/api/settings`);
      const json = await res.json();
      if (json.success && json.data) {
        setSettingsForm(json.data);
      }
    } catch (err) {
      console.error("Gagal memuat pengaturan:", err);
    }
  };

  useEffect(() => {
    if (adminToken) {
      fetchProducts();
      fetchOrders();
      fetchSettings();
    }
  }, [adminToken]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    try {
      const res = await fetch(`${API_URL}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passwordInput }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        sessionStorage.setItem("fashion_admin_token", json.token);
        setAdminToken(json.token);
      } else {
        setLoginError(json.message || "Password admin salah.");
      }
    } catch {
      setLoginError("Gagal terhubung ke server backend.");
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setCategory("Atasan");
    setPrice("");
    setOriginalPrice("");
    setBadge("");
    setStock("12");
    setSizes("S,M,L,XL");
    setColors("Sand Beige,Black");
    setImageUrl("");
    setImageFile(null);
    setDescription("");
  };

  const handleEditClick = (prod) => {
    setEditingId(prod.id);
    setName(prod.name);
    setCategory(prod.category);
    setPrice(String(prod.price));
    setOriginalPrice(prod.originalPrice ? String(prod.originalPrice) : "");
    setBadge(prod.badge || "");
    setStock(String(prod.stock !== undefined ? prod.stock : 12));
    setSizes(prod.sizes.join(","));
    setColors(prod.colors.join(","));
    setImageUrl(prod.image);
    setImageFile(null);
    setDescription(prod.description || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback("");

    const formData = new FormData();
    formData.append("name", name);
    formData.append("category", category);
    formData.append("price", price);
    formData.append("originalPrice", originalPrice);
    formData.append("badge", badge);
    formData.append("stock", stock);
    formData.append("sizes", sizes);
    formData.append("colors", colors);
    formData.append("imageUrl", imageUrl);
    formData.append("description", description);
    if (imageFile) {
      formData.append("imageFile", imageFile);
    }

    const url = editingId
      ? `${API_URL}/api/admin/products/${editingId}`
      : `${API_URL}/api/admin/products`;
    const method = editingId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "x-admin-key": adminToken },
        body: formData,
      });
      const json = await res.json();
      if (json.success) {
        setFeedback(
          editingId ? "Perubahan produk disimpan!" : "Produk baru ditambahkan!",
        );
        resetForm();
        fetchProducts();
        onProductsChanged();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStockChange = async (productId, nextStockValue) => {
    const safeStock = Math.max(0, Number(nextStockValue) || 0);
    setUpdatingStockId(productId);
    try {
      const res = await fetch(
        `${API_URL}/api/admin/products/${productId}/stock`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "x-admin-key": adminToken,
          },
          body: JSON.stringify({ stock: safeStock }),
        },
      );
      const json = await res.json();
      if (json.success) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === productId ? { ...p, stock: safeStock } : p,
          ),
        );
        onProductsChanged();
      }
    } finally {
      setUpdatingStockId(null);
    }
  };

  const handleDeleteProduct = async (id, prodName) => {
    if (!window.confirm(`Hapus produk "${prodName}" dari katalog?`)) return;
    await fetch(`${API_URL}/api/admin/products/${id}`, {
      method: "DELETE",
      headers: { "x-admin-key": adminToken },
    });
    fetchProducts();
    onProductsChanged();
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    await fetch(`${API_URL}/api/admin/orders/${orderId}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-key": adminToken,
      },
      body: JSON.stringify({ status: newStatus }),
    });
    fetchOrders();
  };

  const handlePrintLabel = (order) => {
    setPrintingOrder(order);
    setTimeout(() => {
      window.print();
    }, 150);
  };

  const handleExportOrdersCSV = () => {
    const headers = [
      "Kode Order",
      "Nama Pelanggan",
      "No WA",
      "Alamat",
      "Total Belanja",
      "Status",
    ];
    const rows = orders.map((o) => [
      o.order_code || o.id,
      `"${String(o.customer_name || "").replace(/"/g, '""')}"`,
      `"${String(o.customer_phone || "").replace(/"/g, '""')}"`,
      `"${String(o.customer_address || "").replace(/"/g, '""')}"`,
      Number(o.total_amount || 0),
      o.status || "",
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8,\uFEFF" +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = `laporan-pesanan-atelier-nusa-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSettingsSaved(false);
    const res = await fetch(`${API_URL}/api/admin/settings`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "x-admin-key": adminToken,
      },
      body: JSON.stringify(settingsForm),
    });
    const json = await res.json();
    if (json.success) {
      setSettingsSaved(true);
      onProductsChanged();
      setTimeout(() => setSettingsSaved(false), 3000);
    }
  };

  const totalRevenue = orders.reduce(
    (sum, o) => sum + Number(o.total_amount || 0),
    0,
  );
  const activeOrdersCount = orders.filter(
    (o) => o.status === "BARU" || o.status === "DIPROSES",
  ).length;
  const lowStockProducts = products.filter((p) => Number(p.stock) <= 5);

  if (!adminToken) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center p-4 ${
          darkMode
            ? "bg-stone-950 text-stone-100"
            : "bg-[#FAF7F2] text-stone-900"
        }`}
      >
        <div
          className={`max-w-sm w-full p-7 rounded-3xl border shadow-xl space-y-5 ${
            darkMode
              ? "bg-stone-900 border-stone-800"
              : "bg-white border-stone-200"
          }`}
        >
          <div className="text-center space-y-1">
            <div className="w-12 h-12 rounded-2xl bg-amber-700 text-white flex items-center justify-center mx-auto mb-2">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="font-editorial text-2xl font-bold">Admin Studio</h2>
            <p className="text-xs opacity-65">
              ATELIER NUSA • Kelola Katalog &amp; Pesanan
            </p>
          </div>

          {loginError && (
            <div className="p-3 rounded-xl bg-red-500/15 text-red-500 text-xs font-semibold text-center">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="password"
              required
              placeholder="Masukkan password admin"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none ${
                darkMode
                  ? "bg-stone-950 border-stone-700"
                  : "bg-stone-50 border-stone-300"
              }`}
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-sm cursor-pointer"
            >
              Masuk Dashboard
            </button>
          </form>

          <button
            type="button"
            onClick={onExitAdmin}
            className="w-full text-xs opacity-70 hover:opacity-100 flex items-center justify-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Halaman Toko</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        className={`min-h-screen pb-16 ${
          darkMode
            ? "bg-stone-950 text-stone-100"
            : "bg-[#FAF7F2] text-stone-900"
        }`}
      >
        {/* Header Admin */}
        <header
          className={`border-b sticky top-0 z-30 backdrop-blur-md ${
            darkMode
              ? "bg-stone-950/90 border-stone-800"
              : "bg-white/90 border-stone-200"
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onExitAdmin}
                className="p-2 rounded-full border border-stone-300 dark:border-stone-700 hover:bg-amber-700 hover:text-white transition cursor-pointer"
                title="Lihat Toko"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <h1 className="font-editorial font-bold text-lg leading-none">
                  Dashboard Admin Studio
                </h1>
                <span className="text-[11px] opacity-60">
                  Database MySQL: db_fashion_store
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("products")}
                className={`px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  activeTab === "products"
                    ? "bg-amber-700 text-white"
                    : "border border-stone-300 dark:border-stone-700"
                }`}
              >
                <Package className="w-3.5 h-3.5" />
                <span>Produk ({products.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("orders")}
                className={`px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  activeTab === "orders"
                    ? "bg-amber-700 text-white"
                    : "border border-stone-300 dark:border-stone-700"
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Pesanan ({orders.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("settings")}
                className={`px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  activeTab === "settings"
                    ? "bg-amber-700 text-white"
                    : "border border-stone-300 dark:border-stone-700"
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Pengaturan Toko</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sessionStorage.removeItem("fashion_admin_token");
                  setAdminToken("");
                }}
                title="Keluar Admin"
                className="p-2 rounded-full text-red-500 hover:bg-red-500/10 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
          {/* Kartu Ringkasan Operasional */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              className={`p-4 rounded-2xl border flex items-center justify-between ${
                darkMode
                  ? "bg-stone-900 border-stone-800"
                  : "bg-white border-stone-200"
              }`}
            >
              <div>
                <p className="text-xs opacity-65 font-semibold">
                  Total Omzet Pesanan
                </p>
                <p className="text-xl font-extrabold text-amber-700 dark:text-amber-500 mt-0.5">
                  Rp {totalRevenue.toLocaleString("id-ID")}
                </p>
              </div>
              <TrendingUp className="w-6 h-6 text-amber-700 opacity-80" />
            </div>

            <div
              className={`p-4 rounded-2xl border flex items-center justify-between ${
                darkMode
                  ? "bg-stone-900 border-stone-800"
                  : "bg-white border-stone-200"
              }`}
            >
              <div>
                <p className="text-xs opacity-65 font-semibold">
                  Pesanan Perlu Diproses
                </p>
                <p className="text-xl font-extrabold mt-0.5">
                  {activeOrdersCount}{" "}
                  <span className="text-xs font-normal opacity-60">order</span>
                </p>
              </div>
              <ShoppingBag className="w-6 h-6 text-emerald-600 opacity-80" />
            </div>

            <div
              className={`p-4 rounded-2xl border flex items-center justify-between ${
                darkMode
                  ? "bg-stone-900 border-stone-800"
                  : "bg-white border-stone-200"
              }`}
            >
              <div>
                <p className="text-xs opacity-65 font-semibold">
                  Stok Menipis (&le; 5 pcs)
                </p>
                <p className="text-xl font-extrabold text-rose-600 mt-0.5">
                  {lowStockProducts.length}{" "}
                  <span className="text-xs font-normal opacity-60">produk</span>
                </p>
              </div>
              <AlertTriangle className="w-6 h-6 text-rose-600 opacity-80" />
            </div>
          </div>

          {activeTab === "products" ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-5">
                <form
                  onSubmit={handleSaveProduct}
                  className={`p-6 rounded-3xl border space-y-4 shadow-sm ${
                    darkMode
                      ? "bg-stone-900 border-stone-800"
                      : "bg-white border-stone-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-editorial text-xl font-bold">
                      {editingId
                        ? "Edit Koleksi Fashion"
                        : "Tambah Koleksi Baru"}
                    </h2>
                    {editingId && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="text-xs text-amber-700 font-bold hover:underline cursor-pointer"
                      >
                        Batal Edit
                      </button>
                    )}
                  </div>

                  {feedback && (
                    <div className="p-3 rounded-xl bg-emerald-600/15 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{feedback}</span>
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-bold block mb-1">
                      Nama Produk *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Linen Relaxed Blazer"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none ${
                        darkMode
                          ? "bg-stone-950 border-stone-700"
                          : "bg-stone-50 border-stone-300"
                      }`}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-bold block mb-1">
                        Kategori *
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${
                          darkMode
                            ? "bg-stone-950 border-stone-700"
                            : "bg-stone-50 border-stone-300"
                        }`}
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold block mb-1">
                        Label Badge
                      </label>
                      <input
                        type="text"
                        placeholder="Best Seller"
                        value={badge}
                        onChange={(e) => setBadge(e.target.value)}
                        className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${
                          darkMode
                            ? "bg-stone-950 border-stone-700"
                            : "bg-stone-50 border-stone-300"
                        }`}
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold block mb-1">
                        Stok (Pcs) *
                      </label>
                      <input
                        type="number"
                        min="0"
                        required
                        value={stock}
                        onChange={(e) => setStock(e.target.value)}
                        className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${
                          darkMode
                            ? "bg-stone-950 border-stone-700"
                            : "bg-stone-50 border-stone-300"
                        }`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold block mb-1">
                        Harga Jual (Rp) *
                      </label>
                      <input
                        type="number"
                        required
                        placeholder="195000"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none ${
                          darkMode
                            ? "bg-stone-950 border-stone-700"
                            : "bg-stone-50 border-stone-300"
                        }`}
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold block mb-1">
                        Harga Coret (Opsional)
                      </label>
                      <input
                        type="number"
                        placeholder="240000"
                        value={originalPrice}
                        onChange={(e) => setOriginalPrice(e.target.value)}
                        className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none ${
                          darkMode
                            ? "bg-stone-950 border-stone-700"
                            : "bg-stone-50 border-stone-300"
                        }`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold block mb-1">
                        Ukuran (Pisahkan koma)
                      </label>
                      <input
                        type="text"
                        value={sizes}
                        onChange={(e) => setSizes(e.target.value)}
                        placeholder="S,M,L,XL"
                        className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none ${
                          darkMode
                            ? "bg-stone-950 border-stone-700"
                            : "bg-stone-50 border-stone-300"
                        }`}
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold block mb-1">
                        Warna (Pisahkan koma)
                      </label>
                      <input
                        type="text"
                        value={colors}
                        onChange={(e) => setColors(e.target.value)}
                        placeholder="Sand Beige,Olive,Black"
                        className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none ${
                          darkMode
                            ? "bg-stone-950 border-stone-700"
                            : "bg-stone-50 border-stone-300"
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold block mb-1">
                      Upload Foto Pakaian (atau tempel URL Gambar)
                    </label>
                    <label
                      className={`flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed text-xs font-semibold cursor-pointer mb-2 ${
                        darkMode
                          ? "border-stone-700 hover:bg-stone-800"
                          : "border-stone-300 hover:bg-stone-50"
                      }`}
                    >
                      <Upload className="w-4 h-4 text-amber-700" />
                      <span>
                        {imageFile
                          ? imageFile.name
                          : "Pilih file foto dari komputer..."}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          setImageFile(e.target.files[0] || null)
                        }
                      />
                    </label>
                    <input
                      type="text"
                      placeholder="https://images.unsplash.com/..."
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      className={`w-full px-3.5 py-2 rounded-xl border text-xs outline-none ${
                        darkMode
                          ? "bg-stone-950 border-stone-700"
                          : "bg-stone-50 border-stone-300"
                      }`}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold block mb-1">
                      Deskripsi Bahan &amp; Potongan
                    </label>
                    <textarea
                      rows="2"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Ceritakan keunggulan bahan & detail jahitan..."
                      className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none ${
                        darkMode
                          ? "bg-stone-950 border-stone-700"
                          : "bg-stone-50 border-stone-300"
                      }`}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full py-3 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>
                      {saving
                        ? "Menyimpan..."
                        : editingId
                          ? "Simpan Perubahan"
                          : "Tambahkan ke Katalog"}
                    </span>
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <h2 className="font-editorial text-xl font-bold">
                  Daftar Koleksi di Database ({products.length})
                </h2>

                {loading ? (
                  <p className="text-sm opacity-60">Memuat data...</p>
                ) : (
                  <div className="space-y-3">
                    {products.map((prod) => (
                      <div
                        key={prod.id}
                        className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                          darkMode
                            ? "bg-stone-900 border-stone-800"
                            : "bg-white border-stone-200"
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="w-16 h-20 rounded-xl object-cover shrink-0 bg-stone-200"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold uppercase text-amber-700">
                                {prod.category}{" "}
                                {prod.badge ? `• ${prod.badge}` : ""}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  prod.stock <= 5
                                    ? "bg-rose-500/15 text-rose-600"
                                    : "bg-emerald-500/15 text-emerald-600"
                                }`}
                              >
                                Stok: {prod.stock} pcs
                              </span>
                            </div>
                            <h3 className="font-bold text-sm truncate">
                              {prod.name}
                            </h3>
                            <p className="text-sm font-extrabold text-amber-700 dark:text-amber-500">
                              Rp {prod.price.toLocaleString("id-ID")}
                            </p>
                            <p className="text-[11px] opacity-60 truncate">
                              Ukuran: {prod.sizes.join(", ")} | Warna:{" "}
                              {prod.colors.join(", ")}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                          <button
                            type="button"
                            disabled={updatingStockId === prod.id}
                            onClick={() =>
                              handleQuickStockChange(prod.id, prod.stock - 1)
                            }
                            title="Kurangi 1 Stok"
                            className="px-2 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 text-xs font-bold hover:bg-stone-200 dark:hover:bg-stone-800 cursor-pointer"
                          >
                            -1
                          </button>
                          <button
                            type="button"
                            disabled={updatingStockId === prod.id}
                            onClick={() =>
                              handleQuickStockChange(prod.id, prod.stock + 5)
                            }
                            title="Tambah 5 Stok"
                            className="px-2 py-1.5 rounded-lg border border-emerald-500/40 text-emerald-700 dark:text-emerald-400 text-xs font-bold hover:bg-emerald-500/10 cursor-pointer"
                          >
                            +5
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEditClick(prod)}
                            title="Edit Produk"
                            className="p-2 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-amber-700 hover:text-white transition cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleDeleteProduct(prod.id, prod.name)
                            }
                            title="Hapus Produk"
                            className="p-2 rounded-xl border border-red-200 text-red-500 hover:bg-red-600 hover:text-white transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : activeTab === "orders" ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-editorial text-2xl font-bold">
                  Pesanan Pelanggan dari Website ({orders.length})
                </h2>

                {orders.length > 0 && (
                  <button
                    type="button"
                    onClick={handleExportOrdersCSV}
                    className="px-4 py-2 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 shadow cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Ekspor Laporan CSV</span>
                  </button>
                )}
              </div>

              {orders.length === 0 ? (
                <div className="p-12 text-center rounded-3xl border border-dashed opacity-70">
                  Belum ada pesanan masuk dari pengunjung.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      className={`p-5 rounded-2xl border space-y-3 ${
                        darkMode
                          ? "bg-stone-900 border-stone-800"
                          : "bg-white border-stone-200"
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <span className="text-xs font-extrabold text-amber-700">
                            #{ord.order_code}
                          </span>
                          <h3 className="font-bold text-base">
                            {ord.customer_name}
                          </h3>
                          <p className="text-xs opacity-70">
                            WA: {ord.customer_phone} • {ord.customer_address}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handlePrintLabel(ord)}
                            title="Cetak Label Pengiriman"
                            className="px-2.5 py-1 rounded-full border border-stone-300 dark:border-stone-700 text-xs font-bold flex items-center gap-1 hover:bg-amber-700 hover:text-white transition cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Cetak</span>
                          </button>

                          <select
                            value={ord.status}
                            onChange={(e) =>
                              handleUpdateOrderStatus(ord.id, e.target.value)
                            }
                            className="px-3 py-1 rounded-full text-xs font-bold bg-amber-700 text-white outline-none cursor-pointer"
                          >
                            <option value="BARU">BARU</option>
                            <option value="DIPROSES">DIPROSES</option>
                            <option value="DIKIRIM">DIKIRIM</option>
                            <option value="SELESAI">SELESAI</option>
                          </select>
                        </div>
                      </div>

                      <div className="border-t border-b border-stone-200/60 dark:border-stone-800 py-2 space-y-1 text-xs">
                        {(ord.items || []).map((it, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span>
                              {it.name} ({it.selectedSize} - {it.selectedColor})
                              x{it.qty}
                            </span>
                            <span className="font-semibold">
                              Rp {(it.price * it.qty).toLocaleString("id-ID")}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-between items-center text-sm font-bold">
                        <span>Total Belanja</span>
                        <span className="text-amber-700 dark:text-amber-500">
                          Rp {Number(ord.total_amount).toLocaleString("id-ID")}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Tab Pengaturan Toko */
            <div className="max-w-2xl mx-auto">
              <form
                onSubmit={handleSaveSettings}
                className={`p-6 sm:p-8 rounded-3xl border space-y-4 shadow-sm ${
                  darkMode
                    ? "bg-stone-900 border-stone-800"
                    : "bg-white border-stone-200"
                }`}
              >
                <div>
                  <h2 className="font-editorial text-2xl font-bold">
                    Pengaturan Identitas &amp; Kontak Toko
                  </h2>
                  <p className="text-xs opacity-65 mt-0.5">
                    Perubahan otomatis diterapkan pada Navbar, Promo Banner,
                    Footer, Label Cetak, dan Checkout WhatsApp.
                  </p>
                </div>

                {settingsSaved && (
                  <div className="p-3 rounded-xl bg-emerald-600/15 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Pengaturan toko berhasil diperbarui!</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold block mb-1">
                      Nama Brand Toko *
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.brand_name}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          brand_name: e.target.value,
                        })
                      }
                      className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none ${
                        darkMode
                          ? "bg-stone-950 border-stone-700"
                          : "bg-stone-50 border-stone-300"
                      }`}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold block mb-1">
                      Tagline Singkat
                    </label>
                    <input
                      type="text"
                      value={settingsForm.tagline}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          tagline: e.target.value,
                        })
                      }
                      className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none ${
                        darkMode
                          ? "bg-stone-950 border-stone-700"
                          : "bg-stone-50 border-stone-300"
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold block mb-1">
                    Nomor WhatsApp Admin (Format 628xxx) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="6281234567890"
                    value={settingsForm.whatsapp_number}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        whatsapp_number: e.target.value,
                      })
                    }
                    className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none ${
                      darkMode
                        ? "bg-stone-950 border-stone-700"
                        : "bg-stone-50 border-stone-300"
                    }`}
                  />
                </div>

                <div>
                  <label className="text-xs font-bold block mb-1">
                    Teks Promo Banner Paling Atas
                  </label>
                  <input
                    type="text"
                    value={settingsForm.promo_banner}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        promo_banner: e.target.value,
                      })
                    }
                    className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none ${
                      darkMode
                        ? "bg-stone-950 border-stone-700"
                        : "bg-stone-50 border-stone-300"
                    }`}
                  />
                </div>

                <div>
                  <label className="text-xs font-bold block mb-1">
                    Info Rekening Transfer / Pembayaran
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: BCA 1234567890 a.n. Nama Pemilik"
                    value={settingsForm.bank_info}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        bank_info: e.target.value,
                      })
                    }
                    className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none ${
                      darkMode
                        ? "bg-stone-950 border-stone-700"
                        : "bg-stone-50 border-stone-300"
                    }`}
                  />
                </div>

                <div>
                  <label className="text-xs font-bold block mb-1">
                    Kota Asal Pengiriman
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Tasikmalaya, Jawa Barat"
                    value={settingsForm.store_city}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        store_city: e.target.value,
                      })
                    }
                    className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none ${
                      darkMode
                        ? "bg-stone-950 border-stone-700"
                        : "bg-stone-50 border-stone-300"
                    }`}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-sm shadow cursor-pointer"
                >
                  Simpan Pengaturan Toko
                </button>
              </form>
            </div>
          )}
        </main>
      </div>

      <PrintableShippingLabel
        order={printingOrder}
        storeSettings={settingsForm}
      />
    </>
  );
}
