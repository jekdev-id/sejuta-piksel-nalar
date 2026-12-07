/* Sejuta Piksel Nalar — web GRID. Satu kanvas 1.000×1.000, hover/klik ala The Million Dollar Homepage.
   GP.mount(root, opts) — opts: {embedded, publicUrl, onClose, onBeli(x,y), onCek(), onHome()} */
(function(){
"use strict";
const PS=window.PS,N=PS.N,{esc,fmt}=PS;
const ICO={
 back:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
 x:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
 chat:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/></svg>',
 plus:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 5v14M5 12h14"/></svg>',
 minus:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14"/></svg>'
};
const FAQ=[
 ["Apa ini?","Grid berisi 1.000.000 piksel (1.000 × 1.000). Siapa pun bisa membeli kotak di dalamnya untuk memasang logo, foto, link dan promo usahanya."],
 ["Berapa harganya?","{price} per piksel. Blok terkecil {min}×{min} piksel, jadi mulai {start}."],
 ["Bagaimana cara beli?","Ketuk area kosong lalu pilih “Beli piksel ini”, atau buka menu Beli Piksel. Isi data blokmu, kamu dapat kode pesanan, lalu bayar lewat QRIS yang langsung muncul (nominal sudah terisi)."],
 ["Kapan blokku tampil?","Setelah pembayaran dikonfirmasi dan blok ditinjau admin. Status bisa dicek di menu Cek pesanan pakai kode pesananmu."],
 ["Bisa ubah isi blok?","Bisa. Buka Cek pesanan, masukkan kode, lalu minta ubah isi blok ke admin."]
];
const FAQ_EN=[
 ["What is this?","A grid of 1,000,000 pixels (1,000 × 1,000). Anyone can buy a square on it to show their business logo, photos, links and promos."],
 ["How much does it cost?","{price} per pixel. The smallest block is {min}×{min} pixels, so it starts at {start}."],
 ["How do I buy?","Tap an empty area and choose “Buy these pixels”, or open the Buy Pixels menu. Fill in your block details, you'll get an order code, then pay with the QRIS that appears right away (the amount is already filled in)."],
 ["When will my block show up?","Once the payment is confirmed and the admin has reviewed your block. You can check the status under Check order using your order code."],
 ["Can I change my block?","Yes. Open Check order, enter your code, then ask the admin to update your block."]
];
function mount(root,opts){
opts=opts||{};
let S=PS.load();const ST=()=>S.settings;
const pubU=()=>(PS.normUrl(ST().publicUrl)||opts.publicUrl||PS.PUBLIC_URL).replace(/\/+$/,"");let pub=pubU();
const go=(hash)=>{location.href=pubU()+"/"+(hash||"")};
const onBeli=opts.onBeli||((x,y)=>go(x==null?"#beli":"#beli="+x+","+y));
const onCek=opts.onCek||(()=>go("#cek"));
const onHome=opts.onHome||(()=>go(""));
root.innerHTML=
'<div class="gp" id="gpApp">'+
 '<header class="gp-head glass"><div class="gp-r1">'+
  (opts.embedded?'<button class="iconbtn gp-back" type="button" data-gp="close" aria-label="Kembali">'+ICO.back+'</button>':'')+
  '<a class="gp-brand" href="'+esc(pub)+'" data-gp="home" aria-label="Ke beranda"><span class="logo nl"><img data-nalo="icon" alt="" width="42" height="42"></span><span class="gp-bw"><b data-gp="name">Sejuta Piksel <span>Nalar</span></b><span class="gp-tag" data-gp="tag"></span></span></a>'+
  '<div class="gp-count" aria-live="polite"><span class="dot"></span><b data-gp="sold">0</b> piksel terjual · <b data-gp="left">0</b> tersisa</div>'+
  '<button class="iconbtn thbtn" type="button" aria-label="Ganti tema"></button>'+
 '</div><nav class="gp-menu" aria-label="Menu grid">'+
  '<span class="gp-cnt-m"><b data-gp="sold2">0</b>&nbsp;terjual</span>'+
  '<a href="'+esc(pub)+'" data-gp="home">Beranda</a><i class="sep"></i>'+
  '<a href="'+esc(pub)+'#beli" class="buy" data-gp="beli">Beli Piksel</a><i class="sep"></i>'+
  '<a href="#faq" data-gp="faq">FAQ</a><i class="sep"></i>'+
  '<a href="#daftar" data-gp="list">Daftar Piksel</a><i class="sep"></i>'+
  '<a href="'+esc(pub)+'#cek" data-gp="cek">Cek pesanan</a><i class="sep gp-supui"></i>'+
  '<a href="https://example.com/dukung" target="_blank" rel="noopener" class="gp-supui" data-gp="sup">'+ICO.heart+'Dukung</a>'+
 '</nav></header>'+
 '<main class="gp-main" id="gpMain"><div class="gp-wrap" id="gpWrap">'+
  '<canvas class="gp-cv" id="gpCv" role="img" aria-label="Grid sejuta piksel. Arahkan atau ketuk kotak untuk melihat isinya."></canvas>'+
  '<div class="gp-empty-st" id="gpEmpty" hidden><div class="ge glass"><img data-nalo="tunjuk" alt="" width="40" height="48"><div class="ge-t"><b data-ge="t">Jadi yang pertama pasang di sini!</b><span data-ge="s"></span></div><button type="button" class="btn sm" data-gp="beli">Beli piksel</button></div></div>'+
  '<div class="gp-hint glass off" id="gpHint">Cubit atau ketuk 2× untuk zoom</div>'+
  '<div class="gp-zl glass hide" id="gpZl">1×</div>'+
  '<div class="gp-ctrl glass hide" id="gpCtrl"><button type="button" data-z="fit" aria-label="Pas layar">Pas</button><button type="button" data-z="one" aria-label="Ukuran asli 1:1">1:1</button><button type="button" data-z="in" aria-label="Perbesar">'+ICO.plus+'</button><button type="button" data-z="out" aria-label="Perkecil">'+ICO.minus+'</button></div>'+
 '</div></main>'+
 '<footer class="gp-foot" id="gpFoot">© 2026 Sejuta Piksel Nalar · by <a href="https://example.com/tiktok" target="_blank" rel="noopener">Tim Sejuta Piksel</a>. Kami tidak bertanggung jawab atas isi situs eksternal. Logo &amp; gambar © pemiliknya masing-masing.</footer>'+
 '<div class="gp-tip glass" id="gpTip" role="tooltip"></div>'+
 '<div class="gp-card glass" id="gpCard" role="dialog" aria-label="Info kotak"></div>'+
'</div>';
// sheet dipasang ke body (supaya posisi fixed tidak terpengaruh lapisan)
function mkSheet(id,title){let el=document.getElementById(id);if(el)return el;el=document.createElement("div");el.className="sheet glass";el.id=id;el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",title);
  el.innerHTML='<div class="grab"><i></i></div><div class="shead"><h3>'+esc(title)+'</h3><button class="iconbtn" type="button" data-close aria-label="Tutup">'+ICO.x+'</button></div><div class="sbody"></div>';
  document.body.appendChild(el);el.querySelector("[data-close]").onclick=()=>PS.closeSheet();PS.initSheet(el);
  el.addEventListener("sheetopen",()=>document.body.classList.add("sheet-on"));el.addEventListener("sheetclose",()=>document.body.classList.remove("sheet-on"));return el}
const shBlok=mkSheet("gpSheetBlok","Detail blok"),shFaq=mkSheet("gpSheetFaq","FAQ"),shList=mkSheet("gpSheetList","Daftar piksel");
const $=s=>root.querySelector(s),app=$("#gpApp"),wrap=$("#gpWrap"),cv=$("#gpCv"),ctx=cv.getContext("2d"),tip=$("#gpTip"),card=$("#gpCard"),hintEl=$("#gpHint"),zl=$("#gpZl");
if(window.NALO_fill)window.NALO_fill(root);
PS.mountThemeBtns();if(window.I18N){I18N.mount();I18N.on(()=>{applySettings();emptyUI()})}

// ---------- header ----------
function applySettings(){const s=ST(),start=s.price*s.minBlock*s.minBlock;
  $('[data-gp="tag"]').textContent="1.000.000 piksel · "+PS.rp(s.price)+"/piksel · Pasang usahamu di sini!";
  const nm=String(s.siteName||"Sejuta Piksel Nalar"),k=nm.lastIndexOf(" ");
  $('[data-gp="name"]').innerHTML=k>0?esc(nm.slice(0,k))+' <span>'+esc(nm.slice(k+1))+'</span>':esc(nm);
  const sup=PS.normUrl(s.supportUrl);root.querySelectorAll(".gp-supui").forEach(e=>e.classList.toggle("hide",!sup));if(sup)$('[data-gp="sup"]').href=sup;
  const FQ=window.I18N&&I18N.lang()==="en"?FAQ_EN:FAQ;shFaq.querySelector(".sbody").innerHTML='<div class="gp-faq">'+FQ.map(f=>'<details><summary>'+esc(f[0])+'</summary><p>'+esc(f[1].replace("{price}",PS.rp(s.price)).replace(/\{min\}/g,s.minBlock).replace("{start}",PS.rp(start)))+'</p></details>').join("")+'</div>';
  pub=pubU();root.querySelectorAll('[data-gp="home"]').forEach(a=>a.href=pub+"/");root.querySelectorAll('a[data-gp="beli"]').forEach(a=>a.href=pub+"/#beli");root.querySelectorAll('[data-gp="cek"]').forEach(a=>a.href=pub+"/#cek");
  if(!opts.embedded)document.title="Grid — "+nm}
function emptyUI(){const vis=S.blocks.filter(PS.visible),el=$("#gpEmpty");const show=!!lastLoad&&!vis.some(b=>!b.house);el.hidden=!show;if(!show)return;
  const min=ST().minBlock||10;el.querySelector('[data-ge="t"]').textContent=vis.length?"Jadi tetangga Nalo! Pasang usahamu di sini":"Jadi yang pertama pasang di sini!";
  el.querySelector('[data-ge="s"]').textContent=fmt(N*N-PS.sold(S))+" piksel masih kosong · mulai "+PS.rp(min*min*ST().price)}
function stats(){const sold=PS.sold(S);PS.roll($('[data-gp="sold"]'),sold);PS.roll($('[data-gp="left"]'),N*N-sold);PS.roll($('[data-gp="sold2"]'),sold)}

// ---------- tampilan ----------
let lastLoad=0,mode="",VW=0,VH=0,dpr=1,s=1,ox=0,oy=0,hover=null,hoverCell=null,picked=null,flash=null,raf=0,anim=null;
const LITE=()=>document.documentElement.classList.contains("lite");
const fitS=()=>Math.min(VW/N,VH/N);
const minS=()=>fitS()*.9,maxS=24;
function clamp(){const W=N*s,H=N*s,m=40;
  ox=W<=VW?(VW-W)/2:Math.min(m,Math.max(VW-W-m,ox));oy=H<=VH?(VH-H)/2:Math.min(m,Math.max(VH-H-m,oy))}
function layout(){const prev=mode;const st=innerWidth>=1040&&innerHeight>=560;mode=st?"st":"vp";
  app.classList.toggle("st",st);app.classList.toggle("vp",!st);document.body.classList.toggle("gp-vp",!st);
  $("#gpCtrl").classList.toggle("hide",st);zl.classList.toggle("hide",st);
  dpr=Math.min(LITE()?1.5:2,window.devicePixelRatio||1);
  if(st){VW=VH=1000;wrap.style.height="";}
  else{const hh=$(".gp-head").offsetHeight,fh=$("#gpFoot").offsetHeight;VW=wrap.clientWidth||innerWidth;VH=Math.max(260,Math.round(innerHeight-hh-fh));wrap.style.height=VH+"px"}
  cv.width=Math.round(VW*dpr);cv.height=Math.round(VH*dpr);
  if(st){s=1;ox=0;oy=0}else if(prev!=="vp"){s=fitS()*(VW<700?2.4:1);ox=VW/2-500*s;oy=VH/2-500*s;clamp()}else{s=Math.max(minS(),Math.min(maxS,s));clamp()}
  render()}
// ---------- gambar ----------
function draw(){if(!raf)raf=requestAnimationFrame(t=>{raf=0;render(t)})}
function render(now){now=now||performance.now();const T=PS.cv(),c=ctx;
  c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle=T.bg;c.fillRect(0,0,VW,VH);
  const gx0=Math.max(0,ox),gy0=Math.max(0,oy),gx1=Math.min(VW,ox+N*s),gy1=Math.min(VH,oy+N*s);
  if(gx1<=gx0||gy1<=gy0)return;
  c.save();c.beginPath();c.rect(gx0,gy0,gx1-gx0,gy1-gy0);c.clip();
  c.fillStyle=T.cell;c.fillRect(gx0,gy0,gx1-gx0,gy1-gy0);
  // kotak 100 selang-seling
  c.fillStyle=T.cell2;const wx0=Math.max(0,Math.floor((gx0-ox)/s/100)*100),wx1=Math.min(N,Math.ceil((gx1-ox)/s/100)*100),wy0=Math.max(0,Math.floor((gy0-oy)/s/100)*100),wy1=Math.min(N,Math.ceil((gy1-oy)/s/100)*100);
  for(let i=wx0;i<wx1;i+=100)for(let j=wy0;j<wy1;j+=100)if(((i+j)/100)%2===0)c.fillRect(ox+i*s,oy+j*s,100*s,100*s);
  // garis grid
  const px=1/dpr,R=(v)=>Math.round(v*dpr)/dpr,step=s*10;
  if(step>=4){const a=Math.min(.11,.035+(step-4)*.004);c.fillStyle="rgba("+T.line+","+a+")";
    for(let i=Math.floor((gx0-ox)/step);ox+i*step<=gx1;i++){if(i%10===0)continue;c.fillRect(R(ox+i*step),gy0,px,gy1-gy0)}
    for(let j=Math.floor((gy0-oy)/step);oy+j*step<=gy1;j++){if(j%10===0)continue;c.fillRect(gx0,R(oy+j*step),gx1-gx0,px)}}
  if(s*100>=12){c.fillStyle="rgba("+T.line+","+(T.dark?.14:.13)+")";
    for(let i=wx0;i<=wx1;i+=100)c.fillRect(R(ox+i*s),gy0,px,gy1-gy0);for(let j=wy0;j<=wy1;j+=100)c.fillRect(gx0,R(oy+j*s),gx1-gx0,px)}
  // blok
  c.imageSmoothingEnabled=s<2;
  for(const b of S.blocks){if(!PS.occupies(b)||b.hidden)continue;const x=ox+b.x*s,y=oy+b.y*s,w=b.w*s,h=b.h*s;
    if(x>gx1||y>gy1||x+w<gx0||y+h<gy0)continue;
    if(!PS.visible(b)){ // sedang dipesan
      c.save();c.strokeStyle="rgba("+T.accRgb+",.55)";c.lineWidth=1;c.setLineDash([3,3]);c.strokeRect(x+.5,y+.5,Math.max(1,w-1),Math.max(1,h-1));c.restore();continue}
    if(w<2||h<2){c.fillStyle=b.color;c.fillRect(x,y,Math.max(1,w),Math.max(1,h));continue}
    PS.drawBlock(c,b,x,y,w,h,draw);
    if(w>=8){c.strokeStyle="rgba("+T.line+","+(T.dark?.22:.16)+")";c.lineWidth=px;c.strokeRect(x+px/2,y+px/2,w-px,h-px)}}
  // hover/terpilih
  const hl=(r,strong)=>{const x=ox+r.x*s,y=oy+r.y*s,w=r.w*s,h=r.h*s;c.fillStyle="rgba(255,255,255,"+(strong?.10:.14)+")";c.fillRect(x,y,w,h);
    c.strokeStyle=T.acc;c.lineWidth=2;c.strokeRect(x-1,y-1,w+2,h+2)};
  if(hoverCell&&!hover){const x=ox+hoverCell.x*s,y=oy+hoverCell.y*s,w=hoverCell.w*s;c.fillStyle="rgba("+T.accRgb+",.22)";c.fillRect(x,y,w,w);c.strokeStyle="rgba("+T.accRgb+",.85)";c.lineWidth=1;c.strokeRect(x+.5,y+.5,w-1,w-1)}
  if(hover)hl(hover);
  if(picked&&picked!==hover)hl(picked,true);
  if(flash){const t=(now-flash.t0)/1400;if(t<1){const b=flash.b,p=6+12*t,x=ox+b.x*s,y=oy+b.y*s;c.strokeStyle="rgba("+T.accRgb+","+(1-t)+")";c.lineWidth=3;c.strokeRect(x-p,y-p,b.w*s+2*p,b.h*s+2*p);draw()}else flash=null}
  c.restore();
  if(mode==="vp")zl.textContent=(s>=1?(Math.round(s*10)/10):(Math.round(s*100)/100))+"×"}
// ---------- koordinat ----------
const world=(cx,cy)=>{const r=cv.getBoundingClientRect();const lx=(cx-r.left)*(VW/r.width),ly=(cy-r.top)*(VH/r.height);return{x:(lx-ox)/s,y:(ly-oy)/s,lx,ly}};
function blockAt(wx,wy,slop){const sl=slop||0;let best=null;
  for(const b of S.blocks){if(!PS.visible(b))continue;if(wx>=b.x-sl&&wx<b.x+b.w+sl&&wy>=b.y-sl&&wy<b.y+b.h+sl){if(wx>=b.x&&wx<b.x+b.w&&wy>=b.y&&wy<b.y+b.h)return b;best=best||b}}return best}
function cellAt(wx,wy){if(wx<0||wy<0||wx>=N||wy>=N)return null;const m=ST().minBlock||10;let x=Math.floor(wx/m)*m,y=Math.floor(wy/m)*m;x=Math.min(N-m,x);y=Math.min(N-m,y);return{x,y,w:m,h:m}}
// ---------- tooltip & kartu ----------
function short(t,n){t=String(t||"").replace(/\s+/g," ").trim();return t.length>n?t.slice(0,n-1)+"…":t}
function showTip(cx,cy,b,cell){if(!b&&!cell){tip.classList.remove("on");return}
  tip.innerHTML=b?'<b data-noi18n>'+esc(b.name)+'</b>'+(b.desc?'<span data-noi18n>'+esc(short(b.desc,80))+'</span>':'')+'<small>Klik untuk buka</small>':'<b>Area kosong</b><span>'+cell.x+','+cell.y+' · '+cell.w+'×'+cell.h+' px</span><small>Klik untuk beli</small>';
  const w=tip.offsetWidth,h=tip.offsetHeight;let x=cx+16,y=cy+18;if(x+w>innerWidth-8)x=cx-w-12;if(y+h>innerHeight-8)y=cy-h-12;
  tip.style.left=Math.max(8,x)+"px";tip.style.top=Math.max(8,y)+"px";tip.classList.add("on")}
function hideCard(){card.classList.remove("on");if(picked){picked=null;draw()}}
function place(cx,cy){if(mode==="vp"){const r=wrap.getBoundingClientRect(),w=card.offsetWidth;card.style.left=Math.round(r.left+(r.width-w)/2)+"px";card.style.top=Math.round(Math.min(r.bottom-card.offsetHeight-72,innerHeight-card.offsetHeight-72))+"px";return}
  const w=card.offsetWidth,h=card.offsetHeight;let x=cx+14,y=cy+14;if(x+w>innerWidth-12)x=cx-w-14;if(y+h>innerHeight-12)y=cy-h-14;card.style.left=Math.max(12,x)+"px";card.style.top=Math.max(12,y)+"px"}
function linkBtns(b){const L=PS.LINKS.filter(l=>b.links&&b.links[l[0]]).slice(0,2);
  return L.map((l,i)=>'<a class="btn'+(i?' ghost':'')+'" href="'+esc(PS.linkHref(l[0],b.links[l[0]]))+'" target="_blank" rel="noopener nofollow ugc">'+esc(l[1])+'</a>').join("")}
function showCard(b,cx,cy,cell){tip.classList.remove("on");
  if(b){picked=b;card.innerHTML='<button class="iconbtn x" type="button" aria-label="Tutup">'+ICO.x+'</button><div class="ct"><canvas width="104" height="104"></canvas><div style="min-width:0"><h4 data-noi18n>'+esc(b.name)+'</h4><div class="meta">'+b.w+'×'+b.h+' px'+(b.house?' · tuan rumah':'')+'</div></div></div>'+(b.desc?'<p data-noi18n>'+esc(b.desc)+'</p>':'')+'<div class="acts">'+linkBtns(b)+'<button class="btn ghost" type="button" data-det>Lihat detail</button></div>';
    PS.thumb(card.querySelector("canvas"),b);card.querySelector("[data-det]").onclick=()=>{hideCard();openDetail(b)};
}
  else{const st=ST(),busy=S.blocks.some(z=>PS.occupies(z)&&!PS.visible(z)&&PS.overlap(z,cell)),price=PS.rp(cell.w*cell.h*st.price);picked=null;
    card.innerHTML='<button class="iconbtn x" type="button" aria-label="Tutup">'+ICO.x+'</button><div class="ct"><div class="empty-ico">+</div><div style="min-width:0"><h4>'+(busy?'Area ini sedang dipesan':'Area ini masih kosong')+'</h4><div class="meta">Posisi '+cell.x+','+cell.y+' · '+cell.w+'×'+cell.h+' px · '+price+'</div></div></div>'+
      (busy?'<p>Ada pesanan yang menunggu di sini. Pilih area kosong lain ya.</p>':!st.open?'<p>Segera dibuka! Penjualan piksel belum dimulai — pantau terus ya.</p>':'<p>Pasang logo, foto dan link usahamu di sini.</p><div class="acts"><button class="btn" type="button" data-buy>Beli piksel ini</button></div>');
    const bb=card.querySelector("[data-buy]");if(bb)bb.onclick=()=>{hideCard();onBeli(cell.x,cell.y)}}
  card.querySelector(".x").onclick=hideCard;card.classList.add("on");place(cx,cy);draw()}
function openDetail(b){const body=shBlok.querySelector(".sbody");shBlok.querySelector("h3").textContent=b.house?"Blok tuan rumah":"Blok";body.innerHTML=PS.detailHTML(b,S);PS.bindDetail(body,b);PS.openSheet(shBlok)}
// ---------- daftar ----------
function openList(){const body=shList.querySelector(".sbody");const L=S.blocks.filter(PS.visible).sort((a,b)=>b.t-a.t);
  body.innerHTML='<input class="inp" type="search" placeholder="Cari nama usaha…" aria-label="Cari blok" data-q><p class="help" data-n></p><div class="gp-list" data-l></div>';
  const q=body.querySelector("[data-q]"),list=body.querySelector("[data-l]"),n=body.querySelector("[data-n]");
  const fill=()=>{const v=q.value.trim().toLowerCase(),R=L.filter(b=>!v||b.name.toLowerCase().includes(v)||(b.desc||"").toLowerCase().includes(v));
    n.textContent=R.length+" dari "+L.length+" blok tayang";
    list.innerHTML=R.length?R.map(b=>'<button class="gp-row" type="button" data-id="'+esc(b.id)+'"><canvas width="88" height="88"></canvas><div><b data-noi18n>'+esc(b.name)+'</b><small>'+b.w+'×'+b.h+' px · posisi '+b.x+','+b.y+(b.house?' · tuan rumah':'')+'</small></div><span class="go">Lihat</span></button>').join(""):'<div class="gp-empty">Tidak ada blok yang cocok.</div>';
    list.querySelectorAll(".gp-row").forEach(r=>{const b=S.blocks.find(z=>z.id===r.dataset.id);PS.thumb(r.querySelector("canvas"),b);r.onclick=()=>{PS.closeSheet();setTimeout(()=>focusBlock(b,true),PS.RM?0:380)}})};
  q.oninput=fill;fill();PS.openSheet(shList);setTimeout(()=>{if(innerWidth>=1024)q.focus()},400)}
function focusBlock(b,withCard){
  if(mode==="vp"){const ts=Math.max(s,Math.min(8,Math.min(VW,VH)*.4/Math.max(b.w,b.h)));animateTo(ts,VW/2-(b.x+b.w/2)*ts,VH/2-(b.y+b.h/2)*ts,560,()=>{flash={b,t0:performance.now()};draw();if(withCard){const r=cv.getBoundingClientRect();showCard(b,r.left+ox+(b.x+b.w)*s,r.top+oy+b.y*s)}})}
  else{const sc=opts.embedded?root:document.scrollingElement,r=cv.getBoundingClientRect(),top=r.top+(b.y+b.h/2)-innerHeight/2;
    sc.scrollBy({top,behavior:PS.RM?"auto":"smooth"});setTimeout(()=>{flash={b,t0:performance.now()};draw();if(withCard){const r2=cv.getBoundingClientRect();showCard(b,r2.left+b.x+b.w,r2.top+b.y)}},PS.RM?0:450)}}
// ---------- animasi view ----------
function animateTo(ts,tx,ty,ms,done){const s0=s,x0=ox,y0=oy;const fin=()=>{s=ts;ox=tx;oy=ty;clamp();draw();done&&done()};
  if(PS.RM||LITE()){fin();return}const t0=performance.now();anim=true;
  (function f(t){if(anim!==true)return;const k=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-k,3);
    // zoom geometris supaya halus
    s=s0*Math.pow(ts/s0,e);ox=x0+(tx-x0)*e;oy=y0+(ty-y0)*e;render(t);if(k<1)requestAnimationFrame(f);else{anim=null;fin()}})(t0)}
function zoomAt(ns,lx,ly,ms){ns=Math.max(minS(),Math.min(maxS,ns));const wx=(lx-ox)/s,wy=(ly-oy)/s;const tx=lx-wx*ns,ty=ly-wy*ns;
  if(ms){const keep={s,ox,oy};s=ns;ox=tx;oy=ty;clamp();const T={s,ox,oy};s=keep.s;ox=keep.ox;oy=keep.oy;animateTo(T.s,T.ox,T.oy,ms)}else{s=ns;ox=tx;oy=ty;clamp();draw()}}
function hideHint(){hintEl.classList.add("off")}
// ---------- input ----------
const pts=new Map();let g=null,lastTap=null,tapT=0;
cv.addEventListener("pointerdown",e=>{if(mode!=="vp")return;anim=null;cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===1)g={t:"pan",x:e.clientX,y:e.clientY,ox,oy,moved:false,type:e.pointerType};
  else if(pts.size===2){const[a,b]=[...pts.values()];const r=cv.getBoundingClientRect();g={t:"pinch",d:Math.hypot(a.x-b.x,a.y-b.y),mx:(a.x+b.x)/2-r.left,my:(a.y+b.y)/2-r.top,s,ox,oy,moved:true};hideCard();hideHint()}});
cv.addEventListener("pointermove",e=>{
  if(mode==="vp"&&pts.has(e.pointerId)){pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(!g)return;
    if(g.t==="pan"){const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.moved&&Math.hypot(dx,dy)>6){g.moved=true;cv.classList.add("drag");hideCard();hideHint();tip.classList.remove("on")}
      if(g.moved){ox=g.ox+dx;oy=g.oy+dy;clamp();draw()}}
    else if(g.t==="pinch"&&pts.size>=2){const[a,b]=[...pts.values()];const r=cv.getBoundingClientRect(),d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2-r.left,my=(a.y+b.y)/2-r.top;
      const ns=Math.max(minS(),Math.min(maxS,g.s*d/g.d)),wx=(g.mx-g.ox)/g.s,wy=(g.my-g.oy)/g.s;s=ns;ox=mx-wx*ns;oy=my-wy*ns;clamp();draw()}
    return}
  if(e.pointerType!=="mouse")return;const p=world(e.clientX,e.clientY);const b=blockAt(p.x,p.y),cell=b?null:cellAt(p.x,p.y);
  const ch=b!==hover||(!b&&JSON.stringify(cell)!==JSON.stringify(hoverCell));hover=b;hoverCell=cell;if(ch)draw();showTip(e.clientX,e.clientY,b,cell)});
