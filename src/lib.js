// Sejuta Piksel Nalar — utilitas bersama API (Cloudflare Pages Functions, Workers runtime)
export const N = 1000;
export const MAX_BODY = 1_500_000;            // batas body POST/PATCH (byte)
export const MAX_IMG = { logo: 120 * 1024, gallery: 200 * 1024, qris: 200 * 1024 };
export const MAX_GAL = 4;
export const PAKET = ["lengkap", "foto", "web", "sosmed", "video", "promo"];
export const COLORS = ["#ff6b6b","#ffc928","#34d399","#4dabf7","#b197fc","#ff922b","#20c997","#f783ac","#74c0fc","#ffd43b","#69db7c","#e599f7"];

export const DEFAULTS = {
  price: 100, minBlock: 10, siteName: "Sejuta Piksel Nalar",
  qrisText: "QRIS · a.n. NAMA_TOKO", qrisImg: null, open: true,
  chatType: "link", chatValue: "", tawkId: "",
  supportUrl: "https://example.com/dukung", gridUrl: "", publicUrl: "",
  qrisPayload: "", holdHours: 24,                                // pesanan belum bayar menahan area selama ini
};

export class HttpError extends Error { constructor(status, msg, extra) { super(msg); this.status = status; this.extra = extra; } }
export const bad = (msg, extra) => new HttpError(400, msg, extra);

const SEC = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
};
export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...SEC, ...headers } });
}
export function secHeaders(h) { for (const [k, v] of Object.entries(SEC)) h.set(k, v); return h; }

// ---------- teks ----------
const CTRL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g; // kontrol + bidi override
export function text(v, max, { multiline = false, required = false, field = "Teks" } = {}) {
  let s = String(v ?? "").replace(CTRL, "");
  s = multiline ? s.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n") : s.replace(/\s+/g, " ");
  s = s.trim();
  if (required && !s) throw bad(field + " wajib diisi.");
  if (s.length > max) throw bad(field + " terlalu panjang (maks " + max + " karakter).");
  return s;
}

// ---------- link (hanya https, tanpa javascript:/data:, tanpa user:pass) ----------
export function httpsUrl(raw, field = "Link", { allowHost } = {}) {
  let v = String(raw ?? "").trim();
  if (!v) return "";
  if (v.length > 300) throw bad(field + " terlalu panjang.");
  if (!/^[a-z][a-z0-9+.-]*:/i.test(v)) v = "https://" + v;
  let u;
  try { u = new URL(v); } catch { throw bad(field + " belum benar."); }
  if (u.protocol === "http:") u.protocol = "https:";
  if (u.protocol !== "https:") throw bad(field + " harus diawali https://");
  if (/\/\/[^/]*@/.test(u.href)) throw bad(field + " tidak boleh berisi nama/sandi.");
  const host = u.hostname.toLowerCase();
  if (!host.includes(".") || /^[\d.]+$/.test(host) || host.endsWith(".local") || host === "localhost") throw bad(field + " belum benar.");
  if (allowHost && !allowHost.some(h => host === h || host.endsWith("." + h))) throw bad(field + " tidak didukung.");
  return u.href;
}
export function normLink(k, raw) {
  const v = String(raw ?? "").trim();
  if (!v) return "";
  if (k === "wa") {
    let d = v.replace(/\D/g, "");
    if (d.startsWith("0")) d = "62" + d.slice(1); else if (d.startsWith("8")) d = "62" + d;
    if (d.length < 10 || d.length > 15) throw bad("Nomor WhatsApp belum benar (contoh 0812…)", { field: "wa" });
    return d;
  }
  if (k === "ig" || k === "tt") {
    const h = v.replace(/^https?:\/\/(www\.)?(instagram\.com|tiktok\.com)\/@?/i, "").replace(/^@/, "").split(/[/?#]/)[0];
    if (!/^[\w.]{2,30}$/.test(h)) throw bad((k === "ig" ? "Instagram" : "TikTok") + ": tulis username, contoh @namatoko", { field: k });
    return h;
  }
  if (k === "yt") return httpsUrl(v, "Link YouTube", { allowHost: ["youtube.com", "youtu.be"] });
  if (k === "fb") return httpsUrl(v, "Link Facebook", { allowHost: ["facebook.com", "fb.com", "fb.me"] });
  if (k === "dukung") return httpsUrl(v, "Link dukungan");
  return httpsUrl(v, k === "shop" ? "Link toko online" : "Link website");
}
export function normVideo(raw) {
  const v = String(raw ?? "").trim();
  if (!v) return "";
  const u = httpsUrl(v, "Link video", { allowHost: ["youtube.com", "youtu.be", "tiktok.com"] });
  const ok = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))[\w-]{11}/.test(u) || /tiktok\.com\/.*\/video\/\d+/.test(u) || /(vt|vm)\.tiktok\.com\//i.test(u);
  if (!ok) throw bad("Link video harus dari YouTube atau TikTok.", { field: "video" });
  return u;
}

// ---------- gambar (data URL → bytes, cek magic bytes, tolak SVG) ----------
export function decodeImage(dataUrl, max, field = "Gambar") {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/.exec(String(dataUrl || ""));
  if (!m) throw bad(field + " harus JPG, PNG, atau WebP.");
  const b64 = m[2].replace(/\s/g, "");
  if (b64.length * 0.75 > max + 4) throw bad(field + " terlalu besar (maks " + Math.round(max / 1024) + " KB).");
  let bin;
  try { bin = atob(b64); } catch { throw bad(field + " rusak."); }
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  if (bytes.length > max) throw bad(field + " terlalu besar (maks " + Math.round(max / 1024) + " KB).");
  const ct = sniff(bytes);
  if (!ct) throw bad(field + " bukan gambar yang valid.");
  return { bytes, ct };
}
export function sniff(b) {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b.length > 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return "image/webp";
  return null;
}

// ---------- acak, hash ----------
const CA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export function randCode(n = 6) { const r = crypto.getRandomValues(new Uint8Array(n)); let s = ""; for (const x of r) s += CA[x % CA.length]; return s; }
export function b64url(u8) { let s = ""; for (const x of u8) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
export async function sha256(s) { const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return b64url(new Uint8Array(d)); }
export function normCode(v) { let c = String(v || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); if (c.startsWith("SPN")) c = c.slice(3); return /^[A-Z0-9]{4,10}$/.test(c) ? "SPN-" + c : ""; }

