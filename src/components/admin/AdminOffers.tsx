"use client";

import { Plus, Trash2 } from "lucide-react";
import type { SiteContent } from "@/lib/content-schema";
import { addBtn, card, iconBtn, input, num, val, type Upd } from "./ui";

export default function AdminOffers({ draft, upd }: { draft: SiteContent; upd: Upd }) {
  const b = draft.banner;
  return (
    <section className="space-y-6">
      <div className={`${card} space-y-3`}>
        <h2 className="font-display text-2xl uppercase tracking-wide text-brand-yellow">
          Offer / festival banner
        </h2>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={b.enabled}
            onChange={(e) => upd((d) => { d.banner.enabled = e.target.checked; })} />
          Show the banner on the site
        </label>
        <label className="block text-xs text-white/60">Banner text
          <input className={input} maxLength={140} value={b.text} placeholder="e.g. Eid Special: Family Meal with 10% off!"
            onChange={(e) => upd((d) => { d.banner.text = e.target.value; })} />
        </label>
        <label className="block text-xs text-white/60">Where the banner links to (optional)
          <input className={input} maxLength={200} value={b.link} placeholder="/menu ya https://..."
            onChange={(e) => upd((d) => { d.banner.link = e.target.value; })} />
        </label>
      </div>

      <div className="space-y-3">
        <h2 className="font-display text-2xl uppercase tracking-wide text-brand-yellow">
          Coupon codes
        </h2>
        <p className="text-xs text-white/50">
          Customers enter the code in their cart. Percent or flat ₹ discount, with a minimum order.
        </p>
        {draft.coupons.map((c, i) => (
          <div key={i} className={`${card} space-y-2`}>
            <div className="flex items-center gap-2">
              <input className={input} maxLength={15} placeholder="CODE" value={c.code}
                onChange={(e) => upd((d) => { d.coupons[i].code = e.target.value.toUpperCase(); })} />
              <button type="button" className={iconBtn} aria-label="Delete coupon"
                onClick={() => upd((d) => { d.coupons.splice(i, 1); })}>
                <Trash2 size={16} />
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <label className="text-xs text-white/60">Type
                <select className={input} value={c.kind}
                  onChange={(e) => upd((d) => { d.coupons[i].kind = e.target.value === "flat" ? "flat" : "percent"; })}>
                  <option value="percent">Percent (%)</option>
                  <option value="flat">Flat (₹)</option>
                </select>
              </label>
              <label className="text-xs text-white/60">Value
                <input className={input} type="number" inputMode="decimal" min={0} value={val(c.value)}
                  onChange={(e) => upd((d) => { d.coupons[i].value = num(e.target.value); })} />
              </label>
              <label className="text-xs text-white/60">Minimum order (₹)
                <input className={input} type="number" inputMode="decimal" min={0} value={val(c.minOrder)}
                  onChange={(e) => upd((d) => { d.coupons[i].minOrder = num(e.target.value); })} />
              </label>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={c.active}
                onChange={(e) => upd((d) => { d.coupons[i].active = e.target.checked; })} />
              Active
            </label>
          </div>
        ))}
        <button type="button" className={addBtn} disabled={draft.coupons.length >= 20}
          onClick={() => upd((d) => { d.coupons.push({ code: "", kind: "percent", value: 10, minOrder: 0, active: true }); })}>
          <Plus size={16} /> Add coupon
        </button>
      </div>
    </section>
  );
}