cv.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse"){hover=null;hoverCell=null;tip.classList.remove("on");draw()}});
function endPtr(e){if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);cv.classList.remove("drag");
  if(g&&g.t==="pinch"){if(pts.size===1){const p=[...pts.values()][0];g={t:"pan",x:p.x,y:p.y,ox,oy,moved:true}}else g=null;return}
  if(!g)return;const was=g;g=null;if(was.moved||e.type==="pointercancel")return;
  const cx=e.clientX,cy=e.clientY;
  if(was.type==="mouse"){tap(cx,cy,"mouse");return}
  const now=performance.now();if(lastTap&&now-lastTap.t<300&&Math.hypot(cx-lastTap.x,cy-lastTap.y)<30){clearTimeout(tapT);lastTap=null;const p=world(cx,cy);hideHint();zoomAt(s<fitS()*6?s*2.6:fitS(),p.lx,p.ly,320);return}
  lastTap={t:now,x:cx,y:cy};clearTimeout(tapT);tapT=setTimeout(()=>tap(cx,cy,"touch"),240)}
cv.addEventListener("pointerup",endPtr);cv.addEventListener("pointercancel",endPtr);
cv.addEventListener("click",e=>{if(mode==="st")tap(e.clientX,e.clientY,e.pointerType||"mouse")});
function tap(cx,cy,type){const p=world(cx,cy);const slop=type==="touch"?16/s:0;const b=blockAt(p.x,p.y,slop);
  if(b){if(picked===b&&card.classList.contains("on")){hideCard();openDetail(b);return}showCard(b,cx,cy);return}
  const cell=cellAt(p.x,p.y);if(cell)showCard(null,cx,cy,cell);else hideCard()}
