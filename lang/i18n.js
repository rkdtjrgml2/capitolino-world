/* Capitolino World · lang/i18n.js
   Language system, same pattern as the KAISAR 3D temple site: 7 languages, a flag button with a menu,
   the choice is remembered. Server and language are separate (석희 2026-11-29): the server picks which
   Rome you enter, the language is free. Before a player picks, the game starts in the server language,
   except browsers set to Chinese, Spanish, Hindi or Arabic, which have no server yet and start in their own.
   Packs: lang/zh.js, es.js, hi.js, ar.js add text for the game; lang/buildings.js adds building card text.
   A missing key in a pack falls back to English, so a half translated pack never breaks the game. */
(function(){
"use strict";
const LANGS=["ko","en","ja","zh","es","hi","ar"];
const NAME={ko:"한국어",en:"English",ja:"日本語",zh:"中文",es:"Español",hi:"हिन्दी",ar:"العربية"};
const FLAG={ko:"KR",en:"US",ja:"JP",zh:"CN",es:"ES",hi:"IN",ar:"SA"};
const KEY="cap3d.lang";
const P={};/* P[lang][dictName] = partial dictionary, P[lang].S = English string -> translation */

function isObj(v){return v&&typeof v==="object"&&!Array.isArray(v)}
function merge(base,over){
 if(over===undefined||over===null)return base;
 if(Array.isArray(over)){if(!Array.isArray(base))return over;return base.map((b,i)=>i<over.length?merge(b,over[i]):b).concat(over.slice(base.length))}
 if(isObj(over)&&isObj(base)){const o=Object.assign({},base);for(const k in over)o[k]=merge(base[k],over[k]);return o}
 return over}

function saved(){try{const v=localStorage.getItem(KEY);return LANGS.includes(v)?v:null}catch(e){return null}}
function nav(){const n=((navigator.languages&&navigator.languages[0])||navigator.language||"").slice(0,2).toLowerCase();return LANGS.includes(n)?n:null}
/* def = the server language */
function pick(def){const s=saved();if(s)return s;const n=nav();if(n&&["zh","es","hi","ar"].includes(n))return n;return LANGS.includes(def)?def:"en"}

const C={LANGS,NAME,FLAG,P,merge,pick,saved,lang:"en",
 add(l,pack){P[l]=merge(P[l]||{},pack)},
 /* fill dictionary {ko,en,ja} with the other languages: English plus the pack's overrides */
 fill(name,dict){const base=dict&&dict.en;if(base===undefined)return dict;for(const l of LANGS){if(dict[l]!==undefined)continue;
  const over=P[l]&&P[l][name];dict[l]=typeof base==="string"?(over!=null?over:base):merge(base,over||{})}return dict},
 /* a small {ko,en,ja} object; other languages look up the English text in the pack's S table */
 t(o,l){l=l||C.lang;if(!o)return"";if(typeof o==="string")return(P[l]&&P[l].S&&P[l].S[o])||o;if(o[l]!=null)return o[l];const en=o.en;return(P[l]&&P[l].S&&P[l].S[en])||en||""},
 /* give a small {ko,en,ja} object every language, in place */
 fillObj(o){if(!o||typeof o!=="object")return o;for(const l of LANGS)if(o[l]==null)o[l]=C.t(o,l);return o},
 s(en,l){l=l||C.lang;return(P[l]&&P[l].S&&P[l].S[en])||en},
 rtl(l){return(l||C.lang)==="ar"},
 save(l){try{localStorage.setItem(KEY,l)}catch(e){}},
 set(l){if(!LANGS.includes(l)||l===C.lang)return;C.save(l);C.lang=l;document.documentElement.lang=l;try{window.dispatchEvent(new CustomEvent("caplang",{detail:l}))}catch(e){}},
 flag(l){return flagSrc(FLAG[l]||l)}};
window.CAPL=C;

/* ---------- flags, drawn so nothing is downloaded ---------- */
function hb(x,w,h,c){c.forEach((col,i)=>{x.fillStyle=col;x.fillRect(0,i*h/c.length,w,h/c.length+1)})}
function star(x,cx,cy,r){x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.4:r;x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}x.closePath();x.fill()}
function drawFlag(x,code,w,h){x.save();
 switch(code){
 case"KR":{x.fillStyle="#fff";x.fillRect(0,0,w,h);const cx=w/2,cy=h/2,r=h*.25;x.save();x.translate(cx,cy);x.rotate(.588);
  x.fillStyle="#0047A0";x.beginPath();x.arc(0,0,r,0,Math.PI*2);x.fill();x.fillStyle="#CD2E3A";x.beginPath();x.arc(0,0,r,Math.PI,0);x.fill();
  x.beginPath();x.arc(-r/2,0,r/2,0,Math.PI*2);x.fill();x.fillStyle="#0047A0";x.beginPath();x.arc(r/2,0,r/2,0,Math.PI*2);x.fill();x.restore();
  x.fillStyle="#000";const bars=a=>{x.save();x.translate(cx,cy);x.rotate(a);for(let i=0;i<3;i++)x.fillRect(r*1.35+i*r*.2,-r*.5,r*.12,r);x.restore()};[-.588-Math.PI,.588,-.588,Math.PI+.588].forEach(bars);break}
 case"US":{for(let i=0;i<13;i++){x.fillStyle=i%2?"#fff":"#B22234";x.fillRect(0,i*h/13,w,h/13+1)}x.fillStyle="#3C3B6E";x.fillRect(0,0,w*.4,h*7/13);x.fillStyle="#fff";for(let i=0;i<5;i++)for(let j=0;j<6;j++){x.beginPath();x.arc(w*.035+j*w*.066,h*.05+i*h*.105,h*.018,0,7);x.fill()}break}
 case"JP":x.fillStyle="#fff";x.fillRect(0,0,w,h);x.fillStyle="#BC002D";x.beginPath();x.arc(w/2,h/2,h*.3,0,7);x.fill();break;
 case"CN":x.fillStyle="#DE2910";x.fillRect(0,0,w,h);x.fillStyle="#FFDE00";star(x,w*.17,h*.27,h*.15);[[.33,.1],[.4,.2],[.4,.35],[.33,.45]].forEach(([a,b])=>star(x,w*a,h*b,h*.05));break;
 case"ES":hb(x,w,h,["#AA151B","#F1BF00","#F1BF00","#AA151B"]);break;
 case"IN":hb(x,w,h,["#FF9933","#fff","#138808"]);x.strokeStyle="#000080";x.lineWidth=h*.03;x.beginPath();x.arc(w/2,h/2,h*.12,0,7);x.stroke();break;
 case"SA":x.fillStyle="#006C35";x.fillRect(0,0,w,h);x.strokeStyle="#fff";x.lineWidth=h*.05;x.beginPath();x.moveTo(w*.25,h*.38);x.bezierCurveTo(w*.4,h*.28,w*.6,h*.46,w*.75,h*.36);x.stroke();x.fillStyle="#fff";x.fillRect(w*.25,h*.66,w*.5,h*.04);break;
 default:x.fillStyle="#555";x.fillRect(0,0,w,h)}
 x.restore()}
const FU={};function flagSrc(code){if(!FU[code]){const c=document.createElement("canvas");c.width=60;c.height=40;drawFlag(c.getContext("2d"),code,60,40);FU[code]=c.toDataURL()}return FU[code]}

/* ---------- the flag button with its menu ---------- */
const CSS=`.capl[hidden]{display:none!important}
.capl{position:relative;display:inline-block;font:500 13px/1.2 system-ui,-apple-system,"Segoe UI","Noto Sans KR",sans-serif}
.capl>button{display:flex;align-items:center;gap:6px;background:rgba(20,16,12,.72);border:1px solid rgba(239,231,214,.28);color:#efe7d6;border-radius:999px;padding:5px 9px 5px 6px;cursor:pointer;min-height:32px}
.capl>button:hover,.capl>button:focus-visible{border-color:#c9a25a}
.capl img{width:22px;height:22px;border-radius:50%;object-fit:cover;border:1px solid #000;flex:none}
.capl .m{position:absolute;top:calc(100% + 6px);right:0;background:#1b1611;border:1px solid rgba(239,231,214,.22);border-radius:12px;padding:6px;display:flex;flex-direction:column;gap:2px;min-width:160px;box-shadow:0 10px 30px rgba(0,0,0,.5);z-index:60}
.capl .m[hidden]{display:none}
.capl .m button{display:flex;align-items:center;gap:10px;background:none;border:0;border-radius:8px;color:#efe7d6;padding:8px 10px;font-size:14px;cursor:pointer;text-align:start;min-height:38px}
.capl .m button:hover,.capl .m button:focus-visible{background:rgba(255,255,255,.08)}
.capl .m button.on{color:#e3c27a}
@media (max-width:640px){.capl>button>span{display:none}.capl>button{padding:4px;min-height:0}.capl>button>img{width:26px;height:26px}}
.capl.up .m{top:auto;bottom:calc(100% + 6px)}
.capl-row{display:flex;flex-wrap:wrap;gap:6px}
.capl-row button{display:flex;align-items:center;gap:6px;padding:5px 9px 5px 5px;border-radius:999px;border:1px solid rgba(239,231,214,.25);background:none;color:inherit;font-size:12.5px;cursor:pointer}
.capl-row button.on{border-color:#c9a25a;background:#c9a25a;color:#1c1712;font-weight:600}
.capl-row img{width:18px;height:18px;border-radius:50%;object-fit:cover;border:1px solid #000}`;
let cssDone=false;function css(){if(cssDone)return;cssDone=true;const s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s)}
const chips=[];
function refresh(){for(const c of chips){c.img.src=flagSrc(FLAG[C.lang]);c.lab.textContent=NAME[C.lang];c.btn.setAttribute("aria-label","Language · "+NAME[C.lang]);c.menu.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.l===C.lang))}}
/* a flag chip; opts.up opens the menu upward */
C.chip=function(opts){css();opts=opts||{};const w=document.createElement("div");w.className="capl"+(opts.up?" up":"");
 const btn=document.createElement("button");btn.type="button";btn.setAttribute("aria-haspopup","true");btn.setAttribute("aria-expanded","false");
 const img=document.createElement("img");img.alt="";const lab=document.createElement("span");btn.append(img,lab);
 const menu=document.createElement("div");menu.className="m";menu.setAttribute("role","menu");menu.hidden=true;
 const close=()=>{menu.hidden=true;btn.setAttribute("aria-expanded","false")};
 for(const l of LANGS){const b=document.createElement("button");b.type="button";b.dataset.l=l;b.setAttribute("role","menuitem");b.lang=l;const i=document.createElement("img");i.src=flagSrc(FLAG[l]);i.alt="";b.append(i,document.createTextNode(NAME[l]));
  b.onclick=e=>{e.stopPropagation();close();C.set(l)};menu.append(b)}
 btn.onclick=e=>{e.stopPropagation();menu.hidden=!menu.hidden;btn.setAttribute("aria-expanded",String(!menu.hidden))};
 document.addEventListener("click",e=>{if(!w.contains(e.target))close()});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!menu.hidden){close();e.stopPropagation()}},true);
 w.append(btn,menu);chips.push({img,lab,btn,menu});refresh();return w};
