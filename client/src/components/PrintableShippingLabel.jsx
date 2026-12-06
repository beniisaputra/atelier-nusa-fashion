export default function PrintableShippingLabel({ order, storeSettings }) {
  if (!order) return null;

  const items = Array.isArray(order.items) ? order.items : [];

  return (
    <div
      id="printable-shipping-label"
      className="hidden bg-white text-black p-6"
    >
      <div className="border-2 border-black p-4 max-w-md mx-auto space-y-3 font-sans text-xs">
        <div className="flex justify-between items-start border-b-2 border-black pb-2.5">
          <div>
            <h2 className="text-base font-extrabold tracking-wider uppercase">
              {storeSettings?.brand_name || "ATELIER NUSA"}
            </h2>
            <p className="text-[11px]">
              Asal: {storeSettings?.store_city || "Tasikmalaya, Jawa Barat"}
            </p>
          </div>
          <div className="text-right">
            <span className="inline-block border border-black px-2 py-0.5 font-bold">
              #{order.order_code || order.id}
            </span>
            <p className="text-[10px] mt-1">Status: {order.status}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 border-b border-dashed border-black pb-2.5">
          <div>
            <p className="font-bold uppercase text-[10px] underline">
              Penerima
            </p>
            <p className="font-bold text-sm mt-0.5">{order.customer_name}</p>
            <p className="mt-0.5">WA: {order.customer_phone || "-"}</p>
          </div>
          <div>
            <p className="font-bold uppercase text-[10px] underline">Alamat</p>
            <p className="mt-0.5 leading-snug">
              {order.customer_address || "-"}
            </p>
          </div>
        </div>

        <div>
          <p className="font-bold uppercase text-[10px] mb-1">Daftar Item</p>
          <div className="space-y-1 border-b border-black pb-2">
            {items.map((it, idx) => (
              <div key={idx} className="flex justify-between gap-2">
                <span>
                  {it.name} ({it.selectedSize || "-"} -{" "}
                  {it.selectedColor || "-"}) x{it.qty}
                </span>
                <span className="font-semibold shrink-0">
                  Rp{" "}
                  {(Number(it.price || 0) * Number(it.qty || 1)).toLocaleString(
                    "id-ID",
                  )}
                </span>
              </div>
            ))}
          </div>
          <div className="flex justify-between font-bold text-sm pt-2">
            <span>Total Belanja</span>
            <span>
              Rp {Number(order.total_amount || 0).toLocaleString("id-ID")}
            </span>
          </div>
        </div>

        <p className="text-[10px] text-center pt-1">
          {storeSettings?.brand_name || "ATELIER NUSA"} &bull;{" "}
          {storeSettings?.bank_info || ""}
        </p>
      </div>
    </div>
  );
}
