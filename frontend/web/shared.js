/* Sejuta Piksel Nalar — logika bersama LIVE (state di memori dari /api lewat spn-data.js, gambar blok, detail blok, toast, sheet). */
(function(){
"use strict";
const PS=window.PS={};
const N=PS.N=1000;
const MAXIMG=PS.MAXIMG=110*1024;PS.MAXGALIMG=190*1024;   // batas server: logo 120 KB, foto 200 KB
PS.MAXGAL=4;
PS.RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const FONT=PS.FONT='-apple-system,BlinkMacSystemFont,"SF Pro Text","Inter",system-ui,"Segoe UI",Roboto,sans-serif';
const fmt=PS.fmt=n=>Math.round(n).toLocaleString("id-ID");
PS.rp=n=>"Rp"+fmt(n);
const esc=PS.esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
PS.$=id=>document.getElementById(id);
PS.defaults={price:100,minBlock:10,siteName:"Sejuta Piksel Nalar",qrisText:"QRIS · a.n. NAMA_TOKO",qrisImg:null,open:true,chatType:"link",chatValue:"",tawkId:"",supportUrl:"https://example.com/dukung",gridUrl:"",publicUrl:""};
// alamat situs saudara (bisa diganti lewat Admin › Pengaturan gridUrl/publicUrl)
PS.GRID_URL="https://sejutapikselnalar-grid.pages.dev";PS.PUBLIC_URL="https://sejutapikselnalar.pages.dev";
const COLORS=PS.COLORS=["#ff6b6b","#ffc928","#34d399","#4dabf7","#b197fc","#ff922b","#20c997","#f783ac","#74c0fc","#ffd43b","#69db7c","#e599f7"];

// ---------- state (LIVE) ----------
// Tidak ada data contoh. Halaman mengisi PS.S dari SPN.loadPublic()/SPN.admin.load(); PS.load() hanya membaca salinan memori itu.
const overlap=PS.overlap=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;
// hiasan landing (inisial di ubin/gelembung) — bukan blok, bukan usaha sungguhan
PS.DECOR=["Usaha Kamu","Brand Kamu","Toko Kamu","Jasa Kamu","Kedai Kamu","Logo Kamu","Karya Kamu","Promo Kamu","Kreasi Kamu","Tim Sejuta Piksel","Merek Baru","Warung Kamu","Studio Kamu","Kopi Kamu","Online Shop","Ide Kamu","Bisnis Kamu","Produk Kamu","Kelas Kamu","Komunitas","Event Kamu","Konten Kamu","Desain Kamu","Menu Kamu","Galeri Kamu"];
PS.empty=()=>({v:3,live:true,loading:true,blocks:[],settings:Object.assign({},PS.defaults),log:[]});
PS.S=null;
PS.load=function(){const S=PS.S||PS.empty();S.settings=Object.assign({},PS.defaults,S.settings||{});S.log=S.log||[];
  S.blocks.forEach(b=>{b.links=b.links||{};b.gallery=b.gallery||[];if(!b.pay)b.pay="unpaid"});return S};
PS.use=S=>{PS.S=S;return PS.load()};
PS.save=()=>true;
PS.addLog=(S,type,text)=>{S.log.unshift({t:Date.now(),type,text});if(S.log.length>300)S.log.length=300};
PS.normCode=v=>{let c=String(v||"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(c.startsWith("SPN"))c=c.slice(3);return c?"SPN-"+c:""};
PS.waLink=(num,text)=>"https://wa.me/"+String(num||"").replace(/\D/g,"")+"?text="+encodeURIComponent(text);
// ---------- kanal chat pembeli (diatur admin: wa / link live chat / email) ----------
PS.CHAT={tawk:["live chat","Live chat Tawk.to",""],wa:["WhatsApp","Nomor WhatsApp admin","0812xxxxxxxx"],link:["live chat","Link live chat","https://tawk.to/chat/…"],email:["email","Email admin","nama@domain.com"]};
PS.chat=function(st,text){const t=st.chatType in PS.CHAT?st.chatType:"tawk",v=String(st.chatValue||"").trim(),label=PS.CHAT[t][0];let href="";
  if(t==="tawk")return{href:"",label,ready:false,type:t};
  if(v){if(t==="wa"){const d=v.replace(/\D/g,"").replace(/^0/,"62");if(d.length>=10)href="https://wa.me/"+d+"?text="+encodeURIComponent(text)}
    else if(t==="email"){if(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v))href="mailto:"+v+"?subject="+encodeURIComponent(st.siteName||"Pesanan")+"&body="+encodeURIComponent(text)}
    else if(/^https?:\/\/\S+\.\S+/.test(v))href=v}
  return{href,label,ready:!!href,type:t}};
PS.chatA=function(st,text,txt,cls,extra){const c=PS.chat(st,text);
  return'<a class="'+(cls||"btn ok block")+'" '+(extra||"")+(c.ready?' href="'+esc(c.href)+'" target="_blank" rel="noopener"':' href="#" data-chatoff="1" data-msg="'+esc(text)+'"')+'>'+esc(txt.replace("{k}",c.label))+'</a>'};
PS.setChat=function(a,st,text,txt){const c=PS.chat(st,text);a.textContent=txt.replace("{k}",c.label);
  if(c.ready){a.href=c.href;a.target="_blank";a.rel="noopener";delete a.dataset.chatoff}else{a.href="#";a.removeAttribute("target");a.dataset.chatoff="1";a.dataset.msg=text}};
// Tawk.to ID: terima "propertyId/widgetId", link embed.tawk.to/… atau tawk.to/chat/…
PS.normUrl=function(v){v=String(v||"").trim();if(!v)return"";if(!/^https:\/\/[^\s/$.?#][^\s]*\.[^\s]{2,}/i.test(v))return null;try{const u=new URL(v);return u.protocol==="https:"?u.href.replace(/\/$/,""):null}catch(e){return null}};
PS.normTawk=function(v){v=String(v||"").trim();if(!v)return"";v=v.replace(/^https?:\/\/(embed\.)?tawk\.to\/(chat\/)?/i,"").replace(/[?#].*$/,"").replace(/\/+$/,"");
  const m=v.match(/^([a-z0-9]{8,40})\/([a-z0-9]{3,20})$/i);return m?m[1]+"/"+m[2]:null};
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest('[data-chatoff="1"]');if(!a)return;e.preventDefault();
  if(window.SPN_TAWK&&window.SPN_TAWK.ready()){window.SPN_TAWK.open(a.dataset.msg||"");return}
  const c=PS.chat(PS.load().settings,a.dataset.msg||"");if(c.ready){window.open(c.href,"_blank","noopener");return}
  PS.toast("Live chat sedang tidak tersedia. Coba lagi sebentar ya.","info")});
PS.statusOf=function(b){if(b.status==="no")return{k:"no",t:"Ditolak",c:"st-no"};if(b.status==="ok")return b.hidden?{k:"hid",t:"Disembunyikan",c:"st-hid"}:{k:"ok",t:"Tayang",c:"st-ok"};
  return b.pay==="paid"?{k:"paid",t:"Lunas · menunggu ACC",c:"st-paid"}:{k:"wait",t:"Menunggu bayar",c:"st-wait"}};
PS.visible=b=>b.status==="ok"&&!b.hidden;
PS.occupies=b=>b.status!=="no";
PS.sold=S=>S.blocks.filter(PS.visible).reduce((a,b)=>a+b.w*b.h,0);
PS.priceOf=(b,S)=>b.total!=null?b.total:b.w*b.h*(b.price||S.settings.price);

// ---------- gambar blok ----------
const imgCache=PS.imgCache={};
PS.initials=n=>String(n).split(/\s+/).filter(Boolean).slice(0,2).map(s=>s[0]).join("").toUpperCase();
function shade(hex,a){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(v+(a<0?v*a:(255-v)*a))));return"rgb("+f(r)+","+f(g)+","+f(b)+")"}
PS.shade=shade;
PS.placeholder=function(ctx,b,x,y,w,h){
  const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,shade(b.color,.12));g.addColorStop(1,shade(b.color,-.22));
  ctx.fillStyle=g;ctx.fillRect(x,y,w,h);const m=Math.min(w,h);
  ctx.fillStyle="rgba(255,255,255,.2)";ctx.beginPath();ctx.arc(x+w*.8,y+h*.22,m*.3,0,7);ctx.fill();
  const big=w>=110&&h>=64;
  ctx.fillStyle="#0b1628";ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.font="800 "+Math.max(5,Math.floor(m*(big?.34:.44)))+"px "+FONT;
  ctx.fillText(PS.initials(b.name),x+w/2,y+h*(big?.42:.5));
  if(big){let fs=Math.max(10,Math.min(17,Math.floor(h*.13)));ctx.font="700 "+fs+"px "+FONT;let t=b.name;
    while(ctx.measureText(t).width>w*.88&&t.length>3)t=t.slice(0,-2);if(t!==b.name)t=t.replace(/.$/,"…");
    ctx.fillText(t,x+w/2,y+h*.78)}
};
// ---------- visual pengganti (logo belum termuat) ----------
const ICP={
 cup:"M4 8h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 9h1.6a2.6 2.6 0 0 1 0 5.2H16v-1.7h1.6a.9.9 0 0 0 0-1.8H16zM3 19.5h15V21H3zM8 2.5c.9 1 .9 2 0 3l1 .9c1.3-1.4 1.3-3 0-4.6zM11.5 2.5c.9 1 .9 2 0 3l1 .9c1.3-1.4 1.3-3 0-4.6z",
 bowl:"M2 11h20a10 10 0 0 1-20 0zM7.5 19.6h9V21h-9zM7 3.5c1 1.2 1 2.4 0 3.6l1.1.8c1.4-1.7 1.4-3.5 0-5.2zM11.4 3.5c1 1.2 1 2.4 0 3.6l1.1.8c1.4-1.7 1.4-3.5 0-5.2zM15.8 3.5c1 1.2 1 2.4 0 3.6l1.1.8c1.4-1.7 1.4-3.5 0-5.2z",
 wrench:"M14.7 2.6a5.4 5.4 0 0 0-5.5 7.1L2.6 16.3a1.9 1.9 0 0 0 0 2.7l2.4 2.4a1.9 1.9 0 0 0 2.7 0l6.6-6.6a5.4 5.4 0 0 0 7.1-5.5l-3.3 3.3-3-.8-.8-3z",
 shirt:"M8.5 3 3 6.2l2.2 4.1 1.8-.9V21h10V9.4l1.8.9L21 6.2 15.5 3a3.5 3.5 0 0 1-7 0z",
 phone:"M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 3v12.5h10V5zm3.5 14v1.3h3V19z",
 leaf:"M20.5 3.5C9.5 3.5 4 8.5 4 15.5c0 1.6.4 3 1 4.3l1.6-.8C8.8 13.6 12.5 10.6 17 8.4c-4.2 3-7.2 6.7-9 11.6 1 .4 2.1.6 3.2.6 7.2 0 10.4-6.4 9.3-17.1z",
 cake:"M4 12.5h16V21H4zM6 9h12v3H6zM12 2.6c1.2 1.4 1.7 2.4 1.7 3.3a1.7 1.7 0 0 1-3.4 0c0-.9.5-1.9 1.7-3.3z",
 scissors:"M6 2.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zm0 2a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM6 14.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zm0 2a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM8.6 8.2 21.5 19l-1.4 1.6L7.4 9.9zM20.1 3.4l1.4 1.6-8 6.7-1.6-1.3zM10 13.4l1.5 1.3-3 2.5-1.2-1.6z",
 key:"M7 6.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11zm0 3.3a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zM12 11h10v2.2h-2v3h-2.2v-3h-1.6v2.2H14v-2.2h-2z",
 camera:"M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zm8 2.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z",
 game:"M7 7h10a5 5 0 0 1 4.7 6.8l-1.1 2.8a2.5 2.5 0 0 1-4.2.8L14.5 15h-5l-1.9 2.4a2.5 2.5 0 0 1-4.2-.8l-1.1-2.8A5 5 0 0 1 7 7zm-1.2 3v1.6H4.2v1.8h1.6V16h1.8v-1.6h1.6v-1.8H7.6V10zm11 0a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zm-2.2 2.2a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2z",
 honey:"M7 3.5h10v3H7zM6 7.5h12a1 1 0 0 1 1 1V19a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V8.5a1 1 0 0 1 1-1zm6 4.5-2.6 1.5v3L12 18l2.6-1.5v-3z",
 fish:"M2 12c3-5.2 9.2-6.3 14.2-3.1L20.5 6v12l-4.3-2.9C11.2 18.3 5 17.2 2 12zm5.5-1.2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z",
 book:"M3 4.5h6.5A2.5 2.5 0 0 1 12 7v13.5a2.3 2.3 0 0 0-2.3-2H3zM21 4.5h-6.5A2.5 2.5 0 0 0 12 7v13.5a2.3 2.3 0 0 1 2.3-2H21z",
 flame:"M12 2c1 4.2 6.5 6 6.5 12.3a6.5 6.5 0 0 1-13 0c0-3.3 1.6-5.4 3.3-6.6-.1 2.2.9 3.6 2.2 3.6 0-3.2-1.1-6.2 1-9.3z",
 bag:"M5.5 8h13l1.2 13.5H4.3zM8.6 8V6.4a3.4 3.4 0 0 1 6.8 0V8h-1.8V6.4a1.6 1.6 0 0 0-3.2 0V8z",
 bolt:"M13.5 2 4 14h7l-1.5 8L19 10h-7z",
 drop:"M12 2.2s7.2 7.6 7.2 12.3a7.2 7.2 0 0 1-14.4 0C4.8 9.8 12 2.2 12 2.2z",
 palette:"M12 3a9 9 0 0 0 0 18c1 0 1.6-.7 1.6-1.5 0-1-.8-1.3-.8-2.2 0-.9.7-1.4 1.6-1.4H16a5 5 0 0 0 5-5c0-4.4-4-7.9-9-7.9zM7.5 10a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2zm3-4.2a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2zm5 0a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2z",
 chicken:"M15.2 2.6a6.3 6.3 0 0 1 2.4 12.1l-5 5 .7 1.4-1.9 1-1.1-2.1-2.1-1.1 1-1.9 1.4.7 5-5A6.3 6.3 0 0 1 15.2 2.6z",
 store:"M3 4h18l1 5a3 3 0 0 1-5.5 1.6A3 3 0 0 1 12 10.6a3 3 0 0 1-4.5 0A3 3 0 0 1 2 9zM4 12.5h16V21h-5.5v-5h-5v5H4z"
};
const ICON_OF={"Warung Bu Sri":"bowl","Cilok Mas Jo":"bowl","Kopi Senja":"cup","Bengkel Pak Darto":"wrench","Laundry Kilat":"drop","Toko Tani Makmur":"leaf","Batik Sekar":"palette","Jasa Desain Rara":"palette","Bakso Gajah":"bowl","Les Privat Pintar":"book","Konter Pulsa Jaya":"bolt","Keripik Mbok Nah":"bag","Studio Foto Ceria":"camera","Sablon Kaos Kita":"shirt","Martabak Bang Ucok":"cake","Rental PS Gamer":"game","Kue Basah Ummi":"cake","Tukang Kunci 24j":"key","Sayur Segar Pagi":"leaf","Madu Hutan Asli":"honey","Servis HP Tekno":"phone","Jahit Bu Ani":"scissors","Ayam Geprek Mantul":"chicken","Bibit Ikan Lele":"fish","Pangkas Rambut Oke":"scissors","Sambal Mak Ijah":"flame","Distro Lokal 56":"shirt"};
const GAL_OF={bowl:["Menu andalan","Porsi jumbo","Warung kami"],cup:["Kopi susu aren","Biji lokal","Pojok senja"],wrench:["Servis cepat","Ganti oli","Bengkel kami"],drop:["6 jam beres","Wangi & rapi","Antar-jemput"],leaf:["Bibit pilihan","Panen segar","Kebun kami"],palette:["Karya terbaru","Proses kerja","Portofolio"],book:["Belajar asyik","Materi lengkap","Kelas kecil"],bolt:["Pulsa & kuota","Isi ulang listrik","Konter kami"],bag:["Kemasan baru","Rasa balado","Oleh-oleh"],camera:["Foto wisuda","Foto keluarga","Studio kami"],shirt:["Koleksi baru","Desain lokal","Sablon rapi"],cake:["Menu favorit","Pesanan hajatan","Fresh tiap hari"],game:["Main bareng","Game terbaru","Ruang main"],key:["Duplikat kunci","Siaga 24 jam","Kios kami"],honey:["Madu murni","Dari petani","Botol baru"],phone:["Ganti LCD","Ganti baterai","Meja servis"],scissors:["Potong rapi","Hasil jahitan","Tempat kami"],chicken:["Geprek korek","Paket hemat","Dapur kami"],fish:["Bibit sehat","Siap tebar","Kolam kami"],flame:["Sambal bawang","Sambal ijo","Botolan"],store:["Produk kami","Promo","Toko kami"]};
const P2D={};const pth=k=>P2D[k]||(P2D[k]=new Path2D(ICP[k]||ICP.store));
PS.iconOf=b=>ICON_OF[b&&b.name]||"store";
PS.drawIcon=function(ctx,k,cx,cy,size,col){ctx.save();ctx.translate(cx-size/2,cy-size/2);ctx.scale(size/24,size/24);ctx.fillStyle=col;ctx.fill(pth(k),"evenodd");ctx.restore()};
function rr(ctx,x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
PS.rr=rr;
// logo pengganti: latar gradasi + lencana bulat berisi ikon + nama kalau muat
PS.demoLogo=function(ctx,b,x,y,w,h){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();PS._demoLogo(ctx,b,x,y,w,h);ctx.restore()};
PS._demoLogo=function(ctx,b,x,y,w,h){const m=Math.min(w,h),c=b.color,k=PS.iconOf(b);
  const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,shade(c,.18));g.addColorStop(1,shade(c,-.25));ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
  if(m<6){return}
  ctx.fillStyle="rgba(255,255,255,.16)";ctx.beginPath();ctx.arc(x+w*.86,y+h*.12,m*.42,0,7);ctx.fill();
  const big=w>=90&&h>=70,bx=x+w/2,by=y+h*(big?.4:.5),R=m*(big?.3:.36);
  ctx.fillStyle="rgba(11,22,40,.22)";ctx.beginPath();ctx.arc(bx,by+R*.1,R*1.02,0,7);ctx.fill();
  ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(bx,by,R,0,7);ctx.fill();
  ctx.strokeStyle=shade(c,-.1);ctx.lineWidth=Math.max(1,R*.1);ctx.beginPath();ctx.arc(bx,by,R*.84,0,7);ctx.stroke();
  PS.drawIcon(ctx,k,bx,by,R*1.15,shade(c,-.45));
  if(big){let fs=Math.max(9,Math.min(16,Math.floor(h*.12)));ctx.font="800 "+fs+"px "+FONT;ctx.textAlign="center";ctx.textBaseline="middle";let t=b.name;
    while(ctx.measureText(t).width>w*.9&&t.length>3)t=t.slice(0,-2);if(t!==b.name)t=t.replace(/.$/,"…");
    ctx.fillStyle="#0b1628";ctx.fillText(t,x+w/2,y+h*.8)}};
PS.imgSrc=u=>{u=String(u||"");return /^\/api\/img\/[\w\/.-]+$/.test(u)||/^data:image\/(png|jpeg|webp);base64,/.test(u)||/^blob:/.test(u)?u:""};
PS.getImg=function(key,src,onload){src=PS.imgSrc(src);if(!src)return {complete:false,naturalWidth:0};let im=imgCache[key];if(im&&im._src===src)return im;
  im=new Image();im._src=src;im.onload=()=>onload&&onload();im.src=src;imgCache[key]=im;return im};
PS.drawContain=function(ctx,im,x,y,w,h,bg){ctx.fillStyle=bg||"#fff";ctx.fillRect(x,y,w,h);
  const r=Math.min(w/im.naturalWidth,h/im.naturalHeight),iw=im.naturalWidth*r,ih=im.naturalHeight*r;ctx.drawImage(im,x+(w-iw)/2,y+(h-ih)/2,iw,ih)};
PS.drawBlock=function(ctx,b,x,y,w,h,onload){
  if(b.logo){const im=PS.getImg(b.id,b.logo,onload);if(im.complete&&im.naturalWidth){PS.drawContain(ctx,im,x,y,w,h);return}}
  PS.placeholder(ctx,b,x,y,w,h)};
PS.thumb=function(c,b,onload){const x=c.getContext("2d"),W=c.width,H=c.height;x.clearRect(0,0,W,H);
  if(b.logo){const im=PS.getImg(b.id,b.logo,()=>PS.thumb(c,b));if(im.complete&&im.naturalWidth){PS.drawContain(x,im,0,0,W,H);return}}
  PS.placeholder(x,b,0,0,W,H)};
// peta mini seluruh grid
PS.drawMap=function(c,S,opt){opt=opt||{};const x=c.getContext("2d"),W=c.width,k=W/N;const T=PS.cv();x.fillStyle=T.cell;x.fillRect(0,0,W,W);
  x.fillStyle=T.cell2;for(let i=0;i<N;i+=100)for(let j=0;j<N;j+=100)if(((i+j)/100)%2===0)x.fillRect(i*k,j*k,100*k,100*k);
  for(const b of S.blocks){if(!PS.visible(b))continue;x.fillStyle=b.color;x.fillRect(b.x*k,b.y*k,Math.max(1,b.w*k),Math.max(1,b.h*k))}
  if(opt.hl){const b=opt.hl,p=Math.max(3,6*k*10);x.strokeStyle=PS.cv().acc;x.lineWidth=Math.max(2,W/120);
    x.fillStyle="rgba("+PS.cv().accRgb+",.45)";x.fillRect(b.x*k,b.y*k,Math.max(2,b.w*k),Math.max(2,b.h*k));
    x.strokeRect(b.x*k-p,b.y*k-p,b.w*k+2*p,b.h*k+2*p)}};

// ---------- kompres gambar ----------
function loadFile(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file);const im=new Image();im.onload=()=>res(im);im.onerror=()=>{URL.revokeObjectURL(u);rej()};im.src=u})}
PS.compress=async function(file,maxDim,maxBytes,bg){let im;try{im=await loadFile(file)}catch(e){return null}
  let dim=maxDim,out=null;
  for(let round=0;round<5;round++){const k=Math.min(1,dim/Math.max(im.naturalWidth,im.naturalHeight));
    const c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=Math.max(1,Math.round(im.naturalHeight*k));
    const x=c.getContext("2d");x.fillStyle=bg||"#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
    for(const q of[.82,.7,.58,.46]){const url=c.toDataURL("image/jpeg",q);const bytes=Math.round((url.length-23)*.75);out={url,bytes,over:bytes>maxBytes};if(bytes<=maxBytes)return out}
    dim=Math.round(dim*.75)}
  return out};
