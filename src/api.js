// Sejuta Piksel Nalar — router API (versi publik: situs utama + grid).
// Panel admin (login, tandai lunas, ACC, pengaturan) TIDAK disertakan di repo publik ini.
import { checkPayload, dynamicQris } from "./qris.js";
import { handleChat } from "./chat.js";
import { N, MAX_BODY, MAX_IMG, MAX_GAL, PAKET, COLORS, DEFAULTS, HttpError, bad, json, text, httpsUrl, normLink, normVideo,
  decodeImage, randCode, sha256, normCode } from "./lib.js";

const LINK_KEYS = ["web", "wa", "ig", "tt", "shop", "yt", "fb", "dukung"];

export async function handle(request, env, ctx) {
  try {
    return await route(request, env, ctx);
  } catch (e) {
    if (e instanceof HttpError) return json({ ok: false, error: e.message, ...(e.extra || {}) }, e.status, e.status === 429 ? { "Retry-After": String(e.extra?.retryAfter || 60) } : {});
    console.error("SPN error", e && e.stack || e);
    return json({ ok: false, error: "Terjadi kesalahan di server. Coba lagi sebentar." }, 500);
  }
}

async function route(request, env, ctx) {
  {
    const url = new URL(request.url);
    const path = url.pathname.replace(/^\/api/, "").replace(/\/+$/, "") || "/";
    const m = request.method;
    if (m === "OPTIONS") return new Response(null, { status: 204 });
    if (m !== "GET" && m !== "HEAD") checkOrigin(request, url);

    // ---------- publik ----------
    if (path === "/health" && m === "GET") return json({ ok: true, role: env.SITE_ROLE || "public" });
    if (path === "/state" && m === "GET") { const sec = +(env.STATE_CACHE_SEC ?? 30); return sec > 0 ? cached(request, ctx, sec, () => publicState(env)) : publicState(env); }
    let r;
    if ((r = path.match(/^\/blocks\/([a-z0-9]{4,24})$/)) && m === "GET") return publicBlock(env, r[1]);
    if ((r = path.match(/^\/img\/(img\/[a-z0-9]{4,24}\/(?:logo|g[0-3]|qris)-[a-z0-9]{4,12})$/i)) && m === "GET") return image(env, r[1]);
    if (path === "/orders" && m === "POST") return createOrder(request, env);
    if (path === "/chat" && m === "POST") return handleChat(request, env, { rateLimit, ipHash, getSettings });
    if ((r = path.match(/^\/orders\/([A-Za-z0-9-]{4,16})$/)) && m === "GET") return orderStatus(request, env, r[1]);

  }
}

// ---------- keamanan dasar ----------
function checkOrigin(request, url) {
  const o = request.headers.get("Origin");
  if (o && o !== url.origin) throw new HttpError(403, "Asal permintaan tidak diizinkan.");
  const ct = request.headers.get("Content-Type") || "";
  if (request.method !== "DELETE" && !ct.startsWith("application/json")) throw new HttpError(415, "Format harus JSON.");
}
async function body(request) {
  const len = +(request.headers.get("Content-Length") || 0);
  if (len > MAX_BODY) throw new HttpError(413, "Data terlalu besar. Kurangi ukuran/jumlah foto.");
  const raw = await request.text();
  if (raw.length > MAX_BODY) throw new HttpError(413, "Data terlalu besar. Kurangi ukuran/jumlah foto.");
  try { const v = JSON.parse(raw); if (!v || typeof v !== "object" || Array.isArray(v)) throw 0; return v; } catch { throw bad("Data tidak terbaca."); }
}
const ipOf = req => req.headers.get("CF-Connecting-IP") || req.headers.get("X-Forwarded-For")?.split(",")[0].trim() || "local";
const ipHash = async (req, env) => (await sha256((env.IP_SALT || "spn") + "|" + ipOf(req))).slice(0, 22);

