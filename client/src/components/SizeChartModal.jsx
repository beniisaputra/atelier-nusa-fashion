import { X, Ruler } from "lucide-react";

export default function SizeChartModal({ isOpen, onClose, darkMode }) {
  if (!isOpen) return null;

  const sizeData = [
    { size: "S", chest: "92 - 96 cm", waist: "68 - 72 cm", length: "66 cm" },
    { size: "M", chest: "98 - 102 cm", waist: "74 - 78 cm", length: "68 cm" },
    { size: "L", chest: "104 - 108 cm", waist: "80 - 84 cm", length: "70 cm" },
    { size: "XL", chest: "110 - 114 cm", waist: "86 - 90 cm", length: "72 cm" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div
        className={`max-w-lg w-full rounded-3xl p-6 shadow-2xl border ${
          darkMode
            ? "bg-stone-900 border-stone-800 text-stone-100"
            : "bg-white border-stone-200 text-stone-900"
        }`}
      >
        <div className="flex items-center justify-between pb-4 border-b border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-700/15 text-amber-700 dark:text-amber-400 flex items-center justify-center">
              <Ruler className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-editorial text-xl font-bold">
                Panduan Ukuran
              </h3>
              <p className="text-xs opacity-65">Toleransi jahitan ± 1–2 cm</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-stone-200 dark:hover:bg-stone-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="my-5 overflow-hidden rounded-2xl border border-stone-200 dark:border-stone-800">
          <table className="w-full text-left text-xs">
            <thead
              className={
                darkMode
                  ? "bg-stone-800 text-stone-200"
                  : "bg-[#FAF7F2] text-stone-800"
              }
            >
              <tr>
                <th className="py-3 px-4 font-bold">Ukuran</th>
                <th className="py-3 px-4 font-bold">Lingkar Dada</th>
                <th className="py-3 px-4 font-bold">Lingkar Pinggang</th>
                <th className="py-3 px-4 font-bold">Panjang</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
              {sizeData.map((row) => (
                <tr key={row.size}>
                  <td className="py-3 px-4 font-extrabold text-amber-700 dark:text-amber-500">
                    {row.size}
                  </td>
                  <td className="py-3 px-4">{row.chest}</td>
                  <td className="py-3 px-4">{row.waist}</td>
                  <td className="py-3 px-4">{row.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div
          className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
            darkMode
              ? "bg-stone-800/70 text-stone-300"
              : "bg-amber-50 text-amber-950"
          }`}
        >
          <strong>Tips Memilih Ukuran:</strong> Untuk potongan{" "}
          <em>Oversized</em>, pilih ukuran normal Anda agar jatuhnya tetap
          santai. Jika ragu, konsultasikan tinggi &amp; berat badan via WhatsApp
          sebelum checkout.
        </div>
      </div>
    </div>
  );
}
