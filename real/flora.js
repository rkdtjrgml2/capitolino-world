/* Capitolino World · real/flora.js
 * Plants on the open ground of the real scale Rome map (user 2026-11-30: the empty fields need tufts of grass, low
 * Mediterranean shrubs and spring flowers, and the web page must stay light).
 *  - grass tufts, flower clumps (poppy, chamomile, yellow crown daisy, wild mallow) and shrubs (myrtle, rosemary,
 *    broom) grow only on open ground: above the river, off paving, streets, paths and buildings, not on steep slopes
 *  - all of them are instanced (one draw call per kind) and only the ring around the camera is filled: grass to 80 m,
 *    flowers to 110 m, shrubs to 170 m; the ring is refilled when the camera has moved 20 m
 *  - colours follow real/palette.js
 * Nothing grows in the dense city (real/urban.js) nor on any floor, slab, street or step (user 2026-12-01).
 * ?flora=0 turns it off.
 */
(function(){
"use strict";
if(new URLSearchParams(location.search).get("flora")==="0")return;
const TAU=Math.PI*2;
function start(){const R=window.__real,H=window.__gfxHooks,THREE=window.THREE;
 if(!R||!H||!THREE||!R.heightAt||!R.T||!R.T.nx||!window.__urban){setTimeout(start,700);return}
 try{install(R,H,THREE)}catch(e){console.warn("[flora]",e)}}
setTimeout(start,1500);

function install(Rm,Hk,THREE){
const scene=Rm.scene||Hk.scene,camera=Hk.camera,T=Rm.T;const soft=!!(window.__gpu&&window.__gpu.soft);
const PAL=window.ROME_PALETTE||{};const lin=h=>new THREE.Color(h).convertSRGBToLinear();
const GRASS=lin(PAL.grass||"#6ccf2e"),LEAF=lin(PAL.leaf||"#3fa83a");
const FL=Object.assign({poppy:"#ff2a1a",poppyEye:"#2a1a10",chamomile:"#ffffff",chamomileEye:"#ffcc1a",daisy:"#ffd21a",daisyEye:"#e08a0a",stem:"#4c9a2a"},PAL.flowers||{});
function hash(a,b){let h=(a*374761393+b*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296}
function rnd(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}

/* ---------- textures: a 2 by 2 atlas drawn once (grass blades, poppies, chamomile, yellow daisies with mallow) ---------- */
const S=512,HS=S/2;const cv=document.createElement("canvas");cv.width=cv.height=S;const x=cv.getContext("2d");x.clearRect(0,0,S,S);
function blades(ox,oy,n,R,hue){/* a fan of blades rising from one root, as a real tussock grows */
 for(let i=0;i<n;i++){const bx=ox+HS/2+(R()-.5)*HS*.28,h=HS*(.3+R()*.62),tip=bx+(R()-.5)*HS*.78*(1.1-h/HS);const w=1.4+R()*2.2;
  const g=x.createLinearGradient(0,oy+HS,0,oy+HS-h);const l=hue?hue(R):[70+R()*45,165+R()*55,30+R()*25];
  g.addColorStop(0,`rgb(${l[0]*.78|0},${l[1]*.78|0},${l[2]*.78|0})`);g.addColorStop(1,`rgb(${Math.min(255,l[0]*1.25)|0},${Math.min(255,l[1]*1.1)|0},${l[2]|0})`);
  x.fillStyle=g;x.beginPath();x.moveTo(bx-w,oy+HS);x.quadraticCurveTo((bx+tip)/2,oy+HS-h*.55,tip,oy+HS-h);x.quadraticCurveTo((bx+tip)/2+w*.4,oy+HS-h*.55,bx+w,oy+HS);x.fill()}}
function heads(ox,oy,n,R,draw){for(let i=0;i<n;i++){const bx=ox+24+R()*(HS-48),by=oy+HS*(.12+R()*.45);
  x.strokeStyle=FL.stem;x.lineWidth=2;x.beginPath();x.moveTo(bx,by);x.quadraticCurveTo(bx+(R()-.5)*20,(by+oy+HS)/2,bx+(R()-.5)*10,oy+HS);x.stroke();draw(bx,by,R)}}
{const R=rnd(11);blades(0,0,70,R)}
{const R=rnd(12);blades(HS,0,22,R);heads(HS,0,6,R,(bx,by,R)=>{const r=17+R()*7;const c=new THREE.Color(FL.poppy);const k0=.9+R()*.2;
  for(let k=0;k<5;k++){const a=k/5*TAU+R()*.4;const sh=k%2?1:.82;x.fillStyle=`rgb(${Math.min(255,c.r*255*k0*sh)|0},${c.g*255*k0*sh|0},${c.b*255*k0*sh|0})`;x.beginPath();x.ellipse(bx+Math.cos(a)*r*.38,by+Math.sin(a)*r*.3,r*.6,r*.5,a,0,TAU);x.fill()}
  x.fillStyle=FL.poppyEye;x.beginPath();x.arc(bx,by,r*.17,0,TAU);x.fill()})}
{const R=rnd(13);blades(0,HS,22,R);heads(0,HS,10,R,(bx,by,R)=>{const r=11+R()*5;x.fillStyle=FL.chamomile;for(let k=0;k<14;k++){const a=k/14*TAU;x.beginPath();x.ellipse(bx+Math.cos(a)*r*.68,by+Math.sin(a)*r*.68,r*.52,r*.2,a,0,TAU);x.fill()}
  x.fillStyle=FL.chamomileEye;x.beginPath();x.arc(bx,by,r*.36,0,TAU);x.fill()})}
{const R=rnd(14);blades(HS,HS,22,R);heads(HS,HS,9,R,(bx,by,R)=>{const r=12+R()*6;x.fillStyle=FL.daisy;
  for(let k=0;k<15;k++){const a=k/15*TAU;x.beginPath();x.ellipse(bx+Math.cos(a)*r*.62,by+Math.sin(a)*r*.62,r*.5,r*.19,a,0,TAU);x.fill()}
  x.fillStyle=FL.daisyEye;x.beginPath();x.arc(bx,by,r*.32,0,TAU);x.fill()})}
const atlas=new THREE.CanvasTexture(cv);atlas.encoding=THREE.sRGBEncoding;atlas.anisotropy=4;
/* shrub leaves: small dense leaves, nearly opaque with a ragged edge */
const lc=document.createElement("canvas");lc.width=lc.height=256;{const y=lc.getContext("2d");const R=rnd(21);y.clearRect(0,0,256,256);
 for(let k=0;k<1400;k++){const px=8+R()*240,py=8+R()*240,dx=(px-128)/120,dy=(py-128)/120;if(dx*dx+dy*dy>.92+R()*.12)continue;const v=R();
  y.fillStyle=`rgb(${45+v*40|0},${95+v*60|0},${35+v*25|0})`;y.save();y.translate(px,py);y.rotate(R()*TAU);y.beginPath();y.ellipse(0,0,4+R()*3,1.6+R(),0,0,TAU);y.fill();y.restore()}}
const leafTex=new THREE.CanvasTexture(lc);leafTex.encoding=THREE.sRGBEncoding;

/* ---------- geometry ---------- */
function cross(w,h,cell,n){const gs=[];for(let k=0;k<n;k++){const g=new THREE.PlaneGeometry(w,h);g.translate(0,h/2,0);g.rotateY(k/n*Math.PI+.3);
  const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(cell%2)*.5+uv.getX(i)*.5,(cell<2?.5:0)+uv.getY(i)*.5);
  const nr=g.attributes.normal;for(let i=0;i<nr.count;i++)nr.setXYZ(i,0,1,0);gs.push(g);
  /* the back side as its own faces with the normal still up, so a card seen from behind is lit like the meadow, not black */
  const b=g.clone();const ix=b.index.array.slice();for(let i=0;i<ix.length;i+=3){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t}b.setIndex(Array.from(ix));gs.push(b)}
 return THREE.BufferGeometryUtils.mergeBufferGeometries(gs,false)}
function shrubGeo(){const R=rnd(5);const gs=[];
 const core=new THREE.IcosahedronGeometry(1,2);{const p=core.attributes.position;for(let i=0;i<p.count;i++){let X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);const f=1+.18*Math.sin(X*4.1)*Math.sin(Y*3.7+1)*Math.sin(Z*4.3+2);
  p.setXYZ(i,X*f*.5,Math.max(-.1,Y*.42*f)+.5,Z*f*.5)}core.computeVertexNormals();}
 const c=core.toNonIndexed();c.deleteAttribute("uv");{const n=c.attributes.position.count,a=new Float32Array(n*2).fill(.5);c.setAttribute("uv",new THREE.BufferAttribute(a,2))}
 const cn=c.attributes.position.count,col=new Float32Array(cn*3);for(let i=0;i<cn;i++){const t=Math.min(1,Math.max(0,c.attributes.position.getY(i)/1.3));const f=.3+.35*t;col[i*3]=f;col[i*3+1]=f;col[i*3+2]=f}
 c.setAttribute("color",new THREE.BufferAttribute(col,3));gs.push(c);
 for(let k=0;k<20;k++){const sz=.6+R()*.45;const g=new THREE.PlaneGeometry(sz,sz);g.rotateX((R()-.5)*1.6);g.rotateY(R()*TAU);const a=R()*TAU,r=.25+R()*.4,yy=.3+R()*.75;g.translate(Math.cos(a)*r*(1.1-yy*.4),yy,Math.sin(a)*r*(1.1-yy*.4));
  const gn=g.toNonIndexed();const n=gn.attributes.position.count;gn.setAttribute("color",new THREE.BufferAttribute(new Float32Array(n*3).fill(1),3));
  const nr=gn.attributes.normal,p=gn.attributes.position;for(let i=0;i<n;i++){const v=new THREE.Vector3(p.getX(i),p.getY(i)-.5,p.getZ(i)).normalize();nr.setXYZ(i,v.x,v.y*.6+.4,v.z)}gs.push(gn)}
 return THREE.BufferGeometryUtils.mergeBufferGeometries(gs,false)}

/* ---------- materials ---------- */
const cardMat=new THREE.MeshLambertMaterial({map:atlas,alphaTest:.5});cardMat.color.setRGB(GRASS.r*.85/.09,GRASS.g*.85/.45,GRASS.b*.85/.025);/* blades average about (.07,.43,.025) linear: land on the meadow colour, a little lighter */
const flowerMat=new THREE.MeshLambertMaterial({map:atlas,alphaTest:.5,emissiveMap:atlas,emissive:new THREE.Color(PAL.flowerGlow!=null?PAL.flowerGlow:.35,PAL.flowerGlow!=null?PAL.flowerGlow:.35,PAL.flowerGlow!=null?PAL.flowerGlow:.35)});/* petals stay clear and bright in shade, not dull dark dots */
const shrubMat=new THREE.MeshLambertMaterial({map:leafTex,alphaTest:.45,side:THREE.DoubleSide,vertexColors:true});shrubMat.color.setRGB(LEAF.r*.9/.045,LEAF.g*.9/.2,LEAF.b*.9/.03);
[cardMat,flowerMat,shrubMat].forEach(m=>{m.userData.flora=1});

const KINDS=[
 {name:"grass",geo:cross(.7,.5,0,3),mat:cardMat,R:soft?50:80,dens:soft?.06:.14,size:[.6,1.15]},
 {name:"poppy",geo:cross(.8,.7,1,2),mat:flowerMat,R:110,dens:.03,size:[.75,1.35],cluster:1},
 {name:"chamomile",geo:cross(.8,.6,2,2),mat:flowerMat,R:110,dens:.03,size:[.75,1.35],cluster:2},
 {name:"daisy",geo:cross(.8,.65,3,2),mat:flowerMat,R:110,dens:.03,size:[.75,1.35],cluster:3},
 {name:"shrub",geo:shrubGeo(),mat:shrubMat,R:170,dens:.004,size:[.7,1.7],shrub:1}];
const MAXN=k=>Math.ceil(Math.PI*k.R*k.R*k.dens*1.3)+50;
for(const k of KINDS){const im=new THREE.InstancedMesh(k.geo,k.mat,MAXN(k));im.count=0;im.frustumCulled=false;im.castShadow=!!k.shrub;im.receiveShadow=true;
 im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(MAXN(k)*3).fill(1),3);im.userData.flora=1;scene.add(im);k.im=im}

/* ---------- where plants may grow ---------- */
let terr=null;scene.traverse(o=>{if(!terr&&o.isMesh&&o.material&&o.material.vertexColors&&o.geometry&&o.geometry.attributes.position&&o.geometry.attributes.position.count===T.nx*T.nz)terr=o});
const tcol=terr&&terr.geometry.attributes.color;
function open(xw,zw){const h=Rm.heightAt(xw,zw);if(h<8.6)return null;
 /* the dense city is paved (user 2026-12-01): nothing grows there, only out of town */
 if(window.__urban.at(xw,zw)>.15)return null;
 if(tcol){const i=Math.round((xw-T.x0)/T.step),j=Math.round((zw-T.z0)/T.step);if(i<0||j<0||i>=T.nx||j>=T.nz)return null;const q=j*T.nx+i;const r=tcol.getX(q),g=tcol.getY(q);if(r/Math.max(g,.001)>1.22)return null}
 const sl=Math.abs(Rm.heightAt(xw+2,zw)-Rm.heightAt(xw-2,zw))+Math.abs(Rm.heightAt(xw,zw+2)-Rm.heightAt(xw,zw-2));if(sl>5)return null;
 if(Rm.standAt){const s=Rm.standAt(xw,zw,h+40);if(s>h+.02)return null}/* any floor, plaza slab, street or step above the ground, however thin */
 if(Rm.blocked&&Rm.blocked(xw,zw,h+.3))return null;
 if(window.__sacraNew&&window.__sacraNew.dist&&window.__sacraNew.dist(xw,zw)<5)return null;
 return h}
/* per 16 m cell, cached: the candidate spots of each kind */
const CELL=16,cache=new Map();
/* cells are worked out a few at a time (4 ms a frame), nearest first, so a jump to a new place never stalls a frame */
const want=new Map();
/* smooth value noise in 45 m blobs, its own field for each kind, for drifts of one flower */
function vn(x,z,ki){x=x/45+ki*17.3;z=z/45-ki*9.1;const i=Math.floor(x),j=Math.floor(z);let fx=x-i,fz=z-j;fx=fx*fx*(3-2*fx);fz=fz*fz*(3-2*fz);
 const a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1);return a+(b-a)*fx+(c-a)*fz+(a-b-c+d)*fx*fz}
