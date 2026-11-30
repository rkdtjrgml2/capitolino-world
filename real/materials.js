/* Shared stone, brick and plaster finishes of the city, drawn in more detail.
 * Loaded after colosseum.js: it wraps window.RomeExtra and swaps the textures of the shared materials in K.MAT.
 * Rules kept with the other files: material names stay the same, the repeat of each texture (how many metres one
 * uv unit covers) stays the same, textures are at most 1024 px, and relief (bump) maps are switched on only at the
 * high quality setting (window.__matQuality, called from applyQuality in index.html).
 */
(function(){
const prev=window.RomeExtra;
window.RomeExtra=function(K){let X={};if(prev)try{X=prev(K)||{}}catch(e){console.warn("[materials] previous",e)}
 try{install(K)}catch(e){console.warn("[materials]",e)}return X};

let BUMPED=[];
function curQ(){try{return typeof SET!=="undefined"&&SET.quality?SET.quality:"high"}catch(e){return "high"}}
window.__matQuality=function(q){const on=q==="high";for(const m of BUMPED){const want=on?m.userData.bump:null;if(m.bumpMap!==want){m.bumpMap=want;m.needsUpdate=true}}};

function install(K){
const THREE=K.THREE,MAT=K.MAT;
const rnd=s=>()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};
/* rep: metres covered by one texture, the same as real.js */
function tex(px,metres,draw){return K.canvasTex(px,px,draw,[1/metres,1/metres])}
function lin(t){t.encoding=THREE.LinearEncoding;return t}
function speckle(x,w,h,R,n,dark,light,amax,smax){for(let i=0;i<n;i++){x.fillStyle=R()<.5?`rgba(${dark},${R()*amax})`:`rgba(${light},${R()*amax})`;x.fillRect(R()*w,R()*h,1+R()*smax,1+R()*smax)}}
function stains(x,w,h,R,n,col,amax,rmax){for(let i=0;i<n;i++){const r=10+R()*rmax,cx=R()*w,cy=R()*h;const g=x.createRadialGradient(cx,cy,1,cx,cy,r);g.addColorStop(0,`rgba(${col},${R()*amax})`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(cx-r,cy-r,2*r,2*r)}}

/* travertine ashlar, 6 m texture: courses of 0.75 m (joints still fall every 1.5 m as before), blocks 1.2 to 2.4 m,
   each block its own tone, the long horizontal pores of travertine, darker weathering under each bed joint */
function travDraw(bump){return (x,w,h)=>{const R=rnd(101),pm=w/6,n=8,ch=h/n;x.fillStyle=bump?"#808080":"#d8cdb4";x.fillRect(0,0,w,h);
 for(let r=0;r<n;r++){const y=r*ch;let xx=-R()*pm;while(xx<w){const bl=(1.2+R()*1.2)*pm;
   if(!bump){const t=R();x.fillStyle=t<.5?`rgba(130,105,70,${R()*.12})`:`rgba(255,250,235,${R()*.12})`;x.fillRect(xx,y,bl,ch);
    const g=x.createLinearGradient(0,y,0,y+ch);g.addColorStop(0,"rgba(255,255,245,.06)");g.addColorStop(1,"rgba(90,70,45,.08)");x.fillStyle=g;x.fillRect(xx,y,bl,ch)}
   else{x.fillStyle=`rgb(${120+R()*20|0},${120+R()*20|0},${120+R()*20|0})`;x.fillRect(xx+2,y+2,bl-4,ch-4)}
   x.fillStyle=bump?"#2a2a2a":"rgba(80,62,40,.42)";x.fillRect(xx,y,3,ch);xx+=bl}
  x.fillStyle=bump?"#2a2a2a":"rgba(80,62,40,.45)";x.fillRect(0,y,w,3)}
 if(!bump){speckle(x,w,h,R,26000,"95,75,50","255,248,230",.07,3);stains(x,w,h,R,40,"110,90,60",.08,70)}
 for(let i=0;i<4200;i++){const l=3+R()*18;x.fillStyle=bump?`rgba(20,20,20,${.5+R()*.4})`:`rgba(105,86,58,${.25+R()*.35})`;x.fillRect(R()*w,R()*h,l,1+R()*2)}}}
/* tufa blocks, 2.4 m texture, the same 0.6 m courses as before: grey brown, porous, with dark scoria grains */
function tufaDraw(bump){return (x,w,h)=>{const R=rnd(103),n=4,ch=h/n;x.fillStyle=bump?"#808080":"#b3a07c";x.fillRect(0,0,w,h);
 for(let r=0;r<n;r++){const y=r*ch,off=r%2?w/4:0;for(let k=-1;k<2;k++){const bx=off+k*w/2;
   if(!bump){x.fillStyle=R()<.5?`rgba(90,75,50,${R()*.14})`:`rgba(240,228,200,${R()*.12})`;x.fillRect(bx,y,w/2,ch)}
   else{x.fillStyle=`rgb(${118+R()*24|0},${118+R()*24|0},${118+R()*24|0})`;x.fillRect(bx+3,y+3,w/2-6,ch-6)}}
  x.fillStyle=bump?"#2c2c2c":"rgba(70,58,40,.5)";x.fillRect(0,y,w,3);for(let k=0;k<3;k++)x.fillRect(off+k*w/2-1.5,y,3,ch)}
 if(!bump){speckle(x,w,h,R,14000,"60,50,35","235,225,200",.1,3);for(let i=0;i<900;i++){x.fillStyle=`rgba(${R()<.6?"55,45,35":"120,60,40"},${.3+R()*.4})`;x.fillRect(R()*w,R()*h,1+R()*3,1+R()*3)}}
 for(let i=0;i<900;i++){x.fillStyle=bump?`rgba(25,25,25,${.4+R()*.5})`:`rgba(55,46,32,${.25+R()*.3})`;x.beginPath();x.arc(R()*w,R()*h,.8+R()*2.6,0,7);x.fill()}}}
/* opus testaceum, 2 m texture: Roman bricks about 4.5 cm thick and 25 to 40 cm long in 2 cm beds of grey white
   mortar (30 courses), every bed raked a little, the bricks red to orange to brown */
function brickDraw(bump){return (x,w,h)=>{const R=rnd(107),n=30,ch=h/n,pm=w/2;x.fillStyle=bump?"#4a4a4a":"#c9bea8";x.fillRect(0,0,w,h);
 if(!bump)speckle(x,w,h,R,6000,"90,85,75","255,252,240",.12,2);
 for(let r=0;r<n;r++){const y=r*ch+ch*.3,bh=ch*.68;let xx=-R()*pm*.3;while(xx<w){const bl=(.25+R()*.15)*pm;
   if(bump)x.fillStyle=`rgb(${150+R()*35|0},${150+R()*35|0},${150+R()*35|0})`;
   else{const t=R(),u=R();x.fillStyle=u<.15?`rgb(${120+t*30|0},${62+t*20|0},${40+t*15|0})`:u<.3?`rgb(${200+t*30|0},${120+t*30|0},${78+t*20|0})`:`rgb(${165+t*40|0},${78+t*30|0},${50+t*18|0})`}
   x.fillRect(xx+2,y+(R()-.5)*1.2,bl-4,bh);if(!bump){x.fillStyle="rgba(255,235,210,.12)";x.fillRect(xx+2,y,bl-4,1.2);x.fillStyle="rgba(40,20,10,.18)";x.fillRect(xx+2,y+bh-1.2,bl-4,1.2)}
   xx+=bl}}
 if(!bump){speckle(x,w,h,R,5000,"40,20,10","255,230,200",.1,2);stains(x,w,h,R,25,"60,50,40",.1,60)}}}
/* lime plaster, 5 m texture: warm, uneven, with damp stains near the bottom of the tile and trowel marks */
function plasterDraw(x,w,h){const R=rnd(109);x.fillStyle="#e2cfa8";x.fillRect(0,0,w,h);
 stains(x,w,h,R,70,"170,140,100",.1,80);stains(x,w,h,R,40,"255,248,230",.12,70);
 for(let i=0;i<220;i++){const y=R()*h,xx=R()*w,l=20+R()*60;x.strokeStyle=`rgba(${R()<.5?"150,125,90":"255,250,235"},${.05+R()*.06})`;x.lineWidth=2+R()*4;x.beginPath();x.moveTo(xx,y);x.quadraticCurveTo(xx+l/2,y+(R()-.5)*8,xx+l,y+(R()-.5)*6);x.stroke()}
 speckle(x,w,h,R,12000,"120,95,65","255,250,235",.07,2)}

const tTrav=tex(1024,6,travDraw(false)),bTrav=lin(tex(512,6,travDraw(true)));
const tTufa=tex(512,2.4,tufaDraw(false)),bTufa=lin(tex(256,2.4,tufaDraw(true)));
const tBrick=tex(512,2,brickDraw(false)),bBrick=lin(tex(512,2,brickDraw(true)));
const tPlaster=tex(512,5,plasterDraw);
function swap(name,map,bump,scale){const m=MAT[name];if(!m)return;if(m.map&&m.map!==map)m.map.dispose&&m.map.dispose();m.map=map;if(bump){m.userData.bump=bump;m.bumpScale=scale}m.needsUpdate=true}
swap("travertine",tTrav,bTrav,.04);swap("seat",tTrav,bTrav,.03);swap("tufa",tTufa,bTufa,.035);swap("brick",tBrick,bBrick,.03);swap("plaster",tPlaster);

/* every material that carries a relief map (here, in real.js or in the other files) follows the quality setting */
BUMPED=[];for(const k in MAT){const m=MAT[k];if(!m||!m.isMaterial)continue;if(m.bumpMap&&!m.userData.bump)m.userData.bump=m.bumpMap;if(m.userData.bump)BUMPED.push(m)}
window.__matQuality(curQ());
}
})();