cv.addEventListener("wheel",e=>{if(mode!=="vp")return;e.preventDefault();const p=world(e.clientX,e.clientY);hideCard();hideHint();zoomAt(s*Math.exp(-e.deltaY*.0016),p.lx,p.ly)},{passive:false});
$("#gpCtrl").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;hideCard();hideHint();const z=b.dataset.z,cx=VW/2,cy=VH/2;
  if(z==="fit"){const f=fitS();animateTo(f,(VW-N*f)/2,(VH-N*f)/2,380)}else if(z==="one")zoomAt(1,cx,cy,380);else zoomAt(s*(z==="in"?1.8:1/1.8),cx,cy,280)});
document.addEventListener("pointerdown",e=>{if(card.classList.contains("on")&&!card.contains(e.target)&&e.target!==cv)hideCard()},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape")hideCard()});
cv.tabIndex=0;cv.addEventListener("keydown",e=>{if(mode!=="vp")return;const k={ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,40],ArrowDown:[0,-40]}[e.key];
  if(k){e.preventDefault();ox+=k[0];oy+=k[1];clamp();draw()}else if(e.key==="+"||e.key==="="){zoomAt(s*1.5,VW/2,VH/2,200)}else if(e.key==="-"){zoomAt(s/1.5,VW/2,VH/2,200)}});