async function rateLimit(env, key, max, windowMs) {
  const now = Date.now();
  const row = await env.DB.prepare(
    `INSERT INTO rate(k,n,reset) VALUES(?1,1,?2)
     ON CONFLICT(k) DO UPDATE SET n = CASE WHEN reset < ?3 THEN 1 ELSE n+1 END, reset = CASE WHEN reset < ?3 THEN ?2 ELSE reset END
     RETURNING n, reset`).bind(key, now + windowMs, now).first();
  if (Math.random() < 0.02) await env.DB.prepare("DELETE FROM rate WHERE reset < ?").bind(now).run();   // bersih-bersih sesekali
  if (row.n > max) throw new HttpError(429, "Terlalu banyak percobaan. Coba lagi nanti.", { retryAfter: Math.ceil((row.reset - now) / 1000) });
}
async function turnstile(env, cfResp, req) {
  if (!env.TURNSTILE_KEY) return;                            // opsional: aktif kalau kunci Turnstile dipasang
  if (!cfResp) throw bad("Verifikasi anti-robot belum selesai.");
  const fd = new FormData(); fd.append("secret", env.TURNSTILE_KEY); fd.append("response", String(cfResp)); fd.append("remoteip", ipOf(req));
  const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: fd }).then(x => x.json()).catch(() => ({}));
  if (!r.success) throw bad("Verifikasi anti-robot gagal. Muat ulang halaman lalu coba lagi.");
}

// ---------- settings ----------
async function getSettings(env) {
  const row = await env.DB.prepare("SELECT v FROM settings WHERE k='main'").first();
  let s = {}; try { s = row ? JSON.parse(row.v) : {}; } catch {}
  return { ...DEFAULTS, ...s };
}
function publicSettings(s) {
  const { price, minBlock, siteName, qrisText, qrisImg, open, chatType, chatValue, tawkId, supportUrl, gridUrl, publicUrl, holdHours } = s;
  return { price, minBlock, siteName, qrisText, qrisImg: qrisImg ? "/api/img/" + qrisImg : null, open, chatType, chatValue, tawkId, supportUrl, gridUrl, publicUrl, holdHours };
}
async function audit(env, type, textMsg, actor = "system") {
  await env.DB.prepare("INSERT INTO audit(t,type,text,actor) VALUES(?,?,?,?)").bind(Date.now(), type, textMsg.slice(0, 300), actor).run();
}

// ---------- bentuk data ----------
const imgUrl = k => (k ? "/api/img/" + k : null);
function rowToBlock(b, admin) {
  const out = {
    id: b.id, x: b.x, y: b.y, w: b.w, h: b.h, paket: b.paket, name: b.name, desc: b.descr,
    logo: imgUrl(b.logo), gallery: JSON.parse(b.gallery || "[]").map(k => ({ url: imgUrl(k) })),
    links: JSON.parse(b.links || "{}"), video: b.video, voucher: b.voucher, lokasi: b.lokasi, color: b.color,
    accAt: b.acc_at, t: b.status === "ok" ? b.acc_at || b.t : undefined, house: b.id === "house" || undefined,
  };
  if (admin) Object.assign(out, { code: b.code, kontak: b.kontak, status: b.status, pay: b.pay, hidden: !!b.hidden, price: b.price, total: b.total,
    reason: b.reason, t: b.t, paidAt: b.paid_at, accAt: b.acc_at, updatedAt: b.updated_at, demo: false });
  else Object.assign(out, { status: "ok", pay: "paid", hidden: false });   // bentuk sama seperti demo
  return out;
}

