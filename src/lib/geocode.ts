/**
 * Turns a typed address into a map position using OpenStreetMap's free Nominatim search.
 * Runs in the customer's browser. Returns null when nothing sensible is found.
 */
export async function geocodeAddress(
  address: string,
  near: { lat: number; lng: number },
  signal?: AbortSignal
): Promise<{ lat: number; lng: number } | null> {
  const q = /thane|mumbra|kausa/i.test(address) ? address : `${address}, Mumbra, Thane`;
  const d = 0.35; // bias results to about 40 km around the shop
  const url =
    "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=in" +
    `&viewbox=${near.lng - d},${near.lat + d},${near.lng + d},${near.lat - d}` +
    `&q=${encodeURIComponent(q)}`;
  const res = await fetch(url, { signal, headers: { Accept: "application/json" } });
  if (!res.ok) return null;
  const data: unknown = await res.json();
  if (!Array.isArray(data) || data.length === 0) return null;
  const first = data[0] as { lat?: unknown; lon?: unknown };
  const lat = Number(first.lat);
  const lng = Number(first.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { lat, lng };
}
