"use client";

import { useEffect, useState } from "react";
import { Bike, Check, LocateFixed, MessageCircle, Minus, Plus, ShoppingBag, Smartphone, Store, Tag, Trash2, X } from "lucide-react";
import { SITE } from "@/data/site";
import { useSettings } from "@/context/SiteContext";
import { useCart, type CartLine } from "@/context/CartContext";
import OrderHistory from "@/components/OrderHistory";
import { T, useT } from "@/context/LangContext";
import { readProfile, saveOrder, saveProfile } from "@/lib/history";
import { checkDelivery, haversineKm, zoneIndexFor, zoneLabel, zoneLabelHi } from "@/lib/delivery";

type Mode = "delivery" | "pickup";
type Pay = "cod" | "upi";
type Applied = { code: string; discount: number };

function buildMessage(
  lines: CartLine[],
  subtotal: number,
  applied: Applied | null,
  total: number,
  mode: Mode,
  pay: Pay,
  distance: string,
  name: string,
  address: string,
  phone: string,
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
  ];
  if (applied && applied.discount > 0) {
    parts.push(`Subtotal: ₹${subtotal}`, `Coupon ${applied.code}: -₹${applied.discount}`);
  }
  parts.push(`*Total: ₹${total}*`);
  const extra: string[] = [];
  extra.push(`Order type: ${mode === "pickup" ? "PICKUP (customer will collect)" : "DELIVERY"}`);
  if (mode === "delivery" && distance) extra.push(`Delivery distance: ${distance} (free delivery)`);
  extra.push(`Payment: ${pay === "upi" ? "UPI (screenshot will be sent here)" : mode === "pickup" ? "Pay at shop" : "Cash on delivery"}`);
  extra.push(`Name: ${name.trim()}`);
  extra.push(`Phone: ${phone}`);
  if (mode === "delivery") extra.push(`Address: ${address.trim()}`);
  if (note.trim()) extra.push(`Note: ${note.trim()}`);
  parts.push("", ...extra);
  return parts.join("\n");
}