async function publicState(env) {
  const [s, rows] = await Promise.all([getSettings(env),
    env.DB.prepare("SELECT * FROM blocks WHERE status='ok' AND hidden=0 ORDER BY acc_at").all()]);
  const blocks = rows.results.map(b => rowToBlock(b, false));
  const sold = blocks.reduce((a, b) => a + b.w * b.h, 0);
  // area yang sedang "ditahan" (pesanan menunggu) — hanya kotak, tanpa isi, agar pembeli lain tidak memilih area itu
  const cutoff = Date.now() - s.holdHours * 3600e3;
  const held = (await env.DB.prepare("SELECT x,y,w,h FROM blocks WHERE status='wait' AND (pay='paid' OR t>=?)").bind(cutoff).all()).results;
  return json({ ok: true, settings: publicSettings(s), blocks, held, sold, total: N * N, at: Date.now() });
}
async function cached(request, ctx, sec, fn) {
  const cache = typeof caches !== "undefined" ? caches.default : null;
  const key = new Request(new URL(request.url).origin + "/api/state", { method: "GET" });
  if (cache) { const hit = await cache.match(key); if (hit) return hit; }
  const res = await fn();
  res.headers.set("Cache-Control", "public, max-age=" + sec);
  if (cache && res.ok) ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}
async function publicBlock(env, id) {
  const b = await env.DB.prepare("SELECT * FROM blocks WHERE id=? AND status='ok' AND hidden=0").bind(id).first();
  if (!b) throw new HttpError(404, "Blok tidak ditemukan.");
  return json({ ok: true, block: rowToBlock(b, false) }, 200, { "Cache-Control": "public, max-age=30" });
}
async function image(env, key) {
  const { value, metadata } = await env.IMG.getWithMetadata(key, { type: "arrayBuffer", cacheTtl: 3600 });
  if (!value) throw new HttpError(404, "Gambar tidak ditemukan.");
  const ct = ["image/jpeg", "image/png", "image/webp"].includes(metadata?.ct) ? metadata.ct : "application/octet-stream";
  return new Response(value, { headers: secHeaders(new Headers({ "Content-Type": ct, "Cache-Control": "public, max-age=31536000, immutable",
    "Content-Disposition": "inline", "Cross-Origin-Resource-Policy": "same-origin" })) });
}
function secHeaders(h) { h.set("X-Content-Type-Options", "nosniff"); h.set("Content-Security-Policy", "default-src 'none'; sandbox"); return h; }

