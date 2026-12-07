/* Sejuta Piksel Nalar — lapisan data LIVE (pengganti localStorage demo).
   Muat SETELAH shared.js dan vendor/qrcode.min.js:
     <script src="vendor/qrcode.min.js"></script><script src="spn-data.js"></script>
   SPN.DEMO=false → semua data lewat /api (same-origin). Bentuk objek S sama seperti demo
   ({blocks, settings, log}) supaya renderer demo (PS.drawBlock, PS.detailHTML, dll.) tetap jalan.
   Semua teks pembeli tetap HARUS dirender lewat PS.esc / textContent (server menyimpan teks mentah). */
(function () {
  "use strict";
  const SPN = (window.SPN = window.SPN || {});
  SPN.DEMO = false;
  const API = "/api";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rp = n => "Rp" + Math.round(n).toLocaleString("id-ID");

  async function req(method, path, data) {
    const opt = { method, credentials: "same-origin", headers: {} };
    if (data !== undefined) { opt.headers["Content-Type"] = "application/json"; opt.body = JSON.stringify(data); }
    let r;
    try { r = await fetch(API + path, opt); } catch (e) { throw Object.assign(new Error("Koneksi terputus. Cek internet lalu coba lagi."), { status: 0 }); }
    let j = null; try { j = await r.json(); } catch (e) {}
    if (!r.ok || !j || j.ok === false) throw Object.assign(new Error((j && j.error) || "Server sedang sibuk. Coba lagi."), { status: r.status, data: j });
    return j;
  }
  SPN.req = req;

  // ---------- publik ----------
  // S.blocks = blok tayang (field publik saja). S.held = area yang sedang ditahan pesanan lain (kotak kosong, tanpa isi).
  SPN.loadPublic = async function () {
    const j = await req("GET", "/state");
    const held = (j.held || []).map((h, i) => ({ id: "held" + i, x: h.x, y: h.y, w: h.w, h: h.h, status: "wait", pay: "unpaid", hidden: false, held: true, links: {}, gallery: [] }));
    return { v: 3, live: true, blocks: j.blocks.concat(held), settings: j.settings, log: [], sold: j.sold, at: j.at };
  };
  SPN.block = async id => (await req("GET", "/blocks/" + encodeURIComponent(id))).block;

  // fields: {paket,name,desc,links,video,voucher,lokasi,kontak}; logo = dataURL; gallery = [{url:dataURL}]
  // sel: {x,y,w,h}. Opsional: respons turnstile. Hasil: {code,total,qris,w,h,price,holdHours}
  SPN.createOrder = (sel, fields, logo, gallery, extra) =>
    req("POST", "/orders", Object.assign({}, fields, sel, { logo, gallery: (gallery || []).map(g => g.url || g) }, extra || {}));
  // status: wait | paid | ok | hid | no | expired  (lihat SPN.statusText)
  SPN.orderStatus = async code => (await req("GET", "/orders/" + encodeURIComponent(code))).order;
  SPN.statusText = { wait: "Menunggu bayar", paid: "Lunas · menunggu ACC", ok: "Tayang", hid: "Disembunyikan", no: "Ditolak", expired: "Kedaluwarsa (belum dibayar)" };

  // Panel admin tidak disertakan di repo publik.

  // ---------- QR (qrcode-generator, ECC M, tanpa CDN) ----------
  SPN.qrCanvas = function (payload, px) {
    const q = window.qrcode(0, "M"); q.addData(payload, "Byte"); q.make();
    const n = q.getModuleCount(), quiet = 4, size = px || 300, cell = Math.max(2, Math.floor(size / (n + quiet * 2)));
    const c = document.createElement("canvas"); c.width = c.height = cell * (n + quiet * 2);
    const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.fillStyle = "#000";
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect((k + quiet) * cell, (r + quiet) * cell, cell, cell);
    c.setAttribute("role", "img"); c.setAttribute("aria-label", "QRIS untuk pembayaran");
    c.style.imageRendering = "pixelated";   // QR selalu hitam di atas putih, di mode gelap juga
    return c;
  };
  SPN.saveQr = function (payload, name) {
    const c = SPN.qrCanvas(payload, 900), a = document.createElement("a");
    a.download = (name || "QRIS") + ".png"; a.href = c.toDataURL("image/png"); document.body.appendChild(a); a.click(); a.remove();
  };

  // ---------- halaman bayar ----------
  // Pasang ke elemen box. order = hasil createOrder/orderStatus ({code,total,qris}); st = settings publik.
  // openChat(msg) = fungsi pembuka tawk (window.SPN_TAWK.open) — fallback ke link tawk langsung.
  SPN.renderPayment = function (box, order, st, openChat) {
    const total = order.total, code = order.code;
    box.innerHTML =
      '<div class="pay-live">' +
      '<div class="pay-total" style="font-size:clamp(30px,8vw,44px);font-weight:800;letter-spacing:-.02em">' + esc(rp(total)) + '</div>' +
      '<div class="pay-code">Kode pesanan <b>' + esc(code) + '</b></div>' +
      '<div class="pay-qr" data-qr></div>' +
      '<div class="pay-acts" style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:12px 0">' +
      (order.qris ? '<button type="button" class="btn" data-saveqr>Simpan QR</button>' : "") +
      '<button type="button" class="btn" data-copyamt>Salin nominal</button></div>' +
      '<p class="pay-note" data-note></p>' +
      (order.qris && st.qrisImg ? '<button type="button" class="btn ghost" data-static aria-expanded="false">QR tidak bisa? Pakai QR biasa &amp; ketik nominal</button>' : "") +
      '<div data-staticbox hidden></div>' +
      '<button type="button" class="btn ok block" data-proof style="margin-top:14px">Sudah bayar? Kirim bukti di live chat</button>' +
      '<p class="pay-small" style="font-size:13px;opacity:.75;margin-top:8px">Admin mengecek pembayaran manual, lalu blokmu ditinjau sebelum tayang. Pantau lewat "Cek pesanan".</p>' +
      "</div>";
    const qr = box.querySelector("[data-qr]"), note = box.querySelector("[data-note]");
    const showStatic = () => {
      const sb = box.querySelector("[data-staticbox]");
      sb.innerHTML = st.qrisImg ? '<img alt="QRIS" src="' + esc(st.qrisImg) + '" style="width:min(280px,80vw);border-radius:12px;background:#fff">' : "";
      sb.hidden = false;
      note.innerHTML = "Masukkan nominal persis <b>" + esc(rp(total)) + "</b> saat bayar.";
    };
    if (order.qris) { qr.appendChild(SPN.qrCanvas(order.qris, 300)); note.innerHTML = "Scan pakai DANA, GoPay, OVO, ShopeePay, atau m-banking. Nominal <b>" + esc(rp(total)) + "</b> sudah terisi otomatis."; }
    else showStatic();
    const b = sel => box.querySelector(sel);
    if (b("[data-saveqr]")) b("[data-saveqr]").onclick = () => SPN.saveQr(order.qris, "QRIS_" + code + "_" + total);
    if (b("[data-static]")) b("[data-static]").onclick = e => { e.currentTarget.setAttribute("aria-expanded", "true"); e.currentTarget.hidden = true; showStatic(); };
    b("[data-copyamt]").onclick = e => { const v = String(Math.round(total)), btn = e.currentTarget, done = () => { btn.textContent = "Tersalin: " + v; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(done, done); else done(); };
    b("[data-proof]").onclick = () => {
      const msg = "Halo admin, saya sudah bayar pesanan " + code + " sebesar " + rp(total) + ". Ini bukti transfernya:";
      if (openChat && openChat(msg) !== false) return;
      const link = st.chatValue && /^https:\/\/tawk\.to\//.test(st.chatValue) ? st.chatValue : "";
      window.open(link, "_blank", "noopener");
    };
  };
})();
