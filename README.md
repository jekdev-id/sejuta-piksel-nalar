# Sejuta Piksel Nalar

**ID** · Grid 1.000 × 1.000 = 1.000.000 piksel. Pengunjung memilih kotak di grid, mengisi logo/foto/promo/link usahanya, membayar lewat QRIS dinamis (nominal terisi otomatis), lalu blok tampil setelah ditinjau admin. Ada asisten chat AI "Tanya Nalo" untuk pertanyaan dasar.

**EN** · A 1,000 × 1,000 pixel grid (one million pixels). Visitors pick an area, add their logo/photos/promo/links, pay with a dynamic QRIS code (amount pre-filled), and the block goes live after admin review. Includes the "Tanya Nalo" AI chat helper.

Live: https://sejutapikselnalar.pages.dev · Grid: https://sejutapikselnalar-grid.pages.dev

## Stack
- Vanilla HTML/CSS/JS (tanpa framework), mode terang/gelap, ID/EN
- Cloudflare Pages + Pages Functions (`functions/api/[[path]].js` → `src/api.js`)
- Cloudflare D1 (data blok), KV (gambar), Workers AI (chat)
- QRIS dinamis EMVCo dari payload statis (`src/qris.js`, CRC16-CCITT-FALSE)

## Isi repo / What's included
- `static/public` (beranda + alur pesan), `static/grid` (grid penuh), `frontend/` (JS/CSS bersama)
- `src/api.js` — API **publik saja**: state grid, gambar, buat pesanan, cek status, chat
- `src/chat.js` — Tanya Nalo (Workers AI + jawaban FAQ cadangan)
- **Tidak disertakan:** panel admin (login, tandai lunas, ACC/tolak, pengaturan). Kamu perlu membuat panel admin sendiri, atau mengubah status lewat `wrangler d1 execute` (contoh di bawah).

## Jalankan lokal / Run locally
```bash
npm install
cp wrangler.public.toml.example wrangler.public.toml
cp wrangler.grid.toml.example wrangler.grid.toml
cp .dev.vars.example .dev.vars        # opsional
npm test                              # tes QRIS + chat
npm run dev                           # build dist/public lalu wrangler pages dev
# skema D1 lokal:
npx wrangler d1 execute nama-db-kamu --local --file=schema.sql
```

## Deploy ke Cloudflare Pages (pakai akunmu sendiri)
1. `npx wrangler d1 create nama-db-kamu` dan `npx wrangler kv namespace create IMG` → catat ID-nya.
2. Isi `name` di `wrangler.public.toml` / `wrangler.grid.toml`, lalu jalankan `D1_ID=<id> KV_ID=<id> npm run build`.
3. `npx wrangler d1 execute nama-db-kamu --remote --file=schema.sql`
4. `cd dist/public && npx wrangler pages deploy static --project-name <project-kamu>` (ulangi untuk `dist/grid`).
5. Pengaturan toko (harga, nama, payload QRIS statis milikmu, ID live chat) disimpan sebagai JSON di tabel `settings` (`k='main'`), contoh:
```bash
npx wrangler d1 execute nama-db-kamu --remote --command "INSERT OR REPLACE INTO settings(k,v) VALUES('main','{\"siteName\":\"Toko Piksel\",\"price\":100,\"minBlock\":10,\"qrisText\":\"QRIS · a.n. NAMA_TOKO\",\"qrisPayload\":\"<PAYLOAD_QRIS_STATIS_MILIKMU>\",\"tawkId\":\"\"}')"
# tandai lunas + tayang (tanpa panel admin):
npx wrangler d1 execute nama-db-kamu --remote --command "UPDATE blocks SET pay='paid', status='ok', paid_at=unixepoch()*1000, acc_at=unixepoch()*1000 WHERE code='SPN-XXXXXX'"
```

## Keamanan / Security notes
- Jangan pernah commit ID D1/KV, kredensial Cloudflare, `.dev.vars`, atau payload QRIS asli.
- Pembayaran **tidak** diverifikasi otomatis; admin mengecek mutasi sendiri sebelum menandai lunas.
- Data kontak pembeli dan hash IP hanya disimpan di D1 dan tidak pernah dikirim ke API publik.

## Lisensi
MIT © 2026 JekDev — lihat `LICENSE`. `qrcode-generator` © Kazuhiko Arase (MIT).
