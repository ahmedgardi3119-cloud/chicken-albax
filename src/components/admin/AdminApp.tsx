"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Ban,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  Plus,
  Quote,
  ReceiptText,
  Save,
  Settings as SettingsIcon,
  Sparkles,
  Tag,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import type { OrderStats, StoredOrder } from "@/lib/order-stats";
import AdminDashboard from "./AdminDashboard";
import AdminSoldOut from "./AdminSoldOut";
import type { MenuCategory, MenuGroup, MenuItem } from "@/data/menu";
import type { HighlightData, SiteContent } from "@/lib/content-schema";
import AdminOffers from "./AdminOffers";
import AdminOrders from "./AdminOrders";
import AdminReviews from "./AdminReviews";
import AdminSettings from "./AdminSettings";
import PhotoPicker from "./PhotoPicker";

type Tab = "dashboard" | "orders" | "soldout" | "menu" | "highlights" | "offers" | "reviews" | "settings";

const NAV: { group: string; items: { id: Tab; label: string; icon: typeof Ban }[] }[] = [
  {
    group: "Overview",
    items: [
      { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { id: "orders", label: "Orders", icon: ReceiptText },
    ],
  },
  {
    group: "Content",
    items: [
      { id: "soldout", label: "Sold out", icon: Ban },
      { id: "menu", label: "Menu", icon: UtensilsCrossed },
      { id: "highlights", label: "Highlights", icon: Sparkles },
      { id: "offers", label: "Offers & coupons", icon: Tag },
      { id: "reviews", label: "Reviews", icon: Quote },
    ],
  },
  { group: "Site", items: [{ id: "settings", label: "Settings", icon: SettingsIcon }] },
];

const input =
  "w-full rounded-lg bg-white/10 px-3 py-2 text-sm text-white outline-none ring-1 ring-white/10 focus:ring-brand-yellow";
const card = "rounded-xl bg-white/5 p-3 ring-1 ring-white/10";
const iconBtn =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 disabled:opacity-30";

function move<T>(arr: T[], i: number, dir: -1 | 1) {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return;
  [arr[i], arr[j]] = [arr[j], arr[i]];
}

export default function AdminApp({
  initial,
  initialSaved,
}: {
  initial: SiteContent;
  initialSaved: boolean;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<SiteContent>(initial);
  const [dirty, setDirty] = useState(false);
  const [tab, setTab] = useState<Tab>("dashboard");
  const [navOpen, setNavOpen] = useState(false);
  const [stats, setStats] = useState<OrderStats | null>(null);
  const [statsErr, setStatsErr] = useState("");
  const [statsBusy, setStatsBusy] = useState(false);
  const [ci, setCi] = useState(0);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [saved, setSaved] = useState(initialSaved);

  async function loadOrders() {
    setStatsBusy(true);
    setStatsErr("");
    try {
      const res = await fetch("/api/admin/orders", { cache: "no-store" });
      const data: (OrderStats & { error?: string }) | { error?: string } = await res.json().catch(() => ({}));
      if (res.ok && "orders" in data) setStats(data);
      else setStatsErr(("error" in data && data.error) || "Could not load orders.");
    } catch {
      setStatsErr("Network problem.");
    } finally {
      setStatsBusy(false);
    }
  }

  async function removeOrder(o: StoredOrder) {
    if (!window.confirm(`Remove order #${o.id} (${o.name}) from the list?`)) return;
    const res = await fetch("/api/admin/orders", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: o.path }),
    }).catch(() => null);
    if (res?.ok) void loadOrders();
    else setStatsErr("Could not delete.");
  }

  useEffect(() => {
    void loadOrders();
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  function upd(fn: (d: SiteContent) => void) {
    setDraft((prev) => {
      const next = JSON.parse(JSON.stringify(prev)) as SiteContent;
      fn(next);
      return next;
    });
    setDirty(true);
    setMsg(null);
  }

  async function call(url: string, init: RequestInit): Promise<boolean> {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(url, init);
      const data: { error?: string; content?: SiteContent } = await res
        .json()
        .catch(() => ({}));
      if (res.status === 401) {
        router.refresh();
        return false;
      }
      if (!res.ok || !data.content) {
        setMsg({ ok: false, text: data.error ?? "Something went wrong." });
        return false;
      }
      setDraft(data.content);
      setDirty(false);
      setSaved(true);
      setCi((i) => Math.min(i, data.content!.menu.length - 1));
      return true;
    } catch {
      setMsg({ ok: false, text: "Network problem. Please try again." });
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    const ok = await call("/api/admin/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    if (ok) setMsg({ ok: true, text: "Saved. Your changes are live on the site." });
  }

  async function reset() {
    if (!window.confirm("The whole menu and highlights will go back to the originals. Are you sure?")) return;
    const ok = await call("/api/admin/reset", { method: "POST" });
    if (ok) setMsg({ ok: true, text: "Original menu restored." });
  }

  async function logout() {
    if (dirty && !window.confirm("You have unsaved changes. Log out anyway?")) return;
    setDirty(false);
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => undefined);
    router.refresh();
  }

  const cat: MenuCategory | undefined = draft.menu[ci];

  function pick(t: Tab) {
    setTab(t);
    setNavOpen(false);
    window.scrollTo({ top: 0 });
  }

  const nav = (
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Admin sections">
      {NAV.map((g) => (
        <div key={g.group}>
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-white/40">{g.group}</p>
          <ul className="space-y-1">
            {g.items.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => pick(id)}
                  aria-current={tab === id ? "page" : undefined}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                    tab === id ? "bg-brand-yellow text-brand-charcoal" : "text-white/80 hover:bg-white/10"
                  }`}
                >
                  <Icon size={18} /> {label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  const sideFoot = (
    <div className="space-y-1 border-t border-white/10 p-3">
      <a href="/menu" target="_blank" rel="noreferrer"
        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/70 hover:bg-white/10">
        <ExternalLink size={16} /> View site
      </a>
      <button type="button" onClick={logout}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/70 hover:bg-white/10">
        <LogOut size={16} /> Log out
      </button>
    </div>
  );

  const title = NAV.flatMap((g) => g.items).find((i) => i.id === tab)?.label ?? "Admin";

  return (
    <main className="min-h-screen bg-brand-charcoal pb-28 text-white">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-white/10 bg-black/30 md:flex">
        <div className="border-b border-white/10 px-5 py-4">
          <p className="font-display text-2xl uppercase tracking-wide text-brand-yellow">Chicken Albax</p>
          <p className="text-xs text-white/50">Admin panel</p>
        </div>
        {nav}
        {sideFoot}
      </aside>

      {navOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setNavOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col bg-brand-charcoal shadow-card">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <p className="font-display text-2xl uppercase tracking-wide text-brand-yellow">Admin</p>
              <button type="button" onClick={() => setNavOpen(false)} className={iconBtn} aria-label="Close menu">
                <X size={16} />
              </button>
            </div>
            {nav}
            {sideFoot}
          </aside>
        </div>
      )}

      <div className="md:pl-60">
        <header className="sticky top-0 z-20 border-b border-white/10 bg-brand-charcoal/95 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
            <button type="button" onClick={() => setNavOpen(true)} className={`${iconBtn} md:hidden`} aria-label="Open menu">
              <MenuIcon size={18} />
            </button>
            <h1 className="font-display text-2xl uppercase tracking-wide text-brand-yellow">{title}</h1>
          </div>
        </header>

      <div className="mx-auto max-w-5xl space-y-4 px-4 pt-4">
        {!saved && (
          <p className="rounded-lg bg-white/5 p-3 text-xs text-white/60">
            The site is showing the original menu. Your edits go live as soon as you press Save for the first time.
          </p>
        )}

        {tab === "dashboard" && <AdminDashboard draft={draft} stats={stats} err={statsErr} go={pick} />}
        {tab === "soldout" && <AdminSoldOut draft={draft} upd={upd} />}

        {tab === "highlights" && (
          <section className="space-y-3">
            {draft.highlights.map((h: HighlightData, i) => (
              <div key={i} className={card}>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wide text-white/50">
                    Card {i + 1}
                  </span>
                  <div className="flex gap-1">
                    <button type="button" className={iconBtn} disabled={i === 0}
                      onClick={() => upd((d) => move(d.highlights, i, -1))} aria-label="Up">
                      <ChevronUp size={16} />
                    </button>
                    <button type="button" className={iconBtn} disabled={i === draft.highlights.length - 1}
                      onClick={() => upd((d) => move(d.highlights, i, 1))} aria-label="Down">
                      <ChevronDown size={16} />
                    </button>
                    <button type="button" className={iconBtn} aria-label="Delete"
                      onClick={() => window.confirm(`"${h.name}" hata dein?`) && upd((d) => { d.highlights.splice(i, 1); })}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <label className="text-xs text-white/60">Dish name
                    <input className={input} value={h.name} maxLength={60}
                      onChange={(e) => upd((d) => { d.highlights[i].name = e.target.value; })} />
                  </label>
                  <label className="text-xs text-white/60">From price (₹)
                    <input className={input} type="number" inputMode="decimal" min={0} value={Number.isFinite(h.from) ? h.from : ""}
                      onChange={(e) => upd((d) => { d.highlights[i].from = e.target.value === "" ? NaN : Number(e.target.value); })} />
                  </label>
                  <label className="text-xs text-white/60 sm:col-span-2">Description
                    <textarea className={input} rows={2} maxLength={300} value={h.desc}
                      onChange={(e) => upd((d) => { d.highlights[i].desc = e.target.value; })} />
                  </label>
                  <label className="text-xs text-white/60">Badge (optional)
                    <input className={input} value={h.tag ?? ""} maxLength={20} placeholder="e.g. Special"
                      onChange={(e) => upd((d) => { d.highlights[i].tag = e.target.value; })} />
                  </label>
                  <label className="text-xs text-white/60">Opens menu tab
                    <select className={input} value={h.category}
                      onChange={(e) => upd((d) => { d.highlights[i].category = e.target.value; })}>
                      {draft.menu.filter((c) => c.id).map((c) => (
                        <option key={c.id} value={c.id}>{c.label}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs text-white/60 sm:col-span-2">Card photo
                    <PhotoPicker value={h.photo} onChange={(v) => upd((d) => { d.highlights[i].photo = v; })} />
                  </label>
                </div>
              </div>
            ))}
            <button type="button"
              className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/20"
              disabled={draft.highlights.length >= 20 || !draft.menu.some((c) => c.id)}
              onClick={() => upd((d) => {
                d.highlights.push({ name: "New dish", desc: "", from: 0, category: d.menu.find((c) => c.id)?.id ?? "" });
              })}>
              <Plus size={16} /> Add highlight
            </button>
          </section>
        )}

        {tab === "menu" && (
          <section className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {draft.menu.map((c, i) => (
                <button key={i} type="button" onClick={() => setCi(i)}
                  className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
                    i === ci ? "bg-brand-yellow text-brand-charcoal" : "bg-white/10"
                  }`}>
                  {c.label || "(no name)"}
                </button>
              ))}
              <button type="button"
                className="inline-flex items-center gap-1 rounded-full border border-dashed border-white/30 px-3 py-1.5 text-sm"
                disabled={draft.menu.length >= 40}
                onClick={() => {
                  upd((d) => {
                    d.menu.push({ id: "", label: "New tab", emoji: "🍽️", groups: [{ items: [] }] });
                  });
                  setCi(draft.menu.length);
                }}>
                <Plus size={14} /> Tab
              </button>
            </div>

            {cat && (
              <>
                <div className={card}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wide text-white/50">Tab settings</span>
                    <div className="flex gap-1">
                      <button type="button" className={iconBtn} disabled={ci === 0} aria-label="Move tab left"
                        onClick={() => { upd((d) => move(d.menu, ci, -1)); setCi(ci - 1); }}>
                        <ChevronUp size={16} />
                      </button>
                      <button type="button" className={iconBtn} disabled={ci === draft.menu.length - 1} aria-label="Move tab right"
                        onClick={() => { upd((d) => move(d.menu, ci, 1)); setCi(ci + 1); }}>
                        <ChevronDown size={16} />
                      </button>
                      <button type="button" className={iconBtn} disabled={draft.menu.length <= 1} aria-label="Delete tab"
                        onClick={() => {
                          if (!window.confirm(`Poora "${cat.label}" tab hata dein?`)) return;
                          upd((d) => { d.menu.splice(ci, 1); });
                          setCi(Math.max(0, ci - 1));
                        }}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <label className="text-xs text-white/60">Tab name
                      <input className={input} value={cat.label} maxLength={30}
                        onChange={(e) => upd((d) => { d.menu[ci].label = e.target.value; })} />
                    </label>
                    <label className="text-xs text-white/60">Emoji
                      <input className={input} value={cat.emoji} maxLength={12}
                        onChange={(e) => upd((d) => { d.menu[ci].emoji = e.target.value; })} />
                    </label>
                    <label className="text-xs text-white/60">Page background photo
                      <PhotoPicker value={cat.photo} onChange={(v) => upd((d) => { d.menu[ci].photo = v; })} />
                    </label>
                    <label className="flex items-end gap-2 pb-2 text-xs text-white/60">
                      <input type="checkbox" checked={!!cat.hideDiet}
                        onChange={(e) => upd((d) => { d.menu[ci].hideDiet = e.target.checked; })} />
                      Hide the veg / non-veg dot
                    </label>
                    <label className="text-xs text-white/60 sm:col-span-2">Footnote (optional)
                      <textarea className={input} rows={2} maxLength={400} value={cat.footnote ?? ""}
                        onChange={(e) => upd((d) => { d.menu[ci].footnote = e.target.value; })} />
                    </label>
                  </div>
                </div>

                {cat.groups.map((g: MenuGroup, gi) => (
                  <div key={gi} className="space-y-3 rounded-2xl bg-white/[0.03] p-3 ring-1 ring-white/10">
                    <div className="flex items-center gap-2">
                      <input className={input} placeholder="Section title (optional)" value={g.title ?? ""} maxLength={60}
                        onChange={(e) => upd((d) => { d.menu[ci].groups[gi].title = e.target.value; })} />
                      <button type="button" className={iconBtn} disabled={cat.groups.length <= 1} aria-label="Delete section"
                        onClick={() => window.confirm("Ye poora section hata dein?") && upd((d) => { d.menu[ci].groups.splice(gi, 1); })}>
                        <Trash2 size={16} />
                      </button>
                    </div>

                    {g.items.map((it: MenuItem, ii) => (
                      <div key={ii} className={card}>
                        <div className="flex items-center gap-2">
                          <input className={input} placeholder="Item name" value={it.name} maxLength={80}
                            onChange={(e) => upd((d) => { d.menu[ci].groups[gi].items[ii].name = e.target.value; })} />
                          <button type="button" className={iconBtn} disabled={ii === 0} aria-label="Up"
                            onClick={() => upd((d) => move(d.menu[ci].groups[gi].items, ii, -1))}>
                            <ChevronUp size={16} />
                          </button>
                          <button type="button" className={iconBtn} disabled={ii === g.items.length - 1} aria-label="Down"
                            onClick={() => upd((d) => move(d.menu[ci].groups[gi].items, ii, 1))}>
                            <ChevronDown size={16} />
                          </button>
                          <button type="button" className={iconBtn} aria-label="Delete item"
                            onClick={() => window.confirm(`"${it.name}" hata dein?`) && upd((d) => { d.menu[ci].groups[gi].items.splice(ii, 1); })}>
                            <Trash2 size={16} />
                          </button>
                        </div>

                        <div className="mt-2 space-y-2">
                          {it.prices.map((pr, pi) => (
                            <div key={pi} className="flex items-center gap-2">
                              <input className={input} placeholder="Size (S / M / Veg ... optional)" value={pr.label ?? ""} maxLength={20}
                                onChange={(e) => upd((d) => { d.menu[ci].groups[gi].items[ii].prices[pi].label = e.target.value; })} />
                              <div className="relative w-28 shrink-0">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-white/50">₹</span>
                                <input className={`${input} pl-7`} type="number" inputMode="decimal" min={0}
                                  value={Number.isFinite(pr.amount) ? pr.amount : ""}
                                  onChange={(e) => upd((d) => { d.menu[ci].groups[gi].items[ii].prices[pi].amount = e.target.value === "" ? NaN : Number(e.target.value); })} />
                              </div>
                              <button type="button" className={iconBtn} disabled={it.prices.length <= 1} aria-label="Delete price"
                                onClick={() => upd((d) => { d.menu[ci].groups[gi].items[ii].prices.splice(pi, 1); })}>
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ))}
                          <button type="button" className="text-xs font-semibold text-brand-yellow disabled:opacity-40"
                            disabled={it.prices.length >= 8}
                            onClick={() => upd((d) => { d.menu[ci].groups[gi].items[ii].prices.push({ amount: 0 }); })}>
                            + Add size / price
                          </button>
                        </div>

                        <div className="mt-2 grid gap-2 sm:grid-cols-2">
                          <label className="text-xs text-white/60">Type
                            <select className={input}
                              value={it.veg === true ? "veg" : it.veg === false ? "non" : ""}
                              onChange={(e) => upd((d) => {
                                const t = d.menu[ci].groups[gi].items[ii];
                                if (e.target.value === "veg") t.veg = true;
                                else if (e.target.value === "non") t.veg = false;
                                else delete t.veg;
                              })}>
                              <option value="">Not marked</option>
                              <option value="veg">Veg</option>
                              <option value="non">Non-veg</option>
                            </select>
                          </label>
                          <label className="text-xs text-white/60">Note (optional)
                            <input className={input} value={it.note ?? ""} maxLength={400}
                              onChange={(e) => upd((d) => { d.menu[ci].groups[gi].items[ii].note = e.target.value; })} />
                          </label>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-4 text-xs text-white/70">
                          {([["isNew", "New"], ["best", "Best seller"], ["recommended", "Recommended"], ["soldOut", "Sold out"]] as const).map(([k, l]) => (
                            <label key={k} className="flex items-center gap-1.5">
                              <input type="checkbox" checked={!!it[k]}
                                onChange={(e) => upd((d) => {
                                  const t = d.menu[ci].groups[gi].items[ii];
                                  if (e.target.checked) t[k] = true;
                                  else delete t[k];
                                })} />
                              {l}
                            </label>
                          ))}
                        </div>
                        <div className="mt-3 text-xs text-white/60">
                          Dish photo (optional)
                          <PhotoPicker value={it.photo} onChange={(v) => upd((d) => { d.menu[ci].groups[gi].items[ii].photo = v; })} />
                        </div>
                      </div>
                    ))}

                    <button type="button"
                      className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/20 disabled:opacity-40"
                      disabled={g.items.length >= 150}
                      onClick={() => upd((d) => { d.menu[ci].groups[gi].items.push({ name: "New item", prices: [{ amount: 0 }] }); })}>
                      <Plus size={16} /> Add item
                    </button>
                  </div>
                ))}

                <button type="button"
                  className="inline-flex items-center gap-2 rounded-full border border-dashed border-white/30 px-4 py-2 text-sm"
                  disabled={cat.groups.length >= 20}
                  onClick={() => upd((d) => { d.menu[ci].groups.push({ title: "New section", items: [] }); })}>
                  <Plus size={16} /> Add section
                </button>
              </>
            )}
          </section>
        )}

        {tab === "offers" && <AdminOffers draft={draft} upd={upd} />}
        {tab === "orders" && (
          <AdminOrders stats={stats} err={statsErr} busy={statsBusy} reload={() => void loadOrders()} remove={(o) => void removeOrder(o)} />
        )}
        {tab === "reviews" && <AdminReviews draft={draft} upd={upd} />}
        {tab === "settings" && <AdminSettings draft={draft} upd={upd} />}

        {tab === "settings" && (
          <div className="pt-6">
            <button type="button" onClick={reset} disabled={busy}
              className="text-xs text-white/40 underline hover:text-white/70">
              Reset everything to the original menu
            </button>
          </div>
        )}
      </div>

      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-brand-charcoal/95 backdrop-blur md:left-60">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <p className={`text-sm ${msg ? (msg.ok ? "text-green-300" : "text-red-300") : "text-white/50"}`}>
            {msg ? msg.text : dirty ? "Unsaved changes" : "All saved"}
          </p>
          <button type="button" onClick={save} disabled={busy || !dirty}
            className="inline-flex items-center gap-2 rounded-full bg-brand-yellow px-6 py-2.5 font-bold text-brand-charcoal disabled:opacity-40">
            <Save size={16} /> {busy ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </main>
  );
}