// menu
root.addEventListener("click",e=>{const a=e.target.closest("[data-gp]");if(!a)return;const k=a.dataset.gp;
  if(k==="close"){e.preventDefault();opts.onClose&&opts.onClose();return}
  if(k==="home"&&opts.embedded){e.preventDefault();opts.onClose&&opts.onClose();return}
  if(k==="beli"){e.preventDefault();onBeli();return}
  if(k==="cek"){e.preventDefault();onCek();return}
  if(k==="faq"){e.preventDefault();PS.openSheet(shFaq);return}
  if(k==="list"){e.preventDefault();openList();return}});
// ---------- sinkron ----------
let loading=null,errs=0;
function reload(){if(loading)return loading;loading=(async()=>{try{const fresh=await SPN.loadPublic();lastLoad=Date.now();errs=0;S=PS.use(fresh);
    document.documentElement.classList.remove("spn-loading");applySettings();stats();emptyUI();if(picked)picked=S.blocks.find(b=>b.id===picked.id)||null;draw()}
  catch(e){errs++;if(errs===1)PS.toast("Grid belum termuat — mencoba lagi…","info");setTimeout(reload,Math.min(30000,3000*errs))}finally{loading=null}})();return loading}
setInterval(()=>{if(!document.hidden)reload()},60000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Date.now()-lastLoad>15000)reload()});
PS.onTheme(()=>{if(VW)render()});
let rz=0;addEventListener("resize",()=>{clearTimeout(rz);rz=setTimeout(()=>{if(root.offsetParent!==null||!opts.embedded){layout();if(card.classList.contains("on"))hideCard()}},120)});
applySettings();stats();layout();reload();
requestAnimationFrame(()=>cv.classList.add("ready"));
if(mode==="vp"){setTimeout(()=>hintEl.classList.remove("off"),700);setTimeout(hideHint,5200)}
const api={reload,layout,get view(){return{s,ox,oy,VW,VH,mode}},tap,showCard,focusBlock,openList,openDetail,blockAt,hideCard,
  hoverAt(cx,cy){const p=world(cx,cy);const b=blockAt(p.x,p.y);hover=b;hoverCell=b?null:cellAt(p.x,p.y);render();showTip(cx,cy,b,hoverCell)},get state(){return S}};
