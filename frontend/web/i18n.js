/* Sejuta Piksel Nalar — pilihan bahasa ID | EN (web PUBLIK + GRID saja; admin tetap bahasa Indonesia).
   Cara kerja: halaman tetap ditulis dalam bahasa Indonesia. Saat EN aktif, teks node + atribut
   (placeholder/aria-label/title/alt) diterjemahkan lewat kamus persis + pola (untuk teks berangka),
   termasuk isi dinamis (toast, error form, cek pesanan, QRIS) lewat MutationObserver.
   Teks asli disimpan, jadi kembali ke ID tinggal dipulihkan.
   Isi buatan pembeli (nama blok, deskripsi, voucher, lokasi) diberi data-noi18n → tidak pernah diterjemahkan.
   Muat di <head> SEBELUM konten supaya pengunjung EN tidak melihat kilasan teks Indonesia. */
(function(){
"use strict";
if(window.I18N)return;
const D=document.documentElement,KEY="spn_lang";
function detect(){
  try{const v=localStorage.getItem(KEY);if(v==="id"||v==="en")return v}catch(e){}
  const L=[].concat(navigator.languages||[],navigator.language||[]).filter(Boolean);
  if(!L.length)return"id";
  return /^(id|in)\b/i.test(L[0])?"id":"en";
}
let lang=detect();
D.lang=lang;D.dataset.lang=lang;

// ---------- kamus (ID → EN), kunci = teks dengan spasi dirapikan ----------
const PAIRS=[
// nav & umum
["Langsung ke grid","Skip to grid"],["Ke atas","Back to top"],["Cara kerja","How it works"],["Isi blok","What's in a block"],
["Grid penuh","Full grid"],["Dukung","Support"],["Dukung kami","Support us"],["Ganti tema","Change theme"],
["Ganti ke mode terang","Switch to light mode"],["Ganti ke mode gelap","Switch to dark mode"],["Cek pesanan","Check order"],
["Beli","Buy"],["piksel","pixels"],["Menu","Menu"],["Tutup","Close"],["Batal","Cancel"],["Kembali","Back"],["Ke beranda","Go to home page"],
// hero
["Satu tempat buat brand-mu","One spot for your brand"],
["Beli kotak kecil di grid raksasa ini, isi logo, foto, tombol WhatsApp dan promo. Sekali pasang, tampil terus.","Buy a small square on this giant grid and fill it with your logo, photos, a WhatsApp button and promos. Set it up once and it stays up."],
["Pilih piksel","Pick pixels"],["Lihat cara kerja","See how it works"],["Lihat grid penuh","View full grid"],
["piksel terisi","pixels taken"],["piksel tersisa","pixels left"],["per piksel","per pixel"],
["Halo! Pilih kotakmu","Hi! Pick your square"],["Pasang logomu di sini!","Put your logo here!"],["Mulai Rp10.000 aja","From just Rp10.000"],
["Sejuta piksel, satu kamu","A million pixels, one of them yours"],
["Ilustrasi — blok asli mulai 10×10 piksel","Illustration — real blocks start at 10×10 pixels"],["Slot kosong","Empty slot"],
// cara kerja
["Empat langkah, blokmu tampil.","Four steps and your block is live."],["Pilih area kosong","Pick an empty area"],
["Geser dan zoom grid, lalu tandai kotak yang kamu mau. Minimal 10×10 piksel, makin besar makin mencolok.","Pan and zoom the grid, then mark the squares you want. At least 10×10 pixels — the bigger, the more it stands out."],
["Isi blokmu","Fill in your block"],
["Logo, foto, deskripsi, tombol WA dan toko online, video, kode promo, lokasi.","Logo, photos, description, WhatsApp and online-store buttons, video, promo code, location."],
["Bayar lewat QRIS","Pay via QRIS"],["Scan pakai e-wallet atau m-banking apa saja.","Scan with any e-wallet or mobile banking app."],
["Tampil di grid","Go live on the grid"],
["Semua blok ditinjau admin sebelum tampil. Setelah disetujui, blokmu nongol di grid dan bisa diketuk siapa saja.","Every block is reviewed by the admin before it goes live. Once approved, your block pops up on the grid for anyone to tap."],
["Blok tampil","Block is live"],
// isi blok
["Bukan cuma logo. Satu blok, satu etalase.","More than a logo. One block, one storefront."],
["Orang yang mengetuk blokmu langsung lihat semua ini — tanpa pindah aplikasi.","Anyone who taps your block sees all of this right away — without leaving the page."],
["LOGO","LOGO"],["FOTO","PHOTOS"],["TOKO","SHOP"],["LOKASI","MAP"],["DUKUNG","SUPPORT"],
["Tampil di grid sebagai blokmu.","Shows on the grid as your block."],["Galeri foto","Photo gallery"],["Sampai 4 foto, bisa digeser.","Up to 4 photos, swipeable."],
["Chat WhatsApp","WhatsApp chat"],["Pembeli langsung chat.","Customers can message you directly."],
["Arahkan ke akun sosmedmu.","Send people to your social accounts."],["Toko online","Online store"],
["YouTube/TikTok, putar saat diketuk.","YouTube/TikTok, plays when tapped."],["Kode promo","Promo code"],["Sekali ketuk tersalin.","Copied with one tap."],
["Lokasi","Location"],["Alamat + tombol buka peta.","Address + an open-in-maps button."],
["Usahamu di sini","Your business here"],
["Logo, foto, tombol WhatsApp, promo dan lokasi tampil di sini saat orang mengetuk blokmu.","Your logo, photos, WhatsApp button, promos and location show up here when people tap your block."],
// gabung
["Komunitas UMKM","Small business community"],["Gabung jadi bagian sejarah.","Become part of history."],
["Warung, bengkel, distro, jasa desain — semua punya tempat yang sama besarnya di sini. Tinggal kamu.","Food stalls, repair shops, clothing brands, design studios — everyone gets an equal spot here. Now it's your turn."],
["Ambil blokku","Claim my block"],
// grid app
["Grid langsung","Live grid"],["Jelajahi sejuta piksel.","Explore a million pixels."],["Lihat","View"],["Beli Piksel","Buy Pixels"],
["Mode lihat","View mode"],["Mode beli","Buy mode"],["Zoom untuk lihat logo","Zoom in to see logos"],["Geser","Pan"],["Pilih","Select"],
["Grid sejuta piksel. Ketuk blok untuk melihat isinya.","Million-pixel grid. Tap a block to see what's inside."],
["Peta mini — ketuk untuk pindah","Mini map — tap to jump there"],["Lihat semua","Show all"],
["Jadi yang pertama pasang di sini!","Be the first to set up here!"],["Jadi tetangga Nalo! Pasang usahamu di sini","Be Nalo's neighbour! Put your business here"],
["Pilih kotak","Pick a square"],["Tutup petunjuk","Close tip"],["Geser & zoom!","Drag & zoom!"],["Perbesar","Zoom in"],["Perkecil","Zoom out"],
["Ketuk blok buat lihat isinya","Tap a block to see what's inside"],
["Cubit buat zoom, geser buat jalan-jalan. Atau pilih blok terbaru:","Pinch to zoom, drag to look around. Or pick a recent block:"],
["Belum ada blok.","No blocks yet."],["Beli piksel","Buy pixels"],
[": satu jari menggeser peta. Ketuk kotak kosong buat pilih",": one finger pans the map. Tap an empty square to pick"],
["buat seret area.","to drag out an area."],
[": seret satu jari buat menandai area. Dua jari buat geser/zoom.",": drag with one finger to mark an area. Use two fingers to pan/zoom."],
["Belum ada area dipilih.","No area selected yet."],["Area ini bentrok dengan blok lain. Pilih area kosong.","This area overlaps another block. Pick an empty area."],
["Area","Area"],["Lanjut isi data","Continue to details"],
["Segera dibuka! Penjualan piksel belum dimulai — pantau terus ya.","Opening soon! Pixel sales haven't started yet — stay tuned."],
["Aturan singkat","Quick rules"],["Harga","Price"],["per piksel · blok minimal","per pixel · minimum block"],
["Semua blok ditinjau admin sebelum tampil.","Every block is reviewed by the admin before it goes live."],
["Sudah pesan? Cek pesanan","Already ordered? Check your order"],
["Lihat sejuta piksel sekaligus","See all million pixels at once"],
["Satu halaman, cuma kotak-kotaknya, ala Million Dollar Homepage. Arahkan atau ketuk logo untuk membuka usahanya.","One page, just the squares, Million Dollar Homepage style. Hover over or tap a logo to open that business."],
["Suka idenya?","Like the idea?"],
["Traktir kopi buat tim pengembang lewat link dukungan. Berapa pun bikin kami makin semangat ngembangin grid ini ☕","Buy the developers a coffee via the support link. Any amount keeps us fired up to keep building this grid ☕"],
// footer
["Ikuti Tim Sejuta Piksel","Follow Tim Sejuta Piksel"],["Info slot spesial & promo pasang blok diumumkan di akun kami.","Special slots and block promos are announced on our accounts."],
["Kontak","Contact"],["Dikelola kreator Tim Sejuta Piksel.","Run by the creator of Tim Sejuta Piksel."],["Mulai sekarang","Get started"],
["Blok minimal 10×10 piksel. Pilih area, isi, bayar, tampil.","Blocks start at 10×10 pixels. Pick an area, fill it in, pay, go live."],
["Dikelola kreator","Run by the creator of"],["· Bayar QRIS, ditinjau admin sebelum tayang","· QRIS payment, reviewed by the admin before going live"],
// sheet blok
["Detail blok","Block details"],["Blok","Block"],["Blok tuan rumah","Host block"],["Salin","Copy"],["Tersalin","Copied"],
["Website","Website"],["Dukung","Support"],["Buka peta","Open map"],
["Tonton di YouTube · ketuk buat putar","Watch on YouTube · tap to play"],["Tonton di TikTok · ketuk buat putar","Watch on TikTok · tap to play"],
["Pemilik blok ini belum menambahkan info lain.","The owner of this block hasn't added anything else yet."],
// form
["Isi data blok","Block details form"],["Isi data blokmu","Fill in your block"],["Jenis isi blok","Block content type"],
["Lengkap","Complete"],["Foto saja","Photos only"],["Link web saja","Web link only"],["WhatsApp & sosmed","WhatsApp & social"],["Video saja","Video only"],
["Isi semua: foto, link, sosmed, video, promo & lokasi.","Everything: photos, links, social media, video, promo & location."],
["Logo + galeri foto (maks 4). Cocok buat pamer produk.","Logo + a photo gallery (up to 4). Great for showing off products."],
["Logo + link website atau toko online.","Logo + a website or online-store link."],
["Logo + satu video YouTube/TikTok.","Logo + one YouTube/TikTok video."],["Logo + teks promo dan kode voucher.","Logo + promo text and a voucher code."],
["Wajib diisi","Required"],["Nama / brand","Name / brand"],["Nama usaha / brand kamu","Your business / brand name"],["Pilih logo","Choose logo"],
["Promo & deskripsi","Promo & description"],["Ceritakan usahamu, menu andalan, jam buka…","Tell people about your business, best sellers, opening hours…"],
["Deskripsi","Description"],["Foto galeri","Gallery photos"],
["Maks 4 foto, tiap foto dikecilkan ke ±60 KB. Bisa digeser di blokmu.","Up to 4 photos, each shrunk to about 60 KB. Swipeable in your block."],
["Tombol & link","Buttons & links"],["opsional","optional"],["Toko online (Shopee/Tokopedia)","Online store (Shopee/Tokopedia)"],["@namatoko","@yourshop"],
["Video, promo & lokasi","Video, promo & location"],["Link video YouTube / TikTok","YouTube / TikTok video link"],
["Tampil sebagai kartu video, baru diputar saat diketuk.","Shows as a video card and only plays when tapped."],
["HEMAT10","SAVE10"],["Jl. …, Kota","Street …, City"],
["Kontak pembayaran","Payment contact"],["wajib · tidak tampil di grid","required · not shown on the grid"],
["Email / WA buat konfirmasi pembayaran","Email / WhatsApp for payment confirmation"],["biar admin bisa menghubungi","so the admin can reach you"],
["Kirim pesanan","Place order"],["Mengirim…","Sending…"],["Memproses…","Processing…"],["File ini bukan gambar yang bisa dibaca.","This file isn't a readable image."],
["Hapus foto","Remove photo"],["Tambah foto","Add photo"],
// selesai pesan + bayar
["Pesanan terkirim","Order sent"],["Menunggu pembayaran","Awaiting payment"],["Kode pesananmu","Your order code"],["Simpan kode ini","Save this code"],
["Pakai kode ini buat cek status atau minta ubah isi blok. Tidak perlu akun.","Use this code to check your status or request changes to your block. No account needed."],
["Blok tampil setelah pembayaran dicek dan isinya ditinjau admin.","Your block goes live once the payment is checked and the admin has reviewed it."],
["Tanya admin lewat live chat","Ask the admin via live chat"],["Beli blok lain","Buy another block"],["Lihat grid","View grid"],
["Kode pesanan","Order code"],["Simpan QR","Save QR"],["Salin nominal","Copy amount"],
["QR tidak bisa? Pakai QR biasa & ketik nominal","QR not working? Use the regular QR & type the amount"],
["Sudah bayar? Kirim bukti di live chat","Already paid? Send proof via live chat"],
["Admin mengecek pembayaran manual, lalu blokmu ditinjau sebelum tayang. Pantau lewat \"Cek pesanan\".","The admin checks payments manually, then reviews your block before it goes live. Track it under \"Check order\"."],
["Scan pakai DANA, GoPay, OVO, ShopeePay, atau m-banking. Nominal","Scan with DANA, GoPay, OVO, ShopeePay or mobile banking. The amount"],
["sudah terisi otomatis.","is already filled in."],["Masukkan nominal persis","Enter exactly"],["saat bayar.","when you pay."],
["QRIS untuk pembayaran","QRIS payment code"],["· total","· total"],
// cek pesanan
["Chat admin","Chat admin"],["Masukkan kode yang kamu dapat setelah memesan (formatnya","Enter the code you got after ordering (format:"],
["lalu 6 huruf/angka).","followed by 6 letters/numbers)."],["Cek","Check"],
["Kode belum lengkap. Formatnya SPN- lalu 6 huruf/angka.","That code isn't complete. The format is SPN- followed by 6 letters/numbers."],
["Mengecek pesanan…","Checking your order…"],["Kode tidak ditemukan","Code not found"],
["Cek lagi penulisannya. Kodenya ada di layar setelah kamu memesan.","Double-check the spelling. The code was shown on screen right after you ordered."],
["Terlalu sering mengecek","Too many checks"],["Tunggu beberapa menit lalu coba lagi.","Wait a few minutes and try again."],["Gagal mengecek","Couldn't check the order"],
["Menunggu bayar","Awaiting payment"],["Lunas · menunggu ACC","Paid · awaiting approval"],["Tayang","Live"],["Disembunyikan","Hidden"],["Ditolak","Rejected"],
["Kedaluwarsa (belum dibayar)","Expired (unpaid)"],["Dipesan","Ordered"],["Lunas","Paid"],["Ditinjau","Reviewed"],
["Belum ada pembayaran yang dikonfirmasi admin. Bayar pakai QR di bawah (nominal sudah terisi), lalu kirim bukti lewat live chat.","No payment has been confirmed by the admin yet. Pay with the QR below (the amount is already filled in), then send proof via live chat."],
["Pesan ulang","Order again"],["Pembayaran sudah diterima. Blokmu sedang ditinjau admin sebelum tampil.","Payment received. The admin is reviewing your block before it goes live."],
["Lihat blokku","View my block"],["Minta ubah isi blok","Request a block edit"],["tidak disebutkan","not given"],
// toast & pesan klien
["Segera dibuka! Penjualan belum dimulai","Opening soon! Sales haven't started yet"],["Maksimal 4 foto","Max 4 photos"],
["Ada file yang bukan gambar","One of the files isn't an image"],["Foto sudah dikecilkan semaksimal mungkin","Photos were shrunk as much as possible"],
["Blok belum muncul di grid, coba sebentar lagi","Your block isn't on the grid yet, try again shortly"],
["Sebutkan kode pesananmu di chat ya","Please mention your order code in the chat"],["Membuka live chat…","Opening live chat…"],
["Live chat belum termuat — ketuk “Chat admin” sekali lagi","Live chat hasn't loaded yet — tap “Chat admin” once more"],
["Live chat dibuka di tab baru","Live chat opened in a new tab"],["Ketuk “Chat admin” sekali lagi","Tap “Chat admin” once more"],
["Live chat admin belum diatur — atur Tawk.to ID di Admin › Pengaturan","Admin live chat isn't set up yet"],
["Live chat sedang tidak tersedia. Coba lagi sebentar ya.","Live chat is unavailable right now. Please try again shortly."],
["Grid belum termuat — mencoba lagi…","Grid hasn't loaded yet — retrying…"],["Koneksi terputus, data mungkin belum terbaru","Connection lost, the data may be out of date"],
["Ringkasan chat disalin, tempel di live chat ya","Chat summary copied — paste it into the live chat"],["Live chat admin dibuka","Admin live chat opened"],
// validasi form (klien)
["Penjualan sedang ditutup.","Sales are currently closed."],["Area sudah tidak kosong. Tutup lalu pilih area lain.","That area is no longer free. Close this and pick another area."],
["Nama/brand wajib diisi.","Name/brand is required."],["Logo wajib diunggah.","Please upload a logo."],["Link video harus dari YouTube atau TikTok.","The video link must be from YouTube or TikTok."],
["Paket Foto saja: tambahkan minimal 1 foto.","Photos only package: add at least 1 photo."],
["Paket Link web: isi website atau link toko online.","Web link package: enter a website or an online-store link."],
["Isi minimal satu: WhatsApp, Instagram, TikTok, YouTube atau Facebook.","Fill in at least one: WhatsApp, Instagram, TikTok, YouTube or Facebook."],
["Paket Video saja: isi link video YouTube/TikTok.","Video only package: enter a YouTube/TikTok video link."],["Isi kode promo atau teks promo.","Enter a promo code or promo text."],
["Kontak pembayaran wajib diisi (email atau WA) biar admin bisa menghubungi.","A payment contact is required (email or WhatsApp) so the admin can reach you."],
["Area baru saja dipesan orang lain. Tutup, lalu pilih area lain.","Someone just ordered that area. Close this, then pick another area."],
["Terlalu banyak pesanan dari jaringanmu. Tunggu sekitar 1 jam lalu coba lagi, atau tanya admin lewat live chat.","Too many orders from your network. Wait about an hour and try again, or ask the admin via live chat."],
["Nomor WhatsApp belum benar (contoh 0812…)","That WhatsApp number doesn't look right (e.g. 0812…)"],["Link harus diawali https://","Links must start with https://"],
["Link YouTube harus dari youtube.com","YouTube links must be from youtube.com"],["Link Facebook harus dari facebook.com","Facebook links must be from facebook.com"],
// error server publik
["Koneksi terputus. Cek internet lalu coba lagi.","Connection lost. Check your internet and try again."],["Server sedang sibuk. Coba lagi.","The server is busy. Please try again."],
["Terjadi kesalahan di server. Coba lagi sebentar.","Something went wrong on the server. Please try again shortly."],["Asal permintaan tidak diizinkan.","Request origin not allowed."],
["Kode tidak ditemukan.","Code not found."],["Pesanan tidak ditemukan.","Order not found."],["Blok tidak ditemukan.","Block not found."],["Gambar tidak ditemukan.","Image not found."],["Tidak ditemukan.","Not found."],
["Area baru saja dipesan orang lain. Pilih area lain.","Someone just ordered that area. Pick another area."],["Area sudah tidak kosong. Pilih area lain.","That area is no longer free. Pick another area."],
["Data terlalu besar. Kurangi ukuran/jumlah foto.","Too much data. Use fewer or smaller photos."],["Format harus JSON.","The format must be JSON."],
["Terlalu banyak percobaan. Coba lagi nanti.","Too many attempts. Please try again later."],["Terlalu banyak percobaan. Coba lagi 15 menit lagi.","Too many attempts. Try again in 15 minutes."],
["Area belum benar.","The area isn't valid."],["Area di luar grid.","The area is outside the grid."],["Area harus kelipatan 10 piksel.","The area must be in multiples of 10 pixels."],
["Area terlalu besar untuk satu pesanan.","That area is too large for one order."],["Data tidak terbaca.","Couldn't read the data."],["Email belum benar.","That email doesn't look right."],
["Kode pesanan belum benar.","That order code isn't valid."],["Kode promo hanya huruf/angka.","Promo codes can only contain letters and numbers."],["Logo wajib ada.","A logo is required."],
["Nomor ini sudah diblokir WhatsApp. Pakai nomor lain.","This number has been banned by WhatsApp. Please use another number."],
["Verifikasi anti-robot belum selesai.","The anti-bot check isn't finished yet."],["Verifikasi anti-robot gagal. Muat ulang halaman lalu coba lagi.","The anti-bot check failed. Reload the page and try again."],
["Pesanan ditolak.","Order rejected."],["Pesan terlalu panjang.","Message too long."],["Pesannya kosong.","The message is empty."],
// grid page
["Menu grid","Grid menu"],["Beranda","Home"],["Daftar Piksel","Pixel List"],["Daftar piksel","Pixel list"],["piksel terjual ·","pixels sold ·"],["tersisa","left"],["terjual","sold"],
["Grid sejuta piksel. Arahkan atau ketuk kotak untuk melihat isinya.","Million-pixel grid. Hover over or tap a square to see what's inside."],
["Cubit atau ketuk 2× untuk zoom","Pinch or double-tap to zoom"],["Pas","Fit"],["Pas layar","Fit to screen"],["Ukuran asli 1:1","Actual size 1:1"],
["Kami tidak bertanggung jawab atas isi situs eksternal. Logo & gambar © pemiliknya masing-masing.","We're not responsible for the content of external sites. Logos & images © their respective owners."],
["Info kotak","Square info"],["Klik untuk buka","Click to open"],["Area kosong","Empty area"],["Klik untuk beli","Click to buy"],["Lihat detail","View details"],
["Area ini sedang dipesan","This area is being ordered"],["Area ini masih kosong","This area is still free"],
["Ada pesanan yang menunggu di sini. Pilih area kosong lain ya.","There's a pending order here. Please pick another empty area."],
["Pasang logo, foto dan link usahamu di sini.","Put your business logo, photos and links here."],["Beli piksel ini","Buy these pixels"],
["Cari nama usaha…","Search business names…"],["Cari blok","Search blocks"],["Tidak ada blok yang cocok.","No matching blocks."],
// Tanya Nalo
["Tanya Nalo","Ask Nalo"],["Tanya Nalo (chat otomatis)","Ask Nalo (automatic chat)"],["Asisten otomatis · balas langsung","Automatic assistant · instant replies"],
["Tutup chat","Close chat"],["Mau ngobrol sama orang?","Want to talk to a person?"],["Chat admin (manusia)","Chat with admin (human)"],
["Harga?","Price?"],["Cara pesan","How to order"],["Cara bayar","How to pay"],["Tulis pertanyaanmu…","Type your question…"],["Pesan untuk Nalo","Message to Nalo"],
["Kirim","Send"],["Nalo sedang mengetik","Nalo is typing"],
["Hai, aku Nalo! Mau tanya apa soal Sejuta Piksel? Harga, cara pesan, cara bayar, atau cek pesanan pakai kode SPN, aku jawab langsung.","Hi, I'm Nalo! What would you like to know about Sejuta Piksel? Prices, how to order, how to pay, or checking an order with your SPN code — I'll answer right away."],
["Ketik kode pesananmu ya, contoh: SPN-AB12CD.","Type your order code, e.g. SPN-AB12CD."],
["Harganya Rp100 per piksel, minimal 10x10 piksel = Rp10.000.","It's Rp100 per pixel, with a minimum of 10x10 pixels = Rp10.000."],
["Maaf, Nalo lagi susah tersambung. Coba lagi sebentar, atau tekan Chat admin ya.","Sorry, Nalo is having trouble connecting. Try again in a moment, or tap Chat admin."],
["Pesannya kecepetan nih. Tunggu beberapa menit ya, atau tekan Chat admin.","You're sending messages too fast. Wait a few minutes, or tap Chat admin."],
["Harganya berapa?","How much does it cost?"],["Gimana cara pesannya?","How do I order?"],["Cara bayarnya gimana?","How do I pay?"]
];
const DICT=new Map(PAIRS);
const FIELD={"Nama/brand":"Name/brand","Deskripsi":"Description","Kode promo":"Promo code","Lokasi":"Location","Kontak pembayaran":"Payment contact","Logo":"Logo",
  "Link":"Link","Link YouTube":"YouTube link","Link Facebook":"Facebook link","Link dukungan":"Support link","Link toko online":"Online store link","Link website":"Website link",
  "Link video":"Video link","Gambar":"Image","Teks":"Text"};
const fld=f=>{const m=/^Foto (\d+)$/.exec(f);return m?"Photo "+m[1]:(FIELD[f]||f)};
// pola untuk teks berangka/dinamis (urut: paling spesifik dulu)
const PAT=[
 [/^(.*) — Pasang logomu di sejuta piksel$/,(_,a)=>a+" — Put your logo on a million pixels"],
 [/^Grid — (.*)$/,(_,a)=>"Grid — "+a],
 [/^· ([\d.]+) piksel ·$/,(_,a)=>"· "+a+" pixels ·"],
 [/^([\d.]+) piksel$/,(_,a)=>a+(a==="1"?" pixel":" pixels")],
 [/^Area (\d+×\d+) · ([\d.]+) piksel$/,(_,a,b)=>"Area "+a+" · "+b+" pixels"],
 [/^([\d.]+) piksel masih kosong · mulai (Rp[\d.]+)$/,(_,a,b)=>a+" pixels still free · from "+b],
 [/^Kotak (\d+×\d+) kepilih\. Mau lebih besar\? Ganti ke Pilih lalu seret\.$/,(_,a)=>a+" square selected. Want it bigger? Switch to Select and drag."],
 [/^: satu jari menggeser peta\. Ketuk kotak kosong buat pilih (\d+×\d+), atau ganti ke$/,(_,a)=>": one finger pans the map. Tap an empty square to pick "+a+", or switch to"],
 [/^PNG\/JPG\. Otomatis dikecilkan \(maks (\d+) KB\)\.$/,(_,a)=>"PNG/JPG. Automatically shrunk (max "+a+" KB)."],
 [/^Logo siap · (\d+ KB)( \(masih agak besar\))?$/,(_,a,b)=>"Logo ready · "+a+(b?" (still a bit large)":"")],
 [/^Foto (\d+)$/,(_,a)=>"Photo "+a],
 [/^Kode (SPN-[A-Z0-9]+) disalin — simpan baik-baik ya$/,(_,a)=>"Code "+a+" copied — keep it somewhere safe"],
 [/^Kode (\S+) disalin$/,(_,a)=>"Code "+a+" copied"],
 [/^Tersalin: (\d+)$/,(_,a)=>"Copied: "+a],
 [/^Pesan berisi kode (\S+) disalin — tempel di chat$/,(_,a)=>"Message with code "+a+" copied — paste it into the chat"],
 [/^Sebutkan kode (\S+) di chat ya$/,(_,a)=>"Please mention code "+a+" in the chat"],
 [/^Blok (\d+×\d+) · (Rp[\d.]+)$/,(_,a,b)=>"Block "+a+" · "+b],
 [/^Kedaluwarsa — pesanan ini belum dibayar lebih dari (\d+) jam, jadi areanya dilepas lagi\. Silakan pesan ulang\.$/,(_,a)=>"Expired — this order went unpaid for more than "+a+" hours, so the area was released. Please order again."],
 [/^Alasan: ([\s\S]*)$/,(_,a)=>"Reason: "+(a==="tidak disebutkan"?"not given":a)],
 [/^Blok minimal (\d+)×(\d+)\.$/,(_,a,b)=>"Blocks must be at least "+a+"×"+b+"."],
 [/^Maksimal (\d+) foto\.$/,(_,a)=>"Max "+a+" photos."],
 [/^Maksimal (\d+) karakter ya\.$/,(_,a)=>"Max "+a+" characters, please."],
 [/^(Instagram|TikTok): tulis username, contoh @namatoko$/,(_,a)=>a+": enter a username, e.g. @yourshop"],
 [/^Link belum benar: ([\s\S]+)$/,(_,a)=>"That link doesn't look right: "+a],
 [/^(.+) wajib diisi\.$/,(_,a)=>fld(a)+" is required."],
 [/^(.+) terlalu panjang \(maks (\d+) karakter\)\.$/,(_,a,b)=>fld(a)+" is too long (max "+b+" characters)."],
 [/^(.+) terlalu panjang\.$/,(_,a)=>fld(a)+" is too long."],
 [/^(.+) belum benar\.$/,(_,a)=>fld(a)+" isn't valid."],
 [/^(.+) harus diawali https:\/\/$/,(_,a)=>fld(a)+" must start with https://"],
 [/^(.+) tidak boleh berisi nama\/sandi\.$/,(_,a)=>fld(a)+" can't contain login details."],
 [/^(.+) tidak didukung\.$/,(_,a)=>fld(a)+" isn't supported."],
 [/^(.+) bukan gambar yang valid\.$/,(_,a)=>fld(a)+" isn't a valid image."],
 [/^(.+) harus JPG, PNG, atau WebP\.$/,(_,a)=>fld(a)+" must be JPG, PNG or WebP."],
 [/^(.+) rusak\.$/,(_,a)=>fld(a)+" is corrupted."],
 [/^(.+) terlalu besar \(maks (\d+) KB\)\.$/,(_,a,b)=>fld(a)+" is too large (max "+b+" KB)."],
 [/^1\.000\.000 piksel · (Rp[\d.]+)\/piksel · Pasang usahamu di sini!$/,(_,a)=>"1.000.000 pixels · "+a+"/pixel · Put your business here!"],
 [/^(\d+) dari (\d+) blok tayang$/,(_,a,b)=>a+" of "+b+" live blocks"],
 [/^(\d+×\d+) px · posisi (\d+,\d+)( · tuan rumah)?$/,(_,a,b,c)=>a+" px · position "+b+(c?" · host":"")],
 [/^(\d+×\d+) px · tuan rumah$/,(_,a)=>a+" px · host"],
 [/^Posisi (\d+,\d+) · (\d+×\d+) px · (Rp[\d.]+)$/,(_,a,b,c)=>"Position "+a+" · "+b+" px · "+c],
 [/^Cek pesanan (SPN-[A-Z0-9]+)$/,(_,a)=>"Check order "+a],
 [/^baru saja$/,()=>"just now"],[/^(\d+) mnt lalu$/,(_,a)=>a+" min ago"],[/^(\d+) jam lalu$/,(_,a)=>a+" h ago"],[/^(\d+) hari lalu$/,(_,a)=>a+(a==="1"?" day ago":" days ago")]
];
const norm=s=>s.replace(/\s+/g," ");
function tr(s){
  const m=/^([\s.,;:·|—–-]*)([\s\S]*?)([\s.,;:·|—–-]*)$/.exec(s);let core=m[2],tail=m[3];
  if(!DICT.has(norm(core))&&DICT.has(norm(core+tail.trim()))){core+=tail.trim();tail=tail.replace(/\S/g,"")}m[3]=tail;
  if(!core||!/[A-Za-z]/.test(core))return s;
  const k=norm(core);let o=DICT.get(k);
  if(o==null)for(const p of PAT){const mm=p[0].exec(k);if(mm){o=p[1].apply(null,mm);break}}
  if(o==null&&tail.trim()){const k2=norm(core+tail.trim());for(const p of PAT){const mm=p[0].exec(k2);if(mm){o=p[1].apply(null,mm);m[3]=tail.replace(/\S/g,"");break}}}
  return o==null?s:m[1]+o+m[3];
}
const t=s=>lang==="en"?tr(String(s==null?"":s)):s;

// ---------- penerap DOM ----------
const ATTRS=["placeholder","aria-label","title","alt"],SKIP={SCRIPT:1,STYLE:1,NOSCRIPT:1,svg:1,SVG:1,CANVAS:1};
const TX=new WeakMap(),AT=new WeakMap();
const isSkip=el=>!!(SKIP[el.tagName]||el.hasAttribute("data-noi18n")||el.getAttribute("translate")==="no");
function skipUp(el){for(;el&&el.nodeType===1;el=el.parentElement){if(isSkip(el))return true}return false}
function doText(n){
  if(n.parentElement&&n.parentElement.tagName==="TEXTAREA")return;   // isi ketikan pengguna tidak disentuh
  const r=TX.get(n);
  if(lang==="id"){if(r&&n.data===r.o)n.data=r.s;if(r)TX.delete(n);return}
  if(r&&n.data===r.o)return;
  const s=n.data,o=tr(s);if(o!==s){TX.set(n,{s,o});n.data=o}else if(r)TX.delete(n);
}
function doAttrs(el){
  let rec=AT.get(el);
  for(const a of ATTRS){if(!el.hasAttribute(a))continue;const v=el.getAttribute(a),r=rec&&rec[a];
    if(lang==="id"){if(r){if(v===r.o)el.setAttribute(a,r.s);delete rec[a]}continue}
    if(r&&v===r.o)continue;
    const o=tr(v);if(o!==v){if(!rec){rec={};AT.set(el,rec)}rec[a]={s:v,o};el.setAttribute(a,o)}else if(r)delete rec[a];
  }
}
function walk(root){
  if(!root)return;
  if(root.nodeType===3){if(root.parentElement&&!skipUp(root.parentElement))doText(root);return}
  if(root.nodeType!==1&&root.nodeType!==9)return;
  if(root.nodeType===1&&skipUp(root))return;
  if(root.nodeType===1)doAttrs(root);
  const w=document.createTreeWalker(root,5,{acceptNode:n=>n.nodeType===1?(isSkip(n)?2:1):1});
  let n;while((n=w.nextNode())){if(n.nodeType===3)doText(n);else doAttrs(n)}
}
function fixTitle(){const ti=document.querySelector("title");if(ti)walk(ti)}
let obs=null;
function onMut(list){
  if(lang!=="en"){return}
  for(const m of list){
    if(m.type==="characterData"){const p=m.target.parentElement;if(p&&!skipUp(p))doText(m.target)}
    else if(m.type==="attributes"){if(!skipUp(m.target))doAttrs(m.target)}
    else m.addedNodes.forEach(walk);
  }
  obs.takeRecords();   // buang mutasi buatan kita sendiri (tidak ada kode lain yang jalan di sini)
}
function startObs(){if(obs)return;obs=new MutationObserver(onMut);obs.observe(D,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS})}
startObs();

// ---------- tombol ID | EN ----------
const css=`
.langbtn{position:relative;flex:none;display:grid;grid-template-columns:1fr 1fr;align-items:center;width:76px;height:46px;padding:4px;border-radius:14px;
  border:1px solid var(--line2);background:rgba(var(--fg),.06);color:var(--mut);font:inherit;font-size:12.5px;font-weight:800;letter-spacing:.04em;cursor:pointer;
  -webkit-tap-highlight-color:transparent;transition:transform .2s var(--out,ease),background-color .2s;isolation:isolate}
.langbtn:active{transform:scale(.94)}
@media(hover:hover){.langbtn:hover{background:rgba(var(--fg),.12)}}
.langbtn:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.langbtn .lk{position:relative;z-index:1;text-align:center;line-height:1;transition:color .35s var(--sp,ease)}
.langbtn .lth{position:absolute;z-index:0;top:4px;bottom:4px;left:4px;width:calc(50% - 4px);border-radius:10px;
  background:var(--acc);box-shadow:0 2px 8px rgba(var(--acc-rgb),.35),inset 0 1px 0 rgba(255,255,255,.25);transition:transform .45s var(--sp,cubic-bezier(.32,.72,0,1))}
html[data-lang="en"] .langbtn .lth{transform:translateX(100%)}
html[data-lang="id"] .langbtn .lk:first-of-type,html[data-lang="en"] .langbtn .lk:nth-of-type(2){color:var(--on-acc)}
@media(max-width:400px){.langbtn{width:64px;height:42px;font-size:11.5px;border-radius:12px}.langbtn .lth{border-radius:9px}}
html.lite .langbtn .lth,html.lite .langbtn .lk{transition-duration:.01s}
@media(prefers-reduced-motion:reduce){.langbtn .lth,.langbtn .lk{transition-duration:.01s!important}}
html.lang-fade body{transition:opacity .16s ease}html.lang-fade.lang-out body{opacity:.35}`;
function addCss(){if(document.getElementById("i18nCss"))return;const st=document.createElement("style");st.id="i18nCss";st.textContent=css;(document.head||D).appendChild(st)}
addCss();
function label(b){b.setAttribute("aria-label",lang==="en"?"Language: English. Switch to Bahasa Indonesia":"Bahasa: Indonesia. Ganti ke English");
  b.setAttribute("title",lang==="en"?"Bahasa Indonesia":"English");b.setAttribute("aria-pressed",lang==="en"?"true":"false")}
function mount(){
  document.querySelectorAll(".thbtn").forEach(th=>{
    const prev=th.previousElementSibling;if(prev&&prev.classList.contains("langbtn"))return;
    const b=document.createElement("button");b.type="button";b.className="langbtn";b.setAttribute("data-noi18n","");b.setAttribute("translate","no");
    b.innerHTML='<i class="lth" aria-hidden="true"></i><span class="lk" lang="id">ID</span><span class="lk" lang="en">EN</span>';
    b.onclick=()=>set(lang==="en"?"id":"en",true);label(b);th.parentNode.insertBefore(b,th)});
}
const subs=[];
function apply(){
  D.lang=lang;D.dataset.lang=lang;
  subs.forEach(f=>{try{f(lang)}catch(e){console.warn(e)}});   // halaman membangun ulang teksnya dulu…
  if(document.body)walk(document.body);fixTitle();               // …lalu semuanya diterjemahkan sekali jalan
  document.querySelectorAll(".langbtn").forEach(label);
  if(obs)obs.takeRecords();
}
function set(l,anim){
  l=l==="en"?"en":"id";
  try{localStorage.setItem(KEY,l)}catch(e){}
  if(l===lang)return;
  lang=l;
  const lite=D.classList.contains("lite")||matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(anim&&!lite&&document.startViewTransition){try{document.startViewTransition(apply);return}catch(e){}}
  if(anim&&!lite){D.classList.add("lang-fade","lang-out");setTimeout(()=>{apply();D.classList.remove("lang-out");setTimeout(()=>D.classList.remove("lang-fade"),200)},140);return}
  apply();
}
window.I18N={lang:()=>lang,set,t,tr,on:f=>subs.push(f),mount,walk};
function ready(){addCss();mount();if(lang==="en"){walk(document.body);fixTitle()}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",ready);else ready();
})();
