"use client";

import type { SiteContent } from "@/lib/content-schema";
import PasswordForm from "./PasswordForm";
import { Plus, Trash2 } from "lucide-react";
import { addBtn, card, iconBtn, input, num, val, type Upd } from "./ui";

export default function AdminSettings({ draft, upd }: { draft: SiteContent; upd: Upd }) {
  const s = draft.settings;
  const set = <K extends keyof SiteContent["settings"]>(k: K, v: SiteContent["settings"][K]) =>
    upd((d) => { d.settings[k] = v; });

  return (
    <section className="space-y-6">
      <div className={`${card} space-y-3`}>
        <h2 className="font-display text-2xl uppercase tracking-wide text-brand-yellow">
          Business details
        </h2>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="text-xs text-white/60">Phone (as shown on the site)
            <input className={input} value={s.phoneDisplay} maxLength={30}
              onChange={(e) => set("phoneDisplay", e.target.value)} />
          </label>
          <label className="text-xs text-white/60">Phone (for the call button, with +91)
            <input className={input} value={s.phoneTel} maxLength={20} placeholder="+919987016877"
              onChange={(e) => set("phoneTel", e.target.value)} />
          </label>
          <label className="text-xs text-white/60">WhatsApp number (with 91, no +)
            <input className={input} value={s.whatsappNumber} maxLength={20} placeholder="919987016877"
              onChange={(e) => set("whatsappNumber", e.target.value)} />
          </label>
          <label className="text-xs text-white/60">Opening hours (text shown on the site)
            <input className={input} value={s.hours} maxLength={40} placeholder="4:00 PM – 12:00 AM"
              onChange={(e) => set("hours", e.target.value)} />
          </label>
          <label className="text-xs text-white/60">Din
            <input className={input} value={s.days} maxLength={40} placeholder="Monday to Sunday"
              onChange={(e) => set("days", e.target.value)} />
          </label>
          <label className="text-xs text-white/60">Opening hour (0-23, 4 PM = 16)
            <input className={input} type="number" min={0} max={23} value={val(s.openHour)}
              onChange={(e) => set("openHour", num(e.target.value))} />
          </label>
          <label className="text-xs text-white/60">Closing hour (1-24, 12 AM = 24)
            <input className={input} type="number" min={1} max={24} value={val(s.closeHour)}
              onChange={(e) => set("closeHour", num(e.target.value))} />
          </label>
        </div>
        <p className="text-xs text-white/40">
          The &quot;Open / Closed&quot; badge runs on these two hour numbers (India time).
        </p>
      </div>

      <div className={`${card} space-y-3`}>
        <h2 className="font-display text-2xl uppercase tracking-wide text-brand-yellow">
          Delivery zones
        </h2>
        <p className="text-xs text-white/50">
          Delivery is free in every zone. Each zone has a minimum order. Orders below it are not accepted for that distance. The customer picks their distance in the cart. Beyond the last zone there is no delivery. A minimum of 0 means any order is accepted.
        </p>
        <ul className="space-y-2">
          {s.deliveryZones.map((z, i) => (
            <li key={i} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
              <label className="text-xs text-white/60">
                {i === 0 ? "Up to (km)" : `Up to (km), after ${s.deliveryZones[i - 1].km} km`}
                <input className={input} type="number" inputMode="decimal" min={0.5} max={50} step={0.5}
                  value={val(z.km)}
                  onChange={(e) => upd((d) => { d.settings.deliveryZones[i].km = num(e.target.value); })} />
              </label>
              <label className="text-xs text-white/60">Minimum order (₹)
                <input className={input} type="number" inputMode="numeric" min={0} step={1}
                  value={val(z.minOrder)}
                  onChange={(e) => upd((d) => { d.settings.deliveryZones[i].minOrder = num(e.target.value); })} />
              </label>
              <button type="button" className={iconBtn} aria-label="Delete zone" disabled={s.deliveryZones.length <= 1}
                onClick={() => upd((d) => { d.settings.deliveryZones.splice(i, 1); })}>
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className={addBtn} disabled={s.deliveryZones.length >= 6}
          onClick={() => upd((d) => {
            const last = d.settings.deliveryZones[d.settings.deliveryZones.length - 1];
            d.settings.deliveryZones.push({ km: (last ? last.km : 0) + 2, minOrder: last ? last.minOrder : 0 });
          })}>
          <Plus size={16} /> Add zone
        </button>

        <div className="grid gap-2 border-t border-white/10 pt-3 sm:grid-cols-2">
          <label className="text-xs text-white/60">Shop latitude (optional)
            <input className={input} type="number" inputMode="decimal" step="any" value={s.shopLat ?? ""}
              placeholder="e.g. 19.1700"
              onChange={(e) => upd((d) => { d.settings.shopLat = e.target.value === "" ? null : Number(e.target.value); })} />
          </label>
          <label className="text-xs text-white/60">Shop longitude (optional)
            <input className={input} type="number" inputMode="decimal" step="any" value={s.shopLng ?? ""}
              placeholder="e.g. 73.0200"
              onChange={(e) => upd((d) => { d.settings.shopLng = e.target.value === "" ? null : Number(e.target.value); })} />
          </label>
        </div>
        <p className="text-xs text-white/40">
          Fill both to show a &quot;Use my location&quot; button in the cart. It measures the straight-line distance from the shop. To get the numbers: open Google Maps, press and hold on the shop, then copy the two numbers shown at the top. Leave empty to keep only the manual distance choice.
        </p>
      </div>

      <div className={`${card} space-y-3`}>
        <h2 className="font-display text-2xl uppercase tracking-wide text-brand-yellow">
          UPI payment
        </h2>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="text-xs text-white/60">UPI ID
            <input className={input} value={s.upiId} maxLength={60} placeholder="name@okhdfcbank"
              onChange={(e) => set("upiId", e.target.value)} />
          </label>
          <label className="text-xs text-white/60">Name (shown on the payment)
            <input className={input} value={s.upiName} maxLength={40}
              onChange={(e) => set("upiName", e.target.value)} />
          </label>
        </div>
        <p className="text-xs text-white/40">
          Once a UPI ID is set, the cart shows a &quot;Pay with UPI&quot; button. If it is empty, the button is hidden.
        </p>
      </div>

      <PasswordForm />
    </section>
  );
}