return api}

// ---------- chat admin (tawk.to malas) untuk halaman grid yang berdiri sendiri ----------
function chat(){if(window.SPN_TAWK||document.getElementById("chatSlot"))return;
  const ST=()=>(window.__grid&&window.__grid.state||PS.load()).settings;const slot=document.createElement("div");slot.id="chatSlot";
  slot.innerHTML='<button class="glass" id="chatFab" type="button" aria-label="Chat admin">'+ICO.chat+'<span>Chat admin</span></button>';document.body.appendChild(slot);
  const fab=slot.firstChild;let st="off",want=false,timer=0;const cfg=()=>PS.normTawk(ST().tawkId)||"";
  const direct=()=>"https://tawk.to/chat/"+cfg()+"?layout=modern";
  const hide=()=>{try{window.Tawk_API.hideWidget()}catch(e){}};
  function load(){if(!cfg()||st!=="off")return;st="loading";const T=window.Tawk_API=window.Tawk_API||{};window.Tawk_LoadStart=new Date();
    T.onLoad=()=>{st="ready";hide();fab.classList.remove("busy");clearTimeout(timer);if(want){want=false;open()}};T.onChatMinimized=hide;T.onChatEnded=hide;
    const sc=document.createElement("script");sc.async=true;sc.src="https://embed.tawk.to/"+cfg();sc.charset="UTF-8";sc.setAttribute("crossorigin","*");sc.onerror=fail;document.head.appendChild(sc);timer=setTimeout(()=>{if(st!=="ready")fail()},10000)}
  function fail(){if(st==="ready")return;st="fail";fab.classList.remove("busy");if(want){want=false;fallback()}}
  function fallback(){if(cfg()){const w=window.open(direct(),"_blank","noopener");PS.toast(w?"Live chat dibuka di tab baru":"Ketuk “Chat admin” sekali lagi","info");return}
    const c=PS.chat(ST(),"Halo admin, saya mau tanya soal blok piksel.");if(c.ready){window.open(c.href,"_blank","noopener");return}PS.toast("Live chat sedang tidak tersedia. Coba lagi sebentar ya.","info")}
  function open(){if(!cfg())return fallback();if(st==="ready"){try{window.Tawk_API.showWidget();window.Tawk_API.maximize()}catch(e){fallback()}return}
    if(st==="fail")return fallback();want=true;fab.classList.add("busy");PS.toast("Membuka live chat…","info");load()}
  fab.onclick=open;
  const arm=()=>{if(!cfg())return;const g=()=>{["pointerdown","keydown","scroll"].forEach(ev=>removeEventListener(ev,g,true));load()};
    ["pointerdown","keydown","scroll"].forEach(ev=>addEventListener(ev,g,{capture:true,passive:true,once:true}));setTimeout(()=>(window.requestIdleCallback||(f=>setTimeout(f,1)))(g,{timeout:3000}),4000)};
  if(document.readyState==="complete")arm();else addEventListener("load",arm);
  window.SPN_TAWK={open,ready:()=>!!cfg(),state:()=>st}}

window.GP={mount,chat};
})();
