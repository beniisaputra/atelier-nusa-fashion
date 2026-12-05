import { useState } from "react";
import {
  X,
  Trash2,
  ShoppingBag,
  Send,
  CheckCircle2,
  CreditCard,
} from "lucide-react";

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  darkMode,
  storeSettings,
}) {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [orderSuccessId, setOrderSuccessId] = useState(null);

  if (!isOpen) return null;

  const totalAmount = cart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0,
  );
  const brandName = storeSettings?.brand_name || "ATELIER NUSA";
  const shopPhone = storeSettings?.whatsapp_number || "6281234567890";
  const bankInfo =
    storeSettings?.bank_info || "BCA 1234567890 a.n. Atelier Nusa Studio";

  const handleCheckoutWhatsApp = async (e) => {
    e.preventDefault();
    if (!customerName.trim() || cart.length === 0) return;

    setSubmitting(true);
    let savedOrderId = "FSH-" + Date.now().toString().slice(-5);

    try {
      const response = await fetch("http://localhost:5000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerAddress,
          items: cart,
          totalAmount,
        }),
      });
      const result = await response.json();
      if (result.success && result.order?.id) {
        savedOrderId = result.order.id;
      }
    } catch (err) {
      console.error(
        "Gagal menyimpan ke server, tetap lanjut ke WhatsApp:",
        err,
      );
    }

    const itemLines = cart
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.name} (${item.selectedSize} - ${item.selectedColor}) x${item.qty} = Rp ${(
            item.price * item.qty
          ).toLocaleString("id-ID")}`,
      )
      .join("\n");

    const message = [
      `Halo *${brandName}*, saya ingin memesan koleksi berikut:`,
      ``,
      `*No. Order:* ${savedOrderId}`,
      `*Nama:* ${customerName}`,
      `*No. HP:* ${customerPhone || "-"}`,
      `*Alamat:* ${customerAddress || "-"}`,
      ``,
      `*Daftar Pesanan:*`,
      itemLines,
      ``,
      `*Total Belanja:* Rp ${totalAmount.toLocaleString("id-ID")}`,
      `*Rekening Tujuan:* ${bankInfo}`,
      ``,
      `Mohon info ongkir & konfirmasi pesanannya ya. Terima kasih!`,
    ].join("\n");

    const waUrl = `https://wa.me/${shopPhone}?text=${encodeURIComponent(message)}`;

    setSubmitting(false);
    setOrderSuccessId(savedOrderId);
    onClearCart();
    window.open(waUrl, "_blank");
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      <div
        className={`w-full max-w-md h-full flex flex-col shadow-2xl ${
          darkMode
            ? "bg-stone-950 text-stone-100"
            : "bg-[#FAF7F2] text-stone-900"
        }`}
      >
        {/* Header Drawer */}
        <div className="p-5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-lg">
            <ShoppingBag className="w-5 h-5 text-amber-700" />
            <span>Tas Belanja ({cart.reduce((s, i) => s + i.qty, 0)})</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-stone-200/70 dark:hover:bg-stone-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Konten Keranjang */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {orderSuccessId && cart.length === 0 && (
            <div className="p-4 rounded-2xl bg-emerald-600/15 border border-emerald-600/30 text-sm space-y-1">
              <div className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
                <span>Pesanan {orderSuccessId} Tercatat!</span>
              </div>
              <p className="opacity-80 text-xs">
                Rincian pesanan telah diarahkan ke WhatsApp admin untuk
                konfirmasi pengiriman.
              </p>
            </div>
          )}

          {cart.length === 0 ? (
            <div className="text-center py-16 opacity-60 space-y-2">
              <ShoppingBag className="w-12 h-12 mx-auto stroke-1" />
              <p className="text-sm font-medium">
                Tas belanja Anda masih kosong.
              </p>
            </div>
          ) : (
            cart.map((item) => {
              const key = `${item.id}-${item.selectedSize}-${item.selectedColor}`;
              return (
                <div
                  key={key}
                  className={`p-3 rounded-2xl border flex gap-3 ${
                    darkMode
                      ? "bg-stone-900 border-stone-800"
                      : "bg-white border-stone-200"
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-20 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm truncate">{item.name}</h4>
                    <p className="text-xs opacity-65">
                      Ukuran: {item.selectedSize} • {item.selectedColor}
                    </p>
                    <p className="text-sm font-bold text-amber-700 dark:text-amber-500 mt-1">
                      Rp {(item.price * item.qty).toLocaleString("id-ID")}
                    </p>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(key, item.qty - 1)}
                          className="w-6 h-6 rounded-md border border-stone-300 dark:border-stone-700 text-xs font-bold cursor-pointer"
                        >
                          -
                        </button>
                        <span className="text-xs font-bold">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(key, item.qty + 1)}
                          className="w-6 h-6 rounded-md border border-stone-300 dark:border-stone-700 text-xs font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(key)}
                        className="text-red-500 hover:text-red-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Form Checkout */}
        {cart.length > 0 && (
          <form
            onSubmit={handleCheckoutWhatsApp}
            className="p-5 border-t border-stone-200 dark:border-stone-800 space-y-3"
          >
            <div className="flex justify-between items-center font-bold text-base">
              <span>Total Estimasi</span>
              <span className="text-amber-700 dark:text-amber-500 text-lg">
                Rp {totalAmount.toLocaleString("id-ID")}
              </span>
            </div>

            {bankInfo && (
              <div
                className={`p-2.5 rounded-xl text-[11px] flex items-center gap-2 border ${
                  darkMode
                    ? "bg-stone-900 border-stone-800 text-stone-300"
                    : "bg-amber-50 border-amber-200/70 text-amber-950"
                }`}
              >
                <CreditCard className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  Pembayaran: <strong>{bankInfo}</strong>
                </span>
              </div>
            )}

            <input
              type="text"
              required
              placeholder="Nama Lengkap Penerima *"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none ${
                darkMode
                  ? "bg-stone-900 border-stone-700"
                  : "bg-white border-stone-300"
              }`}
            />
            <input
              type="tel"
              required
              placeholder="No. WhatsApp Aktif *"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none ${
                darkMode
                  ? "bg-stone-900 border-stone-700"
                  : "bg-white border-stone-300"
              }`}
            />
            <textarea
              rows="2"
              required
              placeholder="Alamat Lengkap Pengiriman *"
              value={customerAddress}
              onChange={(e) => setCustomerAddress(e.target.value)}
              className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none ${
                darkMode
                  ? "bg-stone-900 border-stone-700"
                  : "bg-white border-stone-300"
              }`}
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? "Memproses..." : "Pesan via WhatsApp"}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
