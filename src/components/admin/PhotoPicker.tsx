"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { PHOTO_OPTIONS } from "@/lib/content-schema";

const input =
  "w-full rounded-lg bg-white/10 px-3 py-2 text-sm text-white outline-none ring-1 ring-white/10 focus:ring-brand-yellow";

/** Shrinks a phone photo so the upload is small and fast (max 1200 px). */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * scale));
  const h = Math.max(1, Math.round(bmp.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(bmp, 0, 0, w, h);
  const encode = (type: string, q: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, q));
  let blob = await encode("image/webp", 0.85);
  if (!blob || blob.type !== "image/webp") blob = await encode("image/jpeg", 0.85);
  if (!blob) throw new Error("encode");
  return blob;
}

export default function PhotoPicker({
  value,
  onChange,
}: {
  value?: string;
  onChange: (v: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const isPreset = !value || PHOTO_OPTIONS.some((o) => o.value === value);

  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setErr("");
    try {
      const blob = await shrink(file);
      const form = new FormData();
      form.append("file", blob, "photo");
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data: { url?: string; error?: string } = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        setErr(data.error ?? "Upload failed.");
      } else {
        onChange(data.url);
      }
    } catch {
      setErr("Could not read this photo. Try another photo (JPG/PNG).");
    }
    setBusy(false);
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div
          aria-hidden
          className="h-14 w-14 shrink-0 rounded-lg bg-white/10 bg-cover bg-center"
          style={value ? { backgroundImage: `url(${value})` } : undefined}
        />
        <select
          className={input}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">No photo</option>
          {!isPreset && value && <option value={value}>Your uploaded photo</option>}
          {PHOTO_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold hover:bg-white/20">
        <Upload size={14} />
        {busy ? "Uploading..." : "Upload photo from phone"}
        <input
          type="file"
          accept="image/*"
          className="hidden"
          disabled={busy}
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            void pick(f);
          }}
        />
      </label>
      {err && <p className="text-xs text-red-300">{err}</p>}
    </div>
  );
}