// ---------- validasi isi blok (dipakai pesan & edit admin) ----------
function cleanContent(d, { partial = false } = {}) {
  const o = {};
  if (!partial || "paket" in d) { o.paket = PAKET.includes(d.paket) ? d.paket : "lengkap"; }
  if (!partial || "name" in d) o.name = text(d.name, 60, { required: true, field: "Nama/brand" });
  if (!partial || "desc" in d) o.descr = text(d.desc, 500, { multiline: true, field: "Deskripsi" });
  if (!partial || "links" in d) {
    const L = d.links && typeof d.links === "object" ? d.links : {}, out = {};
    for (const k of LINK_KEYS) { const v = normLink(k, L[k]); if (v) out[k] = v; }
    o.links = out;
  }
  if (!partial || "video" in d) o.video = normVideo(d.video);
  if (!partial || "voucher" in d) { const v = text(d.voucher, 30, { field: "Kode promo" }).toUpperCase(); if (v && !/^[A-Z0-9_-]+$/.test(v)) throw bad("Kode promo hanya huruf/angka."); o.voucher = v; }
  if (!partial || "lokasi" in d) o.lokasi = text(d.lokasi, 120, { field: "Lokasi" });
  if (!partial || "kontak" in d) o.kontak = text(d.kontak, 120, { required: !partial, field: "Kontak pembayaran" });
  return o;
}
function paketRules(o, galCount) {
  const L = o.links || {};
  switch (o.paket) {
    case "foto": if (!galCount) throw bad("Paket Foto saja: tambahkan minimal 1 foto."); break;
    case "web": if (!L.web && !L.shop) throw bad("Paket Link web: isi website atau link toko online.", { field: "web" }); break;
    case "sosmed": if (!L.wa && !L.ig && !L.tt && !L.yt && !L.fb) throw bad("Isi minimal satu: WhatsApp, Instagram, TikTok, YouTube atau Facebook.", { field: "wa" }); break;
    case "video": if (!o.video) throw bad("Paket Video saja: isi link video YouTube/TikTok.", { field: "video" }); break;
    case "promo": if (!o.voucher && !o.descr) throw bad("Isi kode promo atau teks promo.", { field: "voucher" }); break;
  }
}
// bidang yang tidak dipakai paketnya dibuang (sama seperti form demo)
function stripByPaket(o) {
  const keep = { lengkap: null, foto: ["descr", "gallery"], web: ["descr", "links:web,shop"], sosmed: ["descr", "links:wa,ig,tt,yt,fb"], video: ["descr", "video"], promo: ["descr", "voucher", "lokasi"] }[o.paket];
  if (!keep) return o;
  const has = f => keep.some(k => k === f || k.startsWith(f + ":"));
  if (!has("descr")) o.descr = "";
  if (!has("video")) o.video = "";
  if (!has("voucher")) o.voucher = "";
  if (!has("lokasi")) o.lokasi = "";
  const lk = keep.find(k => k.startsWith("links:"));
  const allow = lk ? lk.slice(6).split(",") : [];
  o.links = Object.fromEntries(Object.entries(o.links || {}).filter(([k]) => allow.includes(k)));
  return o;
}
function cleanRect(d, s) {
  const x = +d.x, y = +d.y, w = +d.w, h = +d.h, mb = Math.max(10, +s.minBlock || 10);
  for (const v of [x, y, w, h]) if (!Number.isInteger(v)) throw bad("Area belum benar.");
  if (x % 10 || y % 10 || w % 10 || h % 10) throw bad("Area harus kelipatan 10 piksel.");
  if (w < mb || h < mb) throw bad("Blok minimal " + mb + "×" + mb + ".");
  if (x < 0 || y < 0 || x + w > N || y + h > N) throw bad("Area di luar grid.");
  if (w * h > 250000) throw bad("Area terlalu besar untuk satu pesanan.");
  return { x, y, w, h };
}
const OVERLAP_SQL = `SELECT id FROM blocks WHERE id != ?5 AND status != 'no'
  AND NOT (status='wait' AND pay='unpaid' AND t < ?6)
  AND x < ?1 + ?3 AND ?1 < x + w AND y < ?2 + ?4 AND ?2 < y + h LIMIT 1`;

async function putImages(env, id, logoData, galData) {
  const sfx = randCode(6).toLowerCase(), puts = [], keys = { logo: null, gallery: [] };
  if (logoData) { const im = decodeImage(logoData, MAX_IMG.logo, "Logo"); keys.logo = `img/${id}/logo-${sfx}`; puts.push([keys.logo, im]); }
  (galData || []).slice(0, MAX_GAL).forEach((g, i) => { const im = decodeImage(g && g.url || g, MAX_IMG.gallery, "Foto " + (i + 1)); const k = `img/${id}/g${i}-${sfx}`; keys.gallery.push(k); puts.push([k, im]); });
  await Promise.all(puts.map(([k, im]) => env.IMG.put(k, im.bytes, { metadata: { ct: im.ct } })));
  return keys;
}
const delImages = (env, keys) => Promise.all(keys.filter(Boolean).map(k => env.IMG.delete(k).catch(() => {})));