/** Returns a clean 10-digit Indian mobile number, or null if invalid. */
function cleanPhone(raw: string): string | null {
  let d = raw.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

const FIELD =
  "w-full rounded-lg bg-white/10 px-3 py-2 text-sm placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-brand-yellow";

export default function CartBar() {
  const settings = useSettings();
  const t = useT();
  const { lines, count, total, open, setOpen, inc, dec, remove, clear } =
    useCart();
  const [mode, setMode] = useState<Mode>("delivery");
  const [pay, setPay] = useState<Pay>("cod");
  const [couponInput, setCouponInput] = useState("");
  const [applied, setApplied] = useState<Applied | null>(null);
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [couponBusy, setCouponBusy] = useState(false);
  const [historyKey, setHistoryKey] = useState(0);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const [zone, setZone] = useState<number | null>(null);
  const [geoMsg, setGeoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [geoBusy, setGeoBusy] = useState(false);

  const nameOk = name.trim().length > 0;
  const addressOk = mode === "pickup" || address.trim().length > 0;
  const phoneClean = cleanPhone(phone);
  const phoneOk = phoneClean !== null;
  const zones = settings.deliveryZones;
  const distanceCheck = mode === "delivery" && zone !== null ? checkDelivery(zones, zone, total) : null;
  const distanceOk = mode === "pickup" || (zone !== null && distanceCheck !== null && distanceCheck.ok);
  const formOk = nameOk && addressOk && phoneOk && distanceOk;

  const discount = applied ? Math.min(applied.discount, total) : 0;
  const payable = total - discount;
  const upiOn = settings.upiId.trim().length > 0;
  const payMode: Pay = upiOn ? pay : "cod";

  const canLocate = settings.shopLat !== null && settings.shopLng !== null;
  const maxKm = zones[zones.length - 1]?.km ?? 0;

  function locateMe() {
    if (settings.shopLat === null || settings.shopLng === null || !navigator.geolocation) {
      setGeoMsg({ ok: false, text: t("Location is not available. Please choose your distance below.", "लोकेशन उपलब्ध नहीं है। कृपया नीचे से दूरी चुनें।") });
      return;
    }
    const shopLat = settings.shopLat;
    const shopLng = settings.shopLng;
    setGeoBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoBusy(false);
        const km = haversineKm(shopLat, shopLng, pos.coords.latitude, pos.coords.longitude);
        const idx = zoneIndexFor(zones, km);
        const shown = km.toFixed(1);
        if (idx < 0) {
          setZone(null);
          setGeoMsg({
            ok: false,
            text: t(
              `You are about ${shown} km away. We deliver up to ${maxKm} km. You can choose Pickup instead.`,
              `आप लगभग ${shown} किमी दूर हैं। हम ${maxKm} किमी तक डिलीवरी करते हैं। आप पिकअप चुन सकते हैं।`
            ),
          });
        } else {
          setZone(idx);
          setGeoMsg({
            ok: true,
            text: t(`About ${shown} km from us (straight line). Distance set.`, `हमसे लगभग ${shown} किमी (सीधी दूरी)। दूरी चुन ली गई।`),
          });
        }
      },
      () => {
        setGeoBusy(false);
        setGeoMsg({ ok: false, text: t("Could not get your location. Please choose your distance below.", "आपकी लोकेशन नहीं मिली। कृपया नीचे से दूरी चुनें।") });
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  }

  // fill in name / phone / address saved from a previous order
  useEffect(() => {
    const p = readProfile();
    if (!p) return;
    setName((v) => v || p.name);
    setPhone((v) => v || p.phone);
    setAddress((v) => v || p.address);
  }, []);

  const cartSig = lines.map((l) => `${l.key}*${l.qty}`).join("|");

  async function checkCoupon(code: string, silent: boolean) {
    if (!code.trim()) return;
    if (!silent) setCouponBusy(true);
    try {
      const res = await fetch("/api/coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, items: lines.map((l) => ({ key: l.key, qty: l.qty })) }),
      });
      const data: { ok?: boolean; error?: string; code?: string; discount?: number } = await res
        .json()
        .catch(() => ({}));
      if (res.ok && data.ok && typeof data.discount === "number" && data.code) {
        setApplied({ code: data.code, discount: data.discount });
        setCouponMsg({ ok: true, text: t(`${data.code} applied: ₹${data.discount} off`, `${data.code} लग गया: ₹${data.discount} की छूट`) });
      } else {
        setApplied(null);
        setCouponMsg({ ok: false, text: data.error ?? "Coupon check nahi ho paya." });
      }
    } catch {
      setApplied(null);
      setCouponMsg({ ok: false, text: "Network problem. Dobara try karo." });
    } finally {
      setCouponBusy(false);
    }
  }

  // cart changed: re-check an applied coupon against the new total
  useEffect(() => {
    if (applied && lines.length > 0) void checkCoupon(applied.code, true);
    if (lines.length === 0) {
      setApplied(null);
      setCouponMsg(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartSig]);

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
    count > 0 && formOk
      ? `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
          buildMessage(lines, total, applied, payable, mode, payMode, zone !== null ? zoneLabel(zones, zone) : "", name, address, phoneClean ?? phone, note)
        )}`
      : undefined;

  const upiHref = upiOn
    ? `upi://pay?pa=${encodeURIComponent(settings.upiId.trim())}&pn=${encodeURIComponent(
        settings.upiName.trim() || SITE.name
      )}&am=${payable.toFixed(2)}&cu=INR&tn=${encodeURIComponent("Chicken Albax order")}`
    : undefined;

  function onSent() {
    // best-effort: record the order for the owner and keep it for "reorder"
    try {
      void fetch("/api/order", {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map((l) => ({ key: l.key, qty: l.qty })),
          coupon: applied?.code ?? "",
          mode,
          zone,
          payment: payMode,
          name: name.trim(),
          phone: phoneClean,
          address: address.trim(),
          note: note.trim(),
        }),
      }).catch(() => undefined);
    } catch {
      /* ordering by WhatsApp still works */
    }
    saveOrder({ at: new Date().toISOString(), mode, lines, total: payable });
    saveProfile({ name: name.trim(), phone: phoneClean ?? phone, address: address.trim() });
    setHistoryKey((k) => k + 1);
  }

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
          <span
            key={count}
            className="animate-bump rounded-full bg-brand-red px-2 py-0.5 text-xs font-bold text-white"
          >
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
                <T en="Your order" hi="आपका ऑर्डर" />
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
                <p className="text-white/70"><T en="Your cart is empty." hi="आपका कार्ट खाली है।" /></p>
                <div className="w-full max-w-sm">
                  <OrderHistory refreshKey={historyKey} />
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="btn btn-yellow"
                >
                  <T en="Browse menu" hi="मेन्यू देखें" />
                </button>
              </div>
            ) : (
              <>
                <ul className="min-h-[72px] flex-1 divide-y divide-white/10 overflow-y-auto px-4">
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

                <div className="max-h-[62vh] space-y-3 overflow-y-auto border-t border-white/10 px-4 py-4 sm:max-h-[70vh]">
                  <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Order type">
                    {([["delivery", "Delivery", Bike], ["pickup", "Pickup", Store]] as const).map(([m, label, Icon]) => (
                      <button
                        key={m}
                        type="button"
                        role="radio"
                        aria-checked={mode === m}
                        onClick={() => setMode(m)}
                        className={`flex items-center justify-center gap-2 rounded-full px-3 py-2 text-sm font-semibold ${
                          mode === m ? "bg-brand-yellow text-brand-charcoal" : "bg-white/10 text-white"
                        }`}
                      >
                        <Icon size={16} /> {t(label, label === "Delivery" ? "डिलीवरी" : "पिकअप")}
                      </button>
                    ))}
                  </div>
                  <div className="grid gap-2">
                    <div>
                      <input
                        id="order-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        maxLength={60}
                        required
                        autoComplete="name"
                        aria-invalid={tried && !nameOk}
                        placeholder={t("Your name *", "आपका नाम *")}
                        className={FIELD}
                      />
                      {tried && !nameOk && (
                        <p className="mt-1 text-xs text-red-400">{t("Please enter your name.", "कृपया नाम लिखें।")}</p>
                      )}
                    </div>
                    <div>
                      <input
                        id="order-phone"
                        type="tel"
                        inputMode="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        maxLength={16}
                        required
                        autoComplete="tel"
                        aria-invalid={tried && !phoneOk}
                        placeholder={t("Phone number * (10 digits)", "फ़ोन नंबर * (10 अंक)")}
                        className={FIELD}
                      />
                      {tried && !phoneOk && (
                        <p className="mt-1 text-xs text-red-400">
                          {t("Please enter a valid 10-digit mobile number.", "कृपया सही 10 अंकों का मोबाइल नंबर लिखें।")}
                        </p>
                      )}
                    </div>
                    {mode === "delivery" && (
                      <div id="order-distance" tabIndex={-1} className="space-y-2 rounded-xl bg-white/5 p-3 outline-none">
                        <p className="text-sm font-semibold">
                          <T en="How far are you from us?" hi="आप हमसे कितनी दूर हैं?" />
                        </p>
                        {canLocate && (
                          <button
                            type="button"
                            onClick={locateMe}
                            disabled={geoBusy}
                            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20 disabled:opacity-50"
                          >
                            <LocateFixed size={14} /> {geoBusy ? t("Finding...", "खोज रहे हैं...") : t("Use my location", "मेरी लोकेशन इस्तेमाल करें")}
                          </button>
                        )}
                        {geoMsg && <p className={`text-xs ${geoMsg.ok ? "text-green-400" : "text-brand-yellow"}`}>{geoMsg.text}</p>}
                        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Distance">
                          {zones.map((z, i) => (
                            <button
                              key={`${z.km}-${i}`}
                              type="button"
                              role="radio"
                              aria-checked={zone === i}
                              onClick={() => {
                                setZone(i);
                                setGeoMsg(null);
                              }}
                              className={`rounded-lg px-3 py-2 text-left text-sm ${
                                zone === i ? "bg-brand-yellow text-brand-charcoal" : "bg-white/10 text-white"
                              }`}
                            >
                              <span className="block font-semibold">{t(zoneLabel(zones, i), zoneLabelHi(zones, i))}</span>
                              <span className="block text-xs opacity-80">
                                {z.minOrder > 0
                                  ? t(`Free delivery, min ₹${z.minOrder}`, `फ्री डिलीवरी, कम से कम ₹${z.minOrder}`)
                                  : t("Free delivery", "फ्री डिलीवरी")}
                              </span>
                            </button>
                          ))}
                        </div>
                        <p className="text-[11px] text-white/50">
                          {t(`We deliver up to ${maxKm} km. Pick the closest match, or choose Pickup.`, `हम ${maxKm} किमी तक डिलीवरी करते हैं। सबसे पास की दूरी चुनें, या पिकअप चुनें।`)}
                        </p>
                        {tried && zone === null && (
                          <p className="text-xs text-red-400">{t("Please choose your distance.", "कृपया अपनी दूरी चुनें।")}</p>
                        )}
                        {distanceCheck && !distanceCheck.ok && (
                          <p className="rounded-lg bg-red-500/15 p-2 text-xs text-red-300">
                            {t(
                              `Delivery within ${zone !== null ? zoneLabel(zones, zone) : ""} needs an order of at least ₹${distanceCheck.minOrder}. Add ₹${distanceCheck.short} more, or choose Pickup.`,
                              `${zone !== null ? zoneLabelHi(zones, zone) : ""} की डिलीवरी के लिए कम से कम ₹${distanceCheck.minOrder} का ऑर्डर चाहिए। ₹${distanceCheck.short} और जोड़ें, या पिकअप चुनें।`
                            )}
                          </p>
                        )}
                      </div>
                    )}
                    {mode === "delivery" && (
                    <div>
                      <textarea
                        id="order-address"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        maxLength={200}
                        rows={2}
                        required
                        autoComplete="street-address"
                        aria-invalid={tried && !addressOk}
                        placeholder={t("Delivery address *", "डिलीवरी का पता *")}
                        className={`${FIELD} resize-none`}
                      />
                      {tried && !addressOk && (
                        <p className="mt-1 text-xs text-red-400">{t("Please enter your delivery address.", "कृपया डिलीवरी का पता लिखें।")}</p>
                      )}
                    </div>
                    )}
                    {mode === "pickup" && (
                      <p className="rounded-lg bg-white/5 p-2 text-xs text-white/70">
                        {t("Pickup: we will tell you on WhatsApp when the order is ready. Collect it from the shop.", "पिकअप: ऑर्डर तैयार होने पर हम WhatsApp पर बता देंगे। दुकान से ले जाना है।")}
                      </p>
                    )}
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      maxLength={200}
                      placeholder={t("Note, e.g. extra spicy (optional)", "नोट, जैसे ज़्यादा तीखा (वैकल्पिक)")}
                      className={FIELD}
                    />
                  </div>

                  <div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        maxLength={15}
                        autoCapitalize="characters"
                        placeholder={t("Coupon code", "कूपन कोड")}
                        aria-label={t("Coupon code", "कूपन कोड")}
                        className={FIELD}
                      />
                      <button
                        type="button"
                        disabled={couponBusy || !couponInput.trim()}
                        onClick={() => void checkCoupon(couponInput, false)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white/10 px-4 text-sm font-semibold hover:bg-white/20 disabled:opacity-40"
                      >
                        <Tag size={14} /> <T en="Apply" hi="लगाएं" />
                      </button>
                    </div>
                    {couponMsg && (
                      <p className={`mt-1 flex items-center gap-1 text-xs ${couponMsg.ok ? "text-green-400" : "text-red-400"}`}>
                        {couponMsg.ok && <Check size={12} />} {couponMsg.text}
                      </p>
                    )}
                  </div>

                  {upiOn && (
                    <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Payment">
                      {([["cod", mode === "pickup" ? t("Pay at shop", "दुकान पर पेमेंट") : t("Cash on delivery", "डिलीवरी पर कैश")], ["upi", "UPI"]] as const).map(([m, label]) => (
                        <button
                          key={m}
                          type="button"
                          role="radio"
                          aria-checked={pay === m}
                          onClick={() => setPay(m)}
                          className={`rounded-full px-3 py-2 text-sm font-semibold ${
                            pay === m ? "bg-brand-yellow text-brand-charcoal" : "bg-white/10 text-white"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="space-y-1">
                    {discount > 0 && (
                      <div className="flex items-center justify-between text-sm text-white/70">
                        <span><T en="Subtotal" hi="सबटोटल" /> ₹{total}</span>
                        <span className="text-green-400"><T en="Coupon" hi="कूपन" /> -₹{discount}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-white/70"><T en="Total" hi="कुल" /></span>
                      <span className="font-display text-3xl text-brand-yellow">
                        ₹{payable}
                      </span>
                    </div>
                  </div>

                  {upiOn && payMode === "upi" && (
                    <a
                      href={formOk ? upiHref : "#"}
                      onClick={(e) => {
                        if (!formOk) {
                          e.preventDefault();
                          setTried(true);
                        }
                      }}
                      className="btn w-full bg-white text-brand-charcoal shadow-card hover:brightness-95"
                    >
                      <Smartphone size={18} /> <T en="Pay" hi="पेमेंट करें" /> ₹{payable} <T en="with UPI app" hi="UPI ऐप से" />
                    </a>
                  )}

                  <a
                    href={href ?? "#"}
                    onClick={(e) => {
                      if (formOk) {
                        onSent();
                      } else {
                        e.preventDefault();
                        setTried(true);
                        const id = !nameOk
                          ? "order-name"
                          : !phoneOk
                            ? "order-phone"
                            : !addressOk
                              ? "order-address"
                              : "order-distance";
                        document.getElementById(id)?.focus();
                      }
                    }}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn w-full bg-[#25D366] text-white shadow-card hover:brightness-95"
                  >
                    <MessageCircle size={18} /> <T en="Send order on WhatsApp" hi="WhatsApp पर ऑर्डर भेजें" />
                  </a>
                  {upiOn && payMode === "upi" && (
                    <p className="text-center text-[11px] text-white/50">
                      {t("Pay by UPI first, then send the WhatsApp order and share the payment screenshot there.", "पहले UPI से पेमेंट करें, फिर WhatsApp पर ऑर्डर भेजें और पेमेंट का स्क्रीनशॉट वहीं भेज दें।")}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={clear}
                    className="w-full text-center text-xs text-white/50 hover:text-white"
                  >
                    <T en="Clear cart" hi="कार्ट खाली करें" />
                  </button>
                  <p className="text-center text-[11px] text-white/40">
                    {t("Fields marked * are required. Opens WhatsApp with your order; we confirm it there.", "* वाले खाने ज़रूरी हैं। WhatsApp खुलेगा, वहीं ऑर्डर कन्फ़र्म होगा।")}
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