function cellGet(ci,cj){const c=cache.get(ci+","+cj);if(c)return c;want.set(ci+","+cj,[ci,cj]);return null}
function cellPts(ci,cj){const key=ci+","+cj;let c=cache.get(key);if(c)return c;c=KINDS.map(()=>[]);
 const R0=rnd(hash(ci,cj)*4294967296);
 KINDS.forEach((k,ki)=>{const n=Math.round(CELL*CELL*k.dens*(.5+R0()));
  if(!k.cluster&&!k.shrub){/* grass tufts: a loose sprinkle, a little thinner in slow patches */
   for(let t=0;t<n;t++){const xw=ci*CELL+R0()*CELL,zw=cj*CELL+R0()*CELL;if(vn(xw,zw,ki)<.22)continue;
    const h=open(xw,zw);if(h==null)continue;c[ki].push([xw,h-.05,zw,R0()*TAU,k.size[0]+R0()*(k.size[1]-k.size[0]),.85+R0()*.3,0,0])}return}
  /* flowers and shrubs (user 2026-12-01: no even sprinkle of dots): only inside slow drifts tens of metres across,
     and there in bunches, several stems close together of different sizes and slight lean, then bare meadow between */
  const per=k.shrub?3:6,thr=k.shrub?.7:.6;const seeds=Math.round(n/per*2.2);
  for(let t=0;t<seeds;t++){const sx=ci*CELL+R0()*CELL,sz=cj*CELL+R0()*CELL;const dv=vn(sx,sz,ki);if(dv<thr)continue;
   const m=Math.round(per*(.4+R0()*1.2)*(.6+(dv-thr)*2.5));const rad=k.shrub?2.4:.55+R0()*.6;
   for(let u=0;u<m;u++){const a=R0()*TAU,r=rad*Math.sqrt(R0());const xw=sx+Math.cos(a)*r,zw=sz+Math.sin(a)*r;
    const h=open(xw,zw);if(h==null)continue;const sz0=k.size[0]+R0()*(k.size[1]-k.size[0]);
    c[ki].push([xw,h-.05,zw,R0()*TAU,sz0*(1-.35*r/rad),.95+R0()*.1,(R0()-.5)*(k.shrub?.1:.3),(R0()-.5)*(k.shrub?.1:.3)])}}});
 cache.set(key,c);if(cache.size>2500){for(const kk of cache.keys()){cache.delete(kk);if(cache.size<1800)break}}return c}