// ---------- pesan (publik) ----------
async function createOrder(request, env) {
  const ih = await ipHash(request, env);
  await rateLimit(env, "order:" + ih, +(env.ORDER_LIMIT || 5), 3600e3);
  const d = await body(request);
  if (d.website || d.hp_field) throw bad("Pesanan ditolak.");                 // honeypot
  await turnstile(env, d.turnstile, request);
  const s = await getSettings(env);
  if (!s.open) throw new HttpError(403, "Penjualan sedang ditutup.");
  const rect = cleanRect(d, s);
  const o = stripByPaket(cleanContent(d));
  if (!d.logo) throw bad("Logo wajib diunggah.");
  const galIn = o.paket === "lengkap" || o.paket === "foto" ? (Array.isArray(d.gallery) ? d.gallery : []) : [];
  if (galIn.length > MAX_GAL) throw bad("Maksimal " + MAX_GAL + " foto.");
  paketRules(o, galIn.length);
  const now = Date.now(), cutoff = now - s.holdHours * 3600e3, id = "o" + randCode(10).toLowerCase();
  // cek tabrakan dulu (hemat tulis KV), lalu INSERT atomik dengan syarat yang sama
  const clash = await env.DB.prepare(OVERLAP_SQL).bind(rect.x, rect.y, rect.w, rect.h, "", cutoff).first();
  if (clash) throw new HttpError(409, "Area sudah tidak kosong. Pilih area lain.", { code: "overlap" });
  const keys = await putImages(env, id, d.logo, galIn);
  const price = Math.max(1, Math.round(+s.price || 100)), total = rect.w * rect.h * price;
  const color = COLORS[Math.floor(Math.random() * COLORS.length)];
  let code, res;
  for (let tries = 0; tries < 4; tries++) {
    code = "SPN-" + randCode(6);
    try {
      res = await env.DB.prepare(`INSERT INTO blocks(id,code,x,y,w,h,paket,name,descr,logo,gallery,links,video,voucher,lokasi,kontak,color,status,pay,hidden,price,total,t,updated_at,ip_hash)
        SELECT ?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,?15,?16,?17,'wait','unpaid',0,?18,?19,?20,?20,?21
        WHERE NOT EXISTS (SELECT 1 FROM blocks WHERE status!='no' AND NOT (status='wait' AND pay='unpaid' AND t < ?22)
          AND x < ?3+?5 AND ?3 < x+w AND y < ?4+?6 AND ?4 < y+h)`)
        .bind(id, code, rect.x, rect.y, rect.w, rect.h, o.paket, o.name, o.descr, keys.logo, JSON.stringify(keys.gallery), JSON.stringify(o.links),
          o.video, o.voucher, o.lokasi, o.kontak, color, price, total, now, ih, cutoff).run();
      break;
    } catch (e) { if (!/UNIQUE/i.test(String(e))) { await delImages(env, [keys.logo, ...keys.gallery]); throw e; } }
  }
  if (!res || !res.meta || res.meta.changes !== 1) {
    await delImages(env, [keys.logo, ...keys.gallery]);
    throw new HttpError(409, "Area baru saja dipesan orang lain. Pilih area lain.", { code: "overlap" });
  }
  await audit(env, "order", `Pesanan baru ${code} "${o.name}" (${rect.w}×${rect.h})`, "pembeli");
  return json({ ok: true, code, id, w: rect.w, h: rect.h, price, total, holdHours: s.holdHours, qris: qrisFor(s, total) }, 201);
}
async function orderStatus(request, env, raw) {
  await rateLimit(env, "cek:" + await ipHash(request, env), 30, 600e3);
  const code = normCode(raw);
  if (!code) throw bad("Kode pesanan belum benar.");
  const b = await env.DB.prepare("SELECT id,code,name,w,h,total,status,pay,hidden,reason,t,acc_at FROM blocks WHERE code=?").bind(code).first();
  if (!b) throw new HttpError(404, "Kode tidak ditemukan.");
  const s = await getSettings(env);
  const expired = b.status === "wait" && b.pay === "unpaid" && b.t < Date.now() - s.holdHours * 3600e3;
  const st = b.status === "no" ? "no" : b.status === "ok" ? (b.hidden ? "hid" : "ok") : b.pay === "paid" ? "paid" : expired ? "expired" : "wait";
  return json({ ok: true, order: { code: b.code, name: b.name, w: b.w, h: b.h, total: b.total, status: st, reason: b.status === "no" ? b.reason : "",
    blockId: st === "ok" ? b.id : null, t: b.t, holdHours: s.holdHours, qris: st === "wait" ? qrisFor(s, b.total) : null } });
}

function qrisFor(s, total) {
  if (!s.qrisPayload) return null;
  try { return dynamicQris(s.qrisPayload, total); } catch (e) { console.error("QRIS", e.message); return null; }
}

