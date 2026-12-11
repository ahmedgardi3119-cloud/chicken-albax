"use client";

import { useEffect, useState } from "react";
import { History, RotateCcw } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { T, useT } from "@/context/LangContext";
import { readHistory, type PastOrder } from "@/lib/history";

function when(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(+d)
    ? ""
    : d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

export default function OrderHistory({ refreshKey }: { refreshKey: number }) {
  const { restore } = useCart();
  const t = useT();
  const [orders, setOrders] = useState<PastOrder[]>([]);
  const [note, setNote] = useState("");

  useEffect(() => {
    setOrders(readHistory());
  }, [refreshKey]);

  if (orders.length === 0) return null;

  function reorder(o: PastOrder) {
    const gone = restore(o.lines);
    setNote(
      gone > 0
        ? t(
            `${gone} item no longer on the menu or sold out; added the rest to your cart.`,
            `${gone} आइटम अब मेन्यू में नहीं है या खत्म है, बाकी कार्ट में जोड़ दिए।`
          )
        : t("Your last order is back in the cart.", "पिछला ऑर्डर कार्ट में जोड़ दिया।")
    );
  }

  const last = orders[0];
  return (
    <div className="space-y-2 rounded-xl bg-white/5 p-3">
      <button
        type="button"
        onClick={() => reorder(last)}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-yellow px-4 py-2 text-sm font-bold text-brand-charcoal"
      >
        <RotateCcw size={16} /> <T en="Reorder last order" hi="पिछला ऑर्डर दोबारा करें" /> · ₹{last.total}
      </button>
      {note && <p className="text-center text-xs text-white/70">{note}</p>}
      <details className="text-xs text-white/70">
        <summary className="flex cursor-pointer items-center justify-center gap-1.5">
          <History size={13} /> <T en="Past orders" hi="पिछले ऑर्डर" />
        </summary>
        <ul className="mt-2 space-y-2">
          {orders.map((o, i) => (
            <li key={`${o.at}-${i}`} className="flex items-center justify-between gap-2 rounded-lg bg-white/5 p-2">
              <span className="min-w-0">
                <span className="block text-white/50">{when(o.at)} · {o.mode === "pickup" ? t("Pickup", "पिकअप") : t("Delivery", "डिलीवरी")}</span>
                <span className="block truncate">
                  {o.lines.map((l) => `${l.qty}× ${l.name}`).join(", ")}
                </span>
              </span>
              <button
                type="button"
                onClick={() => reorder(o)}
                className="shrink-0 rounded-full bg-white/10 px-3 py-1 font-semibold hover:bg-white/20"
              >
                ₹{o.total} · <T en="Reorder" hi="दोबारा" />
              </button>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
