"use client";

import { useState } from "react";
import type { SiteContent } from "@/lib/content-schema";
import PasswordForm from "./PasswordForm";
import { card, input, num, val, type Upd } from "./ui";

export default function AdminSettings({ draft, upd }: { draft: SiteContent; upd: Upd }) {
  const s = draft.settings;
  const [areas, setAreas] = useState(s.deliveryAreas.join(", "));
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
          <label className="text-xs text-white/60">Delivery text
            <input className={input} value={s.deliveryText} maxLength={60}
              onChange={(e) => set("deliveryText", e.target.value)} />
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
          Delivery areas
        </h2>
        <label className="block text-xs text-white/60">Areas (separate with commas)
          <textarea className={input} rows={2} value={areas} placeholder="Mumbra, Kausa, Amrut Nagar"
            onChange={(e) => {
              setAreas(e.target.value);
              const list = e.target.value.split(/[,\n]/).map((x) => x.trim()).filter(Boolean).slice(0, 30);
              upd((d) => { d.settings.deliveryAreas = list; });
            }} />
        </label>
        <p className="text-xs text-white/40">
          If a customer's address is not in these areas, they see a gentle note. The order can still be sent. Leave empty to turn the check off.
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
