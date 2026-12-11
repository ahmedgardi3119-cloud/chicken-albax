"use client";

import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import type { SiteContent } from "@/lib/content-schema";
import { addBtn, card, iconBtn, input, type Upd } from "./ui";

function move<T>(arr: T[], i: number, dir: -1 | 1) {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return;
  [arr[i], arr[j]] = [arr[j], arr[i]];
}

export default function AdminReviews({ draft, upd }: { draft: SiteContent; upd: Upd }) {
  return (
    <section className="space-y-3">
      <p className="text-xs text-white/50">
        These customer reviews appear in the "Loved by Mumbra" section on the home page. Only add real reviews.
      </p>
      {draft.reviews.map((r, i) => (
        <div key={i} className={`${card} space-y-2`}>
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wide text-white/50">Review {i + 1}</span>
            <div className="flex gap-1">
              <button type="button" className={iconBtn} disabled={i === 0} aria-label="Up"
                onClick={() => upd((d) => move(d.reviews, i, -1))}><ChevronUp size={16} /></button>
              <button type="button" className={iconBtn} disabled={i === draft.reviews.length - 1} aria-label="Down"
                onClick={() => upd((d) => move(d.reviews, i, 1))}><ChevronDown size={16} /></button>
              <button type="button" className={iconBtn} aria-label="Delete"
                onClick={() => upd((d) => { d.reviews.splice(i, 1); })}><Trash2 size={16} /></button>
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <label className="text-xs text-white/60 sm:col-span-2">Customer name
              <input className={input} maxLength={40} value={r.name}
                onChange={(e) => upd((d) => { d.reviews[i].name = e.target.value; })} />
            </label>
            <label className="text-xs text-white/60">Stars
              <select className={input} value={r.stars}
                onChange={(e) => upd((d) => { d.reviews[i].stars = Number(e.target.value); })}>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
          </div>
          <label className="block text-xs text-white/60">Review
            <textarea className={input} rows={3} maxLength={300} value={r.text}
              onChange={(e) => upd((d) => { d.reviews[i].text = e.target.value; })} />
          </label>
        </div>
      ))}
      <button type="button" className={addBtn} disabled={draft.reviews.length >= 20}
        onClick={() => upd((d) => { d.reviews.push({ name: "", text: "", stars: 5 }); })}>
        <Plus size={16} /> Add review
      </button>
    </section>
  );
}