/* a row of flag buttons for a settings panel, returned as html; wire with C.wireRow(container) */
C.rowHTML=function(){css();return `<div class="capl-row">${LANGS.map(l=>`<button type="button" data-capl="${l}" lang="${l}" class="${l===C.lang?"on":""}"><img src="${flagSrc(FLAG[l])}" alt="">${NAME[l]}</button>`).join("")}</div>`};
C.wireRow=function(root,after){root.querySelectorAll("[data-capl]").forEach(b=>b.onclick=e=>{e.stopPropagation();C.set(b.dataset.capl);if(after)after()})};
window.addEventListener("caplang",refresh);
})();
/* small strings the Korean and Japanese packs need too */
window.CAPL.add("ko",{S:{"Language":"언어"}});window.CAPL.add("ja",{S:{"Language":"言語"}});
/* the default greeting set in the operator dashboard is Korean; show it in the player's language.
   An operator can also set motd_en, motd_ja, motd_zh ... in settings to override per language. */
(function(){const W="카피톨리노에 오신 것을 환영합니다",G={en:"Welcome to Capitolino",ja:"カピトリーノへようこそ",zh:"欢迎来到卡比托利诺",es:"Bienvenido a Capitolino",hi:"कैपिटोलिनो में आपका स्वागत है",ar:"أهلًا بك في كابيتولينو"};
 for(const l in G)window.CAPL.add(l,{S:{[W]:G[l]}})})();