PS.kb=b=>Math.max(1,Math.round(b/1024))+" KB";

// ---------- link ----------
PS.LINKS=[["web","Website","WEB","#3b82f6"],["wa","Chat WhatsApp","WA","#16a34a"],["ig","Instagram","IG","#d62976"],["tt","TikTok","TT","#111"],["shop","Toko online","TOKO","#ee4d2d"],["yt","YouTube","YT","#e11d48"],["fb","Facebook","FB","#1877f2"],["dukung","Dukung","DUKUNG","#f59e0b"]];
PS.linkHref=function(k,v){if(!v)return"#";if(k==="wa")return"https://wa.me/"+v;if(k==="ig")return"https://instagram.com/"+v;if(k==="tt")return"https://www.tiktok.com/@"+v;return /^https:\/\//i.test(v)?v:"#"};
PS.normLink=function(k,raw){const v=String(raw||"").trim();if(!v)return{ok:true,val:""};
  if(k==="wa"){let d=v.replace(/[^\d]/g,"");if(d.startsWith("0"))d="62"+d.slice(1);else if(d.startsWith("8"))d="62"+d;return d.length>=10&&d.length<=15?{ok:true,val:d}:{ok:false,msg:"Nomor WhatsApp belum benar (contoh 0812…)"}}
  if(k==="ig"||k==="tt"){let h=v.replace(/^https?:\/\/(www\.)?(instagram\.com|tiktok\.com)\/@?/i,"").replace(/^@/,"").split(/[/?#]/)[0];
    return /^[\w.]{2,30}$/.test(h)?{ok:true,val:h}:{ok:false,msg:(k==="ig"?"Instagram":"TikTok")+": tulis username, contoh @namatoko"}}
  if(/^[a-z][a-z0-9+.-]*:/i.test(v)&&!/^https?:\/\//i.test(v))return{ok:false,msg:"Link harus diawali https://"};
  const u=(/^https?:\/\//i.test(v)?v:"https://"+v).replace(/^http:/i,"https:");
  if(!/^https:\/\/[^\s/@]+\.[^\s]{2,}$/i.test(u))return{ok:false,msg:"Link belum benar: "+v};
  if(k==="yt"&&!/^https:\/\/([\w-]+\.)?(youtube\.com|youtu\.be)([/?#]|$)/i.test(u))return{ok:false,msg:"Link YouTube harus dari youtube.com"};
  if(k==="fb"&&!/^https:\/\/([\w-]+\.)?(facebook\.com|fb\.com|fb\.me)([/?#]|$)/i.test(u))return{ok:false,msg:"Link Facebook harus dari facebook.com"};
  return{ok:true,val:u}};
PS.parseVideo=function(u){if(!u)return null;
  let m=u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/);if(m)return{type:"yt",id:m[1],url:u};
  m=u.match(/tiktok\.com\/.*\/video\/(\d+)/);if(m)return{type:"tt",id:m[1],url:u};
  if(/(vt|vm)\.tiktok\.com\//i.test(u))return{type:"ttlink",url:u};return false};

// ---------- detail blok (sheet) ----------
const PIN='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" style="color:var(--acc-txt)" stroke-width="2"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/></svg>';
PS.PAKET={lengkap:"Lengkap",foto:"Foto saja",web:"Link web saja",sosmed:"WhatsApp & sosmed",video:"Video saja",promo:"Promo/voucher"};
PS.paketChip=function(b){const k=b&&b.paket&&PS.PAKET[b.paket]?b.paket:"lengkap";return'<span class="chip pkc">'+PS.PAKET[k]+'</span>'};
PS.detailHTML=function(b,S,opt){opt=opt||{};const NOI=b.id==="_ph"?"":" data-noi18n";const links=PS.LINKS.filter(l=>b.links&&b.links[l[0]]);
  const gal=b.gallery||[],vid=PS.parseVideo(b.video);
  let h='<div class="bd-top"><canvas class="bd-logo" width="136" height="136" data-logo></canvas><div style="min-width:0"><h3'+NOI+'>'+esc(b.name)+'</h3><div class="chips"><span class="chip">'+b.w+'×'+b.h+' px</span>'+(b.house?'<span class="chip y">Blok tuan rumah</span>':'')+(opt.status?opt.status:'')+'</div></div></div>';
  if(gal.length){h+='<div class="car" data-car>'+gal.map((g,i)=>'<img class="skel" data-noi18n alt="Foto '+(i+1)+' '+esc(b.name)+'" decoding="async" src="'+esc(PS.imgSrc(g.url))+'">').join("")+'</div>'+(gal.length>1?'<div class="dots">'+gal.map((_,i)=>'<i'+(i?'':' class="on"')+'></i>').join("")+'</div>':'')}
  if(b.desc)h+='<p class="bd-desc"'+NOI+'>'+esc(b.desc)+'</p>';
  if(b.voucher)h+='<div class="voucher"><div style="min-width:0"><small>Kode promo</small><b data-noi18n>'+esc(b.voucher)+'</b></div><button class="btn sm" data-copy="'+esc(b.voucher)+'">Salin</button></div>';
  if(links.length)h+='<div class="links">'+links.map(l=>'<a href="'+esc(PS.linkHref(l[0],b.links[l[0]]))+'" target="_blank" rel="noopener nofollow ugc"><span class="lb" style="background:'+l[3]+'">'+l[2]+'</span><span>'+l[1]+'</span></a>').join("")+'</div>';
  if(vid){const img=vid.type==="yt"?'<img alt="" loading="lazy" src="https://i.ytimg.com/vi/'+esc(vid.id)+'/hqdefault.jpg" onerror="this.remove()">':'';
    h+='<button class="vid'+(vid.type==="tt"?' tt':'')+'" data-vid>'+img+'<span class="play"></span><span class="vlbl">'+(vid.type==="yt"?"Tonton di YouTube":"Tonton di TikTok")+' · ketuk buat putar</span></button>'}
  if(b.lokasi)h+='<div class="lok">'+PIN+'<div style="min-width:0;word-break:break-word"><span data-noi18n>'+esc(b.lokasi)+'</span>'+(b.house?'':' · <a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(b.lokasi)+'">Buka peta</a>')+'</div></div>';
  if(!links.length&&!b.desc&&!gal.length&&!b.voucher&&!vid&&!b.lokasi)h+='<p class="bd-desc" style="color:var(--mut)">Pemilik blok ini belum menambahkan info lain.</p>';
  return h};
PS.bindDetail=function(root,b){
  const lc=root.querySelector("[data-logo]");if(lc)PS.thumb(lc,b);
  root.querySelectorAll("img.skel").forEach(im=>{const f=()=>im.classList.remove("skel");if(im.complete)f();else im.onload=f});
  const car=root.querySelector("[data-car]"),dots=root.querySelectorAll(".dots i");
  if(car&&dots.length){let t=0;car.addEventListener("scroll",()=>{if(t)return;t=requestAnimationFrame(()=>{t=0;const i=Math.round(car.scrollLeft/car.clientWidth);dots.forEach((d,k)=>d.classList.toggle("on",k===i))})},{passive:true})}
  root.querySelectorAll("[data-copy]").forEach(btn=>btn.onclick=()=>{const v=btn.dataset.copy;
    const done=()=>{PS.toast("Kode "+v+" disalin");btn.textContent="Tersalin";setTimeout(()=>btn.textContent="Salin",1600)};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(v).then(done,()=>{fallbackCopy(v);done()});else{fallbackCopy(v);done()}});
  const vb=root.querySelector("[data-vid]");if(vb)vb.onclick=()=>{const v=PS.parseVideo(b.video);
    if(!v)return;
    if(v.type==="ttlink"){window.open(v.url,"_blank","noopener");return}
    const f=document.createElement("iframe");f.allow="autoplay; encrypted-media; picture-in-picture";f.allowFullscreen=true;f.title="Video "+b.name;
    f.src=v.type==="yt"?"https://www.youtube-nocookie.com/embed/"+v.id+"?autoplay=1&playsinline=1":"https://www.tiktok.com/embed/v2/"+v.id;
    const box=document.createElement("div");box.className="vid"+(v.type==="tt"?" tt":"");box.appendChild(f);vb.replaceWith(box)};
};
function fallbackCopy(v){const t=document.createElement("textarea");t.value=v;t.style.position="fixed";t.style.opacity="0";document.body.appendChild(t);t.select();try{document.execCommand("copy")}catch(e){}t.remove()}

// ---------- toast ----------
let tt=0;
PS.toast=function(msg,kind){let el=document.getElementById("toast");if(!el){el=document.createElement("div");el.id="toast";el.className="glass";el.setAttribute("role","status");document.body.appendChild(el)}
  el.textContent=msg;el.className="glass "+(kind||"");void el.offsetWidth;el.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>el.classList.remove("on"),2600)};

// ---------- sheet ----------
let back=null,openEl=null;
function ensureBack(){if(back)return back;back=document.createElement("div");back.className="backdrop";document.body.appendChild(back);back.onclick=()=>PS.closeSheet();return back}
PS.openSheet=function(el){ensureBack();if(openEl&&openEl!==el)PS.closeSheet(true);openEl=el;el.classList.remove("closing");el.style.transform="";
  requestAnimationFrame(()=>{el.classList.add("on");back.classList.add("on")});
  if(innerWidth<1024)document.documentElement.style.overflow="hidden";
  const sb=el.querySelector(".sbody");if(sb)sb.scrollTop=0;el.dispatchEvent(new Event("sheetopen"))};
PS.closeSheet=function(instant){if(!openEl)return;const el=openEl;openEl=null;el.classList.add("closing");el.classList.remove("on");el.style.transform="";
  if(back)back.classList.remove("on");document.documentElement.style.overflow="";
  setTimeout(()=>el.classList.remove("closing"),instant?0:560);el.dispatchEvent(new Event("sheetclose"))};
PS.isOpen=el=>openEl===el;
PS.initSheet=function(el){const g=el.querySelector(".grab");if(!g)return;let y0=0,dy=0,t0=0,on=false;
  g.addEventListener("pointerdown",e=>{on=true;y0=e.clientY;dy=0;t0=performance.now();g.setPointerCapture(e.pointerId);el.style.transition="none"});
  g.addEventListener("pointermove",e=>{if(!on)return;dy=Math.max(0,e.clientY-y0);el.style.transform="translateY("+dy+"px)"});
  const end=()=>{if(!on)return;on=false;el.style.transition="";const v=dy/Math.max(1,performance.now()-t0);
    if(dy>110||v>.6)PS.closeSheet();else el.style.transform=""};
  g.addEventListener("pointerup",end);g.addEventListener("pointercancel",end)};
document.addEventListener("keydown",e=>{if(e.key==="Escape")PS.closeSheet()});

// ---------- angka bergulir ----------
PS.roll=function(el,to,pre,dur){pre=pre||"";const from=+(el.dataset.v||0);el.dataset.v=to;
  if(PS.RM||from===to){el.textContent=pre+fmt(to);return}
  const t0=performance.now(),d=dur||800;(function f(now){const t=Math.min(1,(now-t0)/d),e=1-Math.pow(1-t,3);el.textContent=pre+fmt(from+(to-from)*e);if(t<1)requestAnimationFrame(f)})(t0)};
PS.ago=function(t){const s=(Date.now()-t)/1000;if(s<60)return"baru saja";if(s<3600)return Math.floor(s/60)+" mnt lalu";if(s<86400)return Math.floor(s/3600)+" jam lalu";return Math.floor(s/86400)+" hari lalu"};
PS.dt=t=>new Date(t).toLocaleString("id-ID",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"});
// segmented indicator
PS.segInd=function(seg){const on=seg.querySelector("button.on"),ind=seg.querySelector(".ind");if(!on||!ind)return;
  ind.style.width=on.offsetWidth+"px";ind.style.transform="translateX("+(on.offsetLeft-4)+"px)"};

/* ===== tema terang/gelap + tingkat perangkat ===== */
(function(){
const D=document.documentElement,TK="spn_theme",mq=matchMedia("(prefers-color-scheme: dark)");
const nav=navigator,mem=nav.deviceMemory||8,cores=nav.hardwareConcurrency||8;
PS.LITE=D.classList.contains("lite")||mem<=2||cores<=2||PS.RM;
if(PS.LITE)D.classList.add("lite");
const pref=()=>{try{const v=localStorage.getItem(TK);return v==="light"||v==="dark"?v:"system"}catch(e){return"system"}};
const eff=p=>p==="system"?(mq.matches?"dark":"light"):p;
const subs=[];PS.onTheme=f=>subs.push(f);
PS.themePref=pref;PS.theme=()=>D.dataset.theme||"dark";
// warna kanvas dari variabel CSS (dibaca ulang tiap ganti tema)
let CV=null;PS.cv=()=>{if(CV)return CV;const g=getComputedStyle(D),v=n=>g.getPropertyValue(n).trim();
  CV={bg:v("--cv-bg"),cell:v("--cv-cell"),cell2:v("--cv-cell2"),line:v("--cv-line"),acc:v("--acc"),accRgb:v("--acc-rgb"),bad:v("--bad"),dark:PS.theme()==="dark"};return CV};
function apply(t){D.dataset.theme=t;D.style.colorScheme=t;CV=null;
  const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=t==="dark"?"#0b0b0d":"#f5f5f7";
  document.querySelectorAll(".thbtn").forEach(b=>{b.setAttribute("aria-label",t==="dark"?"Ganti ke mode terang":"Ganti ke mode gelap");b.setAttribute("aria-pressed",t==="dark"?"true":"false")});
  subs.forEach(f=>{try{f(t)}catch(e){console.warn(e)}})}
let lastScroll=0;addEventListener("scroll",()=>{lastScroll=performance.now()},{passive:true,capture:true});
PS.setTheme=function(t,from,save){
  if(save!==false){try{t==="system"?localStorage.removeItem(TK):localStorage.setItem(TK,t)}catch(e){}}
  const next=eff(t);if(next===PS.theme()){apply(next);return}
  const quiet=PS.RM||performance.now()-lastScroll<160||document.hidden;
  if(quiet){apply(next);return}
  if(document.startViewTransition&&!PS.LITE){
    const r=from&&from.getBoundingClientRect?from.getBoundingClientRect():{left:innerWidth-40,top:30,width:0,height:0};
    const x=r.left+r.width/2,y=r.top+r.height/2,R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    D.classList.add("vt-theme");
    const vt=document.startViewTransition(()=>apply(next));
    vt.ready.then(()=>D.animate({clipPath:["circle(0px at "+x+"px "+y+"px)","circle("+R+"px at "+x+"px "+y+"px)"]},{duration:560,easing:"cubic-bezier(.32,.72,0,1)",pseudoElement:"::view-transition-new(root)"})).catch(()=>{});
    vt.finished.finally(()=>D.classList.remove("vt-theme"));return}
  D.classList.add("th-fade");apply(next);clearTimeout(PS._thT);PS._thT=setTimeout(()=>D.classList.remove("th-fade"),420)};
PS.toggleTheme=from=>PS.setTheme(PS.theme()==="dark"?"light":"dark",from);
mq.addEventListener&&mq.addEventListener("change",()=>{if(pref()==="system")PS.setTheme("system",null,false)});
PS.THEME_SVG='<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><defs><mask id="thm" maskUnits="userSpaceOnUse" x="-6" y="-6" width="36" height="36"><rect x="-6" y="-6" width="36" height="36" fill="#fff"/><circle class="moon-m" cx="17" cy="7" r="6.4" fill="#000"/></mask></defs><circle class="sun-c" cx="12" cy="12" r="8" mask="url(#thm)"/><g class="rays" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 1.5v2.2M12 20.3v2.2M1.5 12h2.2M20.3 12h2.2M4.6 4.6l1.5 1.5M17.9 17.9l1.5 1.5M4.6 19.4l1.5-1.5M17.9 6.1l1.5-1.5"/></g></svg>';
PS.mountThemeBtns=function(){document.querySelectorAll(".thbtn").forEach((b,i)=>{if(!b.firstElementChild)b.innerHTML=PS.THEME_SVG.replace(/thm/g,"thm"+i);b.onclick=()=>PS.toggleTheme(b)});apply(PS.theme())};
apply(eff(pref()));
})();
})();
