"use client";

import { useEffect, useState } from "react";
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { SITE } from "@/data/site";
import { useCart, type CartLine } from "@/context/CartContext";

function buildMessage(
  lines: CartLine[],
  total: number,
  name: string,
  address: string,
  note: string
): string {
  const rows = lines.map((l, i) => {
    const label = l.label ? ` (${l.label})` : "";
    return `${i + 1}. ${l.name}${label} x ${l.qty} = ₹${l.qty * l.price}`;
  });
  const parts = [
    `*New Order - ${SITE.name}*`,
    "",
    ...rows,
    "",
    `*Total: ₹${total}*`,
  ];
  const extra: string[] = [];
  if (name.trim()) extra.push(`Name: ${name.trim()}`);
  if (address.trim()) extra.push(`Address: ${address.trim()}`);
  if (note.trim()) extra.push(`Note: ${note.trim()}`);
  if (extra.length) parts.push("", ...extra);
  return parts.join("\n");
}

export default function CartBar() {
  const { lines, count, total, open, setOpen, inc, dec, remove, clear } =
    useCart();
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  const href =
    count > 0
      ? `${SITE.whatsapp}?text=${encodeURIComponent(
          buildMessage(lines, total, name, address, note)
        )}`
      : undefined;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Open cart, ${count} item${count === 1 ? "" : "s"}`}
        className="fixed bottom-20 right-4 z-40 flex items-center gap-2 rounded-full bg-brand-yellow px-5 py-3 font-bold text-brand-charcoal shadow-card transition active:scale-95 sm:bottom-6"
      >
        <ShoppingBag size={20} />
        <span>Cart</span>
        {count > 0 && (
          <span className="rounded-full bg-brand-red px-2 py-0.5 text-xs font-bold text-white">
            {count} · ₹{total}
          </span>
        )}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[60]"
          role="dialog"
          aria-modal="true"
          aria-label="Your order"
        >
          <div
            className="absolute inset-0 bg-black/70"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[92vh] flex-col rounded-t-2xl bg-brand-charcoal shadow-card sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-[420px] sm:rounded-none">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <h2 className="font-display text-3xl uppercase tracking-wide text-brand-yellow">
                Your order
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close cart"
                className="rounded-md p-2 text-white hover:bg-white/10"
              >
                <X size={22} />
              </button>
            </div>

            {count === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-16 text-center">
                <ShoppingBag size={40} className="text-white/30" />
                <p className="text-white/70">Your cart is empty.</p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="btn btn-yellow"
                >
                  Browse menu
                </button>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-white/10 overflow-y-auto px-4">
                  {lines.map((l) => (
                    <li key={l.key} className="flex items-center gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold leading-snug">{l.name}</p>
                        <p className="text-xs text-white/60">
                          {l.label ? `${l.label} · ` : ""}₹{l.price} each
                        </p>
                      </div>
                      <div className="flex items-center gap-2 rounded-full bg-white/10 px-1 py-1">
                        <button
                          type="button"
                          onClick={() => dec(l.key)}
                          aria-label={`Remove one ${l.name}`}
                          className="rounded-full p-1.5 hover:bg-white/10"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="min-w-5 text-center text-sm font-bold">
                          {l.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => inc(l.key)}
                          aria-label={`Add one more ${l.name}`}
                          className="rounded-full p-1.5 hover:bg-white/10"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <p className="w-16 text-right font-bold text-brand-yellow">
                        ₹{l.qty * l.price}
                      </p>
                      <button
                        type="button"
                        onClick={() => remove(l.key)}
                        aria-label={`Delete ${l.name}`}
                        className="rounded-md p-1.5 text-white/50 hover:text-brand-red"
                      >
                        <Trash2 size={16} />
                      </button>
                    </li>
                  ))}
                </ul>

                <div className="space-y-3 border-t border-white/10 px-4 py-4">
                  <div className="grid gap-2">
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={60}
                      placeholder="Your name (optional)"
                      className="w-full rounded-lg bg-white/10 px-3 py-2 text-sm placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-brand-yellow"
                    />
                    <textarea
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      maxLength={200}
                      rows={2}
                      placeholder="Delivery address (optional)"
                      className="w-full resize-none rounded-lg bg-white/10 px-3 py-2 text-sm placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-brand-yellow"
                    />
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      maxLength={200}
                      placeholder="Note, e.g. extra spicy (optional)"
                      className="w-full rounded-lg bg-white/10 px-3 py-2 text-sm placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-brand-yellow"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-white/70">Total</span>
                    <span className="font-display text-3xl text-brand-yellow">
                      ₹{total}
                    </span>
                  </div>

                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn w-full bg-[#25D366] text-white shadow-card hover:brightness-95"
                  >
                    <MessageCircle size={18} /> Send order on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={clear}
                    className="w-full text-center text-xs text-white/50 hover:text-white"
                  >
                    Clear cart
                  </button>
                  <p className="text-center text-[11px] text-white/40">
                    Opens WhatsApp with your order. We confirm it there.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
