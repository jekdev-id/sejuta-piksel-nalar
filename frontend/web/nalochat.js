/* Tanya Nalo — chat AI otomatis (POST /api/chat). Tombol chat bawaan (#chatFab) di web publik & grid
   jadi "Tanya Nalo"; live chat Tawk (manusia) tetap ada sebagai serah-terima, membawa ringkasan + kode pesanan.
   Semua teks dirender lewat textContent (aman XSS). */
(function(){"use strict";
if(window.NaloChat)return;
const MAX_IN=500,KEEP=6;
const css=`
#ncWrap{position:fixed;inset:0;z-index:70;pointer-events:none}
#ncBack{position:absolute;inset:0;background:rgba(0,0,0,.32);opacity:0;transition:opacity .32s ease}
#ncWrap.on{pointer-events:auto}#ncWrap.on #ncBack{opacity:1}
#ncPanel{position:absolute;left:0;right:0;bottom:0;height:min(80dvh,640px);display:flex;flex-direction:column;border-radius:26px 26px 0 0;
  color:var(--txt);overflow:hidden;transform:translateY(104%);transition:transform .46s var(--sp,cubic-bezier(.32,.72,0,1));
  box-shadow:var(--glass-hi),0 -12px 40px rgba(0,0,0,.28);padding-bottom:env(safe-area-inset-bottom)}
#ncWrap.on #ncPanel{transform:none}
#ncWrap #ncPanel{margin:0;padding-top:0;padding-left:0;padding-right:0;background:var(--glass-solid);min-height:0}
#ncWrap #ncPanel.glass{background:var(--glass-solid)}
@media(min-width:700px){#ncBack{background:transparent}
  #ncPanel{left:auto;right:max(16px,env(safe-area-inset-right));bottom:max(84px,calc(env(safe-area-inset-bottom) + 84px));width:380px;height:min(600px,calc(100dvh - 120px));
  border-radius:24px;transform-origin:calc(100% - 26px) calc(100% + 40px);transform:scale(.6) translateY(30px);opacity:0;
  transition:transform .42s var(--sp,cubic-bezier(.32,.72,0,1)),opacity .25s ease;box-shadow:var(--glass-hi),0 18px 50px rgba(0,0,0,.3)}
  #ncWrap.on #ncPanel{transform:none;opacity:1}}
html.lite #ncPanel,html.lite #ncBack{transition-duration:.01s}
@media(prefers-reduced-motion:reduce){#ncPanel,#ncBack{transition-duration:.01s!important}}
.nc-head{display:flex;align-items:center;gap:10px;padding:12px 12px 10px 14px;border-bottom:1px solid var(--line)}
.nc-grab{position:absolute;top:6px;left:50%;width:38px;height:5px;margin-left:-19px;border-radius:3px;background:var(--line2)}
@media(min-width:700px){.nc-grab{display:none}}
.nc-av{width:42px;height:42px;border-radius:50%;flex:none;background:rgba(var(--acc-rgb),.14);display:grid;place-items:center;overflow:hidden}
.nc-av img{width:40px;height:40px;object-fit:contain}
.nc-tt{flex:1;min-width:0}.nc-tt b{display:block;font-size:16px}.nc-tt span{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--mut)}
.nc-tt span i{width:7px;height:7px;border-radius:50%;background:#22c55e;display:inline-block}
.nc-x{width:44px;height:44px;border-radius:50%;border:1px solid var(--line2);background:var(--glass2);color:var(--txt);display:grid;place-items:center;cursor:pointer;flex:none}
.nc-x:active{transform:scale(.92)}
.nc-human{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 14px;font-size:12.5px;color:var(--mut);border-bottom:1px solid var(--line)}
.nc-human button{border:0;background:none;color:var(--acc-txt);font:inherit;font-weight:700;cursor:pointer;min-height:36px;padding:0 4px;text-decoration:underline;text-underline-offset:3px}
#ncLog{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:14px 12px 6px;display:flex;flex-direction:column;gap:8px;-webkit-overflow-scrolling:touch}
.nc-m{max-width:84%;padding:9px 13px;border-radius:18px;font-size:14.5px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;animation:ncIn .32s var(--sp,ease) both}
.nc-m.bot{align-self:flex-start;background:var(--glass2);border:1px solid var(--line);border-bottom-left-radius:6px}
.nc-m.me{align-self:flex-end;background:var(--acc);color:var(--on-acc);border-bottom-right-radius:6px}
.nc-m.note{align-self:center;background:none;color:var(--mut);font-size:12px;padding:2px 8px}
.nc-adm{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border-radius:999px;border:1px solid rgba(var(--acc-rgb),.45);
  background:rgba(var(--acc-rgb),.1);color:var(--acc-txt);font:inherit;font-weight:700;font-size:13px;cursor:pointer;animation:ncIn .32s var(--sp,ease) both}
.nc-typing{align-self:flex-start;display:flex;gap:4px;padding:12px 14px;border-radius:18px;border-bottom-left-radius:6px;background:var(--glass2);border:1px solid var(--line)}
.nc-typing i{width:7px;height:7px;border-radius:50%;background:var(--mut);animation:ncDot 1.1s infinite ease-in-out}
.nc-typing i:nth-child(2){animation-delay:.15s}.nc-typing i:nth-child(3){animation-delay:.3s}
@keyframes ncDot{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-4px)}}
@keyframes ncIn{from{opacity:0;transform:translateY(8px) scale(.97)}to{opacity:1;transform:none}}
.nc-chips{display:flex;gap:6px;overflow-x:auto;padding:6px 12px 4px;scrollbar-width:none}.nc-chips::-webkit-scrollbar{display:none}
.nc-chips button{flex:none;min-height:36px;padding:0 13px;border-radius:999px;border:1px solid var(--line2);background:var(--glass2);color:var(--txt);font:inherit;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap}
.nc-chips button:active{transform:scale(.94)}
.nc-in{display:flex;align-items:flex-end;gap:8px;padding:8px 10px 10px 12px}
.nc-in textarea{flex:1;min-height:44px;max-height:110px;resize:none;border-radius:22px;border:1px solid var(--line2);background:var(--glass2);color:var(--txt);font:inherit;font-size:16px;line-height:1.35;padding:11px 15px;outline:none}
.nc-in textarea:focus{border-color:rgba(var(--acc-rgb),.6);box-shadow:0 0 0 3px rgba(var(--acc-rgb),.18)}
.nc-in textarea::placeholder{color:var(--ph)}
.nc-send{width:44px;height:44px;flex:none;border-radius:50%;border:0;background:var(--acc);color:var(--on-acc);display:grid;place-items:center;cursor:pointer;transition:transform .2s,opacity .2s}
.nc-send:disabled{opacity:.4;cursor:default}.nc-send:not(:disabled):active{transform:scale(.9)}
.nc-cnt{font-size:11px;color:var(--mut);text-align:right;padding:0 16px 2px;height:14px}
#chatFab .nc-fabav{width:30px;height:30px;object-fit:contain;margin:-4px -2px -4px -6px}
@media(max-width:600px){#chatFab .nc-fabav{margin:0;width:34px;height:34px}}
body.nc-on #chatSlot{opacity:0;transform:translateY(20px) scale(.9);pointer-events:none}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

const IMG=()=>(window.NALO&&(window.NALO.melambai||window.NALO.icon))||"";
const X='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const SEND='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';
const wrap=document.createElement("div");wrap.id="ncWrap";wrap.setAttribute("aria-hidden","true");
wrap.innerHTML='<div id="ncBack"></div><div id="ncPanel" class="glass" role="dialog" aria-modal="true" aria-labelledby="ncTitle">'+
 '<div class="nc-grab"></div><div class="nc-head"><div class="nc-av"><img alt=""></div><div class="nc-tt"><b id="ncTitle">Tanya Nalo</b><span><i></i>Asisten otomatis · balas langsung</span></div>'+
 '<button class="nc-x" type="button" id="ncClose" aria-label="Tutup chat">'+X+'</button></div>'+
 '<div class="nc-human"><span>Mau ngobrol sama orang?</span><button type="button" id="ncHuman">Chat admin (manusia)</button></div>'+
 '<div id="ncLog" aria-live="polite"></div>'+
 '<div class="nc-chips" id="ncChips"><button type="button" data-q="Harganya berapa?">Harga?</button><button type="button" data-q="Gimana cara pesannya?">Cara pesan</button><button type="button" data-q="Cara bayarnya gimana?">Cara bayar</button><button type="button" data-q="cek">Cek pesanan</button></div>'+
 '<div class="nc-in"><textarea id="ncText" rows="1" maxlength="'+MAX_IN+'" placeholder="Tulis pertanyaanmu…" aria-label="Pesan untuk Nalo"></textarea><button class="nc-send" id="ncSend" type="button" aria-label="Kirim" disabled>'+SEND+'</button></div>'+
 '<div class="nc-cnt" id="ncCnt"></div></div>';
const $=id=>wrap.querySelector("#"+id);
let hist=[],busy=false,greeted=false,lastCode="",userMsgs=[],opened=false,prevFocus=null;

const T=s=>window.I18N?I18N.t(s):s,LANG=()=>window.I18N?I18N.lang():"id";
// raw=true → teks dari pengunjung/server (bukan teks UI) → jangan diterjemahkan ulang di klien
function add(cls,text,raw){const d=document.createElement("div");d.className="nc-m "+cls;if(raw)d.setAttribute("data-noi18n","");d.textContent=text;$("ncLog").appendChild(d);scroll();return d}
function scroll(){const l=$("ncLog");requestAnimationFrame(()=>{l.scrollTop=l.scrollHeight})}
function adminBtn(){const b=document.createElement("button");b.type="button";b.className="nc-adm";b.textContent="Chat admin";b.onclick=handoff;$("ncLog").appendChild(b);scroll()}
function typing(on){let t=$("ncLog").querySelector(".nc-typing");if(on&&!t){t=document.createElement("div");t.className="nc-typing";t.setAttribute("aria-label","Nalo sedang mengetik");t.innerHTML="<i></i><i></i><i></i>";$("ncLog").appendChild(t);scroll()}if(!on&&t)t.remove()}
function sync(){const v=$("ncText").value;$("ncSend").disabled=busy||!v.trim();$("ncCnt").textContent=v.length>MAX_IN-80?v.length+"/"+MAX_IN:""}
function grow(){const t=$("ncText");t.style.height="auto";t.style.height=Math.min(110,t.scrollHeight)+"px"}

function greet(){if(greeted)return;greeted=true;
  add("bot","Hai, aku Nalo! Mau tanya apa soal Sejuta Piksel? Harga, cara pesan, cara bayar, atau cek pesanan pakai kode SPN, aku jawab langsung.");}
function open(){if(opened)return;opened=true;prevFocus=document.activeElement;$("ncPanel").querySelector(".nc-av img").src=IMG();
  wrap.classList.add("on");wrap.setAttribute("aria-hidden","false");document.body.classList.add("nc-on");greet();
  if(matchMedia("(min-width:700px)").matches)setTimeout(()=>$("ncText").focus(),350);else setTimeout(()=>$("ncClose").focus(),350)}
function close(){if(!opened)return;opened=false;wrap.classList.remove("on");wrap.setAttribute("aria-hidden","true");document.body.classList.remove("nc-on");
  try{prevFocus&&prevFocus.focus&&prevFocus.focus()}catch(e){}}

const localFaq=q=>{q=q.toLowerCase();if(/harga|berapa|price|cost|how much/.test(q))return"Harganya Rp100 per piksel, minimal 10x10 piksel = Rp10.000.";
  return"Maaf, Nalo lagi susah tersambung. Coba lagi sebentar, atau tekan Chat admin ya."};
async function send(text){text=String(text||"").trim();if(!text||busy)return;if(text.length>MAX_IN)text=text.slice(0,MAX_IN);
  busy=true;sync();add("me",text,true);userMsgs.push(text);const m=/SPN[\s-]?[A-Z0-9]{4,10}\b/i.exec(text);if(m)lastCode=m[0].toUpperCase().replace(/^SPN[\s-]?/,"SPN-");
  $("ncText").value="";grow();typing(true);const t0=Date.now();let r=null,err=null;
  try{const res=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:text,history:hist.slice(-KEEP),lang:LANG()})});
    r=await res.json().catch(()=>null);if(!res.ok)err={status:res.status,msg:r&&r.error}}catch(e){err={status:0}}
  const wait=Math.max(0,450-(Date.now()-t0));await new Promise(f=>setTimeout(f,wait));typing(false);
  let reply,admin=false;
  if(err){if(err.status===429){reply="Pesannya kecepetan nih. Tunggu beberapa menit ya, atau tekan Chat admin.";admin=true}
    else if(err.status===400&&err.msg){reply=T(err.msg)}else{reply=localFaq(text);admin=true}}
  else{reply=r.reply||localFaq(text);admin=!!r.admin;if(r.code)lastCode=r.code}
  add("bot",reply,!err&&!!r.reply);if(admin)adminBtn();
  if(!err){hist.push({role:"user",content:text},{role:"assistant",content:reply});hist=hist.slice(-KEEP)}
  busy=false;sync()}

function summary(){const u=userMsgs.slice(-3).join(" | ");return(u.length>230?u.slice(0,229)+"…":u)}
function handoff(){const sum=summary(),code=lastCode;
  const msg="Halo admin"+(code?", kode pesanan saya "+code:"")+"."+(sum?" Tadi saya tanya Nalo: "+sum:"");
  close();
  try{navigator.clipboard&&navigator.clipboard.writeText(msg).catch(()=>{})}catch(e){}
  const T=window.SPN_TAWK;
  if(T&&T.open){T.open(code?msg:"");}
  else{window.open("","_blank","noopener")}
  if(!code&&window.PS&&PS.toast)setTimeout(()=>PS.toast(sum?"Ringkasan chat disalin, tempel di live chat ya":"Live chat admin dibuka","info"),300);
  // ringkasan + kode ikut jadi atribut pengunjung Tawk supaya admin langsung lihat konteks
  let n=0;const iv=setInterval(()=>{n++;const A=window.Tawk_API;
    if(A&&typeof A.setAttributes==="function"&&(!T||!T.state||T.state()==="ready")){clearInterval(iv);
      const at={"sumber":"Tanya Nalo"};if(sum)at["ringkasan-nalo"]=sum.slice(0,250);if(code)at["kode-pesanan"]=code;
      try{A.setAttributes(at,()=>{})}catch(e){}}
    if(n>40)clearInterval(iv)},500)}

function bind(){document.body.appendChild(wrap);
  $("ncBack").onclick=close;$("ncClose").onclick=close;$("ncHuman").onclick=handoff;
  $("ncSend").onclick=()=>send($("ncText").value);
  $("ncText").addEventListener("input",()=>{grow();sync()});
  $("ncText").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();send($("ncText").value)}});
  $("ncChips").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const q=b.dataset.q;
    if(q==="cek"){let c="";try{c=localStorage.getItem("spnKodeSaya")||""}catch(e){}
      if(c){send(T("Cek pesanan "+c))}else{add("bot","Ketik kode pesananmu ya, contoh: SPN-AB12CD.");const t=$("ncText");t.value="SPN-";sync();t.focus()}return}
    send(T(q))});
  addEventListener("keydown",e=>{if(e.key==="Escape"&&opened)close()});
  // tarik ke bawah di HP untuk menutup
  let y0=null;$("ncPanel").querySelector(".nc-head").addEventListener("touchstart",e=>{y0=e.touches[0].clientY},{passive:true});
  $("ncPanel").querySelector(".nc-head").addEventListener("touchend",e=>{if(y0!==null&&e.changedTouches[0].clientY-y0>70)close();y0=null},{passive:true});
  hook()}
// ambil alih tombol chat bawaan: ikon + label jadi "Tanya Nalo"
function hook(tries){const f=document.getElementById("chatFab");if(!f){if((tries||0)<40)setTimeout(()=>hook((tries||0)+1),150);return}
  if(f.dataset.nc)return;f.dataset.nc="1";const im=IMG();
  f.innerHTML=(im?'<img class="nc-fabav" alt="">':"")+"<span>Tanya Nalo</span>";if(im)f.querySelector("img").src=im;
  f.setAttribute("aria-label","Tanya Nalo (chat otomatis)");f.onclick=null;
  f.addEventListener("click",e=>{e.preventDefault();e.stopImmediatePropagation();open()},true)}
window.NaloChat={open,close,send,handoff};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bind);else bind();
})();