const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),V=new THREE.Vector3(),Sc=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0),C=new THREE.Color(),E=new THREE.Euler();
let lx=1e9,lz=1e9;
function refill(){const cx=camera.position.x,cz=camera.position.z;lx=cx;lz=cz;
 const agl=camera.position.y-Rm.heightAt(cx,cz);
 KINDS.forEach((k,ki)=>{const im=k.im;let n=0;const lim=im.instanceMatrix.count;
  if(agl>120){im.count=0;im.visible=false;return}
  const r=k.R,c0=Math.floor((cx-r)/CELL),c1=Math.floor((cx+r)/CELL),d0=Math.floor((cz-r)/CELL),d1=Math.floor((cz+r)/CELL);
  for(let ci=c0;ci<=c1&&n<lim;ci++)for(let cj=d0;cj<=d1&&n<lim;cj++){const cc=cellGet(ci,cj);if(!cc)continue;const pts=cc[ki];
   for(const q of pts){const dx=q[0]-cx,dz=q[2]-cz,d=Math.hypot(dx,dz);if(d>r)continue;const f=Math.min(1,(r-d)/(r*.25));
    E.set(q[6],q[3],q[7],'YXZ');Q.setFromEuler(E);V.set(q[0],q[1],q[2]);const s=q[4]*f;Sc.set(s,s*(k.shrub?.8+.4*q[5]:1),s);M.compose(V,Q,Sc);im.setMatrixAt(n,M);
    C.setScalar(q[5]);im.setColorAt(n,C);if(++n>=lim)break}}
  im.count=n;im.visible=n>0;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true})}
function tick(){const p=camera.position;
 if(want.size){const t0=performance.now();const l=[...want.values()].sort((a,b)=>Math.hypot(a[0]*CELL-p.x,a[1]*CELL-p.z)-Math.hypot(b[0]*CELL-p.x,b[1]*CELL-p.z));let done=0;
  for(const [ci,cj] of l){cellPts(ci,cj);want.delete(ci+","+cj);done++;if(performance.now()-t0>4)break}
  if(!want.size||done>12){want.clear();refill()}}
 else if(Math.hypot(p.x-lx,p.z-lz)>20)refill();requestAnimationFrame(tick)}
refill();requestAnimationFrame(tick);
window.__flora={kinds:KINDS.map(k=>k.name),count:()=>KINDS.map(k=>k.im.count),refill,open,cellPts,want,cache};
}
})();
