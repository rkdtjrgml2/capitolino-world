/* Capitolino World · real/landmarks.js
 * Detail layer for the real scale Rome map. real.js calls window.RomeExtra(kit) at the start of build() with its builder
 * tools; this file adds
 *   trees(): Mediterranean trees (stone pine, cypress, olive, laurel) with bark, leaf cards and a far LOD, all instanced
 *   B.circus: the Circus Maximus at its surveyed place (added to the zone data here)
 *   tick(): distance LOD switching a few times a second
 * Nothing here touches collision of the existing buildings.
 */
(function(){
"use strict";
window.RomeExtra=function(K){
const THREE=K.THREE;
const rnd=s=>()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};
const TAU=Math.PI*2;

/* ---------- textures ---------- */
function cnv(w,h,draw){const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");draw(x,w,h);return c}
function tex(c,rep,srgb){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);t.anisotropy=4;if(srgb!==false)t.encoding=THREE.sRGBEncoding;return t}
/* leaf atlas: 2 x 2 cells, one per species, transparent background (cell 0 pine needles, 1 cypress sprays, 2 olive, 3 laurel) */
const LEAF=(()=>{const R=rnd(77);const S=512,H=S/2;
 const c=cnv(S,S,(x)=>{x.clearRect(0,0,S,S);
  /* pine: needle tufts radiating from twig ends */
  {const ox=0,oy=0;for(let k=0;k<34;k++){const cx=ox+20+R()*(H-40),cy=oy+20+R()*(H-40);const n=26+R()*14;const L=14+R()*10;const g=60+R()*40;
   for(let i=0;i<n;i++){const a=R()*TAU;const l=L*(.6+R()*.5);x.strokeStyle=`rgb(${40+R()*25|0},${g+R()*30|0},${35+R()*20|0})`;x.lineWidth=1.2;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*l,cy+Math.sin(a)*l);x.stroke()}}}
  /* cypress: dense scale sprays, nearly opaque with ragged edge */
  {const ox=H,oy=0;for(let k=0;k<900;k++){const px=ox+8+R()*(H-16),py=oy+8+R()*(H-16);const dx=(px-ox-H/2)/(H/2),dy=(py-oy-H/2)/(H/2);if(dx*dx+dy*dy>.95+R()*.1)continue;
   x.fillStyle=`rgb(${48+R()*26|0},${80+R()*36|0},${42+R()*20|0})`;x.beginPath();x.ellipse(px,py,2+R()*4,5+R()*7,R()*.6-.3,0,TAU);x.fill()}}
  /* olive: narrow silver grey green leaves on thin twigs */
  {const ox=0,oy=H;for(let k=0;k<26;k++){let px=ox+20+R()*(H-40),py=oy+20+R()*(H-40);const a0=R()*TAU;x.strokeStyle="#5a4a38";x.lineWidth=1.2;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a0)*40,py+Math.sin(a0)*40);x.stroke();
   for(let i=0;i<12;i++){const t=i/12;const qx=px+Math.cos(a0)*40*t,qy=py+Math.sin(a0)*40*t;const a=a0+(i%2?1:-1)*(.5+R()*.4);const l=12+R()*6;
    x.save();x.translate(qx,qy);x.rotate(a);const top=R()<.5;x.fillStyle=top?`rgb(${92+R()*20|0},${110+R()*18|0},${78+R()*14|0})`:`rgb(${150+R()*20|0},${160+R()*15|0},${135+R()*15|0})`;x.beginPath();x.ellipse(l/2,0,l/2,2.2,0,0,TAU);x.fill();x.restore()}}}
  /* laurel: broad glossy dark leaves */
  {const ox=H,oy=H;for(let k=0;k<70;k++){const px=ox+16+R()*(H-32),py=oy+16+R()*(H-32);const a=R()*TAU;const l=18+R()*12;x.save();x.translate(px,py);x.rotate(a);
   const g=x.createLinearGradient(0,-5,0,5);g.addColorStop(0,`rgb(${30+R()*15|0},${70+R()*20|0},${32+R()*12|0})`);g.addColorStop(1,`rgb(${48+R()*15|0},${96+R()*20|0},${44+R()*12|0})`);
   x.fillStyle=g;x.beginPath();x.ellipse(l/2,0,l/2,l*.2,0,0,TAU);x.fill();x.strokeStyle="rgba(170,200,140,.5)";x.lineWidth=.8;x.beginPath();x.moveTo(1,0);x.lineTo(l-2,0);x.stroke();x.restore()}}});
 /* bleed leaf colour into the transparent texels so mipmaps do not draw dark fringes */
 const x=c.getContext("2d"),im=x.getImageData(0,0,S,S),d=im.data;const N=S*S;let src=new Uint8ClampedArray(d);
 for(let pass=0;pass<6;pass++){const out=new Uint8ClampedArray(src);for(let j=0;j<S;j++)for(let i=0;i<S;i++){const k=(j*S+i)*4;if(src[k+3]>0)continue;let r=0,g=0,b=0,n=0;
   for(const [di,dj] of[[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=S||jj>=S)continue;const q=(jj*S+ii)*4;if(src[q+3]>0||src[q]+src[q+1]+src[q+2]>0){r+=src[q];g+=src[q+1];b+=src[q+2];n++}}
   if(n){out[k]=r/n;out[k+1]=g/n;out[k+2]=b/n}}src=out}
 const dt=new THREE.DataTexture(new Uint8Array(src.buffer),S,S,THREE.RGBAFormat);dt.flipY=false;
 /* canvas rows run top down; flip so uv v=1 is the top like a CanvasTexture */
 const fl=new Uint8Array(src.length);for(let j=0;j<S;j++)fl.set(src.subarray((S-1-j)*S*4,(S-j)*S*4),j*S*4);dt.image.data=fl;
 dt.encoding=THREE.sRGBEncoding;dt.magFilter=THREE.LinearFilter;dt.minFilter=THREE.LinearMipmapLinearFilter;dt.generateMipmaps=true;dt.anisotropy=4;dt.needsUpdate=true;return dt})();
/* bark: 1 u around = trunk circumference, v = 2 m; pine bark has reddish plates, the others grey brown furrows */
function barkTex(base,plate,crack,plates){return tex(cnv(128,256,(x,w,h)=>{const R=rnd(base.length*31+7);x.fillStyle=base;x.fillRect(0,0,w,h);
 if(plates){for(let i=0;i<120;i++){x.fillStyle=plate;x.globalAlpha=.4+R()*.5;const pw=10+R()*22,ph=14+R()*40;x.fillRect(R()*w,R()*h,pw,ph)}x.globalAlpha=1}
 x.strokeStyle=crack;for(let i=0;i<40;i++){x.lineWidth=1+R()*2.5;x.beginPath();let px=R()*w,py=0;x.moveTo(px,py);while(py<h){py+=8+R()*16;px+=(R()-.5)*8;x.lineTo(px,py)}x.stroke()}
 for(let i=0;i<2500;i++){const v=R()-.5;x.fillStyle=v>0?`rgba(255,255,255,${v*.12})`:`rgba(0,0,0,${-v*.18})`;x.fillRect(R()*w,R()*h,2,2)}}),[1,1])}
const BARK={pine:barkTex("#6b4a36","#a0603e","rgba(40,24,16,.8)",true),cyp:barkTex("#5c4a3c","#7a6654","rgba(30,22,16,.7)",false),
 olive:barkTex("#6e6658","#8c857a","rgba(35,30,24,.75)",false),laurel:barkTex("#4c443a","#5f584d","rgba(25,20,16,.6)",false)};

/* ---------- geometry helpers ---------- */
/* tapered tube along points [[x,y,z],...] with radii; uv u around, v along length (metres / 2) */
function tube(pts,rads,seg){const pos=[],nor=[],uv=[],idx=[];let len=0;const T=new THREE.Vector3(),N=new THREE.Vector3(),Bv=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
 for(let i=0;i<pts.length;i++){const p=new THREE.Vector3(...pts[i]);const a=new THREE.Vector3(...pts[Math.max(0,i-1)]),b=new THREE.Vector3(...pts[Math.min(pts.length-1,i+1)]);T.subVectors(b,a).normalize();
  if(i>0)len+=p.distanceTo(new THREE.Vector3(...pts[i-1]));N.crossVectors(Math.abs(T.y)>.95?new THREE.Vector3(1,0,0):up,T).normalize();Bv.crossVectors(T,N);
  for(let j=0;j<=seg;j++){const th=j/seg*TAU;const c=Math.cos(th),s=Math.sin(th);const n=new THREE.Vector3().addScaledVector(N,c).addScaledVector(Bv,s);
   pos.push(p.x+n.x*rads[i],p.y+n.y*rads[i],p.z+n.z*rads[i]);nor.push(n.x,n.y,n.z);uv.push(j/seg*Math.max(1,Math.round(rads[i]*6)),len/2)}}
 for(let i=0;i<pts.length-1;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,b=a+seg+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return g}
function mergeAll(list){const out=list.map(g=>{g=g.index?g.toNonIndexed():g;const keep=["position","normal","uv","color"];for(const k of Object.keys(g.attributes))if(!keep.includes(k))g.deleteAttribute(k);return g});
 const has=k=>out.every(g=>g.attributes[k]);for(const g of out)for(const k of Object.keys(g.attributes))if(!has(k))g.deleteAttribute(k);return THREE.BufferGeometryUtils.mergeBufferGeometries(out,false)}
/* a clump of crossed leaf cards around a point; normals bent outward from the crown centre (soft, volumetric shading) */
function clump(out,cell,cx,cy,cz,size,flat,R,ctr,nCards){const u0=(cell%2)*.5,v0=cell<2?.5:0;
 for(let k=0;k<(nCards||3);k++){const g=new THREE.PlaneGeometry(size,size*(flat?.8:1));const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,u0+uv.getX(i)*.5,v0+uv.getY(i)*.5);
  const e=new THREE.Euler(flat?-Math.PI/2+(R()-.5)*.9:(R()-.5)*1.2,R()*TAU,flat?(R()-.5)*.6:(R()-.5)*.8,"YXZ");g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(e));g.translate(cx,cy,cz);
  const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const v=new THREE.Vector3(p.getX(i)-ctr[0],(p.getY(i)-ctr[1])*(flat?2.2:1),p.getZ(i)-ctr[2]).normalize();n.setXYZ(i,v.x,Math.max(v.y,-.2)*.8+.2,v.z)}
  out.push(g)}}
/* a lumpy closed blob (far LOD crown, and the dense core inside the near crown) */
function blob(rx,ry,rz,cy,R,det,lump){const g=new THREE.IcosahedronGeometry(1,det);const p=g.attributes.position;const seed=R()*10;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const f=1+lump*(Math.sin(x*3.1+seed)*Math.sin(y*2.7+seed*1.3)*Math.sin(z*3.3+seed*.7));p.setXYZ(i,x*rx*f,cy+y*ry*f,z*rz*f)}
 g.computeVertexNormals();return g}
function paint(g,c){const n=g.attributes.position.count,a=new Float32Array(n*3);const col=new THREE.Color(c).convertSRGBToLinear();for(let i=0;i<n;i++){a[i*3]=col.r;a[i*3+1]=col.g;a[i*3+2]=col.b}g.setAttribute("color",new THREE.BufferAttribute(a,3));if(!g.attributes.uv)g.setAttribute("uv",new THREE.BufferAttribute(new Float32Array(n*2),2));return g}

/* ---------- the four species: wood, leaf cards, inner core, far LOD ---------- */
/* crown cushion: a lumpy blob whose underside is pressed flat (foliage masses hang over air, the top is domed) */
function cushion(rx,ry,rz,cx,cy,cz,R,det,lump,under){const g=blob(rx,ry,rz,0,R,det,lump);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){let y=p.getY(i);if(y<0)y*=under;p.setXYZ(i,p.getX(i)+cx,y+cy,p.getZ(i)+cz)}g.computeVertexNormals();return g}
/* vertex colour with sky and shade: darker under the masses and inside, lighter on the sunlit top */
function paintShade(g,c,y0,y1,dark){const n=g.attributes.position.count,a=new Float32Array(n*3);const col=new THREE.Color(c);const p=g.attributes.position,nr=g.attributes.normal;
 for(let i=0;i<n;i++){const t=Math.min(1,Math.max(0,(p.getY(i)-y0)/Math.max(.01,y1-y0)));const up=nr?nr.getY(i)*.5+.5:1;const f=(dark+(1-dark)*t)*(.8+.35*up)*(.93+.14*Math.sin(i*12.9898)*.5);
  a[i*3]=col.r*f;a[i*3+1]=col.g*f;a[i*3+2]=col.b*f}
 g.setAttribute("color",new THREE.BufferAttribute(a,3));if(!g.attributes.uv)g.setAttribute("uv",new THREE.BufferAttribute(new Float32Array(n*2),2));return g}
/* crown mass colours follow the leaf colour of real/palette.js (one place for every colour) */
function crownCol(k,mix,mixTo){const P=window.ROME_PALETTE||{};const c=new THREE.Color(P.leaf||"#3fa83a").convertSRGBToLinear();if(mixTo!==undefined)c.lerp(new THREE.Color(mixTo).convertSRGBToLinear(),mix);return c.multiplyScalar(k)}
function stonePine(R){/* Pinus pinea (reference: Roman umbrella pines of the Palatine, Villa Borghese, Via Appia):
   12 to 20 m tall, a clear trunk to about two thirds of the height that forks into 2 or 3 stems; each stem splits into
   upswept limbs that end in separate rounded foliage cushions; together they make an umbrella 9 to 14 m wide and only
   3 to 4 m deep, domed on top, flat and dark underneath, with gaps of sky between the cushions */
 const wood=[],leaves=[],core=[],farC=[];const H=13+R()*3;const lean=[(R()-.5)*1.4,(R()-.5)*1.4];
 const fork=H*(.6+R()*.08);const tr=[];for(let i=0;i<=7;i++){const t=i/7;tr.push([lean[0]*t*t+Math.sin(t*4+R())*.18,t*fork,lean[1]*t*t+Math.cos(t*3)*.1])}
 wood.push(tube(tr,tr.map((_,i)=>.46*(1-i/7*.4)),10));const top=tr[7];
 const CR=5+R()*1.6,crownY=H-1.6;const ctr=[top[0],crownY,top[2]];const cush=[];
 const ns=2+(R()<.5?1:0);for(let s=0;s<ns;s++){const a=s/ns*TAU+R()*.8;const sr=CR*.3;
  const mid=[top[0]+Math.cos(a)*sr,fork+(crownY-fork)*.55,top[2]+Math.sin(a)*sr];wood.push(tube([top,[top[0]+Math.cos(a)*sr*.4,fork+.9,top[2]+Math.sin(a)*sr*.4],mid],[.3,.25,.2],8));
  const nl=3+Math.floor(R()*2);for(let k=0;k<nl;k++){const b=a+(k-(nl-1)/2)*(1.5/nl)+(R()-.5)*.35;const reach=CR*(.45+R()*.45);
   const end=[top[0]+Math.cos(b)*reach,crownY-.4+R()*.7-(reach/CR)*.5,top[2]+Math.sin(b)*reach];
   wood.push(tube([mid,[(mid[0]+end[0])/2,(mid[1]+end[1])/2+.5,(mid[2]+end[2])/2],end],[.18,.12,.06],6));cush.push([end,1-reach/CR*.4])}}
 cush.push([[top[0]+(R()-.5),crownY+.5,top[2]+(R()-.5)],1.2]);
 for(const [e,w] of cush){const rx=(1.9+R()*1.2)*(.8+.3*w),ry=1.5+R()*.6,rz=rx*(.75+R()*.4);
  core.push(cushion(rx*.82,ry*.8,rz*.82,e[0],e[1]+.35,e[2],R,2,.2,.6));farC.push(cushion(rx*1.02,ry,rz*1.02,e[0],e[1]+.35,e[2],R,2,.28,.6));
  const nc=Math.round(9+rx*3);for(let k=0;k<nc;k++){const a=R()*TAU,r=Math.sqrt(R());const v=r*Math.PI/2;
   const x=e[0]+Math.cos(a)*rx*r*.95,z=e[2]+Math.sin(a)*rz*r*.95,y=e[1]+.35+Math.cos(v)*ry*.85-(R()<.25?ry*.5:0);
   clump(leaves,0,x,y,z,1.9+R()*.9,R()<.6,R,[e[0],e[1],e[2]],2)}}
 const y0=crownY-1.8,y1=crownY+2;core.forEach(g=>paintShade(g,crownCol(.8),y0,y1,.4));
 const far=[paint(tube([tr[0],tr[3],tr[7]],[.46,.38,.28],5),0x6b4a36),...farC.map(g=>paintShade(g,crownCol(.85),y0,y1,.4))];
 return {wood,leaves,core,far,H,shaded:true}}
function cypress(R){/* Cupressus sempervirens: a dark narrow flame 14 to 18 m tall, 2 m wide */
 const wood=[],leaves=[],core=[];const H=16,W=1.15;wood.push(tube([[0,0,0],[0,2,0],[0,H*.5,0]],[.25,.2,.1],7));
 const prof=t=>W*Math.pow(Math.sin(Math.PI*Math.min(1,t*1.08)),.75)*(1-.25*t)+.05;
 for(let k=0;k<70;k++){const t=.06+R()*.92;const a=R()*TAU;const r=prof(t)*.85;clump(leaves,1,Math.cos(a)*r,1+t*(H-1),Math.sin(a)*r,1.3+prof(t)*.6,false,R,[0,1+t*(H-1),0],2)}
 const lat=[];for(let i=0;i<=14;i++){const t=i/14;lat.push([prof(t)*.92,1+t*(H-1)])}lat[0][0]=.05;lat[14][0]=.02;
 const g=new THREE.LatheGeometry(lat.map(p=>new THREE.Vector2(p[0],p[1])),9);{const p=g.attributes.position;for(let i=0;i<p.count;i++){const f=1+.1*Math.sin(p.getY(i)*2.3+Math.atan2(p.getZ(i),p.getX(i))*3);p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f)}g.computeVertexNormals()}
 core.push(g.clone());const gf=new THREE.LatheGeometry(lat.filter((_,i)=>i%2===0).map(p=>new THREE.Vector2(p[0]*1.05,p[1])),7);
 core.forEach(g=>paintShade(g,crownCol(.55),1,16,.5));const far=[paintShade(gf,crownCol(.6),1,16,.55)];return {wood,leaves,core,far,H,shaded:true}}
function olive(R){/* Olea europaea: short twisted trunk, two or three leaning stems, open rounded silver crown */
 const wood=[],leaves=[],core=[];const H=6;const n=2+Math.floor(R()*2);const ends=[];
 for(let k=0;k<n;k++){const a=k/n*TAU+R();const pts=[[0,0,0],[Math.cos(a)*.3,.9,Math.sin(a)*.3],[Math.cos(a)*.9+(R()-.5)*.4,2.0,Math.sin(a)*.9],[Math.cos(a)*1.6,3.1+R()*.5,Math.sin(a)*1.6]];
  wood.push(tube(pts,[.34,.27,.18,.1],7));ends.push(pts[3]);for(let j=0;j<2;j++){const b=a+(j?.7:-.7);const q=[pts[2],[pts[2][0]+Math.cos(b)*1.4,pts[2][1]+1.6,pts[2][2]+Math.sin(b)*1.4]];wood.push(tube(q,[.1,.04],5));ends.push(q[1])}}
 const ctr=[0,4.2,0];for(let k=0;k<80;k++){const e=ends[k%ends.length];const a=R()*TAU,r=R()*1.6;clump(leaves,2,e[0]+Math.cos(a)*r,e[1]+.5+(R()-.3)*1.3,e[2]+Math.sin(a)*r,1.5+R()*.6,false,R,ctr,2)}
 /* open irregular crown: one silver green mass per limb end, gaps between them */
 const fc=[];for(const e of ends.filter((_,i)=>i%3!==2||R()<.5)){const r=.9+R()*.5;core.push(cushion(r*.8,r*.6,r*.8,e[0],e[1]+.5,e[2],R,2,.3,.6));fc.push(cushion(r*1.1,r*.8,r*1.1,e[0],e[1]+.5,e[2],R,1,.25,.6))}
 core.forEach(g=>paintShade(g,crownCol(.8,.45,0x8a9878),2.6,5.6,.5));
 const far=[paint(tube([[0,0,0],[0,2.4,0]],[.32,.2],5),0x6e6658),...fc.map(g=>paintShade(g,crownCol(.9,.45,0x8a9878),2.6,5.6,.5))];return {wood,leaves,core,far,H,shaded:true}}
function laurel(R){/* Laurus nobilis: dense dark oval crown on several stems, 6 to 8 m */
 const wood=[],leaves=[],core=[];const H=7;for(let k=0;k<3;k++){const a=k/3*TAU+R();wood.push(tube([[0,0,0],[Math.cos(a)*.4,1.5,Math.sin(a)*.4],[Math.cos(a)*.8,3,Math.sin(a)*.8]],[.16,.12,.06],6))}
 const ctr=[0,4.3,0];for(let k=0;k<110;k++){const v=new THREE.Vector3(R()-.5,R()-.5,R()-.5).normalize().multiplyScalar(.75+R()*.3);clump(leaves,3,v.x*2.1,4.3+v.y*2.6,v.z*2.1,1.4+R()*.5,false,R,ctr,2)}
 /* dense oval made of a few overlapping masses, so the outline is bumpy rather than one ball */
 const fc=[];for(let k=0;k<5;k++){const a=k/5*TAU+R(),r=k?.9:0;const cx=Math.cos(a)*r,cz=Math.sin(a)*r,cy=4.3+(k?(R()-.3)*1.4:.3);
  core.push(cushion(1.1+R()*.3,1.3+R()*.4,1.1+R()*.3,cx,cy,cz,R,2,.18,.8));fc.push(cushion(1.5,1.8,1.5,cx*1.2,cy,cz*1.2,R,1,.15,.8))}
 core.forEach(g=>paintShade(g,crownCol(.62),2.2,6.8,.45));
 const far=[paint(tube([[0,0,0],[0,2,0]],[.2,.12],5),0x4c443a),...fc.map(g=>paintShade(g,crownCol(.7),2.2,6.8,.45))];return {wood,leaves,core,far,H,shaded:true}}

const leafMat=new THREE.MeshStandardMaterial({map:LEAF,alphaTest:.45,side:THREE.DoubleSide,roughness:.78,metalness:0,envMapIntensity:.35});
const leafDepth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:LEAF,alphaTest:.45,side:THREE.DoubleSide});
const SP={pine:{make:stonePine,core:0x3a5528,leafTint:0xffffff},cyp:{make:cypress,core:0x3a5a30,leafTint:0xffffff},olive:{make:olive,core:0x46513a,leafTint:0xffffff},laurel:{make:laurel,core:0x2c4626,leafTint:0xffffff}};

/* ---------- placement: groves on the slopes and in the Palatine gardens, laurels by the temple of Apollo, cypress rows ---------- */
let SETS=null;
const NOTREE={circus:1,flavia:1,augustana:1,hippodromus:1,tiberiana:1};
function trees(){const Z=K.Z,heightAt=K.heightAt,rectIn=K.rectIn;const R3=rnd(5);const fa=Z.forum.ang*Math.PI/180;
 const busy=Z.buildings.map(b=>({cx:b.cx,cz:b.cz,a:(b.ang||0)*Math.PI/180,L:(b.precinct?b.precinct.L:(b.L||b.D||b.cellaD+b.pronD||20))+8,W:(b.precinct?b.precinct.W:(b.W||b.D||b.cellaW||20))+8}));
 busy.push({cx:Z.forum.cx+Math.cos(fa)*90,cz:Z.forum.cz+Math.sin(fa)*90,a:fa,L:420,W:118});
 const pts=[];const near=(x,z,d)=>pts.some(p=>Math.abs(p.x-x)<d&&Math.abs(p.z-z)<d&&Math.hypot(p.x-x,p.z-z)<d);
 const free=(x,z,gap)=>{const h=heightAt(x,z);if(h<9)return false;if(busy.some(r=>rectIn(r,x,z))||K.SOLID.some(o=>rectIn(o,x,z)))return false;if(K.sacraDist(x,z)<9)return false;if(K.roadDist&&K.roadDist(x,z)<3)return false;if(K.CUST.some(c=>Math.hypot(x-c.cx,z-c.cz)<c.R+6))return false;if(K.Z.buildings.some(b=>{if(!NOTREE[b.type])return false;const a=b.ang*Math.PI/180,dx=x-b.cx,dz=z-b.cz;return Math.abs(dx*Math.cos(a)+dz*Math.sin(a))<b.L/2+30&&Math.abs(-dx*Math.sin(a)+dz*Math.cos(a))<b.W/2+30}))return false;return !near(x,z,gap)};
 const slope=(x,z)=>Math.abs(heightAt(x+5,z)-heightAt(x-5,z))+Math.abs(heightAt(x,z+5)-heightAt(x,z-5));
 /* groves: a centre and a mix chosen by setting; trees keep a natural spacing of 5 to 9 m */
 for(let gi=0;gi<140;gi++){const x0=-320+R3()*820,z0=-330+R3()*720;const garden=Math.hypot(x0-230,z0-250)<190;const sl=slope(x0,z0);
  if(!(sl>3.2||garden))continue;if(!free(x0,z0,6))continue;
  const n=3+Math.floor(R3()*(garden?9:6));const mix=garden?[.45,.75,.85]:(sl>7?[.3,.45,.9]:[.5,.65,.92]);
  for(let k=0;k<n*3&&k<40;k++){const a=R3()*TAU,r=R3()*R3()*28;const x=x0+Math.cos(a)*r,z=z0+Math.sin(a)*r;const u=R3();
   const sp=u<mix[0]?"pine":u<mix[1]?"cyp":u<mix[2]?"olive":"laurel";const gap=sp==="pine"?8.5:sp==="cyp"?3.2:5;if(!free(x,z,gap))continue;pts.push({x,z,y:heightAt(x,z),sp,r:R3()})}}
 /* cypress avenue along the garden paths of the Palatine (the Flavian palace gardens): a guess, marked as such in the source data */
 for(let i=0;i<26;i++){for(const s of[-1,1]){const x=170+i*7.5,z=402+s*6+i*1.2;if(free(x,z,3))pts.push({x,z,y:heightAt(x,z),sp:"cyp",r:R3()})}}
 /* laurels flank the house of Augustus and the temple of Apollo (recorded: the laurels at Augustus' door) */
 for(const [x,z] of[[150,322],[156,346],[188,322],[184,348],[140,300],[200,300]])if(free(x,z,3))pts.push({x,z,y:heightAt(x,z),sp:"laurel",r:R3()});
 /* trees a building planted itself (the cypresses on the Mausoleum of Augustus) */
 for(const p of(window.__romeTrees||[]))pts.push(p);
 /* the solid world: a plain trunk for every tree, kept in the scene but not drawn */
 if(K.COLMESH&&pts.length){const gs=pts.map(p=>{const r=p.sp==="pine"?.38:p.sp==="cyp"?.3:.32;const g=new THREE.CylinderGeometry(r,r*1.15,2.6,8,1,false);g.translate(p.x,p.y+1.3,p.z);return g});
  const cm=new THREE.Mesh(K.merge(gs),new THREE.MeshBasicMaterial());cm.visible=false;K.scene.add(cm);cm.userData.hiddenCol=true;cm.userData.treeCol=true;K.COLMESH.push(cm)}
 const R=rnd(91);SETS={};const keys=Object.keys(SP);
 for(const k of keys){const list=pts.filter(p=>p.sp===k);if(!list.length)continue;
  /* three variants per species, each its own set of instanced meshes (near: trunk, leaf cards, crown core);
     far away every tree uses the first variant's simple crown */
  const V=[SP[k].make(R),SP[k].make(R),SP[k].make(R)];
  const woodM=new THREE.MeshStandardMaterial({map:BARK[k],roughness:.95});
  const coreM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95});const farM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95});
  const mk=(g,m,sh,n)=>{const im=new THREE.InstancedMesh(g,m,n);im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);im.count=0;im.visible=false;im.frustumCulled=false;im.castShadow=sh;im.receiveShadow=true;K.scene.add(im);return im};
  const vOf=list.map(p=>Math.floor(p.r*3)%3);const nV=[0,1,2].map(v=>vOf.filter(x=>x===v).length);
  const S={list,vOf,near:V.map((v,vi)=>{const n=Math.max(1,nV[vi]);const leaf=mk(mergeAll(v.leaves),leafMat,true,n);leaf.customDepthMaterial=leafDepth;
    return {wood:mk(mergeAll(v.wood),woodM,true,n),leaf,core:mk(mergeAll(v.shaded?v.core:v.core.map(g=>paint(g,SP[k].core))),coreM,true,n)}}),
   far:mk(mergeAll(V[0].far),farM,true,list.length)};
  /* per tree transform: size and rotation; colour variation per instance */
  const col=new THREE.Color();S.mats=list.map(p=>{const s=(k==="pine"?.85:.8)+p.r*.45;const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),p.r*97%TAU);
   return new THREE.Matrix4().compose(new THREE.Vector3(p.x,p.y-.15,p.z),q,new THREE.Vector3(s,s*(.9+((p.r*13)%1)*.2),s))});
  S.cols=list.map(p=>col.setHSL(0,0,.85+((p.r*7)%1)*.3).clone());SETS[k]=S}
 tick(K.camera.position,0,true);return pts.length}
let lastTick=-1e9;
let CHUNKS=null;
function tick(cp,now,force){if(!SETS)return;const t=performance.now();if(!force&&t-lastTick<300)return;lastTick=t;
 /* city squares past the end of the fog are not drawn at all */
 if(!CHUNKS){CHUNKS=[];K.scene.traverse(o=>{if(o.userData&&o.userData.chunk)CHUNKS.push(o)})}
 const FAR=(K.scene.fog?K.scene.fog.far:1500)+60,FAR2=FAR*FAR;/* follows the fog, which reaches further from high up */
 for(const m of CHUNKS){const b=m.geometry.boundingSphere;m.visible=b.center.distanceTo(cp)-b.radius<FAR}
 const NEAR=110,NEAR2=NEAR*NEAR;
 for(const S of Object.values(SETS)){const nn=[0,0,0];let nf=0;
  for(let i=0;i<S.list.length;i++){const p=S.list[i];const dx=p.x-cp.x,dz=p.z-cp.z;const d2=dx*dx+dz*dz;
   if(d2<NEAR2){const v=S.vOf[i],N=S.near[v],j=nn[v]++;N.wood.setMatrixAt(j,S.mats[i]);N.leaf.setMatrixAt(j,S.mats[i]);N.core.setMatrixAt(j,S.mats[i]);N.leaf.setColorAt(j,S.cols[i])}
   else if(d2<FAR2){S.far.setMatrixAt(nf,S.mats[i]);S.far.setColorAt(nf,S.cols[i]);nf++}}
  S.near.forEach((N,v)=>{for(const m of[N.wood,N.leaf,N.core]){m.count=nn[v];m.visible=nn[v]>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}});
  S.far.count=nf;S.far.visible=nf>0;S.far.instanceMatrix.needsUpdate=true;S.far.instanceColor.needsUpdate=true}}



const {MAT,put,box,frame,addSolid,addSurf,column,groundUnder,heightAt,room,stairs,B}=K;
/* landmarks this file adds to the zone (positions from coordinates, sizes from Platner; looks partly guessed) */
if(!K.Z.buildings.some(b=>b.id==="circus_max"))K.Z.buildings.push({id:"circus_max",type:"circus",ko:"키르쿠스 막시무스 (대전차경기장)",la:"Circus Maximus",cx:174,cz:658,ang:36.4,L:600,W:146,arenaW:80,
 cert:{pos:"rec",size:"rec",look:"est"},note:"트라야누스가 돌로 다시 지은 모습. 길이 약 600 m, 출발문 12개, 중앙 분리대의 아우구스투스 오벨리스크(23.7 m), 반환점 기둥, 아그리파의 돌고래 랩 카운터, 동쪽 끝 티투스 개선문은 기록. 관람석 세부와 분리대 장식 배치는 추정",src:["platner"]});

/* =====================================================================================================
   Surface materials: colour and height painted together, the height turned into a normal map, so joints,
   pores, chisel marks and mortar catch the light. Same metres per texture as before so block sizes match.
   ===================================================================================================== */
function surface(size,rep,paint,nScale,seed){const R=rnd(seed||17);const cc=document.createElement("canvas"),hc=document.createElement("canvas");cc.width=hc.width=cc.height=hc.height=size;
 const xc=cc.getContext("2d"),xh=hc.getContext("2d");xh.fillStyle="#808080";xh.fillRect(0,0,size,size);paint(xc,xh,size,R);
 /* normal map from height (Sobel), wrapping at the edges so it tiles */
 const hd=xh.getImageData(0,0,size,size).data,nm=xh.createImageData(size,size),o=nm.data;const H=(i,j)=>hd[(((j+size)%size)*size+((i+size)%size))*4]/255;
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){const dx=(H(i+1,j-1)+2*H(i+1,j)+H(i+1,j+1))-(H(i-1,j-1)+2*H(i-1,j)+H(i-1,j+1));const dy=(H(i-1,j+1)+2*H(i,j+1)+H(i+1,j+1))-(H(i-1,j-1)+2*H(i,j-1)+H(i+1,j-1));
  const nx=-dx*2,ny=dy*2,nz=1,l=Math.hypot(nx,ny,nz);const k=(j*size+i)*4;o[k]=(nx/l*.5+.5)*255;o[k+1]=(ny/l*.5+.5)*255;o[k+2]=(nz/l*.5+.5)*255;o[k+3]=255}
 const nc=document.createElement("canvas");nc.width=nc.height=size;nc.getContext("2d").putImageData(nm,0,0);
 const map=tex(cc,rep),nmap=tex(nc,rep,false);return {map,nmap,nScale:nScale||.8}}
function speck(x,size,R,n,alpha,light,dark,sz){for(let i=0;i<n;i++){const v=R();x.fillStyle=v<.5?`rgba(${dark},${alpha*R()})`:`rgba(${light},${alpha*R()})`;const s=(sz||2)*(.5+R());x.fillRect(R()*size,R()*size,s,s)}}
function vein(x,size,R,col,wid,a){x.strokeStyle=col;x.globalAlpha=a;x.lineWidth=wid;x.beginPath();let px=R()*size,py=R()*size;x.moveTo(px,py);const dir=R()*TAU;for(let k=0;k<30;k++){px+=Math.cos(dir+(R()-.5)*1.6)*size/40;py+=Math.sin(dir+(R()-.5)*1.6)*size/40;x.lineTo(px,py)}x.stroke();x.globalAlpha=1}
/* ashlar courses: rows of blocks with staggered joints; each block gets its own tone and a slightly domed, chiselled face */
function ashlar(xc,xh,size,R,rows,perRow,tone,jointCol,jointW,face){const rh=size/rows;
 for(let r=0;r<rows;r++){const off=(r%2)*.5;const n=perRow+(R()<.3?1:0);let acc=0;const ws=[];for(let k=0;k<n;k++){const w=.7+R()*.6;ws.push(w);acc+=w}
  let x0=off*size/perRow;for(let k=0;k<n;k++){const bw=ws[k]/acc*size;const t=tone(R);
   for(const dx of[-size,0,size]){xc.fillStyle=t;xc.fillRect(x0+dx,r*rh,bw,rh);
    const g=xh.createLinearGradient(0,r*rh,0,r*rh+rh);g.addColorStop(0,"#7a7a7a");g.addColorStop(.15,face);g.addColorStop(.85,face);g.addColorStop(1,"#767676");xh.fillStyle=g;xh.fillRect(x0+dx,r*rh,bw,rh);
    xc.fillStyle=jointCol;xc.fillRect(x0+dx,r*rh,jointW,rh);xh.fillStyle="#303030";xh.fillRect(x0+dx,r*rh,jointW,rh)}
   x0+=bw}
  xc.fillStyle=jointCol;xc.fillRect(0,r*rh,size,jointW);xh.fillStyle="#303030";xh.fillRect(0,r*rh,size,jointW)}}
const SURF={
 /* Luna marble ashlar, 4 m texture, 5 courses of 0.8 m: warm white, grey veins, faint weathering */
 marble:surface(512,[1/4,1/4],(xc,xh,S,R)=>{ashlar(xc,xh,S,R,5,2,R=>{const v=232+R()*14;return `rgb(${v|0},${v-5-R()*5|0},${v-14-R()*8|0})`},"rgba(140,128,110,.75)",2,"#9a9a9a");
  for(let i=0;i<22;i++)vein(xc,S,R,"#8f8b85",.8+R()*1.6,.18+R()*.2);speck(xc,S,R,6000,.06,"255,255,255","90,80,70",2);
  for(let i=0;i<40;i++){const x=R()*S,y=R()*S;const g=xc.createLinearGradient(x,y,x,y+60);g.addColorStop(0,"rgba(120,105,85,.08)");g.addColorStop(1,"rgba(120,105,85,0)");xc.fillStyle=g;xc.fillRect(x,y,3+R()*4,60)}
  speck(xh,S,R,9000,.25,"200,200,200","60,60,60",2)},.6,21),
 /* polished marble for columns and mouldings: no joints, soft veins */
 marbleS:surface(512,[1/3,1/3],(xc,xh,S,R)=>{xc.fillStyle="#f2ede3";xc.fillRect(0,0,S,S);for(let i=0;i<30;i++){const x=R()*S,y=R()*S,r=40+R()*120;const g=xc.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,`rgba(${R()<.5?"232,224,210":"250,248,242"},.12)`);g.addColorStop(1,"rgba(0,0,0,0)");xc.fillStyle=g;xc.fillRect(0,0,S,S)}
  for(let i=0;i<10;i++)vein(xc,S,R,"#b3ada3",.5+R()*.9,.1+R()*.1);speck(xc,S,R,3000,.04,"255,255,255","100,90,80",1.5);speck(xh,S,R,3000,.12,"190,190,190","70,70,70",1.5)},.25,22),
 /* travertine: creamy, long horizontal pores, big blocks, 6 m texture */
 travertine:surface(512,[1/6,1/6],(xc,xh,S,R)=>{ashlar(xc,xh,S,R,4,3,R=>{const v=212+R()*16;return `rgb(${v|0},${v-12-R()*6|0},${v-36-R()*10|0})`},"rgba(110,92,64,.8)",2.5,"#909090");
  for(let i=0;i<1600;i++){const x=R()*S,y=R()*S,w=2+R()*10,h=1+R()*2.2;xc.fillStyle=`rgba(${135+R()*30|0},${115+R()*25|0},${85+R()*20|0},${.2+R()*.3})`;xc.fillRect(x,y,w,h);xh.fillStyle="#5a5a5a";xh.fillRect(x,y,w,h)}
  for(let r=0;r<40;r++){xc.fillStyle=`rgba(${R()<.5?"170,150,115":"240,228,200"},.12)`;xc.fillRect(0,R()*S,S,1+R()*3)}},1.0,23),
 /* opus latericium: thin long bricks, wide pale mortar; 1 m texture, 16 courses */
 brick:surface(512,[1/2,1/2],(xc,xh,S,R)=>{xc.fillStyle="#cbbca2";xc.fillRect(0,0,S,S);xh.fillStyle="#505050";xh.fillRect(0,0,S,S);const rows=28,rh=S/rows;
  for(let r=0;r<rows;r++){let x0=-R()*60;while(x0<S){const bw=40+R()*60;const c=[150+R()*50,70+R()*35,40+R()*25];const pad=3.2;
    for(const dx of[0,S])if(x0+dx<S+bw){xc.fillStyle=`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`;xc.fillRect(x0+dx-(dx?S:0)+pad,r*rh+pad,bw-pad*2,rh-pad*2);xh.fillStyle="#a8a8a8";xh.fillRect(x0+dx-(dx?S:0)+pad,r*rh+pad,bw-pad*2,rh-pad*2)}
    x0+=bw}}speck(xc,S,R,7000,.12,"255,230,200","60,30,20",2);speck(xh,S,R,4000,.2,"200,200,200","60,60,60",2)},1.0,24),
 /* stucco and plaster, warm and slightly uneven */
 plaster:surface(256,[1/5,1/5],(xc,xh,S,R)=>{xc.fillStyle="#e4d2ad";xc.fillRect(0,0,S,S);for(let i=0;i<60;i++){const x=R()*S,y=R()*S,r=10+R()*50;const g=xc.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,`rgba(${R()<.5?"215,195,155":"240,228,200"},.1)`);g.addColorStop(1,"rgba(0,0,0,0)");xc.fillStyle=g;xc.fillRect(0,0,S,S)}
  speck(xc,S,R,3000,.08,"255,255,255","100,80,50",2);speck(xh,S,R,6000,.18,"180,180,180","80,80,80",2)},.5,25),
 /* tufa (cappellaccio and Grotta Oscura): grey yellow porous blocks, 0.6 m courses */
 tufa:surface(256,[1/3,1/3],(xc,xh,S,R)=>{ashlar(xc,xh,S,R,5,2,R=>{const v=168+R()*24;return `rgb(${v|0},${v-14-R()*8|0},${v-44-R()*10|0})`},"rgba(70,58,40,.8)",2,"#949494");
  for(let i=0;i<1800;i++){const x=R()*S,y=R()*S,r=.6+R()*2.2;xc.fillStyle=`rgba(${R()<.5?"80,70,50":"210,195,160"},.5)`;xc.beginPath();xc.arc(x,y,r,0,TAU);xc.fill();xh.fillStyle=R()<.7?"#404040":"#b0b0b0";xh.beginPath();xh.arc(x,y,r,0,TAU);xh.fill()}},1.1,26)};
for(const [k,s_] of Object.entries(SURF)){const m=MAT[k];if(!m)continue;if(k==="marbleS"){m.roughness=.5;m.envMapIntensity=.35}m.map=s_.map;m.normalMap=s_.nmap;m.normalScale=new THREE.Vector2(s_.nScale,s_.nScale);m.bumpMap=null;m.color.set(0xffffff);m.needsUpdate=true}
for(const k of["seat","seatM"])if(MAT[k]){const s_=k==="seat"?SURF.travertine:SURF.marble;MAT[k].map=s_.map;MAT[k].normalMap=s_.nmap;MAT[k].normalScale=new THREE.Vector2(.7,.7);MAT[k].needsUpdate=true}

/* =====================================================================================================
   Architecture detail: tiled roofs, pediments, the two great basilicas of the Forum, the Rostra's ship rams
   ===================================================================================================== */
const M=(x,y,z)=>new THREE.Matrix4().makeTranslation(x,y,z);
const mul=(...ms)=>ms.reduce((a,b)=>new THREE.Matrix4().multiplyMatrices(a,b));
/* roof tiles: tegulae courses 0.6 m wide, 0.5 m long, the joints covered by imbrices */
const texTeg=tex(cnv(128,128,(x,w,h)=>{const R=rnd(3);for(let r=0;r<4;r++)for(let c=0;c<2;c++){const y0=r*h/4,x0=c*w/2;const g=x.createLinearGradient(0,y0,0,y0+h/4);
 const base=[166+R()*30,78+R()*20,48+R()*14];g.addColorStop(0,`rgb(${base[0]*.72|0},${base[1]*.7|0},${base[2]*.7|0})`);g.addColorStop(.25,`rgb(${base[0]|0},${base[1]|0},${base[2]|0})`);g.addColorStop(1,`rgb(${base[0]*.9|0},${base[1]*.88|0},${base[2]*.88|0})`);
 x.fillStyle=g;x.fillRect(x0,y0,w/2,h/4);x.fillStyle="rgba(40,16,8,.55)";x.fillRect(x0,y0,w/2,3);x.fillStyle="rgba(0,0,0,.25)";x.fillRect(x0,y0,3,h/4);x.fillRect(x0+w/2-3,y0,3,h/4)}
 for(let i=0;i<1400;i++){const v=R()-.5;x.fillStyle=v>0?`rgba(255,230,200,${v*.18})`:`rgba(30,10,0,${-v*.25})`;x.fillRect(R()*w,R()*h,2,2)}
 for(let i=0;i<18;i++){x.fillStyle=`rgba(70,80,50,${.08+R()*.12})`;x.beginPath();x.arc(R()*w,R()*h,2+R()*6,0,TAU);x.fill()}}),[1,1]);
MAT.tegula=new THREE.MeshStandardMaterial({map:texTeg,roughness:.78});
MAT.imbrex=new THREE.MeshStandardMaterial({color:0xb8603a,roughness:.7});
MAT.giltTile=new THREE.MeshStandardMaterial({color:0xd9ae4a,roughness:.3,metalness:.85});
MAT.giltImbrex=new THREE.MeshStandardMaterial({color:0xe6bd58,roughness:.25,metalness:.9});
/* bronze roof tiles left ungilt and weathered brown (Pausanias 5.12.6 calls the roof of Trajan's forum bronze, not gilt) */
MAT.bronzeTile=new THREE.MeshStandardMaterial({color:0x5f4a31,roughness:.6,metalness:.3});
MAT.bronzeImbrex=new THREE.MeshStandardMaterial({color:0x54412b,roughness:.55,metalness:.35});
MAT.tymp=new THREE.MeshStandardMaterial({color:0x34507a,roughness:.75});
/* shared small parts */
const IMB=(()=>{const g=new THREE.CylinderGeometry(.11,.13,1,6,1,true,Math.PI/2,Math.PI);g.rotateX(Math.PI/2);return g})();/* half pipe along z, opening down */
const ANTE=(()=>{const sh=new THREE.Shape();sh.moveTo(-.16,0);sh.lineTo(.16,0);sh.lineTo(.2,.18);for(let i=0;i<=6;i++){const a=Math.PI*(i/6);sh.lineTo(Math.cos(a)*.22,.22+Math.sin(a)*.24+(i%2)*.05)}sh.lineTo(-.2,.18);sh.lineTo(-.16,0);
 const g=new THREE.ShapeGeometry(sh);g.translate(0,0,.02);return g})();/* a flat cut out: seen only from the street */
/* one roof slope: from the eave line (z=ze,y=ye) to the ridge (z=zr,y=yr), x from -L/2 to L/2 */
function slope(F,L,ze,ye,zr,yr,gilt,ante,anteMat){const dz=zr-ze,dy=yr-ye,len=Math.hypot(dz,dy),ov=.5;
 const ux=new THREE.Vector3(1,0,0),uv_=new THREE.Vector3(0,dy,dz).normalize();const n=new THREE.Vector3().crossVectors(uv_,ux);if(n.y<0)n.negate();
 const p0=new THREE.Vector3(-L/2,ye,ze).addScaledVector(uv_,-ov);const g=new THREE.BufferGeometry();const LL=len+ov;
 const A=p0.clone(),Bv=p0.clone().addScaledVector(ux,L),C=Bv.clone().addScaledVector(uv_,LL),D=A.clone().addScaledVector(uv_,LL);
 const cw=new THREE.Vector3().subVectors(Bv,A).cross(new THREE.Vector3().subVectors(C,A)).dot(n)<0;/* keep the tiles facing up whichever way the slope runs */
 const P=(cw?[A,C,Bv,A,D,C]:[A,Bv,C,A,C,D]).flatMap(v=>[v.x,v.y,v.z]);g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));
 g.setAttribute("normal",new THREE.Float32BufferAttribute(Array(6).fill([n.x,n.y,n.z]).flat(),3));
 g.setAttribute("uv",new THREE.Float32BufferAttribute(cw?[0,0,L/1.2,LL/2,L/1.2,0,0,0,0,LL/2,L/1.2,LL/2]:[0,0,L/1.2,0,L/1.2,LL/2,0,0,L/1.2,LL/2,0,LL/2],2));put(g,gilt==="bronze"?"bronzeTile":gilt?"giltTile":"tegula",F,true);
 /* the imbrices: a half pipe over every joint, running eave to ridge, raised a little above the tile plane */
 const rot=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),uv_);const cnt=Math.floor(L/.6);
 for(let i=0;i<=cnt;i++){const x=-L/2+i*L/cnt;const c=new THREE.Vector3(x,ye,ze).addScaledVector(uv_,LL/2-ov).addScaledVector(n,.03);
  put(IMB,gilt==="bronze"?"bronzeImbrex":gilt?"giltImbrex":"imbrex",mul(F,new THREE.Matrix4().compose(c,rot,new THREE.Vector3(1,1,LL))));
  if(ante){const e=new THREE.Vector3(x,ye,ze).addScaledVector(uv_,-ov+.02);const face=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),ze<zr?Math.PI:0);
   put(ANTE,anteMat||"marbleS",mul(F,new THREE.Matrix4().compose(e,face,new THREE.Vector3(1.2,1.2,1.2))))}}}
/* pediment sculpture: draped standing, seated and reclining figures as carved relief silhouettes */
const FIG=(()=>{const mk=pts=>{const sh=new THREE.Shape();sh.moveTo(pts[0][0],pts[0][1]);for(const p of pts.slice(1))sh.lineTo(p[0],p[1]);const g=new THREE.ExtrudeGeometry(sh,{depth:.35,bevelEnabled:true,bevelThickness:.06,bevelSize:.05,bevelSegments:2,curveSegments:4});return g};
 const stand=mk([[-.22,0],[.22,0],[.2,.5],[.24,1.05],[.18,1.3],[.26,1.42],[.2,1.52],[.1,1.56],[.1,1.62],[.13,1.72],[.08,1.82],[-.04,1.84],[-.1,1.72],[-.09,1.62],[-.12,1.55],[-.3,1.48],[-.42,1.2],[-.36,1.15],[-.24,1.32],[-.2,1.0],[-.25,.4]]);
 const seat=mk([[-.45,0],[.4,0],[.42,.5],[.12,.55],[.18,1.05],[.12,1.2],[.08,1.25],[.11,1.35],[.06,1.45],[-.06,1.45],[-.1,1.33],[-.06,1.24],[-.22,1.15],[-.26,.6],[-.45,.55]]);
 const recl=mk([[-1.1,0],[1.0,0],[1.05,.22],[.6,.3],[.2,.42],[-.3,.5],[-.62,.62],[-.7,.72],[-.82,.76],[-.95,.7],[-.92,.58],[-1.05,.5],[-1.12,.3]]);
 return {stand,seat,recl}})();
function pediment(F,x,L,W,r,y,face){/* face +1/-1: which end (local x); x = end plane */const H=r;const n=Math.floor(W/2.2);
 for(let i=0;i<n;i++){const t=(i+.5)/n*2-1;const hAvail=H*(1-Math.abs(t))*.82;if(hAvail<.6)continue;const z=t*W/2*.92;
  const kind=hAvail>2.1?"stand":hAvail>1.3?"seat":"recl";const g=FIG[kind];const sc=kind==="recl"?Math.min(hAvail/.8,1.6):hAvail/(kind==="stand"?1.84:1.45);
  const flip=kind==="recl"&&t>0?-1:1;
  put(g,"marbleS",mul(F,M(x,y+.05,z),new THREE.Matrix4().makeRotationY(face>0?Math.PI/2:-Math.PI/2),new THREE.Matrix4().makeScale(sc*flip,sc,sc)))}}
function acroterion(F,x,y,z,s){const g=K.lathe([[0,0],[.32,0],[.3,.16],[.18,.22],[.22,.5],[.34,.72],[.2,.9],[.12,1.1],[.22,1.3],[0,1.45]],10);put(g,"bronze",mul(F,M(x,y,z),new THREE.Matrix4().makeScale(s,s,s)))}
/* replaces every tiled gable of the zone: tiles and imbrices, ridge, antefixes, raking cornice, acroteria; marble pediments get sculpture */
K.HOOK.gable=function(F,mat,x,y,z,L,W,r,pedMat){
 if(mat!=="tile"&&mat!=="gold"&&mat!=="blue"&&mat!=="bronze")return false;const w=W/2;
 if(mat==="blue"){/* the painted tympanum behind the sculpture group, set back in its frame */
  const g=new THREE.BufferGeometry();const P=[[x,y,w],[x,y,-w],[x,y+r,0]];g.setAttribute("position",new THREE.Float32BufferAttribute(P.flat(),3));g.computeVertexNormals();
  put(g,"tymp",mul(F,M(0,0,z)));const face=Math.sign(x)||1;pediment(F,x+face*.05,L,W,r,y,face);return true}
 const gilt=mat==="gold"?true:mat==="bronze"?"bronze":false;const Fz=mul(F,M(0,0,z));const big=W>9;
 slope(mul(Fz,M(x,0,0)),L,-w,y,0,y+r,gilt,big,"marbleS");slope(mul(Fz,M(x,0,0)),L,w,y,0,y+r,gilt,big,"marbleS");
 /* ridge cover */
 {const g=new THREE.CylinderGeometry(.16,.16,L+.6,8,1,true,Math.PI,Math.PI);g.rotateZ(-Math.PI/2);put(g,gilt==="bronze"?"bronzeImbrex":gilt?"giltImbrex":"imbrex",mul(Fz,M(x,y+r+.04,0)))}
 /* the two end triangles and, on monuments, a raking cornice and acroteria */
 const pm=pedMat||"marble";for(const e of[-1,1]){const t=new THREE.BufferGeometry();const xe=x+e*L/2;const E=[[xe,y,e*w],[xe,y,-e*w],[xe,y+r,0]];
  t.setAttribute("position",new THREE.Float32BufferAttribute(E.flat(),3));t.computeVertexNormals();put(t,pm,Fz);
  if(big&&(pm==="marble"||pm==="marbleS")){const ang=Math.atan2(r,w),len=Math.hypot(r,w)+.5;
   for(const s of[-1,1]){const c=new THREE.Vector3(xe+e*.25,y+r/2+.15,s*w/2);const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(s*ang,0,0));
    put(new THREE.BoxGeometry(.9,.55,len),"marbleS",mul(Fz,new THREE.Matrix4().compose(c,q,new THREE.Vector3(1,1,1))));}
   acroterion(Fz,xe,y+r+.1,0,Math.min(2.2,W/12));for(const s of[-1,1])acroterion(Fz,xe,y,s*(w+.1),Math.min(1.5,W/16))}}
 return true};

/* ---------- Basilica Iulia and Basilica Aemilia: two storey arcades on piers with engaged Tuscan half columns ---------- */
/* arched bay panel: a slab bay wide and fh tall with a round headed opening; extruded to depth d, centred on z=0 */
const BAYG={};function bayGeo(bay,fh,ow,spring,d){const k=[bay,fh,ow,spring,d].map(v=>v.toFixed(2)).join();if(BAYG[k])return BAYG[k];
 const sh=new THREE.Shape();sh.moveTo(-bay/2,0);sh.lineTo(bay/2,0);sh.lineTo(bay/2,fh);sh.lineTo(-bay/2,fh);sh.lineTo(-bay/2,0);
 const hole=new THREE.Path();hole.moveTo(-ow/2,0);hole.lineTo(ow/2,0);hole.lineTo(ow/2,spring);hole.absarc(0,spring,ow/2,0,Math.PI,false);hole.lineTo(-ow/2,0);sh.holes.push(hole);
 const g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:9});g.translate(0,0,-d/2);return BAYG[k]=g}
/* archivolt: a moulded ring standing proud of the face */
function archivoltGeo(ow,spring){const k="av"+ow.toFixed(2)+spring.toFixed(2);if(BAYG[k])return BAYG[k];const sh=new THREE.Shape();const r0=ow/2,r1=ow/2+.38;
 sh.absarc(0,spring,r1,0,Math.PI,false);sh.lineTo(-r0,spring);sh.absarc(0,spring,r0,Math.PI,0,true);sh.lineTo(r1,spring);
 const g=new THREE.ExtrudeGeometry(sh,{depth:.14,bevelEnabled:false,curveSegments:9});return BAYG[k]=g}
const HALFCOL=(()=>{const g=new THREE.CylinderGeometry(1,1.06,1,10,1,true,-Math.PI/2,Math.PI);g.translate(0,.5,0);return g})();
const TUSCAP=K.lathe([[1.02,0],[1.1,.12],[1.3,.34],[1.42,.44],[1.42,.62],[0,.62]],10);
const TUSBASE=K.lathe([[1.4,0],[1.4,.2],[1.28,.32],[1.14,.46],[1.05,.55],[1.04,.62]],10);
const half=g=>{const c=g.clone();const p=c.attributes.position;for(let i=0;i<p.count;i++)if(p.getZ(i)<0)p.setZ(i,0);c.computeVertexNormals();return c};
const TUSCAP_H=half(TUSCAP),TUSBASE_H=half(TUSBASE);
/* one storey of arcade along a facade line: local frame Fs has x along the facade, z outward; bays centred */
function arcadeRow(Fs,len,y,fh,bayW,d,colR,opts){const nb=Math.max(1,Math.round(len/bayW));const bay=len/nb;const ow=bay-2.2,spring=Math.min(fh*.62,fh-ow/2-1.6);
 const G=bayGeo(bay,fh,ow,spring,d),AV=archivoltGeo(ow,spring);const ent=Math.max(1,fh*.13);
 for(let i=0;i<nb;i++){const xc=-len/2+(i+.5)*bay;
  put(G,opts.mat||"marble",mul(Fs,M(xc,y,0)));put(AV,opts.mat2||"marbleS",mul(Fs,M(xc,y,d/2)));
  /* keystone */
  put(UNITB,"marbleS",mul(Fs,new THREE.Matrix4().compose(new THREE.Vector3(xc,y+spring+ow/2+.12,d/2+.1),new THREE.Quaternion(),new THREE.Vector3(.5,.7,.3))));
  /* impost moulding at the springing */
  for(const sx of[-1,1])put(UNITB,"marbleS",mul(Fs,new THREE.Matrix4().compose(new THREE.Vector3(xc+sx*(ow/2+.25),y+spring-.12,d/2+.05),new THREE.Quaternion(),new THREE.Vector3(.7,.24,.18))));
  if(opts.parapet){put(UNITB,"marble",mul(Fs,new THREE.Matrix4().compose(new THREE.Vector3(xc,y+.55,0),new THREE.Quaternion(),new THREE.Vector3(ow,1.1,.35))));
   for(let k=0;k<6;k++)put(BALU,"marbleS",mul(Fs,M(xc-ow/2+(k+.5)*ow/6,y,d/2-.25)))}}
 /* engaged half columns on every pier, base and capital */
 const hc=fh-ent;for(let i=0;i<=nb;i++){const xc=-len/2+i*bay;const T=mul(Fs,M(xc,y,d/2));
  put(TUSBASE_H,"marbleS",mul(T,new THREE.Matrix4().makeScale(colR,colR,colR)));
  put(HALFCOL,"marbleS",mul(T,M(0,colR*.62,0),new THREE.Matrix4().makeScale(colR,hc-colR*1.24,colR)));
  put(TUSCAP_H,"marbleS",mul(T,M(0,hc-colR*.62,0),new THREE.Matrix4().makeScale(colR,colR,colR)))}
 /* entablature: architrave, a frieze of triglyphs, cornice */
 const T=mul(Fs,M(0,y+hc,0));const D=d/2;
 put(UNITB,"marbleS",mul(T,new THREE.Matrix4().compose(new THREE.Vector3(0,ent*.2,D+colR*.55),new THREE.Quaternion(),new THREE.Vector3(len+colR*2,ent*.4,colR*1.1+.1))));
 put(UNITB,"marble",mul(T,new THREE.Matrix4().compose(new THREE.Vector3(0,ent*.6,D+colR*.45),new THREE.Quaternion(),new THREE.Vector3(len+colR*2,ent*.4,colR*.9+.1))));
 for(let i=0;i<=nb*2;i++)put(UNITB,"marbleS",mul(T,new THREE.Matrix4().compose(new THREE.Vector3(-len/2+i*bay/2,ent*.6,D+colR*.95),new THREE.Quaternion(),new THREE.Vector3(.42,ent*.36,.1))));
 put(UNITB,"marbleS",mul(T,new THREE.Matrix4().compose(new THREE.Vector3(0,ent*.9,D+colR*.75),new THREE.Quaternion(),new THREE.Vector3(len+colR*2+.6,ent*.2,colR*1.5+.5))));
 return nb}
const UNITB=new THREE.BoxGeometry(1,1,1).translate(0,0,0);
const BALU=K.lathe([[.08,0],[.06,.25],[.1,.55],[.06,.85],[.09,1.05],[0,1.05]],6);
/* frame helper: a facade frame inside building frame F, at (x,z) with the facade's outward normal along +z after rotation ry */
const side=(F,x,z,ry)=>mul(F,M(x,0,z),new THREE.Matrix4().makeRotationY(ry));
B.basilica=function(b){const [lo]=groundUnder(b,b.L,b.W);const y0=lo,F=frame(b.cx,b.cz,b.ang,y0),L=b.L,W=b.W,h=b.h,pod=1.4;
 /* podium and steps, as before (collision unchanged) */
 box(F,"marble",0,-1,0,L,pod+1,W);addSurf(F,0,0,L,W,y0+pod);
 for(const sd of[-1,1])for(let k=0;k<4;k++){const run=(4-k)*.45,top=pod*(k+1)/5;box(F,"marble",0,-1,sd*(W/2+run/2),L,top+1,run);addSurf(F,0,sd*(W/2+run/2),L,run,y0+top)}
 const fh=(h*.62)/2,d=1.7,colR=.48;const aisle=Math.min(7.5,W*.17);
 /* outer arcade, two storeys, on all four sides; the upper arches have a parapet */
 const sides=[[0,W/2-d/2,0,L],[0,-(W/2-d/2),Math.PI,L],[L/2-d/2,0,Math.PI/2,W-2*d],[-(L/2-d/2),0,-Math.PI/2,W-2*d]];
 for(const [sx,sz,ry,len] of sides){const Fs=side(F,sx,sz,ry);arcadeRow(Fs,len,pod,fh,5.6,d,colR,{});arcadeRow(Fs,len,pod+fh,fh,5.6,d,colR,{parapet:true});
  /* attic over the arcade */
  put(UNITB,"marble",mul(Fs,new THREE.Matrix4().compose(new THREE.Vector3(0,pod+2*fh+.9,0),new THREE.Quaternion(),new THREE.Vector3(len,1.8,d))));
  /* collision: one solid per pier, as before */
  const nb=Math.max(1,Math.round(len/5.6)),bay=len/nb;for(let i=0;i<=nb;i++){const p=new THREE.Vector3(-len/2+i*bay,0,0).applyMatrix4(mul(new THREE.Matrix4().makeRotationY(ry),new THREE.Matrix4()));
   addSolid(F,sx+p.x,sz+p.z,ry%Math.PI===0?1.6:1.6,1.6,y0+pod+fh)}}
 /* inner arcade: the line of piers between the aisle and the nave, one storey high, and the clerestory wall with windows above */
 const iL=L-2*d-2*aisle,iW=W-2*d-2*aisle;
 for(const [sx,sz,ry,len] of[[0,iW/2,0,iL],[0,-iW/2,Math.PI,iL],[iL/2,0,Math.PI/2,iW],[-iL/2,0,-Math.PI/2,iW]]){const Fs=side(F,sx,sz,ry);
  arcadeRow(Fs,len,pod,fh*1.15,5.6,1.2,colR*.9,{});
  const nb=Math.max(1,Math.round(len/5.6)),bay=len/nb;for(let i=0;i<=nb;i++){const p=new THREE.Vector3(-len/2+i*bay,0,0).applyMatrix4(new THREE.Matrix4().makeRotationY(ry));addSolid(F,sx+p.x,sz+p.z,1.3,1.3,y0+pod+fh)}
  /* clerestory: wall with arched windows */
  const cy=pod+fh*1.15,ch=h-cy;const G=bayGeo(bay,ch,2.2,ch*.35,1);for(let i=0;i<nb;i++)put(G,"plaster",mul(Fs,M(-len/2+(i+.5)*bay,cy,0)))}
 /* floors: the nave in opus sectile, the aisles in marble; ceilings of the aisles */
 box(F,"sectile",0,pod,0,iL,.05,iW);box(F,"travertine",0,pod+fh*1.15-.4,(iW/2+aisle/2+d/2),L-2*d,.4,aisle+d);box(F,"travertine",0,pod+fh*1.15-.4,-(iW/2+aisle/2+d/2),L-2*d,.4,aisle+d);
 box(F,"travertine",(iL/2+aisle/2+d/2),pod+fh*1.15-.4,0,aisle+d,.4,iW);box(F,"travertine",-(iL/2+aisle/2+d/2),pod+fh*1.15-.4,0,aisle+d,.4,iW);
 /* roofs: lean-to over the aisles (tiled), a gable over the nave */
 const ay=pod+2*fh+1.8;for(const s of[-1,1]){slope(mul(F,M(0,0,0)),L,s*(W/2+.2),ay,s*iW/2,h-.4,false,true,"imbrex");}
 for(const s of[-1,1]){const Fr=mul(F,new THREE.Matrix4().makeRotationY(Math.PI/2));slope(Fr,iW,s*(L/2+.2),ay,s*iL/2,h-.4,false,false)}
 K.gable(F,"tile",0,h,0,iL+.8,iW+.8,iW*.2,"plaster");
 /* painted red band under the attic cornice */
 box(F,"red",0,pod+2*fh+.1,-(W/2-.05),L,.5,.25);box(F,"red",0,pod+2*fh+.1,W/2-.05,L,.5,.25)};

/* ---------- Rostra: the bronze rams of captured warships along the front ---------- */
const RAM=(()=>{const parts=[];const blade=(y,zs)=>{const sh=new THREE.Shape();sh.moveTo(0,-.22);sh.lineTo(1.5,-.06);sh.lineTo(1.55,.06);sh.lineTo(0,.22);sh.lineTo(0,-.22);const g=new THREE.ExtrudeGeometry(sh,{depth:.08,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:1});g.translate(0,y,zs-.04);return g};
 for(const y of[-.35,0,.35])parts.push(blade(y,0));const cone=new THREE.ConeGeometry(.42,1.2,8);cone.rotateZ(-Math.PI/2);cone.translate(.4,0,0);parts.push(cone);
 const col=new THREE.TorusGeometry(.42,.07,6,12);col.rotateY(Math.PI/2);parts.push(col);return mergeAll(parts)})();
if(B.rostra){const orig=B.rostra;B.rostra=function(b){orig(b);const [lo]=groundUnder(b,b.L,b.W);const F=frame(b.cx,b.cz,b.ang,lo),L=b.L,W=b.W,h=b.h,fr=b.front;
 for(const row of[h*.38,h*.72])for(let i=0;i<7;i++){const z=-L/2+1.8+i*(L-3.6)/6+(row>h*.5?(L-3.6)/12:0);if(row>h*.5&&i===6)continue;
  put(RAM,"bronze",mul(F,M(fr*W/2,row,z),new THREE.Matrix4().makeRotationY(fr>0?0:Math.PI)))}
 /* marble revetment pilasters between the rams and a moulded crown */
 for(let i=0;i<=7;i++)box(F,"marbleS",fr*(W/2+.08),0,-L/2+.6+i*(L-1.2)/7,.25,h,.5);K.molding(F,"marbleS",0,h-.5,0,W,L,K.PROF.podCrown(.5))}}

/* ---------- triumphal arches: Titus (single bay, AD 81) and Septimius Severus (three bays, AD 203, era exception) ---------- */
const INSCR={titi:["SENATVS","POPVLVSQVE·ROMANVS","DIVO·TITO·DIVI·VESPASIANI·F","VESPASIANO·AVGVSTO"],
 titi_circi:["SENATVS·POPVLVSQVE·ROMANVS","IMP·TITO·CAESARI·DIVI·VESPASIANI·F·VESPASIANO·AVG","PONTIFICI·MAXIMO·TRIB·POT·X·IMP·XVII·COS·VIII·P·P","PRINCIPI·SVO·QVOD·PRAECEPTIS·PATRIS·CONSILIISQ·ET·AVSPICIIS","GENTEM·IVDAEORVM·DOMVIT·ET·VRBEM·HIERVSOLYMAM","OMNIBVS·ANTE·SE·DVCIBVS·REGIBVS·GENTIBVS·AVT·FRVSTRA·PETITAM·AVT·OMNINO·INTEMPTATAM·DELEVIT"],
 severi:["IMP·CAES·LVCIO·SEPTIMIO·M·FIL·SEVERO·PIO·PERTINACI·AVG·PATRI·PATRIAE","PARTHICO·ARABICO·ET·PARTHICO·ADIABENICO·PONTIFIC·MAXIMO","TRIBVNIC·POTEST·XI·IMP·XI·COS·III·PROCOS·ET","IMP·CAES·M·AVRELIO·L·FIL·ANTONINO·AVG·PIO·FELICI","OB·REM·PVBLICAM·RESTITVTAM·IMPERIVMQVE·POPVLI·ROMANI·PROPAGATVM","INSIGNIBVS·VIRTVTIBVS·EORVM·DOMI·FORISQVE·S·P·Q·R"]};
function inscriptionMat(lines,w,h){const S=1024,H=Math.round(S*h/w);const c=cnv(S,H,(x,W_,H_)=>{const R=rnd(9);x.fillStyle="#ece6da";x.fillRect(0,0,W_,H_);speck(x,W_,R,4000,.06,"255,255,255","90,80,70",2);
  x.strokeStyle="rgba(120,105,85,.6)";x.lineWidth=4;x.strokeRect(10,10,W_-20,H_-20);const lh=(H_-50)/lines.length;
  lines.forEach((t,i)=>{let fs=lh*.72;x.font=`600 ${fs}px "Cinzel",Georgia,serif`;while(x.measureText(t).width>W_-60&&fs>8){fs-=1;x.font=`600 ${fs}px "Cinzel",Georgia,serif`}
   x.textAlign="center";x.textBaseline="middle";const y=25+lh*(i+.5);x.fillStyle="rgba(60,40,10,.5)";x.fillText(t,W_/2+2,y+2);x.fillStyle="#b88a2c";x.fillText(t,W_/2,y)})});
 const t=tex(c);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return new THREE.MeshStandardMaterial({map:t,roughness:.45,metalness:.25})}
function archBody(L,H,W,bays){/* facade outline with the arch openings, extruded through the depth: the vaults come for free */
 const sh=new THREE.Shape();sh.moveTo(-L/2,0);sh.lineTo(L/2,0);sh.lineTo(L/2,H);sh.lineTo(-L/2,H);sh.lineTo(-L/2,0);
 for(const [cx,ow,spring] of bays){const p=new THREE.Path();p.moveTo(cx-ow/2,0);p.lineTo(cx+ow/2,0);p.lineTo(cx+ow/2,spring);p.absarc(cx,spring,ow/2,0,Math.PI,false);p.lineTo(cx-ow/2,0);sh.holes.push(p)}
 const g=new THREE.ExtrudeGeometry(sh,{depth:W,bevelEnabled:false,curveSegments:18});g.translate(0,0,-W/2);return g}
B.arch=function(b){const y0=b._frame?b._y0:heightAt(b.cx,b.cz);const F=b._frame||frame(b.cx,b.cz,b.ang,y0),L=b.L,W=b.W,h=b.h;const triple=L>18;
 /* proportions from the surviving arches: Titus opening 5.36 x 8.3 m; Severus central 7 x 12 m, sides 3 x 7.8 m */
 const bays=triple?[[0,7,12-3.5],[-L/2+4.3,3,7.8-1.5],[L/2-4.3,3,7.8-1.5]]:[[0,5.36,8.3-2.68]];
 const bodyH=triple?h*.66:h*.69,base=triple?1.2:.9;
 box(F,"marble",0,-1,0,L+.6,1+base*.4,W+.6);
 put(archBody(L,bodyH,W,bays),"marble",mul(F,M(0,0,0)));
 /* archivolts on both faces and keystones with a carved figure */
 for(const [cx,ow,spring] of bays)for(const fz of[-1,1]){const av=archivoltGeo(ow,spring);put(av,"marbleS",mul(F,M(cx,0,fz*W/2),new THREE.Matrix4().makeScale(1,1,fz)));
  put(UNITB,"marbleS",mul(F,new THREE.Matrix4().compose(new THREE.Vector3(cx,spring+ow/2+.35,fz*(W/2+.12)),new THREE.Quaternion(),new THREE.Vector3(.7,1.1,.4))));
  /* winged Victories in the spandrels of the main bay */
  if(Math.abs(cx)<.1)for(const sx of[-1,1])put(FIG.recl,"marbleS",mul(F,M(cx+sx*(ow/2+1.6),spring+ow/2-.3,fz*(W/2+.02)),new THREE.Matrix4().makeRotationZ(sx*-.35),new THREE.Matrix4().makeScale(sx*1.4,1.4,fz*.4)))}
 /* columns: Severus has free standing composite columns on tall pedestals, Titus engaged half columns; four on each face */
 const cH=triple?bodyH-1.2-3.2:bodyH-.9-.4,cy=triple?3.2:.9;const cx=triple?[-L/2+1.1,-7/2-1.1,7/2+1.1,L/2-1.1]:[-L/2+1.0,-5.36/2-.75,5.36/2+.75,L/2-1.0];
 for(const fz of[-1,1])for(const x of cx){if(triple){box(F,"marble",x,0,fz*(W/2+.9),2.1,cy,2.1);K.molding(F,"marbleS",x,cy-.4,fz*(W/2+.9),2.1,2.1,K.PROF.podCrown(.4));
   /* pedestal reliefs: captives led by soldiers */
   put(FIG.stand,"marbleS",mul(F,M(x-.35,.5,fz*(W/2+1.95)),new THREE.Matrix4().makeScale(.9,.9,fz*.25)));put(FIG.stand,"marbleS",mul(F,M(x+.4,.5,fz*(W/2+1.95)),new THREE.Matrix4().makeScale(-.9,.9,fz*.25)));
   column(F,x,cy,fz*(W/2+.9),cH,"cor")}
  else column(F,x,cy,fz*(W/2+.05),cH,"cor")}
 /* entablature over the columns: architrave, frieze, cornice with dentils; it breaks forward over each column on Severus */
 const eY=bodyH-1.2,eD=triple?.0:.35;box(F,"marbleS",0,eY,0,L+.5,.55,W+.5+eD);box(F,"marble",0,eY+.55,0,L+.4,.45,W+.4+eD);box(F,"marbleS",0,eY+1,0,L+1,.35,W+1+eD);K.dentils(F,"marbleS",0,eY+.9,0,L+.6,W+.6+eD,.14);
 if(triple)for(const fz of[-1,1])for(const x of cx){box(F,"marbleS",x,eY,fz*(W/2+.9),1.9,1.35,1.9)}
 /* attic with the inscription in gilt bronze letters, and its cornice */
 const aY=bodyH,aH=h-bodyH-.6;box(F,"marble",0,aY,0,L-.4,aH,W-.2);K.molding(F,"marbleS",0,aY,0,L-.4,W-.2,K.PROF.podBase(.5));
 const im=inscriptionMat(INSCR[b.id]||["SENATVS·POPVLVSQVE·ROMANVS"],triple?L*.8:L*.6,aH*.78);const key="inscr_"+b.id;MAT[key]=im;
 for(const fz of[-1,1]){const g=new THREE.PlaneGeometry(triple?L*.8:L*.6,aH*.78);if(fz<0)g.rotateY(Math.PI);put(g,key,mul(F,M(0,aY+aH*.5,fz*(W/2-.08))),true)}
 box(F,"marbleS",0,aY+aH,0,L+.2,.6,W+.4);
 /* the bronze chariot group on top, known from coins: a car and horses abreast */
 const qy=h;box(F,"bronze",0,qy,0,2.2,1.6,1.6);for(let i=0;i<(triple?6:4);i++){const z=-1.8+i*(3.6/((triple?6:4)-1));const hx=2.4;
  const horse=[[hx,qy+1.2,z,1.9,.7,.45],[hx+.9,qy+1.7,z,.6,.9,.35],[hx-.6,qy+.4,z,.18,.9,.18],[hx+.6,qy+.4,z,.18,.9,.18]];for(const [x,y,zz,sx,sy,sz] of horse)box(F,"bronze",x,y-sy/2,zz,sx,sy,sz)}
 put(FIG.stand,"bronze",mul(F,M(0,qy+1.6,-.1),new THREE.Matrix4().makeRotationY(Math.PI/2),new THREE.Matrix4().makeScale(1.3,1.3,1.6)));
 /* collision: the piers */
 const edges=[-L/2,...bays.flatMap(([c,ow])=>[c-ow/2,c+ow/2]).sort((a,b)=>a-b),L/2];for(let i=0;i<edges.length;i+=2){const a=edges[i],c=edges[i+1];if(c-a>.2)addSolid(F,(a+c)/2,0,c-a,W,y0+h)}
 if(triple)for(const fz of[-1,1])for(const x of cx)addSolid(F,x,fz*(W/2+.9),2.1,2.1,y0+bodyH)};

/* ---------- Curia Iulia: brick hall, the lower facade stuccoed to look like marble blocks, three tall windows, bracketed pediment ---------- */
if(B.curia){const orig=B.curia;B.curia=function(b){orig(b);const [lo]=groundUnder(b,b.L,b.W);const F=frame(b.cx,b.cz,b.ang,lo),L=b.L,W=b.W,h=b.h,fr=b.front;
 for(const e of[fr,-fr]){const x=e*(L/2+.06);
  /* stucco revetment scored as ashlar over the lower third, and a moulded band */
  box(F,"marble",x,1.5,0,.12,h*.36,W+.12);box(F,"marbleS",x+e*.08,1.5+h*.36,0,.3,.45,W+.4);
  /* the three windows of the upper facade, with frames and sills (the surviving building has them) */
  for(let i=0;i<3;i++){const z=-5+i*5,wy=h*.5;box(F,"dark",x+e*.02,wy,z,.14,3.6,1.6);
   box(F,"marbleS",x+e*.1,wy-.3,z,.25,.3,2.2);box(F,"marbleS",x+e*.1,wy+3.6,z,.25,.4,2.2);for(const s2 of[-1,1])box(F,"marbleS",x+e*.1,wy,z+s2*.95,.2,3.6,.3)}
  /* corner pilasters */
  for(const s2 of[-1,1])box(F,"plaster",x,1.5,s2*(W/2-.4),.3,h*.82-1.5,.9)}
 /* modillion brackets under the cornice along the long sides and the raking cornice */
 for(const sd of[-1,1]){const n=Math.floor(L/.9);for(let i=0;i<n;i++)box(F,"marbleS",-L/2+(i+.5)*L/n,h*.82-.35,sd*(W/2+.35),.22,.3,.6)}}}

/* ---------- Temple of Vesta: round, twenty Corinthian columns, bronze screens between them, a conical bronze roof with the smoke vent ---------- */
B.round=function(b){const y0=heightAt(b.cx,b.cz),r=b.D/2,pod=b.pod,ch=b.cols.h;const F=frame(b.cx,b.cz,0,y0);
 const cyl=(rr,hh,mat,y,seg,r2)=>{const g=new THREE.CylinderGeometry(r2!=null?r2:rr,rr,hh,seg||48);put(g,mat,mul(F,M(0,y+hh/2,0)))};
 cyl(r,pod+1,"marble",-1);
 {const g=K.lathe([[r+.35,0],[r+.35,.3],[r+.12,.45],[r,.6]],48);put(g,"marbleS",mul(F,M(0,-.1,0)));const g2=K.lathe([[r,pod-.5],[r+.2,pod-.3],[r+.3,pod-.1],[r+.3,pod]],48);put(g2,"marbleS",F)}
 addSurf(F,0,0,b.D*.7,b.D*.7,y0+pod);
 /* the stair: a single flight on the east, toward the Regia */
 const sw=4.2,n=Math.round(pod/.3);for(let k=0;k<n;k++){const run=(n-k)*.32;box(F,"marble",r+run/2-.2,-1,0,run,1+pod*(k+1)/n,sw)}
 addSurf(F,r+n*.16,0,n*.32,sw,null,{u0:r+n*.32,u1:r,y0:y0,y1:y0+pod,n});
 for(let i=0;i<b.cols.n;i++){const a=i/b.cols.n*TAU;column(F,Math.cos(a)*(r-.7),pod,Math.sin(a)*(r-.7),ch,"cor");
  /* bronze lattice screens between the columns, waist high (coins show them) */
  const a2=(i+.5)/b.cols.n*TAU;if(Math.abs(Math.atan2(Math.sin(a2),Math.cos(a2)))<.2)continue;const L2=2*(r-.7)*Math.sin(Math.PI/b.cols.n)-.6;
  const g=new THREE.PlaneGeometry(L2,1.1,6,3);put(g,"bronze",mul(F,M(Math.cos(a2)*(r-.75),pod+.55,Math.sin(a2)*(r-.75)),new THREE.Matrix4().makeRotationY(-a2+Math.PI/2)))}
 /* cella: round wall with a door to the east, painted band */
 cyl(r*.68,ch,"marble",pod);addSolid(F,0,0,r*1.3,r*1.3,y0+pod+ch);box(F,"bronze",r*.68,pod,0,.2,ch*.6,2.2);
 /* entablature: architrave, a frieze of sacrificial implements (painted), cornice */
 cyl(r+.15,ch*.09,"marbleS",pod+ch);cyl(r+.15,ch*.09,"red",pod+ch*1.09);cyl(r+.35,ch*.06,"marbleS",pod+ch*1.18);
 /* conical roof of bronze tiles in radiating rows, ribbed, with the vent ring at the top */
 const rr=r+.7,rh=r*.72,ry=pod+ch*1.24;{const g=new THREE.ConeGeometry(rr,rh,48,6,true);put(g,"bronze",mul(F,M(0,ry+rh/2,0)),true)}
 for(let i=0;i<48;i++){const a=i/48*TAU;const g=new THREE.CylinderGeometry(.07,.07,Math.hypot(rr,rh),4);const tilt=Math.atan2(rr,rh);
  put(g,"bronze",mul(F,M(Math.cos(a)*rr/2,ry+rh/2,Math.sin(a)*rr/2),new THREE.Matrix4().makeRotationY(-a),new THREE.Matrix4().makeRotationZ(tilt)))}
 {const g=new THREE.TorusGeometry(rr*.16,.12,6,24);g.rotateX(Math.PI/2);put(g,"bronze",mul(F,M(0,ry+rh*.84,0)))}};

/* ---------- Colosseum facade: 80 bays; Tuscan, Ionic and Corinthian half columns; statues in the upper arches;
   numbered entrances; the attic with Corinthian pilasters, windows in alternate bays and three consoles a bay for the velarium masts.
   Heights after the survey of the standing north wall: 10.5 / 11.85 / 11.6 m storeys, attic 14 m, top at 48.5 m ---------- */
const NUMTEX=(()=>{const c=cnv(1024,1024,(x,W_,H_)=>{x.fillStyle="#d6c8a6";x.fillRect(0,0,W_,H_);const R=rnd(5);speck(x,W_,R,6000,.08,"255,250,230","90,70,40",2);
 const rom=n=>{const t=[[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];let o="";for(const [v,s_] of t)while(n>=v){o+=s_;n-=v}return o};
 x.textAlign="center";x.textBaseline="middle";for(let i=0;i<80;i++){const cx=(i%10)*102.4+51.2,cy=Math.floor(i/10)*128+64;let fs=60;x.font=`600 ${fs}px "Cinzel",Georgia,serif`;const t=rom(i+1);
  while(x.measureText(t).width>92&&fs>20){fs-=2;x.font=`600 ${fs}px "Cinzel",Georgia,serif`}x.fillStyle="rgba(40,25,10,.25)";x.fillText(t,cx+2,cy+2);x.fillStyle="#7a2a18";x.fillText(t,cx,cy)}});
 const t=tex(c);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t})();
MAT.colNum=new THREE.MeshStandardMaterial({map:NUMTEX,roughness:.85});
const IONCAP_H=(()=>{const parts=[];const ech=K.lathe([[1.0,0],[1.08,.1],[1.12,.22],[.5,.26]],14);parts.push(ech);for(const sx of[-1,1]){const t=new THREE.TorusGeometry(.26,.09,6,14);t.translate(sx*1.05,.32,.2);parts.push(t)}
 const ab=new THREE.BoxGeometry(2.4,.16,1.3);ab.translate(0,.48,.4);parts.push(ab);return half(mergeAll(parts))})();
const CORCAP_H=(()=>{const parts=[K.lathe([[1.0,0],[1.04,.5],[1.15,1.2],[1.3,1.6],[.4,1.62]],14)];for(let i=0;i<5;i++){const a=i/4*Math.PI;const l=K.leaf(.6,.9,.9);l.rotateY(-a+Math.PI/2);l.translate(Math.cos(a)*1.02,.05,Math.sin(a)*1.02);parts.push(l);
  const l2=K.leaf(.6,1.2,1.1);l2.rotateY(-a-.3+Math.PI/2);l2.translate(Math.cos(a+.3)*1.06,.35,Math.sin(a+.3)*1.06);parts.push(l2)}
 const ab=new THREE.BoxGeometry(2.9,.2,1.5);ab.translate(0,1.7,.45);parts.push(ab);return half(mergeAll(parts.map(g=>{g=g.index?g.toNonIndexed():g;if(!g.attributes.uv)g.setAttribute("uv",new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));return g})))})();
K.HOOK.amphiFacade=function(F,E,b,ringPt,BAYS){
 const ST=[[0,10.5,"tus"],[10.5,22.35,"ion"],[22.35,33.95,"cor"]];const d=2.4,colR=.62;
 for(let i=0;i<BAYS;i++){const ta=i/BAYS*TAU,tb=(i+1)/BAYS*TAU,tm=(ta+tb)/2;const pa=ringPt(E,1,ta),pb=ringPt(E,1,tb),pm=ringPt(E,1,tm);
  const tang=Math.atan2(pb[1]-pa[1],pb[0]-pa[0]);const bay=Math.hypot(pb[0]-pa[0],pb[1]-pa[1])+.04;
  /* bay frame: x along the facade, +z outward, the facade plane at z = d/2 */
  const Fb=mul(F,new THREE.Matrix4().compose(new THREE.Vector3(pm[0],0,pm[1]),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),-tang),new THREE.Vector3(1,1,1)),new THREE.Matrix4().makeRotationY(Math.PI),M(0,0,-d/2));
  const ow=bay-2.55;
  for(const [ya,yb,ord] of ST){const fh=yb-ya,ent=ord==="tus"?1.5:1.35,spring=fh-ent-ow/2-.55;
   put(bayGeo(bay,fh,ow,spring,d),"travertine",mul(Fb,M(0,ya,0)));put(archivoltGeo(ow,spring),"travertine",mul(Fb,M(0,ya,d/2)));
   for(const sx of[-1,1])put(UNITB,"travertine",mul(Fb,new THREE.Matrix4().compose(new THREE.Vector3(sx*(ow/2+.3),ya+spring-.15,d/2+.06),new THREE.Quaternion(),new THREE.Vector3(.8,.3,.15))));
   /* half column on the left pier of this bay (the next bay draws the right one) */
   const T=mul(Fb,M(-bay/2,ya,d/2));const hc=fh-ent;const cap=ord==="tus"?TUSCAP_H:ord==="ion"?IONCAP_H:CORCAP_H;const capH=(ord==="tus"?.62:ord==="ion"?.56:1.8)*colR;
   if(ord!=="tus"){put(UNITB,"travertine",mul(T,new THREE.Matrix4().compose(new THREE.Vector3(0,.6,.3),new THREE.Quaternion(),new THREE.Vector3(colR*2.6,1.2,.9))))}
   const by=ord==="tus"?0:1.2;put(TUSBASE_H,"travertine",mul(T,M(0,by,0),new THREE.Matrix4().makeScale(colR,colR,colR)));
   put(HALFCOL,"travertine",mul(T,M(0,by+colR*.62,0),new THREE.Matrix4().makeScale(colR,hc-by-colR*.62-capH,colR)));
   put(cap,"travertine",mul(T,M(0,hc-capH,0),new THREE.Matrix4().makeScale(colR,colR,colR)));
   /* entablature across the bay: architrave, plain frieze, cornice */
   const Te=mul(Fb,M(0,ya+hc,d/2));put(UNITB,"travertine",mul(Te,new THREE.Matrix4().compose(new THREE.Vector3(0,ent*.2,colR*.55),new THREE.Quaternion(),new THREE.Vector3(bay,ent*.4,colR*1.1))));
   put(UNITB,"travertine",mul(Te,new THREE.Matrix4().compose(new THREE.Vector3(0,ent*.58,colR*.4),new THREE.Quaternion(),new THREE.Vector3(bay,ent*.36,colR*.8))));
   put(UNITB,"travertine",mul(Te,new THREE.Matrix4().compose(new THREE.Vector3(0,ent*.88,colR*.85),new THREE.Quaternion(),new THREE.Vector3(bay,ent*.24,colR*1.7))));
   if(ord==="tus"){/* entrance number over the ground floor arch; the four axial gates are unnumbered */
    const axial=i%20===0||i%20===19;if(!axial){const n=(i%80);const g=new THREE.PlaneGeometry(1.0,.55);const uv=g.attributes.uv;const u0=(n%10)/10,v0=1-(Math.floor(n/10)+1)/8;
     for(let k=0;k<uv.count;k++)uv.setXY(k,u0+uv.getX(k)*.1,v0+uv.getY(k)/8);put(g,"colNum",mul(Te,M(0,ent*.58,colR*.81)),true)}}
   else{/* parapet and a statue in every upper arch (the coins of Titus show them) */
    put(UNITB,"travertine",mul(Fb,new THREE.Matrix4().compose(new THREE.Vector3(0,ya+.55,0),new THREE.Quaternion(),new THREE.Vector3(ow,1.1,.5))));
    put(FIG.stand,"marbleS",mul(Fb,M(0,ya+1.1,-.2),new THREE.Matrix4().makeScale(1.35,1.35,1.2)))}}
  /* attic: wall, Corinthian pilaster, window in alternate bays, three consoles, cornice, a mast in each console set */
  const aY=33.95,aH=14.55;put(UNITB,"travertine",mul(Fb,new THREE.Matrix4().compose(new THREE.Vector3(0,aY+aH/2,0),new THREE.Quaternion(),new THREE.Vector3(bay,aH,d))));
  put(UNITB,"travertine",mul(Fb,new THREE.Matrix4().compose(new THREE.Vector3(-bay/2,aY+1+5.8,d/2+.18),new THREE.Quaternion(),new THREE.Vector3(1.1,11.6,.36))));
  put(UNITB,"travertine",mul(Fb,new THREE.Matrix4().compose(new THREE.Vector3(-bay/2,aY+12.8,d/2+.3),new THREE.Quaternion(),new THREE.Vector3(1.5,.9,.6))));
  put(UNITB,"travertine",mul(Fb,new THREE.Matrix4().compose(new THREE.Vector3(0,aY+.5,d/2+.25),new THREE.Quaternion(),new THREE.Vector3(bay,1,.5))));
  if(i%2===0){put(UNITB,"dark",mul(Fb,new THREE.Matrix4().compose(new THREE.Vector3(0,aY+5.6,d/2+.01),new THREE.Quaternion(),new THREE.Vector3(1.5,2.3,.05))));
   put(UNITB,"travertine",mul(Fb,new THREE.Matrix4().compose(new THREE.Vector3(0,aY+4.35,d/2+.1),new THREE.Quaternion(),new THREE.Vector3(2.1,.2,.25))))}
  for(const sx of[-.3,0,.3]){put(UNITB,"travertine",mul(Fb,new THREE.Matrix4().compose(new THREE.Vector3(sx*bay,aY+10.2,d/2+.35),new THREE.Quaternion(),new THREE.Vector3(.5,.7,.7))));
   if(sx===0)put(new THREE.CylinderGeometry(.18,.2,13,6),"wood",mul(Fb,M(sx*bay,aY+10.2+6.5-1.2,d/2+.45)))}
  put(UNITB,"travertine",mul(Fb,new THREE.Matrix4().compose(new THREE.Vector3(0,aY+aH-.45,d/2+.35),new THREE.Quaternion(),new THREE.Vector3(bay,.9,.7+d*0))))}
 return true};

/* =====================================================================================================
   Circus Maximus, as rebuilt in stone by Trajan (AD 103) and standing so under Hadrian.
   Records: about 600 m long and 140 m wide, arena about 568 x 79 m (Platner); twelve starting gates at the west end;
   the spina with the obelisk of Augustus (23.7 m, now in Piazza del Popolo), three gilt metae at each turn, the seven
   dolphins of Agrippa and the seven eggs as lap counters; the triple arch of Titus (AD 81) in the curved east end;
   the imperial box (pulvinar) on the Palatine side. Seating in three tiers on a three storey arcade with shops.
   Position: centre at 41.8861 N, 12.4851 E, axis about 118 degrees from north.
   ===================================================================================================== */
const texGranite=tex(cnv(256,512,(x,w,h)=>{const R=rnd(41);x.fillStyle="#a8665a";x.fillRect(0,0,w,h);speck(x,w,R,9000,.35,"230,190,180","40,25,25",2);
 /* hieroglyph columns: incised signs in a vertical band */
 x.strokeStyle="rgba(50,25,20,.6)";x.lineWidth=2.2;for(let c=0;c<3;c++){const cx=w*(.22+c*.28);x.beginPath();x.moveTo(cx-24,0);x.lineTo(cx-24,h);x.moveTo(cx+24,0);x.lineTo(cx+24,h);x.stroke();
  for(let y=10;y<h-20;y+=26+R()*10){const k=Math.floor(R()*5);x.beginPath();if(k===0){x.arc(cx,y+10,8,0,TAU)}else if(k===1){x.moveTo(cx-14,y+16);x.lineTo(cx,y);x.lineTo(cx+14,y+16)}else if(k===2){x.moveTo(cx-12,y+4);x.lineTo(cx+12,y+4);x.moveTo(cx,y+4);x.lineTo(cx,y+20)}else if(k===3){x.ellipse(cx,y+10,14,6,0,0,TAU)}else{x.moveTo(cx-12,y);x.quadraticCurveTo(cx+16,y+8,cx-10,y+20)}x.stroke()}}}),[1/2.4,1/12]);
MAT.granite=new THREE.MeshStandardMaterial({map:texGranite,roughness:.45,envMapIntensity:.5});
MAT.water=new THREE.MeshStandardMaterial({color:0x3d6a78,roughness:.15,metalness:.2});
B.circus=function(b){const L=b.L,W=b.W,aw=b.arenaW,F0ang=b.ang;
 /* level the valley floor under the circus, blending into the slopes around it */
 const T=K.T;const a=F0ang*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);let y0=1e9;for(let u=-L/2;u<=L/2;u+=20)for(let v=-aw/2;v<=aw/2;v+=20)y0=Math.min(y0,heightAt(b.cx+u*ca-v*sa,b.cz+u*sa+v*ca));y0=Math.max(y0,b.floor||8.5);
 const R0=W/2,xc=L/2-R0;/* centre of the curved end */
 const inFoot=(u,v)=>{if(u<-L/2||u>L/2)return null;if(u<=xc)return Math.abs(v)<=W/2?0:Math.abs(v)-W/2;const r=Math.hypot(u-xc,v);return r<=R0?0:r-R0};
 for(let j=0;j<T.nz;j++)for(let i=0;i<T.nx;i++){const x=T.x0+i*T.step,z=T.z0+j*T.step;const dx=x-b.cx,dz=z-b.cz;const u=dx*ca+dz*sa,v=-dx*sa+dz*ca;
  const uu=Math.max(-L/2,Math.min(L/2,u));let dd=inFoot(uu,v);if(dd==null)continue;dd+=Math.max(0,Math.abs(u)-L/2);const k=j*T.nx+i;
  if(dd<=4)T.h[k]=Math.round(y0*10);else if(dd<40){const t=(dd-4)/36;T.h[k]=Math.round(y0*10*(1-t)+T.h[k]*t)}}
 const F=frame(b.cx,b.cz,F0ang,y0);
 /* arena sand, the podium wall around it */
 {const sh=new THREE.Shape();sh.moveTo(-L/2+14,-aw/2);sh.lineTo(xc,-aw/2);sh.absarc(xc,0,aw/2,-Math.PI/2,Math.PI/2,false);sh.lineTo(-L/2+14,aw/2);sh.lineTo(-L/2+14,-aw/2);
  const g=new THREE.ShapeGeometry(sh,24);g.rotateX(-Math.PI/2);put(g,"sand",mul(F,M(0,.05,0)))}
 const pod=3.2,steps=34,rise=.62,run=.78,seatD=steps*run,top=pod+steps*rise;
 /* seating profile: podium wall, three tiers of steps with two walkways, the gallery on top; u = distance out from the arena edge */
 const prof=[[0,0],[0,pod],[1.6,pod]];{let u=1.6,y=pod;for(let k=0;k<steps;k++){if(k===12||k===24){u+=1.6}y+=rise;prof.push([u,y]);u+=run;prof.push([u,y])}prof.push([u,y]);prof.push([u+.01,0])}
 const profU=prof[prof.length-1][0];
 /* straight sides: the profile extruded along the axis */
 const sL=xc-(-L/2+14);const sx0=(-L/2+14+xc)/2;
 for(const sd of[-1,1]){const sh=new THREE.Shape();sh.moveTo(prof[0][0],prof[0][1]);for(const p of prof.slice(1))sh.lineTo(p[0],p[1]);sh.lineTo(0,0);
  const g=new THREE.ExtrudeGeometry(sh,{depth:sL,bevelEnabled:false});g.translate(0,0,-sL/2);/* shape x = out, y = up, z = along */
  const m=new THREE.Matrix4().set(0,0,-sd,0, 0,1,0,0, sd,0,0,0, 0,0,0,1);/* shape x -> local z*sd, shape z -> local x */
  put(g,"seat",mul(F,M(sx0,0,sd*aw/2),m))}
 /* the curved end: the same profile turned through a half circle */
 {const pts=prof.map(([u,y])=>new THREE.Vector2(aw/2+u,y));const g=new THREE.LatheGeometry(pts,40,0,Math.PI);/* lathe from +z through +x to -z */
  put(g,"seat",mul(F,M(xc,0,0)))}
 /* gallery on top: columns, back wall, tiled lean-to roof */
 const gU=aw/2+profU;const gY=top;const colH=6.2;
 for(const sd of[-1,1]){const n=Math.floor(sL/4.2);for(let i=0;i<=n;i++)column(F,-L/2+14+i*sL/n,gY,sd*(aw/2+profU-4.6),colH,"cor");
  box(F,"marble",sx0,gY,sd*(gU-.4),sL,colH+1.2,.8);box(F,"marbleS",sx0,gY+colH,sd*(gU-2.6),sL,.9,4.8);
  slope(mul(F,M(sx0,0,0)),sL,sd*(gU-5.4),gY+colH+.9,sd*(gU-.2),gY+colH+2.6,false,true,"imbrex")}
 {const n=40;for(let i=0;i<=n;i++){const th=-Math.PI/2+i/n*Math.PI;const r=aw/2+profU-4.6;column(F,xc+Math.cos(th)*r,gY,Math.sin(th)*r,colH,"cor")}
  const wall=new THREE.CylinderGeometry(gU,gU,colH+1.2,48,1,true,0,Math.PI);put(wall,"marble",mul(F,M(xc,gY+(colH+1.2)/2,0)))}
 /* outer facade: three storeys of arcades (shops behind the ground floor), travertine */
 const fh=top/3+2.4;for(const sd of[-1,1]){const Fs=side(F,sx0,sd*(gU+.85),sd>0?0:Math.PI);for(let k=0;k<3;k++)arcadeRow(Fs,sL,k*fh,fh,6.4,1.7,.55,{mat:"travertine",mat2:"travertine",parapet:k>0});
  put(UNITB,"travertine",mul(Fs,new THREE.Matrix4().compose(new THREE.Vector3(0,3*fh+.6,0),new THREE.Quaternion(),new THREE.Vector3(sL,1.2,1.7))));addSolid(Fs?F:F,sx0,sd*(gU+.85),sL,1.7,y0+3*fh)}
 {const n=30,r=gU+.85;for(let i=0;i<n;i++){const th=-Math.PI/2+(i+.5)/n*Math.PI;if(Math.abs(th)<.06)continue;/* the arch of Titus stands on the axis */
   const bay=2*r*Math.sin(Math.PI/n/2);const Fs=mul(F,M(xc+Math.cos(th)*r,0,Math.sin(th)*r),new THREE.Matrix4().makeRotationY(Math.PI/2-th));
   for(let k=0;k<3;k++)arcadeRow(Fs,bay+.05,k*fh,fh,bay,1.7,.55,{mat:"travertine",mat2:"travertine",parapet:k>0});
   put(UNITB,"travertine",mul(Fs,new THREE.Matrix4().compose(new THREE.Vector3(0,3*fh+.6,0),new THREE.Quaternion(),new THREE.Vector3(bay+.05,1.2,1.7))));
   const p=new THREE.Vector3(xc+Math.cos(th)*r,0,Math.sin(th)*r);addSolid(F,p.x,p.z,3,3,y0+3*fh);addSolid(F,xc+Math.cos(th)*(aw/2),Math.sin(th)*(aw/2),3,3,y0+pod)}}
 /* podium walls along the straight sides: solid, the arena stays a closed track */
 for(const sd of[-1,1])addSolid(F,sx0,sd*(aw/2+profU/2),sL,profU,y0+top);
 /* carceres: twelve starting gates in a gently curved line, set obliquely so every lane is equal, towers at both ends */
 const cX=-L/2+14;{const nG=12;const span=aw-6;for(let i=0;i<nG+1;i++){const t=i/nG*2-1;const z=t*span/2;const x=cX+ (1-t)*3.5;/* skew: the gates step back toward the left */
   if(i<nG){const zm=((i+.5)/nG*2-1)*span/2,xm=cX+(1-((i+.5)/nG*2-1))*3.5;const g=bayGeo(span/nG,9,span/nG-1.6,4.6,2.2);
    put(g,"marble",mul(F,M(xm,0,zm),new THREE.Matrix4().makeRotationY(Math.PI/2)));
    /* the wooden doors with bronze studs, standing closed */
    box(F,"wood",xm-.6,0,zm,.15,6.6,span/nG-1.7);box(F,"bronze",xm-.7,6.4,zm,.1,.3,span/nG-1.7)}
   column(F,x+1.3,0,z,8.6,"ion")}
  box(F,"marble",cX+3.5,9,0,4,2.4,span+2);box(F,"marbleS",cX+3.5,11.4,0,5,.6,span+3);
  /* the magistrates' box over the central gate */
  box(F,"marble",cX+3.5,12,0,6,4.5,12);K.gable(F,"tile",cX+3.5,16.5,0,6.4,12.8,2.2,"marble");
  for(const sd of[-1,1]){box(F,"tufa",cX+2,0,sd*(aw/2+5),14,18,12);box(F,"marbleS",cX+2,18,sd*(aw/2+5),15,.8,13);for(let k=0;k<6;k++)box(F,"tufa",cX+2-6+k*2.4,18.8,sd*(aw/2+5)+5.6,1.2,1.4,.8)}
  addSolid(F,cX+2,0,4,aw,y0+12)}
 /* the spina: a long water basin with the monuments on it */
 const spL=335,spX=(cX+xc)/2-8;box(F,"marble",spX,0,0,spL,1.6,8.4);box(F,"water",spX,1.55,0,spL-4,.1,6.2);addSolid(F,spX,0,spL,8.4,y0+2.5);
 K.molding(F,"marbleS",spX,1.2,0,spL,8.4,K.PROF.podCrown(.4));
 /* obelisk of Augustus (Ramesses II, from Heliopolis): 23.7 m shaft on a 5 m base */
 {const oX=spX+12;box(F,"marble",oX,1.6,0,4.2,4.2,4.2);K.molding(F,"marbleS",oX,5.4,0,4.4,4.4,K.PROF.podCrown(.5));
  const g=new THREE.CylinderGeometry(1.1*Math.SQRT2,1.75*Math.SQRT2,21.7,4,1,false,Math.PI/4);put(g,"granite",mul(F,M(oX,5.9+10.85,0)));
  const pyr=new THREE.ConeGeometry(1.1*Math.SQRT2,2,4,1,false,Math.PI/4);put(pyr,"gold",mul(F,M(oX,5.9+21.7+1,0)))}
 /* metae: three gilt cones on a half round base at each turn */
 for(const e of[-1,1]){const mx=spX+e*(spL/2+5);const base=new THREE.CylinderGeometry(4,4,3.2,24,1,false,e>0?0:Math.PI,Math.PI);put(base,"marble",mul(F,M(mx,1.6,0)));
  for(const z of[-2,0,2]){const c=K.lathe([[.9,0],[.85,1],[.6,4.5],[.35,6.2],[.5,6.5],[0,7.2]],12);put(c,"gold",mul(F,M(mx+e*.8,3.2,z)))}addSolid(F,mx,0,8,8,y0+4)}
 /* lap counters: seven dolphins and seven eggs on frames carried by columns */
 for(const [ox,kind] of[[-60,"dol"],[-36,"egg"]]){const X=spX+ox;for(const z of[-2.6,2.6])column(F,X,1.6,z,5,"cor");box(F,"marbleS",X,6.6,0,1.2,.7,6.4);
  for(let k=0;k<7;k++){const z=-2.4+k*.8;if(kind==="egg"){const g=new THREE.SphereGeometry(.28,10,8);g.scale(1,1.4,1);put(g,"marbleS",mul(F,M(X,7.7,z)))}
   else{const g=new THREE.TorusGeometry(.35,.12,6,10,Math.PI*1.3);put(g,"bronze",mul(F,M(X,7.7,z),new THREE.Matrix4().makeRotationY(Math.PI/2),new THREE.Matrix4().makeRotationZ(-.6)))}}}
 /* shrines and statues on columns along the spina (their number and order are not recorded: a guess) */
 for(const ox of[-120,-90,40,70,105,135]){const X=spX+ox;if(Math.abs(ox)%2===0){column(F,X,1.6,0,7,"cor");put(FIG.stand,"bronze",mul(F,M(X,8.8,-.2),new THREE.Matrix4().makeRotationY(Math.PI/2),new THREE.Matrix4().makeScale(1.3,1.3,1.6)))}
  else{box(F,"marble",X,1.6,0,5,.6,4);for(const a of[-1,1])for(const c2 of[-1,1])column(F,X+a*2,2.2,c2*1.5,4,"cor");K.gable(F,"tile",X,6.4,0,5.4,4.4,1.1,"marble")}}
 /* the imperial box on the Palatine side, opposite the obelisk */
 {const pX=spX+12,pz=-(aw/2+8);box(F,"marble",pX,pod,pz,18,top-pod,14);for(let i=0;i<4;i++)column(F,pX-6+i*4,top,pz+5.6,7,"cor");box(F,"marble",pX,top,pz-2,18,7,8);
  box(F,"marbleS",pX,top+7,pz,19,1.3,15);K.gable(F,"tile",pX,top+8.3,pz,19.5,15.5,3)}
 /* the triple arch of Titus in the middle of the curved end (AD 81; its inscription is recorded) */
 B.arch({id:"titi_circi",cx:0,cz:0,L:19,W:15,h:18.5,ang:0,_y0:y0,_frame:mul(F,M(xc+gU+3,0,0),new THREE.Matrix4().makeRotationY(Math.PI/2))});
 };

/* =====================================================================================================
   The imperial palaces on the Palatine (Domitian's palace, finished AD 92, as Hadrian knew it).
   Footprints and axes from the excavated plans (OpenStreetMap outlines); room layout after the
   published plans; heights, roofs and decoration are reconstructions (look: est).
   ===================================================================================================== */
MAT.lawn=new THREE.MeshStandardMaterial({color:0x6d8448,roughness:1});
MAT.hedge=new THREE.MeshStandardMaterial({color:0x3f5a2e,roughness:1});
MAT.path=new THREE.MeshStandardMaterial({color:0xcbb89a,roughness:1});
/* turn an open surface inside out about the direction am (cylinder angle): mirror it, keep it in place, normals inward */
/* a half round hall's roof as the Romans framed it in timber: a low half cone of tiles over a flat coffered
   ceiling (user 2026-12-01 doubted the domes: a concrete half dome 46 m across is not attested before the Pantheon,
   and neither roof is recorded, so both are now the ordinary timber roof; estimate) */
function halfRoof(Fh,R,y,s,mat,ceil){const a=s>0?0:Math.PI,h=R*Math.tan(22*Math.PI/180);
 const c=new THREE.CylinderGeometry(0,R,h,24,1,true,a-Math.PI/2,Math.PI);c.translate(0,y+h/2,0);{const sl=Math.hypot(R,h),uv=c.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*Math.PI*R/1.2,uv.getY(i)*sl/.6)}put(c,mat,Fh,true);
 const t=new THREE.BufferGeometry();t.setAttribute("position",new THREE.Float32BufferAttribute([-R,y,0,R,y,0,0,y+h,0],3));t.computeVertexNormals();put(t,"plaster",Fh);
 const t2=t.clone();t2.scale(-1,1,1);t2.computeVertexNormals();put(t2,"plaster",Fh);
 const d=new THREE.CircleGeometry(R-1.4,24,s>0?0:Math.PI,Math.PI);d.rotateX(Math.PI/2);{const uv=d.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*10,uv.getY(i)*10)}put(d,ceil,mul(Fh,M(0,y-.02,0)),true)}
function flipIn(g,am){g.rotateY(-am);g.scale(-1,1,1);g.rotateY(am);const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));return g}
const RY=a=>new THREE.Matrix4().makeRotationY(a);
const SC=(x,y,z)=>new THREE.Matrix4().makeScale(x,y,z);
/* level the ground under a rotated rectangle to y, blending back to the hill over `blend` metres
   (cut only: never raise the ground, the podium boxes fill below) */
function levelRect(cx,cz,ang,L,W,y,blend,cutOnly){const T=K.T;const a=ang*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);
 for(let j=0;j<T.nz;j++)for(let i=0;i<T.nx;i++){const x=T.x0+i*T.step,z=T.z0+j*T.step;const dx=x-cx,dz=z-cz;const u=Math.abs(dx*ca+dz*sa)-L/2,v=Math.abs(-dx*sa+dz*ca)-W/2;
  const dd=Math.max(u,v,0);if(dd>blend)continue;const k=j*T.nx+i;const t=blend>0?dd/blend:1;const want=Math.round((y*(1-t))*10+T.h[k]*t);
  if(dd<=0.01){if(!cutOnly||T.h[k]>y*10)T.h[k]=Math.round(y*10)}else if(!cutOnly||T.h[k]>want)T.h[k]=want}}
/* flat plane (no volume, so it never makes a hidden floor): local x by z at height y */
function plane(F,mat,x,y,z,L,W,rep){const g=new THREE.PlaneGeometry(L,W);g.rotateX(-Math.PI/2);if(rep){const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*L/rep,uv.getY(i)*W/rep)}put(g,mat,mul(F,M(x,y,z)),!!rep)}
/* a peristyle: columns on the inner line, a lean-to tiled roof sloping in to the court, a back wall with doors */
function peristyle(F,cx,cz,L,W,y,ch,ord,dep,o){o=o||{};const iL=L-2*dep,iW=W-2*dep,sp=o.sp||3.4;
 const nx=Math.max(2,Math.round(iL/sp)),nz=Math.max(2,Math.round(iW/sp));
 for(let i=0;i<=nx;i++)for(const s of[-1,1])column(F,cx-iL/2+i*iL/nx,y,cz+s*iW/2,ch,ord);
 for(let j=1;j<nz;j++)for(const s of[-1,1])column(F,cx+s*iL/2,y,cz-iW/2+j*iW/nz,ch,ord);
 const eY=y+ch,eH=ch*.16;
 for(const s of[-1,1]){box(F,"marbleS",cx,eY,cz+s*iW/2,iL+1.2,eH,1.2);box(F,"marbleS",cx+s*iL/2,eY,cz,1.2,eH,iW+1.2)}
 const yr=eY+eH+dep*.32;
 if(!o.noRoof){const Fc=mul(F,M(cx,0,cz));for(const s of[-1,1]){slope(Fc,L,s*(iW/2-.5),eY+eH,s*W/2,yr,false,false);slope(mul(Fc,RY(Math.PI/2)),iW,s*(iL/2-.5),eY+eH,s*L/2,yr,false,false)}
  /* coffered ceiling under the roof: one plane per side */
  for(const s of[-1,1]){const g=new THREE.PlaneGeometry(L,dep);g.rotateX(Math.PI/2);put(g,"coffer",mul(F,M(cx,eY,cz+s*(iW/2+dep/2))));
   const g2=new THREE.PlaneGeometry(dep,iW);g2.rotateX(Math.PI/2);put(g2,"coffer",mul(F,M(cx+s*(iL/2+dep/2),eY,cz)))}}
 if(o.wall!==false){const hW=yr-y+.4;const dw=o.doors||[];K.room(F,o.wallMat||"plaster",cx,cz,L+1.6,W+1.6,y,hW,.8,dw,0)}
 /* portico floor in coloured marble, the court garden or paving */
 for(const s of[-1,1]){plane(F,"sectile",cx,y+.03,cz+s*(iW/2+dep/2),L,dep,2.4);plane(F,"sectile",cx+s*(iL/2+dep/2),y+.03,cz,dep,iW,2.4)}
 if(o.court!=="none")plane(F,o.court||"lawn",cx,y+.02,cz,iL,iW,o.court==="sectile"?4:0);
 return {iL,iW,yr}}
/* a hall: walls with doors, pilasters outside, high windows, cornice, a tiled gable roof (ridge along local x) */
function hall(F,cx,cz,L,W,y,h,o){o=o||{};const t=o.t||1.6,mat=o.mat||"plaster";
 K.room(F,mat,cx,cz,L,W,y,h,t,o.doors||[],0);
 const pil=o.pil||5.2;
 for(const [ax,len,off] of[[0,L,W/2],[1,W,L/2]])for(const s of[-1,1]){const n=Math.max(2,Math.round(len/pil));for(let i=0;i<=n;i++){const p=-len/2+i*len/n;
   if(ax===0)box(F,"marbleS",cx+p,y,cz+s*(off+.12),.9,h,.24);else box(F,"marbleS",cx+s*(off+.12),y,cz+p,.24,h,.9);
   if(i<n&&o.win!==false){const q=p+len/n/2;const wy=y+h*.62,wh=Math.min(4.2,h*.22),ww=Math.min(2.4,len/n*.42);
    if(ax===0)box(F,"dark",cx+q,wy,cz+s*(off+.03),ww,wh,.1);else box(F,"dark",cx+s*(off+.03),wy,cz+q,.1,wh,ww)}}}
 box(F,"marbleS",cx,y+h,cz,L+.9,.9,W+.9);box(F,"marble",cx,y+h+.9,cz,L+1.4,.5,W+1.4);
 if(o.roof!=="flat"){const along=L>=W;const r=(along?W:L)*.21;if(along)K.gable(F,"tile",cx,y+h+1.4,cz,L+1.4,W+1.4,r,o.ped||"plaster");else K.gable(mul(F,M(cx,0,cz),RY(Math.PI/2)),"tile",0,y+h+1.4,0,W+1.4,L+1.4,r,o.ped||"plaster")}
 else box(F,"tile",cx,y+h+1.4,cz,L+1,.35,W+1);
 plane(F,o.floor||"sectile",cx,y+.03,cz,L-2*t,W-2*t,4);
 /* niches with statues along the long inside walls */
 if(o.statues){const n=o.statues;for(let i=0;i<n;i++)for(const s of[-1,1]){const p=-L/2+(i+.5)*L/n;put(FIG.stand,"marbleS",mul(F,M(cx+p,y+1.6,cz+s*(W/2-t-.4)),RY(s>0?Math.PI:0),SC(1.6,1.6,1.6)));box(F,"marble",cx+p,y,cz+s*(W/2-t-.6),1.4,1.6,1.2)}}}
/* an apse: half cylinder wall with a half dome, opening toward -x of the frame Fa */
function apse(Fa,R,y,h,mat){const g=new THREE.CylinderGeometry(R,R,h,24,1,true,0,Math.PI);g.translate(0,h/2,0);put(g,mat||"plaster",mul(Fa,M(0,y,0)));
 const gi=new THREE.CylinderGeometry(R-1.4,R-1.4,h,24,1,true,0,Math.PI);flipIn(gi,Math.PI/2);gi.translate(0,h/2,0);put(gi,"fresco",mul(Fa,M(0,y,0)));
 const d=new THREE.SphereGeometry(R,24,8,Math.PI/2,Math.PI,0,Math.PI/2);put(d,"tile",mul(Fa,M(0,y+h,0)))}
/* water basin: rim and water plane */
function basin(F,cx,cz,L,W,y,deep){for(const s of[-1,1]){box(F,"marbleS",cx,y,cz+s*W/2,L+.8,.5,.4);box(F,"marbleS",cx+s*L/2,y,cz,.4,.5,W)}
 box(F,"marble",cx,y-deep,cz,L,deep-.25,W);plane(F,"water",cx,y+.3,cz,L,W,0)}

/* ---------- Domus Flavia: the state wing. Throne room (Aula Regia), basilica and lararium on the front,
   the great peristyle with its octagonal maze fountain, the banqueting hall (Cenatio Iovis) between two nymphaea ---------- */
B.flavia=function(b){const L=b.L,W=b.W,y0=b.floor;levelRect(b.cx,b.cz,b.ang,L+8,W+8,y0-.2,6,true);
 const [lo]=groundUnder(b,L,W);const F=frame(b.cx,b.cz,b.ang,0);const Y=y0;
 box(F,"brick",0,lo-1,0,L,Y-lo+1,W);addSolid(F,0,0,L,W,Y);
 /* front portico on the area Palatina (-x end), with the steps */
 const fx=-L/2;for(let i=0;i<=16;i++)column(F,fx+3,Y,-W/2+3+i*(W-6)/16,11,"cor");box(F,"marbleS",fx+3,Y+11,0,1.6,1.6,W-4);
 /* the steps run down from the portico floor to the paving of the area Palatina, each step a solid block standing on the ground beside the next (no gap at the podium edge, no hidden tops) */
 {let gF=Y;for(let i=0;i<=8;i++){const v=new THREE.Vector3(fx-1.5,0,-W/2+i*W/8).applyMatrix4(F);gF=Math.min(gF,heightAt(v.x,v.z))}
  const n=Math.max(1,Math.min(24,Math.ceil((Y-gF)/.3)));for(let k=0;k<n;k++){const tk=Y-(Y-gF)*(k+1)/n+(Y-gF)/n;box(F,"marble",fx-.2-k*.4,gF-1,0,.4,tk-gF+1,W)}}
 plane(F,"sectile",fx+3.6,Y+.03,0,5.4,W-2,4);
 /* Aula Regia: 30.5 by 38.7 m inside (Platner), about 30 m high; statues in eight niches; apse for the throne */
 const aX=fx+6+20,aW=32.5;hall(F,aX,0,40,aW,Y,30,{t:2.2,mat:"plaster",statues:4,doors:[{s:"x-",o:0,w:7,h:12},{s:"x+",o:-10,w:4,h:7},{s:"x+",o:10,w:4,h:7}],ped:"marble"});
 apse(mul(F,M(aX+20-2.2,0,0),RY(Math.PI)),6,Y,14,"plaster");
 box(F,"marble",aX+14,Y,0,4,1.2,9);put(FIG.seat,"marbleS",mul(F,M(aX+14.5,Y+1.2,0),RY(-Math.PI/2),SC(2.4,2.4,2.4)));
 /* the basilica (judgement hall) with its apse, and the lararium on the other side */
 hall(F,aX,aW/2+12.5,40,21,Y,20,{doors:[{s:"x-",o:0,w:5,h:8},{s:"z-",o:8,w:3,h:5}],ped:"marble"});
 for(let i=0;i<7;i++)for(const s of[-1,1])column(F,aX-15+i*5,Y,aW/2+12.5+s*5.5,9,"ion");
 apse(mul(F,M(aX+20-1.6,0,aW/2+12.5),RY(Math.PI)),6.5,Y,11,"plaster");
 hall(F,aX,-(aW/2+10.5),40,17,Y,16,{doors:[{s:"x-",o:0,w:4,h:6},{s:"x+",o:0,w:3,h:5}]});
 /* the peristyle, about 54 by 50 m, two storey ranges of rooms on both sides */
 const pX=fx+46+27;const P=peristyle(F,pX,0,54,62,Y,7,"cor",6,{doors:[{s:"x-",o:0,w:6,h:5},{s:"x+",o:0,w:8,h:5},{s:"z-",o:0,w:4,h:4},{s:"z+",o:0,w:4,h:4}],court:"none"});
 /* the octagonal fountain, a maze of low walls standing in a shallow pool (recorded in the excavation) */
 {const R=17;const oc=new THREE.CylinderGeometry(R,R,.7,8,1,true);oc.translate(0,.35,0);put(oc,"marbleS",mul(F,M(pX,Y,0),RY(Math.PI/8)));
  const wtr=new THREE.CircleGeometry(R,8);wtr.rotateX(-Math.PI/2);put(wtr,"water",mul(F,M(pX,Y+.4,0),RY(Math.PI/8)));
  for(let k=1;k<5;k++){const r=R*k/5;const seg=new THREE.CylinderGeometry(r,r,.9,8,1,true,(k%2)*.4,Math.PI*2-.8);seg.translate(0,.45,0);put(seg,"marble",mul(F,M(pX,Y,0),RY(Math.PI/8+k)))}
  plane(F,"sectile",pX,Y+.02,0,P.iL,P.iW,2.4)}
 for(const s of[-1,1]){const wz=s*(31+9.5);for(let i=0;i<3;i++)hall(F,pX-18+i*18,wz,17.4,18,Y,14,{doors:[{s:s>0?"z-":"z+",o:0,w:3,h:4}],win:true})}
 /* Cenatio Iovis: the banqueting hall, 31 by 29 m, marble floor raised on hypocausts; apse on the axis */
 const cX=pX+27+2+16;hall(F,cX,0,32,31,Y,22,{t:2,statues:3,doors:[{s:"x-",o:0,w:9,h:12},{s:"z-",o:-6,w:4,h:6},{s:"z-",o:6,w:4,h:6},{s:"z+",o:-6,w:4,h:6},{s:"z+",o:6,w:4,h:6}],ped:"marble"});
 apse(mul(F,M(cX+16-2,0,0),RY(Math.PI)),8,Y,14,"plaster");
 /* the two nymphaea: open courts with an oval fountain, seen through the windows of the hall */
 for(const s of[-1,1]){const nz=s*(15.5+12.5);K.room(F,"plaster",cX,nz,30,22,Y,7,1,[],0);plane(F,"sectile",cX,Y+.03,nz,28,20,4);
  const ov=new THREE.CylinderGeometry(1,1,.7,28,1,true);ov.translate(0,.35,0);put(ov,"marbleS",mul(F,M(cX,Y,nz),SC(10,1,6)));
  const ow=new THREE.CircleGeometry(1,28);ow.rotateX(-Math.PI/2);put(ow,"water",mul(F,M(cX,Y+.45,nz),SC(10,1,6)));
  box(F,"marble",cX,Y,nz,4,1.4,2.4);put(FIG.recl,"marbleS",mul(F,M(cX,Y+1.4,nz),SC(1.3,1.3,1.3)));
  for(let i=0;i<5;i++)for(const t of[-1,1])box(F,"marble",cX-12+i*6,Y+2.6,nz+t*8.6,1.6,3,.5)}
 /* garden terrace at the south end, a portico looking out over the Circus valley */
 const tX=L/2-6;for(let i=0;i<=14;i++)column(F,tX+3,Y,-W/2+3+i*(W-6)/14,8,"ion");box(F,"marbleS",tX+3,Y+8,0,1.2,1.2,W-4);
 slope(mul(F,M(tX,0,0),RY(Math.PI/2)),W-4,3.6,Y+9.2,-3.8,Y+11.2,false,true);plane(F,"sectile",tX,Y+.03,0,9,W-2,4);
 box(F,"plaster",tX-4,Y,-W/4-3,.8,11.2,W/2-8);box(F,"plaster",tX-4,Y,W/4+3,.8,11.2,W/2-8);box(F,"plaster",tX-4,Y+6,0,.8,5.2,10);
 /* tree exclusion */
 b._busy=true};

/* ---------- Domus Augustana: the private wing. Upper peristyle with a pool and an island temple,
   lower peristyle 10 m down with the fountain of four peltae, and the curved facade over the Circus ---------- */
B.augustana=function(b){const L=b.L,W=b.W,yU=b.floor,yL=b.lower;const F=frame(b.cx,b.cz,b.ang,0);
 levelRect(b.cx,b.cz,b.ang,L+8,W+8,yL-.2,0,true);
 /* the two levels: upper terrace (-x part) and the lower court */
 const uEnd=-L/2+120;/* x where the upper terrace ends */
 {const [lo]=groundUnder({cx:b.cx,cz:b.cz,ang:b.ang},L,W);
  const c=new THREE.Vector3((uEnd+(-L/2))/2,0,0).applyMatrix4(F);levelRect(c.x,c.z,b.ang,uEnd+L/2,W,yU-.2,0,true);
  box(F,"brick",(-L/2+uEnd)/2,lo-1,0,uEnd+L/2,yU-lo+1,W);
  box(F,"brick",(uEnd+L/2-36)/2,lo-1,0,L/2-36-uEnd,yL-lo+1,W)}
 /* upper peristyle ~ 70 by 64 m filled by a pool; a little temple on the island, reached by a bridge */
 const uX=-L/2+40;peristyle(F,uX,0,74,W-4,yU,6.5,"ion",5.5,{court:"sectile",doors:[{s:"x+",o:0,w:5,h:4},{s:"x-",o:0,w:5,h:4}]});
 basin(F,uX,0,56,W-22,yU,1.6);
 {const iX=uX;box(F,"marble",iX,yU-1,0,14,1.6,10);for(let i=0;i<4;i++)column(F,iX-4.5,yU+.6,-3.6+i*2.4,5.5,"ion");
  K.room(F,"marbleS",iX+1.5,0,7,6,yU+.6,5.5,.5,[{s:"x-",o:0,w:1.8,h:3.2}],0);box(F,"marbleS",iX,yU+6.1,0,10,.6,7.6);K.gable(F,"tile",iX,yU+6.7,0,10.4,8,1.7,"marble");
  box(F,"marble",iX-14,yU-1,0,14,1.6,3);box(F,"bronze",iX-14,yU+.6,1.4,14,.8,.1);box(F,"bronze",iX-14,yU+.6,-1.4,14,.8,.1)}
 /* the private rooms between the courts, two storeys */
 const rX=uX+37+12;for(const z of[-W/2+11,0,W/2-11])hall(F,rX,z,22,W/3-1,yU,13,{doors:[{s:"x-",o:0,w:3,h:4},{s:"x+",o:0,w:3,h:4}]});
 /* retaining wall where the ground drops to the lower court */
 const dX=uEnd;box(F,"brick",dX,yL,0,2,yU-yL+1,W);for(let i=0;i<6;i++)box(F,"dark",dX+1.05,yL+.5,-W/2+6+i*(W-12)/5,.1,3.2,2);
 /* lower peristyle, 36 by 36 m, the fountain of four peltae in the middle; two storey rooms around */
 const lX=dX+24;const P=peristyle(F,lX,0,40,40,yL,7,"cor",5,{court:"none",doors:[{s:"x+",o:0,w:6,h:5}]});
 {plane(F,"sectile",lX,yL+.02,0,P.iL,P.iW,4);const sh=new THREE.Shape();const r=5.2;sh.absarc(0,0,r,0,Math.PI*2,false);
  for(let k=0;k<4;k++){const hole=new THREE.Path();const a=k*Math.PI/2;const cx=Math.cos(a)*2.6,cz=Math.sin(a)*2.6;hole.absarc(cx,cz,1.5,0,Math.PI*2,true);sh.holes.push(hole)}
  const g=new THREE.ExtrudeGeometry(sh,{depth:.9,bevelEnabled:false,curveSegments:24});g.rotateX(-Math.PI/2);put(g,"marbleS",mul(F,M(lX,yL-.4,0)));
  basin(F,lX,0,26,26,yL,1.2)}
 for(const s of[-1,1])hall(F,lX,s*(20+W/4-10),40,W/2-20,yL,yU-yL+6,{roof:"flat",doors:[{s:s>0?"z-":"z+",o:0,w:4,h:5}]});
 /* the curved facade to the Circus: a concave hemicycle of two storeys, columns in front */
 {const eX=L/2,R=26,cX0=eX+4;const yE=b.front;const [lo2]=groundUnder({cx:new THREE.Vector3(eX-10,0,0).applyMatrix4(F).x,cz:new THREE.Vector3(eX-10,0,0).applyMatrix4(F).z,ang:b.ang},20,W);
  const hE=cX0-R-1.5,hS=lX+20;box(F,"brick",(hS+hE)/2,Math.min(lo2,yE)-1,0,hE-hS,yE-Math.min(lo2,yE)+1,W);hall(F,(hS+hE)/2,0,hE-hS,W,yE,yL+12-yE,{roof:"flat"});
  const n=13;for(let i=0;i<=n;i++){const a=Math.PI/2+i*Math.PI/n;const px=cX0+Math.cos(a)*R,pz=Math.sin(a)*R;if(px>eX)continue;
   column(F,px,yE,pz,9,"cor");column(F,px,yE+10.2,pz,7.5,"ion")}
  const ring=(r,y,h,mat)=>{const g=new THREE.CylinderGeometry(r,r,h,32,1,true,Math.PI,Math.PI);g.translate(0,h/2,0);put(g,mat,mul(F,M(cX0,y,0)));const gi=flipIn(g.clone(),1.5*Math.PI);put(gi,mat==="plaster"?"fresco":mat,mul(F,M(cX0,y,0)))};
  ring(R+4,yE,19,"plaster");ring(R-.2,yE+9,1.2,"marbleS");ring(R-.2,yE+17.7,1.1,"marbleS");
  const g=new THREE.RingGeometry(R-1,R+4.4,32,1,Math.PI/2,Math.PI);g.rotateX(-Math.PI/2);put(g,"tile",mul(F,M(cX0,yE+19,0)));
  const fl=new THREE.CircleGeometry(R+4,32,Math.PI/2,Math.PI);fl.rotateX(-Math.PI/2);put(fl,"sectile",mul(F,M(cX0,yE+.05,0)));
  /* the wings either side of the hemicycle */
  for(const s of[-1,1])hall(F,eX-10,s*(R+4+(W/2-R-4)/2),20,W/2-R-4,yE,19,{roof:"flat"});
  /* terrace in front, steps down to the valley */
  const [lo3]=groundUnder({cx:new THREE.Vector3(eX+8,0,0).applyMatrix4(F).x,cz:new THREE.Vector3(eX+8,0,0).applyMatrix4(F).z,ang:b.ang},16,W);
  if(yE-lo3>.5)box(F,"travertine",eX+6,lo3-1,0,12,yE-lo3+1,W)}
 b._busy=true};

/* ---------- the Palatine stadium (hippodromus): a sunken garden 160 by 48 m, a two storey portico,
   the imperial box on the east side, fountains at both ends ---------- */
B.hippodromus=function(b){const L=b.L,W=b.W,y0=b.floor;const F=frame(b.cx,b.cz,b.ang,0);
 const aL=L-12,aW=W-16;levelRect(b.cx,b.cz,b.ang,L,W,y0-.1,0,true);
 const [lo]=groundUnder(b,L,W);box(F,"brick",0,lo-1,0,L,y0-lo+1,W);
 const top=b.top;/* level of the palace above */
 /* outer enclosure walls up to the palace level */
 for(const s of[-1,1]){box(F,"brick",0,y0,s*(W/2-.9),L,top-y0+1,1.8)}box(F,"brick",-L/2+.9,y0,0,1.8,top-y0+1,W-3.6);
 /* ground storey: arcaded portico on brick piers with engaged half columns, facing the garden */
 const fh=7.5,d=1.6;
 const sx0=-L/2+6,sx1=aL/2-aW/2,sL=sx1-sx0,sC=(sx0+sx1)/2;
 for(const s of[-1,1]){const Fs=mul(F,M(sC,0,s*aW/2),RY(s>0?Math.PI:0));arcadeRow(Fs,sL,y0,fh,4.6,d,.42,{mat:"plaster",mat2:"marbleS"})}
 arcadeRow(mul(F,M(sx0,0,0),RY(Math.PI/2)),aW,y0,fh,4.6,d,.42,{mat:"plaster",mat2:"marbleS"});
 /* portico roofs and the upper colonnade on top */
 for(const s of[-1,1]){slope(mul(F,M(sC,0,0)),sL,s*(aW/2+.6),y0+fh+.3,s*(W/2-1.8),y0+fh+1.8,false,false);for(let i=0;i<=24;i++)column(F,sx0+i*sL/24,top,s*(W/2-3),5.5,"ion");
  box(F,"marbleS",sC,top+5.5,s*(W/2-3),sL,.8,.9)}
 /* the curved south end */
 {const R=aW/2,cX=sx1;for(let i=0;i<=12;i++){const a=-Math.PI/2+i*Math.PI/12;column(F,cX+Math.cos(a)*R,y0,Math.sin(a)*R,6.5,"cor")}
  const g=new THREE.CylinderGeometry(R+4,R+4,top-y0+1,24,1,true,0,Math.PI);g.translate(0,(top-y0+1)/2,0);put(g,"brick",mul(F,M(cX,y0,0)));
  const fl=new THREE.CircleGeometry(R,24,-Math.PI/2,Math.PI);fl.rotateX(-Math.PI/2);put(fl,"path",mul(F,M(cX,y0+.02,0)));
  /* semicircular fountain at the curved end */
  const fc=new THREE.CylinderGeometry(6,6,.6,20,1,true,0,Math.PI);fc.translate(0,.3,0);put(fc,"marbleS",mul(F,M(cX,y0,0)));
  const fw=new THREE.CircleGeometry(6,20,-Math.PI/2,Math.PI);fw.rotateX(-Math.PI/2);put(fw,"water",mul(F,M(cX,y0+.4,0)))}
 /* the garden: gravel walk round, flower beds and hedges, two semicircular basins on the axis */
 plane(F,"path",sC,y0+.02,0,sL,aW,0);
 for(const k of[-1,1]){plane(F,"lawn",-6+k*30,y0+.04,0,48,aW-12,0);for(const s of[-1,1])box(F,"hedge",-6+k*30,y0,s*(aW/2-6),48,1.1,.8)}
 for(const k of[-1,1]){const fc=new THREE.CylinderGeometry(4.5,4.5,.6,18,1,true,0,Math.PI);fc.translate(0,.3,0);put(fc,"marbleS",mul(F,M(-6+k*5,y0,0),RY(k>0?0:Math.PI)))}
 box(F,"marbleS",-6,y0,0,8,.6,.6);
 /* the imperial box: a two storey exedra in the middle of the east side */
 {const ez=-(W/2-1),R=9;const g=new THREE.CylinderGeometry(R,R,top-y0+2,20,1,true,Math.PI/2,Math.PI);g.translate(0,(top-y0+2)/2,0);put(g,"plaster",mul(F,M(0,y0,ez)));const gi=flipIn(g.clone(),Math.PI);put(gi,"fresco",mul(F,M(0,y0,ez)));
  for(let i=0;i<=6;i++){const a=Math.PI+i*Math.PI/6;column(F,Math.cos(a)*R*.85,y0+fh+1.2,ez-Math.sin(a)*R*.85,6,"cor")}
  box(F,"marble",0,y0,ez+R*.4,2*R,fh+1.2,R*.9);const d2=new THREE.SphereGeometry(R,20,6,Math.PI,Math.PI,0,Math.PI/2);d2.scale(1,.45,1);put(d2,"tile",mul(F,M(0,top+2,ez)))}
 b._busy=true};

/* ---------- Domus Tiberiana: the old palace on the platform over the Forum; Domitian and Hadrian
   pushed it out on tiers of arched substructures toward the Forum (Nova Via) ---------- */
B.tiberiana=function(b){const L=b.L,W=b.W,Y=b.floor;const F=frame(b.cx,b.cz,b.ang,0);
 /* the platform: its two Forum faces are stacked arcades of brick, storey by storey down to the street */
 const pL=L,pW=W;levelRect(b.cx,b.cz,b.ang,pL,pW,Y-.2,0,true);
 const [lo]=groundUnder(b,pL,pW);box(F,"brick",0,lo-1,0,pL,Y-lo+1,pW);
 const face=(Fs,len,ax,sgn)=>{/* sample the ground along the face and build arcade storeys down to it */
  const nS=Math.max(1,Math.floor((Y-lo)/7.2));for(let k=0;k<nS;k++){const yy=Y-7.2*(k+1);const pts=[];
   arcadeRow(Fs,len,yy,7.2,5.2,1.4,.0001,{mat:"brick",mat2:"brick"})}};
 face(mul(F,M(-pL/2,0,0),RY(-Math.PI/2)),pW,0,1);face(mul(F,M(0,0,pW/2)),pL,1,1);
 /* parapet and a loggia along the Forum edge */
 box(F,"marble",0,Y,pW/2-.4,pL,1.1,.5);box(F,"marble",-pL/2+.4,Y,0,.5,1.1,pW);
 for(let i=0;i<=26;i++)column(F,-pL/2+30+i*(pL-40)/26,Y,pW/2-6,7,"ion");box(F,"marbleS",-pL/2+30+(pL-40)/2,Y+7,pW/2-6,pL-40,.9,1);
 slope(mul(F,M(-pL/2+30+(pL-40)/2,0,0)),pL-40,pW/2-5.4,Y+7.9,pW/2-14,Y+10,false,true);
 hall(F,-pL/2+30+(pL-40)/2,pW/2-20,pL-40,12,Y,10,{roof:"flat",doors:[{s:"z+",o:0,w:4,h:5},{s:"z+",o:-40,w:4,h:5},{s:"z+",o:40,w:4,h:5}]});
 /* the great garden peristyle with the fish pond in the middle (excavated) */
 const gX=0,gZ=-pW/2+38;peristyle(F,gX,gZ,90,56,Y,6.5,"ion",5,{court:"lawn",doors:[{s:"z+",o:0,w:5,h:4}]});
 basin(F,gX,gZ,30,10,Y,1.4);
 for(const s of[-1,1])box(F,"hedge",gX,Y,gZ+s*12,70,1,.8);
 /* residential blocks at both ends */
 hall(F,-pL/2+22,gZ,30,50,Y,14,{doors:[{s:"x+",o:0,w:4,h:5}]});hall(F,pL/2-22,gZ,30,50,Y,14,{doors:[{s:"x-",o:0,w:4,h:5}]});
 hall(F,pL/2-22,pW/2-20,30,14,Y,12,{roof:"flat"});
 b._busy=true};

for(const e of[
 {id:"dom_flavia",type:"flavia",ko:"도무스 플라비아 (황궁 공식 구역)",la:"Domus Flavia",cx:248,cz:334,ang:134.5,L:152,W:100,floor:49,cert:{pos:"rec",size:"rec",look:"est"},note:"도미티아누스 궁전(서기 92년 완공)의 공식 구역. 알현실(아울라 레기아), 바실리카, 라라리움, 팔각 미로 분수의 열주 정원, 대연회장(케나티오 요비스)과 양쪽 님파에움. 평면은 발굴 기록, 높이와 지붕은 추정"},
 {id:"dom_augustana",type:"augustana",ko:"도무스 아우구스타나 (황제 거처)",la:"Domus Augustana",cx:288,cz:419,ang:134.2,L:225,W:74,floor:48.8,lower:41.6,front:36,cert:{pos:"rec",size:"rec",look:"est"},note:"황제의 사적 거처. 위층 열주 정원의 연못과 섬 신전, 10 m 아래 아래층 열주 정원의 펠타 분수, 키르쿠스 쪽 반원형 정면. 평면은 발굴 기록, 정면 모습은 추정"},
 {id:"hippodromus",type:"hippodromus",ko:"팔라티노 경기장 (히포드로무스)",la:"Hippodromus Palatii",cx:327,cz:477,ang:131.4,L:164,W:64,floor:40,top:48.5,cert:{pos:"rec",size:"rec",look:"est"},note:"궁전에 딸린 160 x 48 m의 정원 경기장. 2층 회랑, 동쪽 가운데 황제석, 양 끝 분수. 정원 배치는 추정"},
 {id:"dom_tiberiana",type:"tiberiana",ko:"도무스 티베리아나 (옛 황궁)",la:"Domus Tiberiana",cx:226,cz:151,ang:130.4,L:190,W:110,floor:51.5,cert:{pos:"rec",size:"rec",look:"est"},note:"티베리우스가 짓고 도미티아누스와 하드리아누스가 포룸 쪽으로 아치 기단을 덧댄 옛 궁전. 정원 연못은 발굴 기록, 건물 배치는 추정"}
])if(!K.Z.buildings.some(b=>b.id===e.id))K.Z.buildings.push(e);

/* =====================================================================================================
   The Pantheon, rebuilt under Hadrian (about AD 118 to 125): the building of this very moment.
   Rotunda 43.3 m across inside and 43.3 m to the top of the dome, oculus 8.2 m; porch of sixteen
   granite columns (shafts 11.8 m), Agrippa's inscription kept on the frieze. Dome tiles of gilded
   bronze (taken away in 663). Measurements recorded; the forecourt porticoes are a guess.
   ===================================================================================================== */
const COFFER=(()=>{const S=256;return surface(S,[1,1],(xc,xh,S_,R)=>{
  xc.fillStyle="#e9e2d2";xc.fillRect(0,0,S,S);xh.fillStyle="#d0d0d0";xh.fillRect(0,0,S,S);
  /* four stepped frames sinking into the coffer, a gilt bronze rosette in the middle */
  const steps=[[14,"#e2dac8",170],[34,"#d6cdb8",130],[52,"#cbc1aa",95],[70,"#c2b79e",60]];
  for(const [m,c,h] of steps){xc.fillStyle=c;xc.fillRect(m,m*0.9,S-2*m,S-2*m*0.9-6);xh.fillStyle=`rgb(${h},${h},${h})`;xh.fillRect(m,m*0.9,S-2*m,S-2*m*0.9-6)}
  const g=xc.createRadialGradient(S/2,S/2,2,S/2,S/2,22);g.addColorStop(0,"#f6dc8a");g.addColorStop(1,"#a8812e");xc.fillStyle=g;xc.beginPath();xc.arc(S/2,S/2,20,0,TAU);xc.fill();
  xh.fillStyle="#8a8a8a";xh.beginPath();xh.arc(S/2,S/2,20,0,TAU);xh.fill();speck(xc,S,R,900,.05,"255,255,255","90,80,60",2)},1.2,41)})();
MAT.coffers=new THREE.MeshStandardMaterial({map:COFFER.map,normalMap:COFFER.nmap,normalScale:new THREE.Vector2(1.2,1.2),roughness:.75,side:THREE.FrontSide});
MAT.giltDome=new THREE.MeshStandardMaterial({color:0xc9a55a,roughness:.38,metalness:.75,envMapIntensity:.6});
MAT.porphyry=new THREE.MeshStandardMaterial({color:0x6e2c2e,roughness:.35});
MAT.granite2=new THREE.MeshStandardMaterial({color:0x8a8885,roughness:.45});
MAT.stucco=new THREE.MeshStandardMaterial({color:0xe6dfd0,roughness:.85});
MAT.giallo=new THREE.MeshStandardMaterial({color:0xd8b66a,roughness:.35});
/* a ring band (inner or outer face) of a cylinder between two angles */
function band(F,mat,r,y,h,a0,a1,inner,seg){const g=new THREE.CylinderGeometry(r,r,h,seg||Math.max(4,Math.round((a1-a0)/TAU*96)),1,true,a0,a1-a0);g.translate(0,y+h/2,0);if(inner)flipIn(g,(a0+a1)/2);put(g,mat,F)}
/* cylinder angle a (three.js: x = r sin a, z = r cos a); the entrance axis is -x of the building frame */
const AX=a=>new THREE.Vector3(Math.sin(a),0,Math.cos(a));
B.pantheon=function(b){const L=b.L,W=b.W;const F0=frame(b.cx,b.cz,b.ang,0);
 /* ground: the Hadrianic paving lay about 1.3 m below the porch floor */
 const yG=Math.min(heightAt(b.cx,b.cz),b.ground||99);levelRect(b.cx,b.cz,b.ang,L+90,W+30,yG,8,false);
 const Y=yG+1.3;const uR=L/2-28;/* rotunda centre on the axis */
 const FR=mul(F0,M(uR,0,0));const Ri=21.65,Ro=28,eA=-Math.PI/2;/* angle of the entrance (toward -x) */
 /* the floor: one drum of masonry under the rotunda, the porch platform */
 {const g=new THREE.CylinderGeometry(Ro+.6,Ro+.6,1.3+3,48);g.translate(0,yG-3+(1.3+3)/2,0);put(g,"travertine",FR)}
 {const g=new THREE.CircleGeometry(Ri,64);g.rotateX(-Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*Ri*2/4.4,uv.getY(i)*Ri*2/4.4);put(g,"sectile",mul(FR,M(0,Y+.02,0)),true)}
 /* --- inside: eight recesses on the axes (entrance, apse opposite, three each side), columns of giallo antico --- */
 const rw=.205;/* half width of a recess in radians (8.9 m) */
 for(let k=0;k<8;k++){const a=eA+k*Math.PI/4;const a0=a+rw,a1=a+Math.PI/4-rw;
  /* wall piers between the recesses, faced with marble, an aedicula on each */
  band(FR,"marbleS",Ri,Y,12.4,a0,a1,true);band(FR,"plaster",Ro,Y,1,a0,a1,false);
  const am=(a0+a1)/2,p=AX(am).multiplyScalar(Ri-.9);box(FR,"marble",p.x,Y,p.z,1.6,1.4,1.6);
  for(const s of[-1,1]){const q=AX(am+s*.06).multiplyScalar(Ri-1.2);column(FR,q.x,Y+1.4,q.z,4.6,"cor")}
  {const q=AX(am).multiplyScalar(Ri-1.2);const Fa=mul(FR,M(q.x,0,q.z),RY(am+Math.PI));box(Fa,"marbleS",0,Y+6,0,3.4,.5,.9);box(Fa,"marbleS",0,Y+6.5,0,2.4,.4,.7);box(Fa,"porphyry",0,Y+1.4,-.4,1.8,4.2,.1)}
  /* the recess */
  const c=AX(a);if(k===0){/* entrance passage, the bronze doors stand open */
   continue}
  const semi=k===2||k===6||k===4;const dep=k===4?5.4:4.6;
  if(semi){const g=new THREE.CylinderGeometry(4.45,4.45,12.4,20,1,true,a-Math.PI/2,Math.PI);flipIn(g,a);g.translate(0,Y+6.2,0);put(g,k===4?"marbleS":"fresco",mul(FR,M(c.x*Ri,0,c.z*Ri)));const t=new THREE.CircleGeometry(4.45,20,0,Math.PI);t.rotateX(Math.PI/2);t.rotateY(a);put(t,"coffer",mul(FR,M(c.x*Ri,Y+12.4,c.z*Ri)))}
  else{const Fr=mul(FR,M(c.x*(Ri+dep/2),0,c.z*(Ri+dep/2)),RY(a));box(Fr,"marbleS",0,Y,dep/2,8.9,12.4,.3);for(const s of[-1,1])box(Fr,"marbleS",s*4.45,Y,0,.3,12.4,dep);box(Fr,"marbleS",0,Y+12.4,0,8.9,.6,dep)}
  if(k!==4)for(const s of[-1,1]){const q=AX(a).multiplyScalar(Ri+.2).add(AX(a+Math.PI/2).multiplyScalar(s*2.3));column(FR,q.x,Y,q.z,10.6,"cor")}
  /* statue of a god in each recess */
  {const q=AX(a).multiplyScalar(Ri+dep-1.4);put(FIG.stand,k===4?"bronze":"marbleS",mul(FR,M(q.x,Y+1.2,q.z),RY(a+Math.PI/2),SC(2.2,2.2,2.2)));box(FR,"marble",q.x,Y,q.z,2,1.2,2)}}
 /* entablature ring, the attic with its porphyry panels and pilasters, cornice at the springing */
 band(FR,"marbleS",Ri,Y+12.4,1.8,0,TAU,true,96);band(FR,"marble",Ri-.25,Y+14.2,.6,0,TAU,true,96);
 band(FR,"plaster",Ri,Y+14.8,6.85,0,TAU,true,96);
 for(let k=0;k<16;k++){const a=k*TAU/16+TAU/32;const q=AX(a).multiplyScalar(Ri-.06);const Fa=mul(FR,M(q.x,0,q.z),RY(a+Math.PI));box(Fa,"porphyry",0,Y+16.2,0,3.4,3.6,.08);
  for(const s of[-1,1])box(Fa,"giallo",s*2.4,Y+14.9,0,.5,6.5,.1)}
 band(FR,"marble",Ri-.3,Y+Ri-.5,.6,0,TAU,true,96);
 /* --- the dome: five rings of 28 coffers, a smooth zone, the oculus --- */
 {const t0=Math.asin(4.1/Ri),tC=Math.PI/2-.95;/* polar angles: oculus rim and top of the coffers */
  const g=new THREE.SphereGeometry(Ri,112,30,0,TAU,tC,Math.PI/2-tC);const uv=g.attributes.uv;const pos=g.attributes.position;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*28,uv.getY(i)*5);
  flipIn(g,0);put(g,"coffers",mul(FR,M(0,Y+Ri,0)),true);
  const g2=new THREE.SphereGeometry(Ri,96,10,0,TAU,t0,tC-t0);flipIn(g2,0);put(g2,"stucco",mul(FR,M(0,Y+Ri,0)));
  /* outside: the gilded bronze dome above the step rings, the oculus rim in bronze */
  const Rd=Ri+1.6;const g3=new THREE.SphereGeometry(Rd,96,16,0,TAU,Math.asin(4.6/Rd),Math.PI/2-.45-Math.asin(4.6/Rd));put(g3,"giltDome",mul(FR,M(0,Y+Ri,0)));
  const rim=new THREE.TorusGeometry(4.5,.5,8,40);rim.rotateX(Math.PI/2);put(rim,"bronze",mul(FR,M(0,Y+Ri+Math.sqrt(Rd*Rd-4.5*4.5)-.2,0)))}
 /* --- outside of the drum: three storeys marked by cornices, then the seven step rings --- */
 {const gap=.24;/* the porch block covers the drum around the entrance */
  band(FR,"plaster",Ro,Y-1.3,30.5,eA+gap,eA+TAU-gap,false);
  for(const [yy,hh] of[[Y+10.2,1],[Y+21.6,.9],[Y+29.2,1.2]])band(FR,"marbleS",Ro+.35,yy,hh,eA+gap,eA+TAU-gap,false);
  /* the drum's flat top from the outer wall in to the dome, under the step rings */
  const top=new THREE.RingGeometry(Ri+1.2,Ro+.4,64,1);top.rotateX(-Math.PI/2);put(top,"tile",mul(FR,M(0,Y+29.2,0)));
  for(let k=0;k<6;k++){const r=Ro-1-k*.85;const yy=Y+29.2+k*1.05;band(FR,"plaster",r,yy,1.05,0,TAU,false,64);const t=new THREE.RingGeometry(k===5?18.4:r-.85,r,64,1);t.rotateX(-Math.PI/2);put(t,"plaster",mul(FR,M(0,yy+1.05,0)))}}
 /* --- the intermediate block and the porch --- */
 const bx0=uR-Ro-3.6,bx1=uR-Ri+.2;/* block from in front of the drum to the inner face of the rotunda */
 const pD=15.6,px1=bx0,px0=px1-pD;/* porch depth (front columns to the block) */
 const hw=17.2;/* half width of the block and porch */
 /* the block: two masses either side of the passage, the lintel over the 7.5 m door, its own pediment higher up */
 for(const s of[-1,1])box(F0,"marble",(bx0+bx1)/2,Y,s*(3.75+(hw-3.75)/2),bx1-bx0,30,hw-3.75);
 box(F0,"marble",(bx0+bx1)/2,Y+12.2,0,bx1-bx0,30-12.2,7.5);
 box(F0,"marbleS",bx0-.3,Y+30,0,.8,1.4,2*hw+.6);K.gable(F0,"tile",(bx0+bx1)/2,Y+31.4,0,bx1-bx0+.6,2*hw+1,4.4,"marble");
 /* the bronze doors, standing open against the jambs, and the bronze grille over them */
 for(const s of[-1,1])box(F0,"bronze",bx0+1.9,Y,s*3.5,3.6,12,.25);box(F0,"bronze",bx0+.15,Y+12.2,0,.15,2.2,7.2);
 /* the porch floor */
 box(F0,"marble",(px0+px1)/2-.5,yG-.2,0,pD+1,1.5,2*hw);plane(F0,"sectile",(px0+px1)/2,Y+.02,0,pD,2*hw-.6,2.4);
 for(let k=0;k<5;k++)box(F0,"marble",px0-1-.4*k-.2,yG-.2,0,.4,1.5-.3*(k+1)+.2,2*hw+4);
 /* sixteen columns: eight across the front in grey granite, two rows of four behind making three aisles */
 const zs=[];for(let i=0;i<8;i++)zs.push(-hw+1.6+i*(2*hw-3.2)/7);
 for(const z of zs)column(F0,px0+1.4,Y,z,14.15,"cor");
 for(const r of[1,2])for(const i of[0,2,5,7])column(F0,px0+1.4+r*4.6,Y,zs[i],14.15,"cor");
 /* the side aisles end in apses for the statues of Augustus and Agrippa (recorded by Dio) */
 for(const s of[-1,1]){const z=s*(zs[6]+zs[7])/2;put(FIG.stand,"bronze",mul(F0,M(px1-1.2,Y+1.4,z),RY(-Math.PI/2),SC(2,2,2)));box(F0,"marble",px1-1.2,Y,z,2,1.4,2);
  const g=new THREE.CylinderGeometry(2.4,2.4,9,14,1,true,0,Math.PI);flipIn(g,Math.PI/2);g.translate(0,Y+4.5,0);put(g,"marbleS",mul(F0,M(px1,0,z)))}
 /* entablature, frieze with the inscription, the pediment with the bronze wreath and eagle (fixing holes survive) */
 const eY=Y+14.15;box(F0,"marbleS",(px0+px1)/2+.7,eY,0,pD+1.4,1.4,2*hw+.4);box(F0,"marble",(px0+px1)/2+.7,eY+1.4,0,pD+1.4,1.25,2*hw+.4);
 box(F0,"marbleS",(px0+px1)/2+.7,eY+2.65,0,pD+2.2,.9,2*hw+1.2);
 {MAT.inscr_pantheon=inscriptionMat(["M·AGRIPPA·L·F·COS·TERTIVM·FECIT"],30,1.1);const g=new THREE.PlaneGeometry(26,1);put(g,"inscr_pantheon",mul(F0,M(px0+.68,eY+1.95,0),RY(-Math.PI/2)),true)}
 const pR=7.3;K.gable(F0,"tile",(px0+px1)/2+.7,eY+3.55,0,pD+2.4,2*hw+1.4,pR,"marble");
 {const w=new THREE.TorusGeometry(2.1,.28,8,28);put(w,"bronze",mul(F0,M(px0-.05,eY+3.55+pR*.42,0),RY(Math.PI/2)));put(FIG.stand,"bronze",mul(F0,M(px0-.1,eY+3.7,0),RY(-Math.PI/2),SC(1.1,.9,.6)))}
 /* --- forecourt: a paved square with porticoes either side (the Hadrianic square, layout guessed) --- */
 const fL=90,fx=px0-6-fL/2;plane(F0,"travertine",fx,yG+.03,0,fL,62,0);
 for(const s of[-1,1]){const z=s*31;for(let i=0;i<=18;i++)column(F0,fx-fL/2+i*fL/18,yG,z-s*0,7.5,"cor");box(F0,"marbleS",fx,yG+7.5,z,fL+1,1,1);
  box(F0,"plaster",fx,yG,s*37,fL,9.6,.8);slope(mul(F0,M(fx,0,0)),fL,z,yG+8.5,s*37,yG+9.6+.6,false,true)}
 b._busy=true};
NOTREE.pantheon=1;
if(!K.Z.buildings.some(b=>b.id==="pantheon"))K.Z.buildings.push({id:"pantheon",type:"pantheon",ko:"판테온 (만신전)",la:"Pantheon",cx:-560,cz:-759,ang:86.1,L:83,W:58,
 cert:{pos:"rec",size:"rec",look:"rec"},note:"하드리아누스가 서기 118~125년에 다시 지은 바로 그 건물. 안지름과 높이 43.3 m, 오쿨루스 8.2 m, 28개씩 5단 격자 천장, 화강암 기둥 16개, 프리즈의 아그리파 비문. 돔의 금도금 청동 기와는 기록(663년에 벗겨 감). 앞 광장 회랑은 추정"});

/* =====================================================================================================
   Baths of Caracalla (Thermae Antoninianae, opened AD 216: later than Hadrian, built here on purpose so the
   city shows its great baths). Enclosure and bath block after the surviving plan: natatio, frigidarium,
   tepidarium, the domed caldarium on the south west, two palaestrae, the side exedrae, the stadium seating
   over the cisterns with the two libraries. Heights and roofs are reconstructions.
   ===================================================================================================== */
const THERMWIN=(()=>{const sh=new THREE.Shape();sh.moveTo(-1,0);sh.lineTo(1,0);sh.absarc(0,0,1,0,Math.PI,false);sh.lineTo(-1,0);const g=new THREE.ShapeGeometry(sh,16);return g})();
/* a 'thermal' window: a half round opening split by two mullions, drawn on a wall face (frame z outward) */
function thermWin(Fw,x,y,r){put(THERMWIN,"dark",mul(Fw,M(x,y,.06),SC(r,r,1)));for(const s of[-1,1])box(Fw,"brick",x+s*r/3,y,.1,.5,r*.95,.25)}
B.thermae=function(b){const L=b.L,W=b.W;const F=frame(b.cx,b.cz,b.ang,0);
 const y0=b.floor;levelRect(b.cx,b.cz,b.ang,L-30,W,y0-.1,14,false);const Y=y0;
 const [lo]=groundUnder(b,L,W);box(F,"brick",0,Math.min(lo,Y-3)-1,0,L-60,Y-Math.min(lo,Y-3)+1,W);
 /* garden over the whole precinct, gravel walks */
 plane(F,"lawn",0,Y+.02,0,L-62,W-4,0);for(const z of[-95,95])plane(F,"path",0,Y+.04,z,L-70,6,0);for(const x of[-150,150])plane(F,"path",x,Y+.04,0,6,W-20,0);
 /* --- enclosure: shops behind an arcade on the street front (north east), plain wall elsewhere --- */
 const hu=L/2-38,hv=W/2-1;/* half sizes of the straight enclosure */
 {const Fs=mul(F,M(0,0,-hv),RY(Math.PI));arcadeRow(Fs,2*hu,Y,8,5.4,1.6,.0001,{mat:"brick",mat2:"brick"});box(F,"brick",0,Y,-hv+4,2*hu,8.6,.8);box(F,"dark",0,Y,-hv+3.55,2*hu,6.4,.1);box(F,"brick",0,Y+8.6,-hv+1.9,2*hu,.6,5);box(F,"marbleS",0,Y+9.2,-hv-.1,2*hu,.5,.9)}
 box(F,"brick",0,Y,hv,2*hu,10,1.6);for(const s of[-1,1])box(F,"brick",s*hu,Y,-hv/2-20,1.6,10,hv-40),box(F,"brick",s*hu,Y,hv/2+20,1.6,10,hv-40);
 /* the side exedrae: half round halls bulging out at both ends, a colonnade across the opening */
 for(const s of[-1,1]){const R=37;const g=new THREE.CylinderGeometry(R,R,16,28,1,true,s>0?0:Math.PI,Math.PI);g.translate(0,Y+8,0);put(g,"brick",mul(F,M(s*hu,0,0)));
  const gi=flipIn(new THREE.CylinderGeometry(R-.8,R-.8,16,28,1,true,s>0?0:Math.PI,Math.PI),s>0?Math.PI/2:1.5*Math.PI);gi.translate(0,Y+8,0);put(gi,"plaster",mul(F,M(s*hu,0,0)));
  for(let i=0;i<=10;i++)column(F,s*hu,Y,-R+1+i*(2*R-2)/10,10,"cor");box(F,"marbleS",s*hu,Y+10,0,1.2,1.2,2*R);
  const r=new THREE.RingGeometry(0,R+.4,28,1,s>0?-Math.PI/2:Math.PI/2,Math.PI);r.rotateX(-Math.PI/2);put(r,"tile",mul(F,M(s*hu,Y+16,0)))}
 /* --- the south west side: stadium seating over the cisterns, the two libraries --- */
 for(let k=0;k<12;k++)box(F,"travertine",0,Y,hv-6-k*.7,150,.45*(k+1),.7);
 for(const s of[-1,1]){hall(F,s*112,hv-16,38,24,Y,18,{mat:"brick",doors:[{s:"z-",o:0,w:5,h:7}],roof:"flat"});const Fa=mul(F,M(s*112,0,hv-28.2));for(let i=0;i<6;i++)column(Fa,-12.5+i*5,Y,-1.2,9,"cor")}
 /* --- the bath block, 214 by 110 m, set toward the street side --- */
 const BV=-22;const FB=mul(F,M(0,0,BV));const BY=Y+1.2;
 box(FB,"travertine",0,Y,0,216,1.2,112);
 /* frigidarium: 58 by 24 m, three cross vaults on eight granite columns, about 38 m high */
 {const fh=34;K.room(FB,"brick",0,0,58,25,BY,fh,2.4,[{s:"z-",o:0,w:10,h:12},{s:"z+",o:0,w:8,h:10},{s:"x-",o:0,w:6,h:9},{s:"x+",o:0,w:6,h:9}],0);
  for(const s of[-1,1]){const Fw=mul(FB,M(0,0,s*12.5),RY(s>0?0:Math.PI));for(const x of[-17.7,0,17.7])thermWin(Fw,x,BY+fh-8.87,8);for(const x of[-17.7,0,17.7])thermWin(mul(Fw,M(0,0,-2.45),RY(Math.PI)),x,BY+fh-8.87,8)}
  const spr=fh-8.87;/* the vault springs here: three cross bays, 17.7 m each, over the 20.2 m wide hall */
  for(const s of[-1,1])for(const x of[-8.87,8.87]){column(FB,x,BY,s*8.6,18,"cor");box(FB,"marbleS",x,BY+18,s*8.9,2.6,1.3,2.4);box(FB,"stucco",x,BY+19.3,s*9.4,2,spr-19.3,1.4)}
  /* wall linings: marble dado, stucco above, leaving the doors open */
  for(const s of[-1,1]){for(const [a0,a1] of[[-26.6,-5.3],[5.3,26.6]]){box(FB,"giallo",(a0+a1)/2,BY,s*10.03,a1-a0,5,.12);box(FB,"stucco",(a0+a1)/2,BY+5,s*10.03,a1-a0,spr-5,.12)}
   box(FB,"stucco",0,BY+12.5,s*10.03,10.6,spr-12.5,.12);
   for(const [a0,a1] of[[-10.1,-3.2],[3.2,10.1]]){box(FB,"giallo",s*26.53,BY,(a0+a1)/2,.12,5,a1-a0);box(FB,"stucco",s*26.53,BY+5,(a0+a1)/2,.12,spr-5,a1-a0)}
   box(FB,"stucco",s*26.53,BY+9.5,0,.12,spr-9.5,6.4)}
  plane(FB,"sectile",0,BY+.03,0,53,20,3);
  /* the three bays vaulted as coffered barrels across the hall, so each side wall keeps its half round lunette window; the tiled roof over them */
  for(const x of[-17.7,0,17.7]){const g=flipIn(new THREE.CylinderGeometry(8.87,8.87,20.4,20,1,true,Math.PI/2,Math.PI),Math.PI);g.rotateX(Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*9,uv.getY(i)*7);put(g,"coffers",mul(FB,M(x,BY+spr,0)),true)}
  K.gable(FB,"tile",0,BY+fh,0,60,27,6,"brick");
  /* tepidarium and the natatio */
  hall(FB,0,19,22,13,BY,20,{mat:"brick",doors:[{s:"z-",o:0,w:6,h:8},{s:"z+",o:0,w:6,h:8}],roof:"flat"});
  basin(FB,0,-30,54,22,BY,1.4);
  /* the natatio screen: a three storey facade of columns and niches toward the court (recorded fragments) */
  box(FB,"brick",0,BY,-42.5,58,22,1.6);for(let st=0;st<3;st++)for(let i=0;i<11;i++){const x=-25+i*5;column(FB,x,BY+st*7.2,-41,6.2,"cor");if(i<10)put(FIG.stand,"marbleS",mul(FB,M(x+2.5,BY+st*7.2+.6,-41.5),SC(1.3,1.3,1.3)))}
  for(let st=1;st<=3;st++)box(FB,"marbleS",0,BY+st*7.2-.9,-41,56,.9,1.4)}
 /* caldarium: the great domed rotunda, 35 m across inside, two storeys of big arched windows, projecting south west */
 {const cz=26+21,R=17.5,Ro=21,h=30;const Fc=mul(FB,M(0,0,cz));
  const n=16;for(let i=0;i<n;i++){const a=i*TAU/n;const a0=a+.07,a1=a+TAU/n-.07;const pier=new THREE.CylinderGeometry(Ro,Ro,h,4,1,true,a-.07,.14);pier.translate(0,BY+h/2,0);put(pier,"brick",Fc);
   if(Math.cos(a+TAU/n/2)<-.6)continue;/* the side joining the tepidarium */
   /* window bays: sill wall, two tiers of arched windows (glazed: the glass is dark from outside) */
   band(Fc,"brick",Ro,BY,6,a0,a1,false,4);band(Fc,"dark",Ro-.3,BY+6,9,a0,a1,false,4);band(Fc,"brick",Ro,BY+15,3,a0,a1,false,4);band(Fc,"dark",Ro-.3,BY+18,8,a0,a1,false,4);band(Fc,"brick",Ro,BY+26,4,a0,a1,false,4)}
  band(Fc,"marbleS",R,BY,h,0,TAU,true,64);
  const d=new THREE.SphereGeometry(Ro+.4,48,12,0,TAU,0,Math.PI/2);d.scale(1,.62,1);put(d,"tile",mul(Fc,M(0,BY+h,0)));
  const di=flipIn(new THREE.SphereGeometry(R,48,12,0,TAU,0,Math.PI/2),0);di.scale(1,.7,1);{const uv=di.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*32,uv.getY(i)*9)}put(di,"coffers",mul(Fc,M(0,BY+h,0)),true);
  {const g=new THREE.CircleGeometry(R,48);g.rotateX(-Math.PI/2);put(g,"sectile",mul(Fc,M(0,BY+.03,0)))}
  /* the hot pools in the window bays */
  for(let i=0;i<6;i++){const a=(i-2.5)*TAU/16;const p=AX(a).multiplyScalar(R-3);basin(Fc,p.x,p.z,4,4,BY,1)}}
 /* rooms round the caldarium: the sudatoria and the heated halls, stepped back */
 for(const s of[-1,1]){hall(FB,s*36,34,26,22,BY,24,{mat:"brick",roof:"flat",doors:[{s:s>0?"x-":"x+",o:0,w:4,h:6}]});hall(FB,s*58,30,18,30,BY,20,{mat:"brick",roof:"flat"})}
 /* the changing rooms between the frigidarium and the palaestrae */
 for(const s of[-1,1])hall(FB,s*35,-18,12,50,BY,20,{mat:"brick",roof:"flat",doors:[{s:"x-",o:0,w:4,h:6},{s:"x+",o:0,w:4,h:6}]});
 /* the two palaestrae: courts with colonnades on three sides, a big half round exedra on the outer side */
 for(const s of[-1,1]){const cx=s*70;peristyle(FB,cx,-14,54,52,BY,9,"cor",6,{court:"path",wallMat:"brick",doors:[{s:s>0?"x-":"x+",o:0,w:5,h:6}]});
  hall(FB,s*102,-14,10,52,BY,22,{mat:"brick",roof:"flat"});
  const g=new THREE.CylinderGeometry(10,10,16,16,1,true,s>0?Math.PI/2:-Math.PI/2,Math.PI);g.translate(0,BY+8,0);put(g,"brick",mul(FB,M(cx,0,-40-6)))}
 /* the end halls of the block */
 for(const s of[-1,1])hall(FB,s*86,30,32,30,BY,26,{mat:"brick",roof:"flat"});
 b._busy=true};
NOTREE.thermae=1;
if(!K.Z.buildings.some(b=>b.id==="thermae_antoninianae"))K.Z.buildings.push({id:"thermae_antoninianae",type:"thermae",ko:"카라칼라 목욕장 (안토니누스 목욕장)",la:"Thermae Antoninianae",cx:732,cz:1430,ang:44.6,L:426,W:280,floor:24.5,
 cert:{pos:"rec",size:"rec",look:"est"},note:"서기 212~216년 카라칼라 황제가 지은 대목욕장. 하드리아누스 시대(130년)에는 아직 없던 건물이지만 도시의 큰 목욕장을 보여 주려고 함께 지음. 평면(나타티오, 프리기다리움, 테피다리움, 원형 칼다리움, 두 팔라이스트라, 옆 엑세드라, 도서관)은 기록, 높이와 지붕은 추정"});

/* =====================================================================================================
   Forum of Trajan (Forum Traiani), dedicated AD 112, architect Apollodorus of Damascus; the column AD 113.
   Records (Packer, The Forum of Trajan in Rome, 1997; Meneghini and the 1998 to 2008 excavations):
   piazza about 118 x 89 m paved in white marble, porticoes on the long sides raised on three steps of
   giallo antico with pavonazzetto columns and an attic of Dacian captives over every column with
   portrait shields between them; a hemicycle 45 m across behind the middle of each portico; the
   Basilica Ulpia across the north west end, 170 m with its two apses, nave 25 m with double aisles,
   grey granite columns, a roof of bronze tiles (Pausanias 5.12.6; he does not say gilt); behind it the court of the
   column between the Greek and Latin libraries; the column 100 Roman feet (29.77 m) on a 5.4 m pedestal,
   23 turns of frieze, a bronze Trajan on top. The equestrian statue in the middle of the square
   (Ammianus 16.10.15). Coins show the entrance arch with a six horse chariot.
   Guesses: the south east side (curved wall and portico, simplified straight), roof heights, the
   facade groups of the basilica, exedra roofs. The Temple of Trajan beyond is left out (place debated).
   ===================================================================================================== */
const mkS=(s,o)=>new THREE.MeshStandardMaterial(Object.assign({map:s.map,normalMap:s.nmap,normalScale:new THREE.Vector2(s.nScale,s.nScale),roughness:.6,envMapIntensity:.35},o||{}));
/* Luna marble paving: courses of 1.5 m, slabs about 3 m, 6 m texture */
MAT.bronzeS=new THREE.MeshStandardMaterial({color:0x9a7440,roughness:.42,metalness:.45,envMapIntensity:.6});
MAT.paveT=mkS(surface(512,[1/6,1/6],(xc,xh,S,R)=>{ashlar(xc,xh,S,R,4,2,R=>{const v=222+R()*18;return `rgb(${v|0},${v-6-R()*5|0},${v-16-R()*8|0})`},"rgba(110,100,85,.85)",2,"#8c8c8c");
 for(let i=0;i<14;i++)vein(xc,S,R,"#9a958d",.8+R()*1.2,.14+R()*.14);speck(xc,S,R,5000,.07,"255,255,255","90,80,70",2);
 for(let i=0;i<36;i++){const x=R()*S,y=R()*S,r=20+R()*70;const g=xc.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,"rgba(140,125,100,.12)");g.addColorStop(1,"rgba(0,0,0,0)");xc.fillStyle=g;xc.fillRect(0,0,S,S)}
 speck(xh,S,R,6000,.2,"200,200,200","60,60,60",2)},.5,31),{roughness:.72});
/* pavonazzetto (Docimium, Phrygia): white with violet breccia veins */
MAT.pavon=mkS(surface(512,[1/3,1/3],(xc,xh,S,R)=>{xc.fillStyle="#efe8df";xc.fillRect(0,0,S,S);
 for(let i=0;i<80;i++){const x=R()*S,y=R()*S,r=10+R()*46;xc.strokeStyle=`rgba(${105+R()*40|0},${55+R()*30|0},${85+R()*40|0},${.3+R()*.35})`;xc.lineWidth=1+R()*3;xc.beginPath();xc.ellipse(x,y,r,r*(.4+R()*.6),R()*TAU,0,TAU);xc.stroke()}
 for(let i=0;i<26;i++)vein(xc,S,R,"#7b4a6a",1+R()*2.5,.35+R()*.3);speck(xc,S,R,3000,.05,"255,255,255","90,60,80",1.5);speck(xh,S,R,2500,.1,"190,190,190","70,70,70",1.5)},.2,32),{roughness:.4});
/* grey granite of Mons Claudianus: salt and pepper grain */
MAT.granG=mkS(surface(256,[1/2,1/2],(xc,xh,S,R)=>{xc.fillStyle="#9a9894";xc.fillRect(0,0,S,S);speck(xc,S,R,14000,.55,"228,226,220","32,32,36",2.2);speck(xc,S,R,3000,.6,"246,246,240","18,18,20",1);
 speck(xh,S,R,5000,.1,"180,180,180","90,90,90",1.5)},.15,33),{roughness:.36});
MAT.gialloT=mkS(surface(256,[1/3,1/3],(xc,xh,S,R)=>{ashlar(xc,xh,S,R,4,2,R=>{const v=200+R()*24;return `rgb(${v+12|0},${v-26-R()*10|0},${v-110-R()*20|0})`},"rgba(120,80,30,.7)",2,"#909090");
 for(let i=0;i<20;i++)vein(xc,S,R,"#b07a35",1+R()*2,.3);speck(xc,S,R,2000,.06,"255,240,200","120,80,30",2)},.4,34),{roughness:.35});
/* the column frieze: one tile = one turn of the band (11.6 m round at the foot, 1.17 m tall); the band edge climbs one tile
   in one turn, so the texture repeated 23 times up the shaft draws a continuous helix */
MAT.frieze=(()=>{const s=surface(1024,[1,1],(xc,xh,S,R)=>{const k=S/103;/* drawing units: 88 px per metre across, the vertical stretched to fit 1.17 m */
  xc.fillStyle="#e8e0d0";xc.fillRect(0,0,S,S);xh.fillStyle="#585858";xh.fillRect(0,0,S,S);
  for(const x of[xc,xh])x.setTransform(1,0,0,k,0,0);
  const edge=(u,j)=>103*(j+1)-u*103/1024;/* canvas y of the band edge number j at u */
  /* background: rocks, river, the walls of Dacian forts, trees, done as low relief */
  const fig=(x,u,yb,kind,R2,h)=>{/* yb = foot line, h = figure height in drawing units */
   const isH=x===xh;const lift=isH?"#d8d8d8":null;const sh=isH?null:`rgba(70,60,50,.35)`;
   const col=c=>isH?lift:c;x.lineCap="round";
   if(kind==="tree"){x.fillStyle=col("#cfc4ae");x.fillRect(u-1.5,yb-h*.6,3,h*.6);x.beginPath();x.ellipse(u,yb-h*.75,h*.28,h*.3,0,0,TAU);x.fill();return}
   if(kind==="wall"){x.fillStyle=col("#d6cbb6");x.fillRect(u-h*.5,yb-h*.55,h*1.1,h*.55);if(isH){x.fillStyle="#9a9a9a";for(let i=0;i<5;i++)x.fillRect(u-h*.5,yb-h*.55+i*h*.11,h*1.1,1.2)}
    x.fillStyle=col("#d6cbb6");for(let i=0;i<5;i++)x.fillRect(u-h*.5+i*h*.24,yb-h*.66,h*.12,h*.12);return}
   const w=h*.28;if(sh){x.fillStyle=sh;x.beginPath();x.ellipse(u+3,yb-h*.45,w*.7,h*.48,0,0,TAU);x.fill()}
   x.strokeStyle=col("#d9cfbb");x.lineWidth=w*.28;x.beginPath();x.moveTo(u-w*.25,yb);x.lineTo(u-w*.1,yb-h*.4);x.moveTo(u+w*.3,yb);x.lineTo(u+w*.1,yb-h*.4);x.stroke();
   x.fillStyle=col(kind==="dac"?"#d4c6a8":"#ddd3bf");x.beginPath();x.moveTo(u-w*.55,yb-h*.38);x.lineTo(u+w*.55,yb-h*.38);x.lineTo(u+w*.35,yb-h*.8);x.lineTo(u-w*.35,yb-h*.8);x.fill();
   x.beginPath();x.arc(u,yb-h*.9,w*.32,0,TAU);x.fill();
   if(kind==="leg"){x.fillStyle=col("#cdbf9f");x.beginPath();x.ellipse(u+w*.55,yb-h*.6,w*.32,h*.22,0,0,TAU);x.fill();/* scutum */
    x.strokeStyle=col("#cfc5b0");x.lineWidth=1.4;x.beginPath();x.moveTo(u-w*.6,yb-h*.2);x.lineTo(u-w*.3,yb-h*1.15);x.stroke()}/* pilum */
   else if(kind==="dac"){x.strokeStyle=col("#cfc5b0");x.lineWidth=2;x.beginPath();x.moveTo(u-w*.5,yb-h*.7);x.quadraticCurveTo(u-w*1.2,yb-h*.95,u-w*.9,yb-h*1.05);x.stroke()}/* falx */
   else{x.strokeStyle=col("#cfc5b0");x.lineWidth=1.4;x.beginPath();x.moveTo(u+w*.4,yb-h*.6);x.lineTo(u+w*1.1,yb-h*.85);x.stroke()}};
  const Rb=rnd(91);
  for(let j=-1;j<=0;j++){/* the band between edge j and j+1 sits above edge j (smaller y) */
   for(let u=6;u<1024;u+=9+Rb()*14){const r=Rb();const kind=r<.5?"leg":r<.7?"dac":r<.8?"tree":r<.87?"wall":"off";
    const h=kind==="wall"?40+Rb()*20:kind==="tree"?50+Rb()*24:66+Rb()*10;const yb=edge(u,j)-6;
    for(const [du,dy] of[[0,0],[1024,-103],[-1024,103]])for(const x of[xc,xh])fig(x,u+du,yb+dy,kind,Rb,h)}}
  /* the band edges: a flat raised fillet */
  for(const x of[xc,xh]){x.strokeStyle=x===xh?"#e0e0e0":"#d8cfbd";x.lineWidth=3.2;for(let j=-1;j<=1;j++){x.beginPath();x.moveTo(-10,edge(-10,j));x.lineTo(1034,edge(1034,j));x.stroke()}
   x.setTransform(1,0,0,1,0,0)}
  speck(xc,S,R,9000,.06,"255,255,255","80,70,60",2);
  for(let i=0;i<50;i++){const x=R()*S,y=R()*S,r=20+R()*90;const g=xc.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,"rgba(120,105,85,.10)");g.addColorStop(1,"rgba(0,0,0,0)");xc.fillStyle=g;xc.fillRect(0,0,S,S)}},1.4,35);
 return new THREE.MeshStandardMaterial({map:s.map,normalMap:s.nmap,normalScale:new THREE.Vector2(1.6,1.6),roughness:.62,envMapIntensity:.3})})();
/* Corinthian capital all round, a small attic base and a tapering plain shaft (the Trajanic colonnades had unfluted coloured shafts) */
const CORCAP_F=(()=>{const parts=[K.lathe([[1.0,0],[1.04,.5],[1.15,1.2],[1.3,1.6],[.4,1.62]],12)];
 for(let i=0;i<8;i++){const a=i/8*TAU;const l=K.leaf(.6,.9,.9);l.rotateY(-a+Math.PI/2);l.translate(Math.cos(a)*1.02,.05,Math.sin(a)*1.02);parts.push(l);
  const l2=K.leaf(.6,1.2,1.1);l2.rotateY(-a-.39+Math.PI/2);l2.translate(Math.cos(a+.39)*1.06,.35,Math.sin(a+.39)*1.06);parts.push(l2)}
 const ab=new THREE.BoxGeometry(2.9,.22,2.9);ab.translate(0,1.62+.11,0);parts.push(ab);
 return mergeAll(parts.map(g=>{g=g.index?g.toNonIndexed():g;if(!g.attributes.uv)g.setAttribute("uv",new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));return g}))})();
const CBASE=(()=>{const p=new THREE.BoxGeometry(2.7,.2,2.7);p.translate(0,.1,0);const l=K.lathe([[1.32,.2],[1.3,.28],[1.2,.38],[1.1,.44],[1.05,.5],[1.12,.56],[1.08,.64],[1.0,.7]],12);
 return mergeAll([p,l].map(g=>g.index?g.toNonIndexed():g))})();
const CSHAFT=(()=>{const g=new THREE.CylinderGeometry(.86,1,1,14,1,true);g.translate(0,.5,0);return g})();
function gcol(F,x,y,z,h,mat){const r=h/20,hs=h-r*(.7+1.84);
 put(CBASE,"marbleS",mul(F,M(x,y,z),SC(r,r,r)));put(CSHAFT,mat,mul(F,M(x,y+.7*r,z),SC(r,hs,r)));put(CORCAP_F,"marbleS",mul(F,M(x,y+.7*r+hs,z),SC(.86*r,r,.86*r)))}
/* bronze horse (about 2.4 m long, standing on y = 0, facing +x) and a rider, built from rounded parts */
/* bronze horse (about 2.4 m long, standing on y = 0, facing +x): body, neck and legs as tapered tubes along their bones */
/* tube() winds its faces for double sided bark; solid statues need them turned outward */
function tubeO(pts,r,seg){const g=tube(pts,r,seg);const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t}return g}
const HORSE=(()=>{const P=[];const T=(pts,r,seg)=>P.push(tubeO(pts,r,seg||12));const S=(r,x,y,z)=>P.push(new THREE.SphereGeometry(r,16,12).translate(x,y,z||0));
 T([[-.85,1.36,0],[-.5,1.38,0],[0,1.33,0],[.4,1.33,0],[.75,1.32,0]],[.36,.42,.44,.42,.36],20);/* barrel, croup to breast */
 S(.36,-.85,1.36);S(.36,.75,1.32);S(.46,-.66,1.42);S(.4,.52,1.4);/* rump and shoulders */
 T([[.58,1.5,0],[.82,1.86,0],[.97,2.12,0],[1.02,2.22,0]],[.3,.23,.18,.16],14);/* neck */
 T([[.99,2.24,0],[1.16,2.08,0],[1.3,1.9,0],[1.36,1.78,0]],[.15,.14,.11,.09],12);S(.09,1.36,1.78);S(.15,.99,2.24);/* head */
 for(const s of[-1,1])P.push(new THREE.ConeGeometry(.04,.17,6).translate(.95,2.42,s*.07));
 T([[.62,1.78,0],[.84,2.08,0],[.98,2.32,0]],[.05,.06,.04],6);/* mane crest */
 const leg=(pts,r)=>{T(pts,r,10);const e=pts[pts.length-1];P.push(new THREE.CylinderGeometry(.08,.1,.12,10).translate(e[0],e[1]+.06-.06,e[2]))};
 for(const s of[-1,1]){const z=s*.2;
  leg([[-.68,1.3,z],[-.58,.95,z],[-.74,.55,z],[-.72,.16,z],[-.71,.06,z]],[.26,.15,.09,.07,.075]);/* hind legs */
  if(s>0)leg([[.58,1.2,z],[.7,.88,z],[.93,.74,z],[.88,.46,z],[.84,.38,z]],[.2,.12,.08,.07,.075]);/* the near fore leg raised */
  else leg([[.58,1.2,z],[.6,.85,z],[.62,.5,z],[.63,.16,z],[.64,.06,z]],[.2,.12,.08,.07,.075])}
 T([[-1.12,1.44,0],[-1.24,1.2,0],[-1.27,.86,0],[-1.22,.6,0]],[.08,.11,.08,.03]);/* tail */
 return mergeAll(P.map(g=>g.index?g.toNonIndexed():g))})();
const RIDER=(()=>{const P=[];const T=(pts,r,seg)=>P.push(tubeO(pts,r,seg||8));
 T([[.05,1.7,0],[.06,2.1,0],[.08,2.48,0]],[.2,.21,.19],12);P.push(new THREE.SphereGeometry(.13,10,8).translate(.1,2.72,0));
 for(const s of[-1,1])T([[.08,1.78,s*.16],[.28,1.55,s*.46],[.22,1.15,s*.44],[.3,1.0,s*.42]],[.1,.09,.06,.05]);/* legs over the flanks */
 T([[.08,2.46,-.22],[.36,2.5,-.3],[.68,2.66,-.32]],[.07,.06,.05]);/* the right arm stretched out (the gesture of the coins) */
 T([[.08,2.46,.22],[.26,2.12,.3],[.5,2.0,.2]],[.07,.06,.05]);/* the left hand on the reins */
 {const c=new THREE.ConeGeometry(.3,.75,12,1,true);c.rotateZ(.3);c.translate(-.1,2.2,0);P.push(c)}/* paludamentum */
 return mergeAll(P)})();
/* standing draped statue in the round, 1.84 m tall, facing +z: tunic and cloak, one arm raised with a spear */
const STATUE=(()=>{const P=[];const T=(pts,r,seg)=>P.push(tubeO(pts,r,seg||10));
 P.push(K.lathe([[0,0],[.3,0],[.29,.2],[.25,.6],[.22,.95],[.24,1.12],[.27,1.3],[.24,1.45],[.12,1.5],[0,1.5]],14));
 P.push(new THREE.SphereGeometry(.12,10,8).translate(0,1.66,.01));T([[0,1.5,0],[0,1.58,0]],[.06,.06],6);
 T([[.22,1.42,0],[.38,1.6,.06],[.44,1.9,.08]],[.07,.06,.05]);/* right arm up */
 T([[.44,.0,.08],[.44,2.2,.08]],[.025,.02],5);/* spear */
 T([[-.22,1.42,0],[-.3,1.15,.12],[-.24,.95,.28]],[.07,.06,.05]);/* left forearm forward with the cloak */
 {const c=new THREE.CylinderGeometry(.27,.34,1.25,12,1,true,Math.PI*.55,Math.PI*.9);c.translate(0,.82,0);P.push(c)}
 return mergeAll(P.map(g=>{g=g.index?g.toNonIndexed():g;if(!g.attributes.uv)g.setAttribute("uv",new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));return g}))})();
B.traiani=function(b){const F=frame(b.cx,b.cz,b.ang,0),Y=b.floor;const a=b.ang*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);
 const lv=(x,z,L,Wd)=>levelRect(b.cx+x*ca-z*sa,b.cz+x*sa+z*ca,b.ang,L,Wd,Y-.4,8,false);
 lv(-25,0,186,124);lv(0,-72,50,26);lv(0,72,50,26);lv(-88,-73,60,28);lv(-88,73,60,28);lv(-132,0,32,64);
 const P1=Y+1.2;/* floor of the porticoes and the basilica */
 /* --- the square --- */
 box(F,"paveT",0,Y-.45,0,118,.47,89);
 /* --- the two long porticoes, their attics, the hemicycles behind --- */
 const nC=24,cH=9.6;
 for(const s of[-1,1]){
  for(let k=0;k<3;k++)box(F,"gialloT",0,Y,s*(44.5+.6*k+.3),118,.4*(k+1),.6);
  box(F,"gialloT",0,Y,s*(46.3+6.6),118,1.2,13.2);plane(F,"sectile",0,P1+.01,s*52.9,118,13.2,2.4);
  for(let i=0;i<=nC;i++){const x=-57+i*114/nC;gcol(F,x,P1,s*47,cH,"pavon");gcol(F,x,P1,s*53.2,cH,"pavon")}
  const eY=P1+cH;box(F,"marbleS",0,eY,s*47,118.6,.9,1.3);box(F,"marble",0,eY+.9,s*47,118.6,.8,1.2);box(F,"marbleS",0,eY+1.7,s*47.2,119.4,.5,1.9);
  box(F,"marbleS",0,eY,s*53.2,116,1.2,.9);
  /* attic: Dacian captives in pavonazzetto over each column, portrait shields between them */
  const aY=eY+2.2;box(F,"marble",0,aY,s*47.3,118.6,4.4,1.3);box(F,"marbleS",0,aY+4.4,s*47.3,119.4,.6,1.7);
  for(let i=0;i<=nC;i++){const x=-57+i*114/nC;box(F,"marbleS",x,aY,s*(47.3-.95),1.1,.5,.7);
   put(FIG.stand,"pavon",mul(F,M(x,aY+.5,s*(47.3-1.05)),SC(1.75,1.75,1.75)));
   if(i<nC){const xm=x+57/nC;const t=new THREE.TorusGeometry(.85,.14,6,20);put(t,"gold",mul(F,M(xm,aY+2.6,s*(47.3-.66))));
    put(new THREE.CircleGeometry(.75,16),"marbleS",mul(F,M(xm,aY+2.6,s*(47.3-.67)),RY(s>0?Math.PI:0)));
    put(new THREE.SphereGeometry(.32,10,8),"marbleS",mul(F,M(xm,aY+2.75,s*(47.3-.75))))}}
  /* roof from the back wall down to behind the attic; coffered ceiling under it */
  slope(F,118,s*48.2,aY+4.2,s*59.5,aY+6.6,false,false);
  {const g=new THREE.PlaneGeometry(118,12.6);g.rotateX(Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*118/3.4,uv.getY(i)*12.6/3.4);put(g,"coffers",mul(F,M(0,eY+1.2,s*53.6)),true)}
  /* back wall with the wide opening into the hemicycle */
  const wH=aY+6.6-P1;for(const sx of[-1,1])box(F,"marble",sx*(20.5+19.25),P1,s*60.1,38.5,wH,1.2);box(F,"marble",0,P1+13,s*60.1,41,wH-13,1.2);
  /* the hemicycle: marble lined, two tiers of statue niches, a low timber roof of tiles over a flat ceiling (estimate); outside faced in peperino */
  const R=22,Fe=mul(F,M(0,0,s*59.5)),t0=s>0?-Math.PI/2:Math.PI/2;
  {const g=new THREE.CylinderGeometry(R,R,1.2,32,1,false,t0,Math.PI);g.translate(0,Y+.6,0);put(g,"gialloT",Fe);
   const c=new THREE.CircleGeometry(R,32,s>0?Math.PI:0,Math.PI);c.rotateX(-Math.PI/2);put(c,"sectile",mul(Fe,M(0,P1+.01,0)))}
  band(Fe,"marble",R,P1,wH,t0,t0+Math.PI,true,32);band(Fe,"travertine",R+1.4,Y,wH+1.2,t0,t0+Math.PI,false,32);
  for(const yy of[P1,P1+wH-.6]){const r=new THREE.RingGeometry(R,R+1.4,32,1,s>0?Math.PI:0,Math.PI);r.rotateX(-Math.PI/2);put(r,"marble",mul(Fe,M(0,yy+.6,0)))}
  for(let i=0;i<9;i++){const ang=t0+(i+.5)/9*Math.PI;const p=AX(ang).multiplyScalar(R-.05);const Fn=mul(Fe,M(p.x,0,p.z),RY(ang+Math.PI));
   for(const [ny,nh] of[[P1+1.4,4.6],[P1+8.6,4.2]]){box(Fn,"dark",0,ny,0,1.9,nh,.1);box(Fn,"marbleS",0,ny-.3,.25,2.4,.3,.5);put(FIG.stand,"marbleS",mul(Fn,M(0,ny,.25),SC(1.5,1.5,1.5)))}}
  halfRoof(Fe,R+1.4,P1+wH,s,"tile","stucco")}
 /* --- the south east side: a single colonnade before the wall, the entrance arch in the middle --- */
 {for(let k=0;k<3;k++)box(F,"gialloT",54.1+.6*k-.3+.3,Y,0,.6,.4*(k+1),89);box(F,"gialloT",57.8,Y,0,4.4,1.2,89);
  const n=16;for(let i=0;i<=n;i++){const z=-40+i*80/n;if(Math.abs(z)<6)continue;gcol(F,56,P1,z,cH,"pavon")}
  box(F,"marbleS",56,P1+cH,0,1.3,1.2,89);
  for(const s of[-1,1])box(F,"marble",61.5,Y,s*(7+52.5/2),3,P1-Y+cH+6,52.5+.01);
  slope(mul(F,RY(Math.PI/2)),89,56.6,P1+cH+1.2,60,P1+cH+6,false,false);
  /* the arch: one bay, four columns on each face, attic with the six horse chariot of the coins */
  const Fa=mul(F,M(61.5,Y,0),RY(Math.PI/2));put(archBody(24,17,5,[[0,8,10]]),"marble",Fa);
  for(const fz of[-1,1]){put(archivoltGeo(8,10),"marbleS",mul(Fa,M(0,0,fz*2.5),SC(1,1,fz)));
   for(const x of[-10.4,-5.6,5.6,10.4]){box(Fa,"marble",x,0,fz*3.5,1.6,2.2,1.6);column(Fa,x,2.2,fz*3.5,13,"cor")}
   box(Fa,"marbleS",0,15.2,fz*3.1,24,1.8,2.2)}
  box(Fa,"marble",0,17,0,24.6,4,6.4);box(Fa,"marbleS",0,21,0,25.4,.6,7);
  MAT.inscr_traiani=inscriptionMat(["IMP·CAESARI·DIVI·NERVAE·F·NERVAE·TRAIANO","AVG·GERM·DACICO·PONT·MAX·S·P·Q·R"],14,2.2);
  for(const fz of[-1,1]){const g=new THREE.PlaneGeometry(14,2.2);put(g,"inscr_traiani",mul(Fa,M(0,19.1,fz*3.21),RY(fz>0?0:Math.PI)),true)}
  for(let i=0;i<6;i++)put(HORSE,"bronzeS",mul(Fa,M((i-2.5)*.95,21.6,.4),RY(-Math.PI/2),SC(1.2,1.2,1.2)));
  {const c=new THREE.BoxGeometry(2.4,1.3,1.6);put(c,"bronze",mul(Fa,M(0,22.25,-2.4)));put(RIDER,"bronzeS",mul(Fa,M(0,20.8,-2.4),RY(-Math.PI/2),SC(1.3,1.3,1.3)))}}
 /* --- the equestrian statue of Trajan in the middle of the square --- */
 {const xe=15;box(F,"marble",xe,Y,0,9.5,.6,5.6);box(F,"marble",xe,Y+.6,0,8.6,4.2,4.8);box(F,"marbleS",xe,Y+4.8,0,9.4,.6,5.4);
  put(HORSE,"bronzeS",mul(F,M(xe-.6,Y+5.4,0),SC(2.5,2.5,2.5)));put(RIDER,"bronzeS",mul(F,M(xe-.6,Y+5.4,0),SC(2.5,2.5,2.5)))}
 /* --- the Basilica Ulpia --- */
 const xb=-88;{
  for(let k=0;k<3;k++)box(F,"gialloT",-59+1.8-.6*k-.3,Y,0,.6,.4*(k+1),89);
  box(F,"marble",xb,Y,0,58,1.2,120);plane(F,"sectile",xb,P1+.01,0,55.4,117.4,3);
  K.room(F,"marble",xb,0,58,120,P1,20,1.4,[{s:"x+",o:0,w:7,h:11},{s:"x+",o:30,w:5,h:9},{s:"x+",o:-30,w:5,h:9},{s:"x-",o:0,w:6,h:10},{s:"z+",o:0,w:44,h:20},{s:"z-",o:0,w:44,h:20}],0);
  box(F,"marbleS",xb,P1+20,0,59.4,.9,121.4);
  /* the colonnades: an inner ring of grey granite round the nave, an outer ring dividing the aisles; gallery order above the inner ring */
  const n1=[],n2=[];for(let i=0;i<=20;i++){const z=-43.5+i*87/20;for(const s of[-1,1])n1.push([xb+s*12.5,z])}for(let i=1;i<5;i++)for(const s of[-1,1])n1.push([xb-12.5+i*5,s*43.5]);
  for(let i=0;i<=22;i++){const z=-51.75+i*103.5/22;for(const s of[-1,1])n2.push([xb+s*20.75,z])}for(let i=1;i<9;i++)for(const s of[-1,1])n2.push([xb-20.75+i*41.5/9,s*51.75]);
  for(const [x,z] of n1)gcol(F,x,P1,z,11,"granG");for(const [x,z] of n2)gcol(F,x,P1,z,11,"granG");
  const gY=P1+11;/* entablatures, the gallery floors over the aisles */
  for(const s of[-1,1]){box(F,"marbleS",xb+s*12.5,gY,0,1.2,1.6,88.4);box(F,"marbleS",xb+s*20.75,gY,0,1,1.4,104.6);box(F,"marbleS",xb,gY,s*43.5,26.2,1.6,1.2);box(F,"marbleS",xb,gY,s*51.75,42.5,1.4,1)}
  const fY=gY+1.6;for(const s of[-1,1]){box(F,"marble",xb+s*(12.5+.6+7.6),fY,0,15.2,.5,117.2);box(F,"marble",xb,fY,s*(43.5+.6+7.5),23.8,.5,15)}
  {const cf=(x,z,L,Wd,y)=>{const g=new THREE.PlaneGeometry(L,Wd);g.rotateX(Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*L/3.2,uv.getY(i)*Wd/3.2);put(g,"coffers",mul(F,M(x,y,z)),true)};
   for(const s of[-1,1]){cf(xb+s*20.85,0,15.4,117.2,fY-.01);cf(xb,s*51.25,24,15,fY-.01);cf(xb+s*20.85,0,15.4,117.2,P1+20-.01);cf(xb,s*51.25,24,15,P1+20-.01)}
   cf(xb,0,24.6,86.6,P1+28.6-.01)}
  for(const [x,z] of n1)column(F,x,fY+.5,z,7.4,"cor");
  const cY=fY+.5+7.4;for(const s of[-1,1]){box(F,"marbleS",xb+s*12.5,cY,0,1,1.2,88.2);box(F,"marbleS",xb,cY,s*43.5,26,1.2,1)}
  /* clerestory over the inner ring with windows, the bronze roof over the nave and lean-to bronze roofs over the aisles (Pausanias: bronze; gilding not recorded) */
  const kY=cY+1.2,kH=P1+28.6-kY;
  for(const s of[-1,1]){box(F,"plaster",xb+s*12.5,kY,0,.9,kH,88.2);box(F,"plaster",xb,kY,s*43.5,26,kH,.9);
   for(let i=0;i<12;i++){const z=-40+i*80/11;for(const o of[-.47,.47])box(F,"dark",xb+s*12.5+o,kY+1.2,z,.06,kH-2.4,3)}}
  box(F,"marbleS",xb,P1+28.6,0,26.8,.7,89);
  K.gable(mul(F,M(xb,0,0),RY(Math.PI/2)),"bronze",0,P1+29.3,0,89.6,27.4,5.8,"marble");
  const Fr=mul(F,M(xb,0,0),RY(Math.PI/2));for(const s of[-1,1])slope(Fr,118,s*29.2,P1+20.9,s*12.9,kY+.2,"bronze",false);
  for(const s of[-1,1])slope(mul(F,M(xb,0,0)),26,s*59.6,P1+20.9,s*43.9,kY+.2,"bronze",false);
  /* the facade porches: giallo antico columns, attics carrying chariot groups (coins of 112 to 114) */
  for(const [zc,w,nh] of[[0,13,4],[30,9,2],[-30,9,2]]){const zs=[-w/2,-w/6,w/6,w/2].map(v=>zc+v);
   box(F,"gialloT",-57,Y,zc,4,1.2,w+2);for(const z of zs)gcol(F,-56.6,P1,z,12,"gialloT");
   box(F,"marbleS",-57.6,P1+12,zc,3.4,1.6,w+2.2);box(F,"marble",-57.8,P1+13.6,zc,3.8,3.6,w+2.6);box(F,"marbleS",-57.8,P1+17.2,zc,4.2,.5,w+3);
   for(let i=0;i<nh;i++){const z=zc+(i-(nh-1)/2)*1.05;put(HORSE,"bronzeS",mul(F,M(-58.2,P1+17.7,z),SC(1.25,1.25,1.25)))}
   put(RIDER,"bronzeS",mul(F,M(-58.4,P1+16.4,zc),SC(1.3,1.3,1.3)))}
  /* Dacians on the facade attic between the porches */
  for(let i=0;i<24;i++){const z=-57+i*114/23;if(Math.abs(z)<9.2||Math.abs(Math.abs(z)-30)<7.2)continue;put(FIG.stand,"pavon",mul(F,M(-58.6,P1+20.9,z),RY(Math.PI/2),SC(1.6,1.6,1.6)))}
  MAT.inscr_ulpia=inscriptionMat(["EX·MANVBIIS"],9,1.4);put(new THREE.PlaneGeometry(9,1.4),"inscr_ulpia",mul(F,M(-55.88,P1+15.4,0),RY(Math.PI/2)),true);
  /* the two apses */
  for(const s of[-1,1]){const Fp=mul(F,M(xb,0,s*60)),t0=s>0?-Math.PI/2:Math.PI/2,R=22;
   {const g=new THREE.CylinderGeometry(R,R,1.2,32,1,false,t0,Math.PI);g.translate(0,Y+.6,0);put(g,"marble",Fp);const c=new THREE.CircleGeometry(R,32,s>0?Math.PI:0,Math.PI);c.rotateX(-Math.PI/2);put(c,"sectile",mul(Fp,M(0,P1+.01,0)))}
   band(Fp,"marbleS",R,P1,20,t0,t0+Math.PI,true,32);band(Fp,"marble",R+1.4,Y,21.2,t0,t0+Math.PI,false,32);
   {const r=new THREE.RingGeometry(R,R+1.4,32,1,s>0?Math.PI:0,Math.PI);r.rotateX(-Math.PI/2);put(r,"marble",mul(Fp,M(0,P1+20,0)))}
   for(let i=0;i<7;i++){const ang=t0+(i+.5)/7*Math.PI;const p=AX(ang).multiplyScalar(R-.05);const Fn=mul(Fp,M(p.x,0,p.z),RY(ang+Math.PI));box(Fn,"dark",0,P1+2,0,2.4,6,.1);box(Fn,"marble",0,P1,.6,2.2,2,1.2);put(FIG.stand,"marbleS",mul(Fn,M(0,P1+2,.6),SC(2,2,2)))}
   halfRoof(Fp,R+1.4,P1+20,s,"bronzeTile","coffers")}}
 /* --- the court of the column and the two libraries --- */
 {const xc=-132;box(F,"marble",xc,Y,0,29,1.2,62);plane(F,"paveT",xc,P1+.01,0,28,16.4,0);
  for(const s of[-1,1]){const zc=s*19.2;K.room(F,"brick",xc,zc,26,20,P1,15,1.4,[{s:s>0?"z-":"z+",o:0,w:6,h:9}],0);
   box(F,"marbleS",xc,P1+15,zc,27,.9,21);box(F,"marble",xc,P1+15.9,zc,27.6,.5,21.6);K.gable(F,"tile",xc,P1+16.4,zc,27.6,21.6,4,"plaster");
   plane(F,"sectile",xc,P1+.02,zc,23.2,17.2,2.4);
   /* inside: two tiers of wooden book cupboards (armaria) in marble framed niches, a statue niche on the axis */
   const zb=zc+s*8.5;for(let i=0;i<7;i++){const x=xc-9+i*3;if(i===3){put(FIG.stand,"marbleS",mul(F,M(x,P1+1.2,zb),RY(s>0?Math.PI:0),SC(2.3,2.3,2.3)));box(F,"marble",x,P1,zb,1.8,1.2,1.4);continue}
    for(const yy of[P1+1,P1+6.4]){box(F,"marbleS",x,yy-.3,zb,2.5,4.4,.5);box(F,"wood",x,yy,zb-s*.3,2.1,3.8,.3)}}
   for(const sx of[-1,1])for(let i=0;i<4;i++){const z=zc-6+i*4*s*s;for(const yy of[P1+1,P1+6.4]){box(F,"marbleS",xc+sx*11.3,yy-.3,z,.5,4.4,2.5);box(F,"wood",xc+sx*11,yy,z,.3,3.8,2.1)}}
   box(F,"marble",xc,P1+5.8,zc+s*7.8,22,.4,1.6);/* the gallery for the upper tier */
   /* colonnade before each library on the court */
   for(let i=0;i<=6;i++)column(F,xc-12+i*4,P1,s*8,8.6,"cor");box(F,"marbleS",xc,P1+8.6,s*8,26,1,1)}
  /* the column */
  const cx=xc+1.5;box(F,"marble",cx,P1,0,6.2,.6,6.2);box(F,"marble",cx,P1+.6,0,5.5,4.2,5.5);box(F,"marbleS",cx,P1+4.8,0,6,.6,6);
  MAT.inscr_columna=inscriptionMat(["SENATVS·POPVLVSQVE·ROMANVS","IMP·CAESARI·DIVI·NERVAE·F·NERVAE","TRAIANO·AVG·GERM·DACICO·PONTIF","MAXIMO·TRIB·POT·XVII·IMP·VI·COS·VI·P·P","AD·DECLARANDVM·QVANTAE·ALTITVDINIS","MONS·ET·LOCVS·TANTIS·OPERIBVS·SIT·EGESTVS"],3.4,1.9);
  put(new THREE.PlaneGeometry(3.4,1.9),"inscr_columna",mul(F,M(cx+2.76,P1+2.8,0),RY(Math.PI/2)),true);
  for(const s of[-1,1])put(FIG.recl,"marbleS",mul(F,M(cx+2.76,P1+3.9,s*1.3),RY(Math.PI/2),SC(s*.7,.6,.4)));/* the Victories holding the panel */
  const tY=P1+5.4;box(F,"marbleS",cx,tY,0,4.6,.5,4.6);{const w=new THREE.TorusGeometry(1.95,.42,10,40);w.rotateX(Math.PI/2);put(w,"marbleS",mul(F,M(cx,tY+.92,0)))}
  const sY=tY+1.3,sH=26.4;{const g=new THREE.CylinderGeometry(1.6,1.85,sH,40,1,true);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*23);put(g,"frieze",mul(F,M(cx,sY+sH/2,0)),true)}
  put(K.lathe([[1.62,0],[1.8,.3],[2.1,.62],[2.15,.7],[0,.7]],32),"marbleS",mul(F,M(cx,sY+sH,0)));box(F,"marbleS",cx,sY+sH+.7,0,4.4,.8,4.4);
  for(const [dx,dz,w,d] of[[2.15,0,.08,4.3],[-2.15,0,.08,4.3],[0,2.15,4.3,.08],[0,-2.15,4.3,.08]])box(F,"bronze",cx+dx,sY+sH+1.5,dz,w,1,d);
  put(K.lathe([[1.1,0],[1.1,1.3],[.9,1.6],[0,1.7]],20),"marbleS",mul(F,M(cx,sY+sH+1.5,0)));
  put(STATUE,"bronzeS",mul(F,M(cx,sY+sH+3.2,0),RY(Math.PI/2),SC(2.6,2.6,2.6)))}
 b._busy=true};
NOTREE.traiani=1;
if(!K.Z.buildings.some(b=>b.id==="forum_traiani"))K.Z.buildings.push({id:"forum_traiani",type:"traiani",ko:"트라야누스 포룸과 기둥",la:"Forum Traiani",cx:143.3,cz:-349,ang:48,L:300,W:172,floor:16,
 cert:{pos:"rec",size:"rec",look:"rec"},note:"서기 112년 봉헌, 건축가 다마스쿠스의 아폴로도로스. 광장 약 118×89 m, 양쪽 회랑의 파보나체토 기둥과 다키아 포로 조각상, 반원 엑세드라, 바실리카 울피아(애프스 포함 170 m, 회색 화강암 기둥, 청동 기와. 파우사니아스는 청동 지붕이라고만 적어 금도금은 근거가 없어 빼고 갈색으로 바랜 청동으로 둠), 도서관 둘, 높이 100 로마 피트의 트라야누스 기둥과 비문, 광장 가운데 기마상. 반원 엑세드라와 애프스의 지붕은 기록이 없어 둥근 돔 대신 그 시절 흔한 나무 틀 기와 지붕(낮은 반원뿔)과 평평한 천장으로 둠(추정). 남동쪽 입구 벽은 굽은 모양을 곧게 단순화했고 지붕 높이와 바실리카 정면 조각 무리는 추정. 트라야누스 신전은 위치 논란으로 뺌"});

/* =====================================================================================================
   Markets of Trajan (built about AD 100 to 110 with the forum, brick with travertine door frames).
   Records (Ungaro; Lancaster, Concrete vaulted construction, 2005): the Great Hemicycle wrapped round the
   north east exedra of the forum behind a paved street; ground floor of eleven shops with travertine frames,
   a corridor storey above lit by arched windows between brick pilasters with alternating pediments, a set back
   third storey on a terrace; half domed halls at both ends; higher up the curving Via Biberatica with shops on
   both sides, and the Great Hall, a covered market of two storeys with six cross vaults (28 x 9.8 m).
   Guesses: the exact plan of the upper blocks and the back rooms; heights rounded.
   ===================================================================================================== */
MAT.selceT=mkS(surface(256,[1/3,1/3],(xc,xh,S,R)=>{xc.fillStyle="#3b3936";xc.fillRect(0,0,S,S);xh.fillStyle="#202020";xh.fillRect(0,0,S,S);
 const pts=[];for(let i=0;i<40;i++)pts.push([R()*S,R()*S]);/* polygonal basalt blocks: shade each cell, dark joints */
 const id=xc.getImageData(0,0,S,S),hd=xh.getImageData(0,0,S,S);const tone=pts.map(()=>50+R()*30);
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){let b1=1e9,b2=1e9,bi=0;for(let k=0;k<pts.length;k++)for(const ox of[-S,0,S])for(const oy of[-S,0,S]){const d=(pts[k][0]+ox-i)**2+(pts[k][1]+oy-j)**2;if(d<b1){b2=b1;b1=d;bi=k}else if(d<b2)b2=d}
  const e=Math.sqrt(b2)-Math.sqrt(b1);const q=(j*S+i)*4;const v=e<2.2?28:tone[bi]+(R()-.5)*10;id.data[q]=v;id.data[q+1]=v-2;id.data[q+2]=v-5;const h=e<2.2?40:Math.min(200,120+e*4);hd.data[q]=hd.data[q+1]=hd.data[q+2]=h}
 xc.putImageData(id,0,0);xh.putImageData(hd,0,0)},.9,36),{roughness:.82,metalness:0,envMapIntensity:.3});
B.mercatus=function(b){const Fm=frame(b.cx,b.cz,b.ang,0),Y=b.floor;const a=b.ang*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);
 const Rx=23.4,Rm=29.5,N=11,t0=Math.PI/2;/* hemicycle on local z < 0: angles from pi/2 to 3 pi/2 */
 /* raise the Quirinal slope behind to the level of the Via Biberatica */
 const up=Y+17;{const x=-10,z=-86;levelRect(b.cx+x*ca-z*sa,b.cz+x*sa+z*ca,b.ang,170,56,up,12,false)}
 levelRect(b.cx,b.cz,b.ang,2*Rm+16,2*(Rm+24),Y-.4,6,true);
 /* the street between the exedra and the hemicycle */
 {const g=new THREE.RingGeometry(Rx,Rm,40,1,0,Math.PI);g.rotateX(-Math.PI/2);put(g,"selceT",mul(Fm,M(0,Y+.02,0)))}
 const D=Math.PI/N;
 for(let i=0;i<N;i++){const am=t0+(i+.5)*D;const p=AX(am).multiplyScalar(Rm);const Fb=mul(Fm,M(p.x,0,p.z),RY(am+Math.PI));const w=Rm*D+.05;
  /* ground floor shop: side walls, travertine door frame, mezzanine window, the shop room behind */
  for(const s of[-1,1]){box(Fb,"brick",s*(w/2-.5),Y,-3.3,1,6.6,6.6);box(Fb,"brick",s*(1.8+(w/2-1-1.8)/2),Y,-.3,w/2-1-1.8,6.6,.6)}
  for(const s of[-1,1])box(Fb,"travertine",s*1.95,Y,.05,.3,4.1,.5);box(Fb,"travertine",0,Y+4.1,.05,4.2,.45,.55);
  box(Fb,"brick",0,Y+4.55,-.3,3.6,2.05,.6);box(Fb,"dark",0,Y+5,.02,1.8,1,.05);
  box(Fb,"plaster",0,Y,-6.3,w-1.8,6.6,.4);plane(Fb,"sectile",0,Y+.02,-3.3,w-2,6,2.4);
  box(Fb,"travertine",0,Y+6.6,0,w+.1,.5,.9);/* string course */
  box(Fb,"brick",0,Y+6.6,-3.6,w,.6,7.2);/* the vaulted ceiling read as a slab */
  /* corridor storey: arched window between pilasters, pediment alternately triangular and segmental */
  put(bayGeo(w,5.8,2.4,3.0,.8),"brick",mul(Fb,M(0,Y+7.2,-.4)));
  for(const s of[-1,1])box(Fb,"brick",s*1.75,Y+7.5,.12,.45,4.6,.3);box(Fb,"travertine",0,Y+7.45,.1,3,.12,.3);
  if(i%2===0){const sh=new THREE.Shape();sh.moveTo(-2.1,0);sh.lineTo(2.1,0);sh.lineTo(0,.8);sh.lineTo(-2.1,0);const g=new THREE.ExtrudeGeometry(sh,{depth:.35,bevelEnabled:false});put(g,"brick",mul(Fb,M(0,Y+12.15,0)))}
  else{const g=new THREE.CylinderGeometry(2.4,2.4,.35,12,1,false,-.75,1.5);g.rotateX(Math.PI/2);g.translate(0,-1.7,.18);put(g,"brick",mul(Fb,M(0,Y+12.15,0)))}
  box(Fb,"brick",0,Y+12.1,.12,4.4,.12,.4);
  box(Fb,"plaster",0,Y+7.2,-5.2,w,5.8,.5);for(let k=0;k<2;k++)box(Fb,"dark",(k-.5)*w/2,Y+7.2,-4.93,1.6,2.6,.06);
  box(Fb,"brick",0,Y+13,-2.9,w,.6,5.8);box(Fb,"travertine",0,Y+13,.05,w+.1,.5,.9);
  /* third storey: terrace with a parapet, a wall of shop doors set back, flat tiled roof */
  box(Fb,"brick",0,Y+13.6,-.2,w,1.1,.4);box(Fb,"brick",0,Y+13.6,-5.6,w,5,.6);box(Fb,"dark",0,Y+13.6,-5.28,2.2,3.2,.06);box(Fb,"travertine",0,Y+16.8,-5.27,2.6,.3,.08);
  box(Fb,"tile",0,Y+18.6,-8.5,w+.4,.4,7)}
 /* the half domed halls at both ends of the hemicycle */
 for(const s of[-1,1]){const Fe=mul(Fm,M(s*(Rm+5.5),0,-6.5));box(Fe,"brick",0,Y,0,11,13.6,13);box(Fe,"dark",0,Y,6.52,4.4,6,.06);
  const d=new THREE.SphereGeometry(5.5,16,8,0,TAU,0,Math.PI/2);d.scale(1,.5,1);put(d,"tile",mul(Fe,M(0,Y+13.6,0)))}
 /* the mass behind: back rooms in two blocks, then the Via Biberatica round the top with shops on its outer side */
 const R1=Rm+6.3,R2=Rm+12,R3=Rm+17,R4=Rm+23;
 band(Fm,"brick",R2,Y,up-Y,t0,t0+Math.PI,false,40);
 {const g=new THREE.RingGeometry(R2,R3,40,1,0,Math.PI);g.rotateX(-Math.PI/2);put(g,"selceT",mul(Fm,M(0,up+.02,0)))}
 band(Fm,"brick",R1,Y+13.6,5.4,t0,t0+Math.PI,false,40);
 for(const s of[-1,1])box(Fm,"brick",s*(R2+R3)/2,Y,0,R3-R2,up-Y,.8);/* the street ends: retaining walls */
 const N2=17,D2=Math.PI/N2;for(let i=0;i<N2;i++){const am=t0+(i+.5)*D2;const p=AX(am).multiplyScalar(R3);const Fb=mul(Fm,M(p.x,0,p.z),RY(am+Math.PI));const w=R3*D2+.05;
  /* frame Fb: +z points back toward the hemicycle (the shops face the street from the outside) */
  box(Fb,"brick",0,Y,-3,w,up-Y+9.4,6);box(Fb,"dark",0,up,.02,2.2,3.2,.06);for(const s of[-1,1])box(Fb,"travertine",s*1.25,up,.04,.3,3.4,.12);box(Fb,"travertine",0,up+3.3,.04,2.8,.35,.14);
  box(Fb,"dark",0,up+5.2,.02,1.2,1.6,.06);box(Fb,"travertine",0,up+4.6,.06,w,.35,.3);box(Fb,"tile",0,up+9.4,-3,w+.3,.35,6.4)}
 /* the Great Hall: a covered market street of two storeys, six cross vaults on brick piers */
 {const Fh=mul(Fm,M(-48,0,-64)),L=28,Wd=9.8,h=14;plane(Fh,"selceT",0,up+.02,0,L+4,Wd,0);
  for(const s of[-1,1]){/* shops on both sides, two storeys, the upper ones opening on a gallery over the hall */
   for(let i=0;i<6;i++){const x=-L/2+(i+.5)*L/6;box(Fh,"brick",x,up,s*(Wd/2+3),L/6-.6,9,6);box(Fh,"dark",x,up,s*(Wd/2-.02),2,3,.06);box(Fh,"travertine",x,up+3,s*(Wd/2+.05),2.6,.35,.12);box(Fh,"dark",x,up+5,s*(Wd/2-.02),1.8,2.4,.06)}
   for(let i=0;i<=6;i++)box(Fh,"brick",-L/2+i*L/6,up,s*(Wd/2-.6),1.2,h,1.2);
   box(Fh,"brick",0,up+4.6,s*(Wd/2-.4),L,.4,1.6);box(Fh,"brick",0,up+5,s*(Wd/2+.5),L,1,.3);/* gallery and its parapet */
   box(Fh,"tile",0,up+9,s*(Wd/2+3),L+1,.4,6.6)}
  for(let i=0;i<6;i++){const x=-L/2+(i+.5)*L/6;/* cross vault: two crossing half cylinders */
   const g1=flipIn(new THREE.CylinderGeometry(Wd/2,Wd/2,L/6,12,1,true,0,Math.PI),Math.PI/2);g1.rotateZ(Math.PI/2);
   const g2=flipIn(new THREE.CylinderGeometry(L/12,L/12,Wd,10,1,true,Math.PI/2,Math.PI),Math.PI);g2.rotateX(Math.PI/2);
   for(const g of[g1,g2])put(g,"plaster",mul(Fh,M(x,up+h,0)));
   const t=new THREE.CylinderGeometry(Wd/2+.6,Wd/2+.6,L/6,12,1,false,0,Math.PI);t.rotateZ(Math.PI/2);put(t,"tile",mul(Fh,M(x,up+h,0)))}
  for(const s of[-1,1]){box(Fh,"brick",s*(L/2+.6),up,0,1.2,h+Wd/2,Wd+.2);box(Fh,"dark",s*(L/2+.62),up,0,.06,4,3.4)}}
 b._busy=true};
NOTREE.mercatus=1;
if(!K.Z.buildings.some(b=>b.id==="mercatus_traiani"))K.Z.buildings.push({id:"mercatus_traiani",type:"mercatus",ko:"트라야누스 시장",la:"Mercatus Traiani",cx:187.5,cz:-388.8,ang:48,L:110,W:110,floor:16,
 cert:{pos:"rec",size:"rec",look:"rec"},note:"트라야누스 포룸과 함께 지은 벽돌 건물(서기 100~110년경). 포룸 엑세드라를 감싸는 대반원: 1층 가게 11칸의 트래버틴 문틀, 2층 아치 창과 삼각, 반원 박공을 번갈아 단 벽기둥, 3층 테라스. 양 끝의 반돔 홀, 위쪽 비아 비베라티카와 가게들, 교차 볼트 여섯 칸의 대회랑(28×9.8 m)은 기록. 뒤쪽 방들의 정확한 배치와 높이는 추정"});

/* =====================================================================================================
   Forum of Augustus with the Temple of Mars Ultor (vowed 42 BC, dedicated 2 BC).
   Records (Ganzert 1996; Ungaro; Res Gestae 35; Suetonius Aug. 29, 31; Ovid Fasti 5.551 to 568):
   octastyle temple of Luna marble, peripteral on three sides with a blank back wall against the great
   fire wall of peperino and Gabine stone (about 33 m), podium 3.55 m, columns 17.7 m, an apse in the cella
   for Mars, Venus and the Deified Julius; the pediment group known from the Villa Medici relief;
   porticoes on both sides of the square with giallo antico columns and an attic of caryatids and shields
   with heads of Jupiter Ammon; a great exedra behind each portico with the statues of the summi viri, Aeneas
   in the north west exedra and Romulus in the south east one; the Hall of the Colossus at the north corner;
   the bronze quadriga of Augustus in the middle of the square, voted by the Senate.
   Position and turn from the excavated outline (OSM relation 1899638): axis 133 degrees, temple at the north east.
   Guesses: the south west end (under the modern road), the exedra roofs, heights of the attic and walls.
   ===================================================================================================== */
MAT.peperino=mkS(surface(256,[1/4,1/4],(xc,xh,S,R)=>{ashlar(xc,xh,S,R,4,2,R=>{const v=118+R()*22;return `rgb(${v|0},${v+4+R()*4|0},${v-4|0})`},"rgba(50,52,48,.8)",2,"#8a8a8a");
 speck(xc,S,R,7000,.5,"190,195,185","30,32,30",2);speck(xh,S,R,5000,.2,"190,190,190","60,60,60",2)},.7,37),{roughness:.9,envMapIntensity:.25});
/* caryatid after the Erechtheion korai: long chiton, a kalathos on the head carrying the cornice */
const CARY=(()=>{const P=[K.lathe([[0,0],[.3,0],[.3,.12],[.27,.5],[.24,.9],[.22,1.05],[.25,1.25],[.24,1.4],[.15,1.48],[.07,1.5],[0,1.5]],14)];
 P.push(new THREE.SphereGeometry(.12,10,8).translate(0,1.62,0));P.push(K.lathe([[0,0],[.12,0],[.16,.14],[.2,.2],[0,.2]],12).translate(0,1.72,0));
 for(const s of[-1,1])P.push(tubeO([[s*.22,1.4,0],[s*.26,1.15,.04],[s*.22,.95,.1]],[.06,.05,.045],8));
 return mergeAll(P.map(g=>{g=g.index?g.toNonIndexed():g;if(!g.attributes.uv)g.setAttribute("uv",new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));return g}))})();
B.augusti=function(b){const F=frame(b.cx,b.cz,b.ang,0),Y=b.floor;const a=b.ang*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);
 const lv=(x,z,L,Wd)=>levelRect(b.cx+x*ca-z*sa,b.cz+x*sa+z*ca,b.ang,L,Wd,Y-.4,8,false);
 lv(-23,0,104,80);lv(-8,-50,44,26);lv(-8,50,44,26);lv(20,-46,16,22);
 const P1=Y+1.2,x0=-72,x1=26;/* the square from the south west end to the fire wall */
 box(F,"paveT",(x0+x1)/2,Y-.45,0,x1-x0,.47,50);
 /* --- the porticoes, their caryatid attic, the exedrae --- */
 const pL=12-x0,pc=(x0+12)/2,nC=18,cH=9.5;
 for(const s of[-1,1]){
  for(let k=0;k<4;k++)box(F,"gialloT",pc,Y,s*(25+.5*k+.25),pL,.3*(k+1),.5);
  box(F,"gialloT",pc,Y,s*(27+5),pL,1.2,10);plane(F,"sectile",pc,P1+.01,s*31.5,pL,11,2.4);
  for(let i=0;i<=nC;i++){const x=x0+1.5+i*(pL-3)/nC;gcol(F,x,P1,s*27.4,cH,"gialloT");if(i%3===0)gcol(F,x,P1,s*32.2,cH,"gialloT")}
  const eY=P1+cH;box(F,"marbleS",pc,eY,s*27.4,pL+.6,.9,1.3);box(F,"marble",pc,eY+.9,s*27.4,pL+.6,.8,1.2);box(F,"marbleS",pc,eY+1.7,s*27.6,pL+1.2,.5,1.9);
  box(F,"marbleS",pc,eY,s*32.2,pL,1.1,.9);
  /* attic: a caryatid over each column, between each pair a shield with the head of Jupiter Ammon */
  const aY=eY+2.2;box(F,"marble",pc,aY,s*27.9,pL+.6,3.6,1.2);box(F,"marbleS",pc,aY+3.6,s*27.6,pL+1.2,.6,1.9);
  for(let i=0;i<=nC;i++){const x=x0+1.5+i*(pL-3)/nC;put(CARY,"marbleS",mul(F,M(x,aY,s*(27.9-.75)),SC(1.92,1.92,1.92)));
   if(i<nC){const xm=x+(pL-3)/nC/2;put(new THREE.TorusGeometry(.85,.16,6,20),"marbleS",mul(F,M(xm,aY+1.8,s*(27.9-.62))));
    put(new THREE.CircleGeometry(.72,16),"marble",mul(F,M(xm,aY+1.8,s*(27.9-.63)),RY(s>0?Math.PI:0)));
    put(new THREE.SphereGeometry(.34,10,8),"marbleS",mul(F,M(xm,aY+1.85,s*(27.9-.72))));
    for(const sx of[-1,1])put(new THREE.TorusGeometry(.14,.06,5,8,Math.PI*1.4),"marbleS",mul(F,M(xm+sx*.3,aY+2.05,s*(27.9-.9)),RY(sx*.5)))}}/* ram's horns */
  slope(F,pL,s*28.4,aY+3.4,s*37.6,aY+5.6,false,false);
  {const g=new THREE.PlaneGeometry(pL,9.8);g.rotateX(Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*pL/3.4,uv.getY(i)*9.8/3.4);put(g,"coffers",mul(F,M(pc,eY+1.2,s*33)),true)}
  /* back wall: marble inside, the opening into the exedra, niches with the summi viri along it */
  const wH=aY+5.6-P1;
  for(const [xa,xb] of[[x0,-27.5],[11.5,12]])if(xb-xa>.5)box(F,"marble",(xa+xb)/2,P1,s*38,xb-xa,wH,1.2);box(F,"marble",-8,P1+13,s*38,39,wH-13,1.2);
  box(F,"peperino",(x0-27.5)/2,Y,s*39,-27.5-x0,wH+1.2,.8);
  for(let i=0;i<8;i++){const x=x0+4+i*5.4;const Fn=mul(F,M(x,0,s*37.38),RY(s>0?Math.PI:0));box(Fn,"dark",0,P1+1.6,0,1.9,4.4,.06);put(FIG.stand,"marbleS",mul(Fn,M(0,P1+1.6,.3),SC(1.5,1.5,1.5)));box(Fn,"marble",0,P1,.35,1.6,1.6,.8)}
  const R=20,Fe=mul(F,M(-8,0,s*38)),t0=s>0?-Math.PI/2:Math.PI/2;
  {const g=new THREE.CylinderGeometry(R,R,1.2,32,1,false,t0,Math.PI);g.translate(0,Y+.6,0);put(g,"gialloT",Fe);
   const c=new THREE.CircleGeometry(R,32,s>0?Math.PI:0,Math.PI);c.rotateX(-Math.PI/2);put(c,"sectile",mul(Fe,M(0,P1+.01,0)))}
  band(Fe,"marble",R,P1,wH,t0,t0+Math.PI,true,32);band(Fe,"peperino",R+1.4,Y,33,t0,t0+Math.PI,false,32);
  {const r=new THREE.RingGeometry(R,R+1.4,32,1,s>0?Math.PI:0,Math.PI);r.rotateX(-Math.PI/2);put(r,"peperino",mul(Fe,M(0,Y+33,0)))}
  for(let i=0;i<9;i++){const ang=t0+(i+.5)/9*Math.PI;const p=AX(ang).multiplyScalar(R-.05);const Fn=mul(Fe,M(p.x,0,p.z),RY(ang+Math.PI));const big=i===4;
   for(const [ny,nh] of big?[[P1+1.2,9.4]]:[[P1+1.4,4.6],[P1+8.6,4.2]]){box(Fn,"dark",0,ny,0,big?4.2:1.9,nh,.1);box(Fn,"marbleS",0,ny-.3,.3,big?4.6:2.4,.3,.6);
    if(big){box(Fn,"marble",0,P1,.9,3.4,1.2,1.8);put(STATUE,"marbleS",mul(Fn,M(-.6,P1+1.2,.8),SC(3.4,3.4,3.4)));put(STATUE,"marbleS",mul(Fn,M(.9,P1+1.2,.6),SC(1.6,1.6,1.6)))}
    else put(FIG.stand,"marbleS",mul(Fn,M(0,ny,.3),SC(1.5,1.5,1.5)))}}
  {const d=new THREE.SphereGeometry(R+1.4,24,8,s>0?0:Math.PI,Math.PI,0,Math.PI/2);d.scale(1,.28,1);put(d,"tile",mul(Fe,M(0,P1+wH,0)));
   const di=flipIn(new THREE.SphereGeometry(R,24,8,s>0?0:Math.PI,Math.PI,0,Math.PI/2),0);di.scale(1,.28,1);put(di,"stucco",mul(Fe,M(0,P1+wH,0)))}}
 /* --- the fire wall round the north east end --- */
 box(F,"peperino",27.6,Y,0,1.8,33,79);for(const yy of[Y+11,Y+22])box(F,"travertine",26.6,yy,0,.3,.5,79);
 box(F,"peperino",19.6,Y,39.6,14.4,33,1.8);
 /* --- the Hall of the Colossus: a square room opening on the north west portico, the colossal statue in a niche --- */
 {const xc=20,zc=-46;K.room(F,"marble",xc,zc,13.6,17.4,P1,wH(),1,[{s:"z+",o:0,w:10,h:12}],0);plane(F,"sectile",xc,P1+.02,zc,11.6,15.4,2.4);
  box(F,"gialloT",xc,Y,zc,13.6,1.2,17.4);box(F,"marble",xc,P1,zc-6.6,4.6,1.6,3);put(STATUE,"marbleS",mul(F,M(xc,P1+1.6,zc-6.6),SC(6.4,6.4,6.4)));
  box(F,"tile",xc,P1+wH(),zc,14.4,.5,18.2)}
 function wH(){return cH+2.2+5.6}
 /* --- the temple of Mars Ultor --- */
 {const pod=3.55,T=Y+pod,xf=-21,xr=24,hw=19;
  box(F,"marble",(xf+xr)/2,Y,0,xr-xf,pod,2*hw);
box(F,"marbleS",(xf+xr)/2,Y,0,xr-xf+.6,.5,2*hw+.6);box(F,"marbleS",(xf+xr)/2,T-.45,0,xr-xf+.5,.45,2*hw+.5);
  /* front stairs in nine steps, the altar on the stairs in the middle */
  for(let k=0;k<9;k++)box(F,"marble",xf-6+k*.667+.333,Y,0,.667,pod*(k+1)/9,2*hw-6);
  for(const s of[-1,1])box(F,"marble",xf-3,Y,s*(hw-1.5),6,pod+.3,3);
  box(F,"marble",xf-4.5,Y,0,3,2.2,5.5);box(F,"marbleS",xf-4.5,Y+2.2,0,3.4,.35,6);
  plane(F,"sectile",(xf+xr)/2,T+.02,0,xr-xf-.5,2*hw-.5,2.4);
  const cHt=17.7,zs=[];for(let i=0;i<8;i++)zs.push(-hw+1.3+i*(2*hw-2.6)/7);
  for(const z of zs)column(F,xf+1.3,T,z,cHt,"cor");
  for(const s of[-1,1])for(let i=1;i<8;i++)column(F,xf+1.3+i*4.9,T,s*(hw-1.3),cHt,"cor");
  /* pronaos: a second row of six inside the front */
  for(let i=1;i<7;i++)column(F,xf+6.2,T,zs[i],cHt,"cor");
  /* cella: marble walls, bronze doors standing open, an apse at the back for the three statues */
  const cx0=xf+10,cx1=xr-.2,cw=13;
  K.room(F,"marble",(cx0+cx1)/2,0,cx1-cx0,2*cw,T,cHt,1.4,[{s:"x-",o:0,w:6.4,h:11.5}],0);
  for(const s of[-1,1])box(F,"bronze",cx0-1.6,T,s*3.3,3,11.4,.2);
  {const Fa=mul(F,M(cx1-1.4-5.5,0,0));const g=flipIn(new THREE.CylinderGeometry(5.5,5.5,cHt,20,1,true,0,Math.PI),Math.PI/2);g.translate(0,T+cHt/2,0);put(g,"marbleS",Fa);
   box(Fa,"marble",2.6,T,0,3.2,1.6,9);
   put(STATUE,"bronzeS",mul(Fa,M(2.6,T+1.6,0),RY(-Math.PI/2),SC(3.2,3.2,3.2)));/* Mars Ultor, helmeted, with the spear */
   put(CARY,"marbleS",mul(Fa,M(2.6,T+1.6,-3),RY(-Math.PI/2),SC(2.6,2.6,2.6)));/* Venus Genetrix */
   put(STATUE,"marbleS",mul(Fa,M(2.6,T+1.6,3),RY(-Math.PI/2),SC(2.8,2.8,2.8)))}/* Divus Iulius */
  for(const s of[-1,1])for(let i=0;i<5;i++)column(F,cx0+3+i*3.6,T,s*(cw-2.6),9,"cor");/* the inner colonnades along the cella walls */
  plane(F,"sectile",(cx0+cx1)/2,T+.03,0,cx1-cx0-2.8,2*cw-2.8,2.4);
  {const g=new THREE.PlaneGeometry(cx1-cx0-2.8,2*cw-2.8);g.rotateX(Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(cx1-cx0)/3.2,uv.getY(i)*2*cw/3.2);put(g,"coffers",mul(F,M((cx0+cx1)/2,T+cHt-.02,0)),true)}
  /* entablature, the tiled roof and the sculptured front pediment */
  const eY=T+cHt;box(F,"marbleS",(xf+xr)/2,eY,0,xr-xf+.2,1.5,2*hw+.2);box(F,"marble",(xf+xr)/2,eY+1.5,0,xr-xf+.2,1.2,2*hw+.2);box(F,"marbleS",(xf+xr)/2,eY+2.7,0,xr-xf+1.2,.8,2*hw+1.2);
  {const g=new THREE.PlaneGeometry(xr-xf-2,2*hw-2);g.rotateX(Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(xr-xf)/3.2,uv.getY(i)*2*hw/3.2);put(g,"coffers",mul(F,M((xf+xr)/2,eY-.02,0)),true)}
  MAT.inscr_mars=inscriptionMat(["MARTI·VLTORI"],12,1.1);put(new THREE.PlaneGeometry(12,1.1),"inscr_mars",mul(F,M(xf-.11,eY+2.1,0),RY(-Math.PI/2)),true);
  const r=8.2,gY=eY+3.5;K.gable(F,"tile",(xf+xr)/2,gY,0,xr-xf+1.4,2*hw+1.4,r,"marble");K.gable(F,"blue",xf-.05,gY+.25,0,.1,(2*hw)*.86,r*.86,"blue")}
 /* --- the quadriga of Augustus in the middle of the square --- */
 {const xq=-48;box(F,"marble",xq,Y,0,8.4,.6,5);box(F,"marble",xq,Y+.6,0,7.6,3.4,4.2);box(F,"marbleS",xq,Y+4,0,8.4,.5,5);
  MAT.inscr_pp=inscriptionMat(["IMP·CAESARI·AVGVSTO","PATRI·PATRIAE","SENATVS·POPVLVSQVE·ROMANVS"],3.6,1.6);put(new THREE.PlaneGeometry(3.6,1.6),"inscr_pp",mul(F,M(xq-3.81,Y+2.4,0),RY(-Math.PI/2)),true);
  for(let i=0;i<4;i++)put(HORSE,"bronzeS",mul(F,M(xq-1,Y+4.5,(i-1.5)*.95),RY(Math.PI),SC(1.25,1.25,1.25)));
  {const c=new THREE.CylinderGeometry(.9,1.1,1.3,12,1,false,-Math.PI/2,Math.PI);put(c,"bronzeS",mul(F,M(xq+1.6,Y+5.4,0)))}
  for(const s of[-1,1]){const w=new THREE.TorusGeometry(.65,.07,6,16);put(w,"bronzeS",mul(F,M(xq+1.6,Y+5.15,s*1.05)))}
  put(STATUE,"bronzeS",mul(F,M(xq+1.6,Y+4.8,0),RY(-Math.PI/2),SC(1.3,1.3,1.3)))}
 b._busy=true};
NOTREE.augusti=1;
{const e=K.Z.buildings.find(b=>b.id==="fori_augusti");const v={type:"augusti",cx:276.7,cz:-284.8,ang:-47,L:100,W:124,floor:15,cert:{pos:"rec",size:"rec",look:"rec"},
 note:"서기전 2년 봉헌. 마르스 울토르 신전(루나 대리석 8주식, 기둥 17.7 m, 뒤쪽 33 m 방화벽에 붙은 구조, 안쪽 애프스에 마르스, 베누스, 신격 율리우스), 지알로 안티코 기둥 회랑과 카리아티드, 유피테르 암몬 방패 아틱, 양쪽 엑세드라의 위인상과 아이네아스, 로물루스, 거상의 방, 광장 가운데 아우구스투스 4두 전차상은 기록. 남서쪽 끝(현대 도로 아래)과 엑세드라 지붕, 벽 높이는 추정"};
 if(e)Object.assign(e,v);else K.Z.buildings.push(Object.assign({id:"fori_augusti",ko:"아우구스투스 포룸",la:"Forum Augusti"},v))}

/* ---------- shared parts for the imperial fora and the temples that follow ---------- */
/* a temple in its own frame Ft: podium centred on the origin, front toward -x.
   o: L,W podium; pod height; cH column height; nF front columns; plan "peri" (all round), "sine" (no columns at the back),
   "pro" (prostyle: columns only in front, rows deep); rows (porch depth in column rows); cella material; insc; gods [[geo,mat,scale]] */
function temple(Ft,Y,o){const L=o.L,W=o.W,pod=o.pod,cH=o.cH,T=Y+pod,hw=W/2,xf=-L/2,xr=L/2,nF=o.nF,plan=o.plan||"peri";
 box(Ft,o.podMat||"marble",0,Y,0,L,pod,W);box(Ft,"marbleS",0,Y,0,L+.6,Math.min(.5,pod*.15),W+.6);box(Ft,"marbleS",0,T-.4,0,L+.5,.4,W+.5);
 const sd=o.stairs!=null?o.stairs:Math.max(2,pod/.3*.33),ns=Math.max(2,Math.round(pod/.3)),sw=o.stairW||W-2;
 for(let k=0;k<ns;k++)box(Ft,"marble",xf-sd+(k+.5)*sd/ns,Y,0,sd/ns,pod*(k+1)/ns,sw);
 if(sw<W-.1)for(const s of[-1,1])box(Ft,"marble",xf-sd/2,Y,s*(sw/2+(W-sw)/4),sd,pod+.25,(W-sw)/2);
 plane(Ft,"sectile",0,T+.02,0,L-.5,W-.5,2.4);
 const r=cH/20,ed=r*1.3+.1,zs=[];for(let i=0;i<nF;i++)zs.push(-hw+ed+i*(W-2*ed)/(nF-1));const sp=(W-2*ed)/(nF-1);
 const cols=[];for(let k=0;k<(o.rows||1);k++)for(const z of zs)cols.push([xf+ed+k*sp,z]);
 let cx0;/* where the cella starts */
 if(plan==="pro"){cx0=xf+ed+(o.rows||1)*sp-.4}
 else{const nS=Math.max(2,Math.round((L-2*ed)/sp));const dx=(L-2*ed)/nS;const last=plan==="sine"?nS:nS;
  for(let i=(o.rows||1);i<=last;i++)for(const s of[-1,1]){if(plan==="sine"&&i===nS)continue;cols.push([xf+ed+i*dx,s*(hw-ed)])}
  if(plan==="peri")for(let i=1;i<nF-1;i++)cols.push([xr-ed,zs[i]]);
  cx0=xf+ed+(o.rows||1)*sp-.4}
 for(const [x,z] of cols)if(o.colMat)gcol(Ft,x,T,z,cH,o.colMat);else column(Ft,x,T,z,cH,"cor");
 const cx1=plan==="peri"?xr-sp*.9:xr-.2,cw=plan==="pro"?hw-.2:hw-sp*.85;
 K.room(Ft,o.cella||"marble",(cx0+cx1)/2,0,cx1-cx0,2*cw,T,cH,1.2,[{s:"x-",o:0,w:Math.min(6,cw*.6),h:Math.min(cH*.65,10)}],0);
 for(const s of[-1,1])box(Ft,"bronze",cx0-1.4,T,s*Math.min(3,cw*.3)*1.05,2.6,Math.min(cH*.65,10),.18);
 {const g=new THREE.PlaneGeometry(cx1-cx0-2.4,2*cw-2.4);g.rotateX(Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(cx1-cx0)/3.2,uv.getY(i)*2*cw/3.2);put(g,"coffers",mul(Ft,M((cx0+cx1)/2,T+cH-.02,0)),true)}
 /* the cult statues against the back wall */
 if(o.gods){const n=o.gods.length;box(Ft,"marble",cx1-2.4,T,0,2.6,1.4,Math.min(2*cw-3,n*3.2));o.gods.forEach(([g,m,sc],i)=>put(g,m,mul(Ft,M(cx1-2.4,T+1.4,(i-(n-1)/2)*3.1),RY(-Math.PI/2),SC(sc,sc,sc))))}
 const eY=T+cH,eh=cH*.2;box(Ft,"marbleS",0,eY,0,L+.2,eh*.42,W+.2);box(Ft,"marble",0,eY+eh*.42,0,L+.2,eh*.33,W+.2);box(Ft,"marbleS",0,eY+eh*.75,0,L+1.2,eh*.25,W+1.2);
 if(plan!=="pro"||true){const g=new THREE.PlaneGeometry(L-1,W-1);g.rotateX(Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*L/3.2,uv.getY(i)*W/3.2);put(g,"coffers",mul(Ft,M(0,eY-.03,0)),true)}
 if(o.insc){MAT["inscr_"+o.id]=inscriptionMat([o.insc],W*.6,eh*.3);put(new THREE.PlaneGeometry(W*.6,eh*.3),"inscr_"+o.id,mul(Ft,M(xf-.11,eY+eh*.58,0),RY(-Math.PI/2)),true)}
 const rr=W*.21,gY=eY+eh;K.gable(Ft,o.roof||"tile",0,gY,0,L+1.4,W+1.4,rr,"marble");if(o.sculpt!==false)K.gable(Ft,"blue",xf-.05,gY+.25,0,.1,W*.86,rr*.86,"blue");
 return {T,cx0,cx1,cw}}
/* a portico along local x from xa to xb on side s (+1/-1 in z): front row at |z|=zf, depth dep, columns of mat */
function portico(F,xa,xb,s,zf,dep,Y,mat,h,o){o=o||{};const L=xb-xa,xc=(xa+xb)/2,st=o.steps||0,P=Y+st*.3,n=Math.max(2,Math.round(L/(h*.48)));
 for(let k=0;k<st;k++)box(F,"marble",xc,Y,s*(zf-st*.45+(k+.5)*.45-1.2),L,.3*(k+1),.45);
 if(st)box(F,"marble",xc,Y,s*(zf-1.2+dep/2+.6),L,st*.3,dep+1.2);
 plane(F,o.floor||"sectile",xc,P+.01,s*(zf+dep/2-.6),L,dep-.6,2.4);
 for(let i=0;i<=n;i++){const x=xa+.8+i*(L-1.6)/n;gcol(F,x,P,s*zf,h,mat);if(o.double&&i%1===0)gcol(F,x,P,s*(zf+dep/2),h,mat)}
 const eY=P+h;box(F,"marbleS",xc,eY,s*zf,L+.4,h*.1,1.2);box(F,"marble",xc,eY+h*.1,s*zf,L+.4,h*.08,1.1);box(F,"marbleS",xc,eY+h*.18,s*(zf+.1),L+.8,h*.05,1.6);
 if(o.double)box(F,"marbleS",xc,eY,s*(zf+dep/2),L,h*.12,.9);
 const top=eY+h*.23;slope(mul(F,M(xc,0,0)),L,s*(zf+.6),top,s*(zf+dep),top+dep*.22,false,false);
 {const g=new THREE.PlaneGeometry(L,dep-.6);g.rotateX(Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*L/3.4,uv.getY(i)*dep/3.4);put(g,"coffers",mul(F,M(xc,eY+h*.1,s*(zf+dep/2-.3))),true)}
 if(o.wall!==false)box(F,o.wallMat||"marble",xc,P,s*(zf+dep+.5),L,top+dep*.22-P,1);
 return {P,top:top+dep*.22}}

/* =====================================================================================================
   Forum of Caesar (Forum Iulium, dedicated 46 BC, rebuilt by Trajan and rededicated 12 May 113).
   Records (Amici 1991; Delfino 2014): a long square closed by double porticoes, shops along the south west
   side under the Capitoline, the Temple of Venus Genetrix at the north west end on a high podium with
   front stairs and side fountains (the Appiades, Ovid Ars 1.81), octastyle, peripteral on three sides;
   in the cella Venus by Arcesilaus, Caesar, and the gilt statue of Cleopatra (Appian BC 2.102); the bronze
   equestrian statue of Caesar before the temple (Suetonius Iul. 61, Statius Silvae 1.1.84).
   Outline from OSM relation 1841081. Guesses: heights of the porticoes, the south east end toward the Curia.
   ===================================================================================================== */
B.caesaris=function(b){const F=frame(b.cx,b.cz,b.ang,0),Y=b.floor;const a=b.ang*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);
 const lv=(x,z,L,Wd)=>levelRect(b.cx+x*ca-z*sa,b.cz+x*sa+z*ca,b.ang,L,Wd,Y-.4,6,false);lv(0,0,170,74);
 const x0=-84,x1=76;box(F,"paveT",(x0+x1)/2,Y-.45,0,x1-x0,.47,37);
 for(const s of[-1,1]){const pt=portico(F,x0+6,x1,s,18.5,14,Y,"granG",9.2,{steps:2,double:true,wallMat:s>0?"tufa":"peperino"});
  if(s>0)for(let i=0;i<14;i++){const x=x0+12+i*(x1-x0-14)/14;const Fb=mul(F,M(x,0,32.5),RY(Math.PI));box(Fb,"dark",0,pt.P,0,2.6,3.4,.06);box(Fb,"travertine",0,pt.P+3.4,.05,3.2,.4,.12)}}
 /* the temple of Venus Genetrix */
 {const Ft=mul(F,M(-60,0,0),RY(Math.PI));const t=temple(Ft,Y,{id:"venus",L:44,W:30,pod:5,cH:15,nF:8,plan:"sine",rows:2,stairs:4,stairW:12,insc:"VENERI·GENETRICI",
   gods:[[STATUE,"marbleS",2.4],[CARY,"marbleS",3],[STATUE,"giltTile",1.9]]});
  /* the Appiades: two fountain basins at the foot of the podium either side of the stairs */
  for(const s of[-1,1]){basin(Ft,-22-4,s*10,6,5,Y+.6,.8);put(STATUE,"marbleS",mul(Ft,M(-26,Y+.6,s*10),RY(-Math.PI/2),SC(1.2,1.2,1.2)))}}
 /* the equestrian statue of Caesar */
 {const xe=-26;box(F,"marble",xe,Y,0,8,.5,4.6);box(F,"marble",xe,Y+.5,0,7.2,3.6,4);box(F,"marbleS",xe,Y+4.1,0,8,.45,4.6);
  put(HORSE,"bronzeS",mul(F,M(xe-.4,Y+4.55,0),SC(2.2,2.2,2.2)));put(RIDER,"bronzeS",mul(F,M(xe-.4,Y+4.55,0),SC(2.2,2.2,2.2)))}
 /* the end wall toward the Capitoline behind the temple */
 box(F,"peperino",x0-1,Y,0,2,22,74);
 b._busy=true};
NOTREE.caesaris=1;

/* =====================================================================================================
   Forum of Nerva (Forum Transitorium, begun by Domitian, dedicated by Nerva in 97).
   Records (Bauer and Morselli; the Colonnacce still standing): a narrow square between high walls with
   columns set close in front of the walls and the entablature breaking out over each one; frieze of women's
   work and the myth of Arachne, the attic with Minerva in relief over each bay; the hexastyle prostyle Temple
   of Minerva at the north east end (standing until 1606), its apse into the Porticus Absidata; the Argiletum
   street ran through it, hence the name.
   Outline from OSM relation 1899639. Guesses: the exact length, the south west end.
   ===================================================================================================== */
B.nervae=function(b){const F=frame(b.cx,b.cz,b.ang,0),Y=b.floor;const a=b.ang*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);
 const lv=(x,z,L,Wd)=>levelRect(b.cx+x*ca-z*sa,b.cz+x*sa+z*ca,b.ang,L,Wd,Y-.4,6,false);lv(-6,0,132,48);
 const x0=-72,x1=60,hw=21;box(F,"paveT",(x0+x1)/2,Y-.45,0,x1-x0,.47,2*hw);
 const n=22,cH=12.2;for(const s of[-1,1]){box(F,"peperino",(x0+x1)/2,Y,s*(hw+1),x1-x0,24,2);
  for(let i=0;i<=n;i++){const x=x0+22+i*(x1-x0-24)/n;const z=s*(hw-1.6);box(F,"marble",x,Y,z,1.9,1.2,1.9);gcol(F,x,Y+1.2,z,cH,"pavon");
   /* the entablature breaks forward over each column */
   const eY=Y+1.2+cH;box(F,"marbleS",x,eY,s*(hw-.9),2.2,1,3.2);box(F,"marble",x,eY+1,s*(hw-.9),2.2,1.1,3.2);box(F,"marbleS",x,eY+2.1,s*(hw-.85),2.8,.6,3.6);
   if(i<n){const xm=x+(x1-x0-24)/n/2;box(F,"marble",xm,eY+2.7,s*(hw-.2),(x1-x0-24)/n-.4,4.2,.4);put(STATUE,"marbleS",mul(F,M(xm,eY+3,s*(hw-.45)),RY(s>0?Math.PI:0),SC(1.7,1.7,.5)))}}
  /* the continuous frieze on the wall between the breaks */
  box(F,"marbleS",(x0+22+x1)/2,Y+1.2+cH,s*(hw+.1),x1-x0-22,2.1,.2)}
 /* the temple of Minerva */
 {const Ft=mul(F,M(x0+12,0,0),RY(Math.PI));temple(Ft,Y,{id:"minerva",L:22,W:16,pod:3.6,cH:14.6,nF:6,plan:"pro",rows:3,stairs:3.2,insc:"MINERVAE",gods:[[STATUE,"marbleS",3.2]]});
  const g=flipIn(new THREE.CylinderGeometry(8,8,18,20,1,true,0,Math.PI),Math.PI/2);g.translate(0,Y+9,0);put(g,"peperino",mul(F,M(x0+1,0,0),RY(Math.PI)))}
 b._busy=true};
NOTREE.nervae=1;

/* =====================================================================================================
   Temple of Peace (Templum Pacis, dedicated by Vespasian in 75).
   Records (Forma Urbis fragments; Fogagnolo and Meneghini excavations 1998 to 2009; Pliny NH 36.102; Josephus BJ 7.158):
   a great square garden with six long beds of Gallic roses and water channels, porticoes on three sides with
   columns of pink Aswan granite, the temple hall in the middle of the south east side with an apse and a
   front of six columns, flanking halls (the library of Peace); spoils of the Jerusalem temple shown there.
   Outline after the zone data and OSM relation 1841167. Guesses: hall heights and the flower bed planting.
   ===================================================================================================== */
const texPink=surface(256,[1/2,1/2],(xc,xh,S,R)=>{xc.fillStyle="#c99a8c";xc.fillRect(0,0,S,S);speck(xc,S,R,11000,.5,"240,215,205","60,40,38",2.2);speck(xc,S,R,2500,.6,"250,235,230","20,15,15",1);speck(xh,S,R,4000,.1,"180,180,180","90,90,90",1.5)},.15,38);
MAT.granR=mkS(texPink,{roughness:.36});
B.pacis=function(b){const F=frame(b.cx,b.cz,b.ang,0),Y=b.floor;const a=b.ang*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);
 const lv=(x,z,L,Wd)=>levelRect(b.cx+x*ca-z*sa,b.cz+x*sa+z*ca,b.ang,L,Wd,Y-.4,8,false);lv(0,0,b.L+4,b.W+4);
 const hl=b.L/2,hw=b.W/2,dep=12;box(F,"paveT",0,Y-.45,0,b.L,.47,b.W);
 /* porticoes of pink granite on three sides, raised on steps, the back walls with niches */
 for(const s of[-1,1])portico(F,-hl,hl-dep,s,hw-dep,dep,Y,"granR",10.5,{steps:3});
 {const Fp=mul(F,RY(Math.PI/2));portico(Fp,-(hw-dep),hw-dep,-1,hl-dep,dep,Y,"granR",10.5,{steps:3})}
 /* the garden: six long beds edged in marble with water channels between them */
 const gx0=-hl+dep+6,gx1=hl-dep-26,gw=hw-dep-6;
 for(let i=0;i<6;i++){const z=-gw+(i+.5)*2*gw/6;box(F,"marbleS",(gx0+gx1)/2,Y,z,gx1-gx0,.45,5.6);plane(F,"lawn",(gx0+gx1)/2,Y+.46,z,gx1-gx0-.6,5,0);
  for(let k=0;k<12;k++)put(new THREE.SphereGeometry(.7,8,6).scale(1,.6,1),"hedge",mul(F,M(gx0+3+k*(gx1-gx0-6)/11,Y+.75,z)))}
 for(let i=0;i<5;i++){const z=-gw+(i+1)*2*gw/6;basin(F,(gx0+gx1)/2,z,gx1-gx0,1.2,Y+.1,.6)}
 /* the temple hall in the middle of the south east side, flanked by the library halls */
 {const xt=hl-14;box(F,"marble",xt-6,Y,0,4,1.8,34);
  for(let i=0;i<6;i++)gcol(F,xt-8.5,Y+1.8,-12.5+i*5,15,"granR");
  box(F,"marbleS",xt-8.5,Y+16.8,0,2.4,2.4,28);
  hall(F,xt+4,0,26,34,Y+1.8,22,{mat:"brick",doors:[{s:"x-",o:0,w:16,h:15}],statues:3});
  {const g=new THREE.CylinderGeometry(11,11,22,20,1,true,0,Math.PI);g.translate(0,Y+1.8+11,0);put(g,"brick",mul(F,M(xt+17,0,0)))}
  box(F,"marble",xt+12,Y+1.8,0,3,1.6,5);put(STATUE,"marbleS",mul(F,M(xt+12,Y+3.4,0),RY(-Math.PI/2),SC(3.8,3.8,3.8)));/* Pax */
  for(const s of[-1,1])hall(F,xt+4,s*(17+14),26,24,Y,18,{mat:"brick",doors:[{s:"x-",o:0,w:5,h:7}]})}
 b._busy=true};
NOTREE.pacis=1;
{const set=(id,v)=>{const e=K.Z.buildings.find(b=>b.id===id);if(e)Object.assign(e,v)};
 set("fori_caesaris",{type:"caesaris",cx:132,cz:-209,ang:41,L:170,W:74,floor:15,cert:{pos:"rec",size:"rec",look:"rec"},note:"서기전 46년 봉헌, 113년 트라야누스가 다시 지어 봉헌. 북서쪽 높은 기단 위 베누스 게네트릭스 신전(8주식, 뒤쪽 기둥 없음), 앞 계단 옆 아피아데스 분수, 신전 안 베누스, 카이사르, 클레오파트라 금상, 신전 앞 카이사르 기마상, 양쪽 이중 회랑과 카피톨리노 쪽 가게들은 기록. 회랑 높이와 남동쪽 끝은 추정"});
 set("fori_nervae",{type:"nervae",cx:247,cz:-170,ang:140,L:132,W:46,floor:14.5,cert:{pos:"rec",size:"rec",look:"rec"},note:"도미티아누스가 짓고 서기 97년 네르바가 봉헌. 벽에 바짝 붙은 기둥과 기둥마다 튀어나온 엔타블러처(콜로나체), 미네르바 부조 아틱, 북동쪽 끝 미네르바 신전(6주 전주식, 1606년까지 서 있었음)은 기록. 정확한 길이와 남서쪽 끝은 추정"});
 set("pacis",{type:"pacis",floor:14,cert:{pos:"rec",size:"rec",look:"rec"},note:"베스파시아누스가 서기 75년 봉헌. 장미 화단 여섯 줄과 물길이 있는 큰 정원, 세 면의 분홍 아스완 화강암 기둥 회랑, 남동쪽 가운데 평화의 신전 홀과 양옆 도서관 홀은 기록(포르마 우르비스, 발굴). 홀 높이와 정원 식재는 추정"})}

/* =====================================================================================================
   The Tiber between the Tiber Island and the Aventine, and the Tiber Island itself.
   The terrain cut the river about 90 m too wide on the city side and left out the island, so the
   Theatre of Marcellus, the Forum Boarium temples and the island stood in the water. The banks below
   are the measured OpenStreetMap water outline (modern embankment, the ancient banks ran close to it
   but were lower and less regular: marked as estimated). Cells the outline calls land get a low bank
   just above the water rising to the old ground inland; cells it calls water are cut below the water.
   ===================================================================================================== */
{const RV=[-844,2611,-863,2579,-909,2458,-978,2275,-1015,2165,-1043,2075,-1058,2029,-1069,1991,-1107,1885,-1109,1859,-1122,1814,-1138,1741,-1140,1733,-1154,1654,-1160,1639,-1164,1623,-1170,1599,-1170,1573,-1167,1519,-1164,1492,-1160,1468,-1146,1427,-1138,1404,-1132,1385,-1109,1339,-1093,1303,-1082,1284,-1071,1273,-1048,1244,-1023,1213,-990,1175,-954,1147,-949,1141,-944,1135,-929,1123,-909,1100,-710,910,-664,868,-645,846,-645,837,-544,735,-477,661,-457,634,-443,614,-419,570,-402,545,-387,513,-378,492,-373,470,-367,441,-368,421,-370,401,-375,377,-387,351,-394,336,-405,323,-416,306,-438,282,-449,271,-454,265,-459,261,-464,257,-467,255,-467,254,-467,253,-480,245,-486,242,-487,242,-488,242,-490,241,-496,238,-502,236,-503,235,-520,227,-517,215,-520,214,-520,213,-519,212,-519,210,-520,209,-520,209,-520,208,-528,205,-532,204,-533,204,-534,205,-534,206,-535,209,-538,210,-543,211,-549,211,-554,210,-566,203,-580,197,-593,191,-640,173,-651,168,-686,156,-714,146,-729,142,-743,139,-768,133,-825,123,-847,119,-868,114,-901,105,-927,95,-951,83,-978,68,-1018,41,-1048,14,-1067,-4,-1079,-12,-1085,-18,-1090,-22,-1088,-24,-1102,-37,-1109,-41,-1115,-48,-1123,-60,-1181,-122,-1293,-243,-1351,-304,-1419,-373,-1479,-433,-1497,-451,-1506,-461,-1525,-485,-1542,-510,-1566,-547,-1587,-586,-1632,-666,-1661,-718,-1689,-772,-1693,-780,-1696,-789,-1698,-792,-1703,-804,-1704,-809,-1706,-817,-1707,-820,-1709,-832,-1711,-845,-1713,-854,-1713,-860,-1714,-870,-1712,-892,-1709,-893,-1706,-895,-1703,-898,-1702,-902,-1702,-905,-1697,-909,-1694,-913,-1693,-918,-1694,-924,-1697,-928,-1696,-931,-1694,-935,-1694,-940,-1696,-943,-1696,-946,-1695,-948,-1694,-953,-1694,-959,-1695,-966,-1693,-979,-1686,-996,-1681,-994,-1681,-995,-1677,-996,-1673,-997,-1670,-999,-1669,-1001,-1667,-1002,-1665,-1004,-1664,-1007,-1664,-1008,-1664,-1009,-1663,-1011,-1663,-1014,-1661,-1016,-1660,-1018,-1659,-1021,-1659,-1023,-1660,-1024,-1662,-1025,-1664,-1025,-1665,-1026,-1667,-1026,-1660,-1035,-1650,-1047,-1637,-1061,-1620,-1078,-1618,-1080,-1573,-1121,-1558,-1131,-1546,-1138,-1533,-1141,-1522,-1143,-1516,-1144,-1509,-1144,-1501,-1145,-1496,-1147,-1487,-1152,-1479,-1157,-1474,-1161,-1467,-1165,-1461,-1169,-1456,-1171,-1443,-1173,-1434,-1172,-1431,-1172,-1426,-1171,-1419,-1168,-1416,-1166,-1412,-1164,-1407,-1163,-1398,-1163,-1385,-1166,-1337,-1173,-1319,-1173,-1250,-1183,-1197,-1190,-1180,-1192,-1112,-1212,-1054,-1233,-997,-1259,-933,-1292,-921,-1306,-881,-1340,-851,-1384,-840,-1406,-830,-1429,-828,-1442,-825,-1460,-823,-1477,-809,-1512,-802,-1574,-807,-1630,-823,-1688,-833,-1713,-840,-1729,-846,-1741,-924,-1880,-943,-1912,-951,-1931,-956,-1942,-961,-1956,-995,-2057,-917,-2081,-881,-1972,-878,-1963,-863,-1935,-847,-1910,-819,-1861,-736,-1724,-719,-1634,-713,-1606,-718,-1510,-719,-1503,-720,-1490,-728,-1471,-749,-1414,-754,-1403,-760,-1390,-766,-1377,-783,-1346,-800,-1323,-816,-1301,-885,-1235,-932,-1204,-952,-1193,-988,-1175,-1014,-1165,-1068,-1142,-1105,-1130,-1150,-1117,-1191,-1108,-1233,-1101,-1274,-1095,-1286,-1093,-1310,-1090,-1322,-1087,-1364,-1071,-1374,-1068,-1391,-1066,-1406,-1065,-1413,-1065,-1425,-1064,-1428,-1064,-1452,-1062,-1458,-1061,-1465,-1060,-1472,-1059,-1484,-1056,-1490,-1054,-1493,-1053,-1503,-1050,-1512,-1046,-1524,-1040,-1532,-1035,-1538,-1031,-1543,-1027,-1549,-1021,-1555,-1016,-1576,-997,-1589,-984,-1595,-975,-1600,-970,-1607,-956,-1612,-945,-1617,-934,-1620,-924,-1621,-918,-1623,-912,-1624,-907,-1624,-903,-1624,-899,-1625,-874,-1623,-858,-1621,-841,-1619,-831,-1617,-824,-1615,-816,-1608,-799,-1603,-788,-1597,-775,-1587,-756,-1556,-697,-1531,-651,-1503,-600,-1488,-575,-1477,-557,-1471,-549,-1462,-536,-1436,-510,-1435,-508,-1422,-492,-1420,-489,-1417,-486,-1366,-433,-1362,-428,-1337,-403,-1288,-354,-1274,-339,-1255,-321,-1165,-224,-1155,-214,-1151,-209,-1098,-153,-1070,-123,-1057,-111,-1051,-108,-1047,-104,-1028,-81,-1015,-70,-1009,-62,-1002,-53,-994,-44,-980,-33,-973,-27,-965,-21,-954,-13,-942,-5,-929,2,-918,8,-908,12,-896,17,-884,21,-875,23,-871,24,-864,26,-856,28,-839,31,-825,32,-812,33,-799,33,-761,33,-738,33,-734,33,-722,33,-699,32,-681,30,-665,28,-643,25,-628,22,-612,20,-600,19,-591,18,-588,18,-579,18,-569,18,-560,18,-552,19,-542,21,-533,22,-521,25,-510,27,-499,31,-488,34,-477,39,-469,46,-464,49,-458,53,-451,59,-444,63,-438,66,-437,67,-432,72,-430,74,-425,83,-421,86,-418,88,-413,90,-410,93,-408,98,-404,101,-400,103,-396,107,-393,111,-389,115,-382,119,-376,127,-358,150,-348,167,-335,190,-325,214,-309,245,-298,279,-290,317,-287,338,-285,372,-285,405,-289,447,-294,474,-300,501,-308,523,-317,546,-342,578,-348,599,-356,616,-391,670,-407,692,-426,718,-465,762,-515,807,-530,822,-536,834,-540,838,-545,842,-549,847,-560,859,-582,879,-608,908,-632,928,-662,955,-771,1048,-799,1074,-828,1100,-868,1142,-939,1218,-998,1286,-1054,1367,-1076,1404,-1085,1443,-1096,1471,-1109,1562,-1109,1599,-1104,1643,-1071,1792,-1059,1842,-1011,1975,-968,2077,-946,2162,-924,2207,-909,2249,-911,2252,-911,2261,-911,2274,-909,2282,-903,2285,-903,2294,-901,2300,-896,2305,-848,2430,-845,2457,-815,2520,-804,2555,-794,2582],IS=[-742,91,-735,91,-730,92,-722,93,-714,94,-702,98,-688,102,-675,107,-660,112,-633,122,-609,131,-578,143,-559,152,-550,155,-544,157,-528,163,-527,165,-526,168,-526,170,-527,176,-527,178,-527,180,-526,181,-525,181,-522,183,-518,184,-514,186,-513,186,-511,186,-511,184,-510,183,-509,184,-506,178,-500,175,-493,179,-486,183,-477,189,-461,198,-460,199,-459,200,-455,202,-442,209,-441,208,-439,205,-420,215,-421,218,-421,219,-418,221,-383,241,-378,244,-374,245,-370,246,-366,245,-362,242,-359,240,-357,237,-355,234,-355,230,-355,227,-355,224,-356,221,-365,204,-368,197,-375,182,-383,169,-392,157,-404,144,-412,135,-420,128,-428,122,-438,117,-448,112,-453,109,-458,106,-460,104,-465,101,-470,97,-476,93,-483,86,-489,81,-495,76,-501,72,-510,68,-519,65,-527,62,-533,60,-541,58,-548,56,-558,54,-566,53,-572,52,-580,53,-588,53,-601,54,-614,56,-620,57,-633,59,-646,62,-658,65,-671,69,-679,72,-684,74,-691,75,-698,76,-704,77,-711,77,-718,77,-723,77,-732,76,-740,74,-766,74,-771,75,-773,76,-774,78,-775,80,-775,82,-774,84,-774,85,-772,87,-769,88,-742,91];
 const pin=(P,x,z)=>{let c=false;for(let a=0,b=P.length-2;a<P.length;b=a,a+=2){const xa=P[a],za=P[a+1],xb=P[b],zb=P[b+1];if((za>z)!==(zb>z)&&x<(xb-xa)*(z-za)/(zb-za)+xa)c=!c}return c};
 const T=K.T,n=T.nx,H=T.h,O=H.slice(),near=new Uint8Array(n*T.nz),wet=new Uint8Array(n*T.nz);
 /* only cells within 120 m of the old river need the test */
 for(let j=0;j<T.nz;j++)for(let i=0;i<n;i++)if(O[j*n+i]<65)for(let dj=-12;dj<=12;dj+=3)for(let di=-12;di<=12;di+=3){const ii=i+di,jj=j+dj;if(ii>=0&&jj>=0&&ii<n&&jj<T.nz)near[jj*n+ii]=1}
 for(let j=0;j<T.nz;j++)for(let i=0;i<n;i++){const k=j*n+i;if(!near[k])continue;const x=T.x0+i*T.step,z=T.z0+j*T.step;wet[k]=pin(RV,x,z)&&!pin(IS,x,z)?1:2}
 /* signed distance to the measured bank (land +, water -) so the water line falls on the bank and not on the 10 m grid */
 const segs=[];for(const P of[RV,IS])for(let a=0,b=P.length-2;a<P.length;b=a,a+=2)segs.push(P[b],P[b+1],P[a],P[a+1]);
 const sdist=(x,z,w)=>{let d=1e9;for(let q=0;q<segs.length;q+=4){const ax=segs[q],az=segs[q+1],bx=segs[q+2],bz=segs[q+3];const ex=bx-ax,ez=bz-az;
   let t=((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez||1);t=t<0?0:t>1?1:t;const dx=x-ax-t*ex,dz=z-az-t*ez;const dd=dx*dx+dz*dz;if(dd<d)d=dd}d=Math.sqrt(d);return w?-d:d};
 for(let j=0;j<T.nz;j++)for(let i=0;i<n;i++){const k=j*n+i;if(!wet[k])continue;const x=T.x0+i*T.step,z=T.z0+j*T.step;
  if(wet[k]===1){const sd=sdist(x,z,true);H[k]=Math.round(Math.max(40,Math.min(O[k],65+sd*3.5)));continue}
  const sd=sdist(x,z,false);
  if(O[k]>=65){if(sd<5)H[k]=Math.round(Math.min(O[k],65+sd*3.5));continue}
  let acc=0,wt=0;for(let dj=-6;dj<=6;dj++)for(let di=-6;di<=6;di++){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=n||jj>=T.nz)continue;const kk=jj*n+ii;
   if(O[kk]>=65){const w=1/(di*di+dj*dj+.5);acc+=O[kk]*w;wt+=w}}
  const base=wt?acc/wt:90;H[k]=Math.round(Math.min(Math.max(base,80),sd<4?65+sd*3.5:79+(sd-4)*1.3))}}

/* =====================================================================================================
   Theatre of Marcellus (Theatrum Marcelli), begun by Caesar, dedicated by Augustus in 13 or 11 BC.
   Records: 41 arches round the curved travertine facade in two storeys of engaged orders, Doric (Tuscan)
   below and Ionic above, under an attic (lost, Corinthian pilasters presumed: estimated); facade about
   32 m high; orchestra 37 m across; 11,000 to 20,000 seats (17,580 in the fourth century catalogue);
   an annular vaulted passage behind the facade with radial vaults, shops in the outer bays; two apsed
   halls flanking the stage building; the audience looked south south west towards the Tiber and the
   island. The curve is fitted to the surviving arcades (OSM): radius 58 m.
   Estimated: the scaenae frons (never excavated), the stage roof, rows and gangways of the cavea,
   the portico at the top of the seats.
   ===================================================================================================== */
/* arched bay as one simple outline (the arch cut into the outline, not a hole touching the edge, which loses the faces) */
const BAYG2={};function bayGeo2(bay,fh,ow,spring,d){const k=[bay,fh,ow,spring,d].map(v=>v.toFixed(2)).join();if(BAYG2[k])return BAYG2[k];
 const sh=new THREE.Shape();sh.moveTo(-bay/2,0);sh.lineTo(-ow/2,0);sh.lineTo(-ow/2,spring);sh.absarc(0,spring,ow/2,Math.PI,0,true);sh.lineTo(ow/2,0);sh.lineTo(bay/2,0);sh.lineTo(bay/2,fh);sh.lineTo(-bay/2,fh);sh.lineTo(-bay/2,0);
 const g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:9});g.translate(0,0,-d/2);return BAYG2[k]=g}
B.marcelli=function(b){const F=frame(b.cx,b.cz,b.ang,0),Y=b.floor,R=b.R||58,RB=R-7.8,OR=b.OR||18.5,TM=84*Math.PI/180;
 const a=b.ang*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);
 {const xm=(b.R||58)/2-15;levelRect(b.cx+xm*ca,b.cz+xm*sa,b.ang,(b.R||58)+40,2*(b.R||58)+8,Y-.05,14,false)}
 const TH=Math.PI/2;/* local angle th: x=cos th, z=sin th; cylinder angle = PI/2 - th */
 const ring=(mat,r0,r1,y,t0,t1,down)=>{const g=new THREE.RingGeometry(r0,r1,Math.max(8,Math.round((t1-t0)*30)),1,down?t0:-t1,t1-t0);g.rotateX(down?Math.PI/2:-Math.PI/2);g.translate(0,y,0);put(g,mat,F)};
 const at=(th,r)=>mul(F,M(r*Math.cos(th),0,r*Math.sin(th)),RY(TH-th));
 /* ---- orchestra and the stepped cavea ---- */
 {const g=new THREE.CircleGeometry(OR,48,-TH,Math.PI);g.rotateX(-Math.PI/2);g.translate(0,Y+.03,0);put(g,"sectile",F)}
 const rows=[];let r=OR,y=Y;const nR=Math.floor((RB-3.3-OR-7.4)/.75),nI=Math.round(nR*.43),nM=Math.round(nR*.36),nS=nR-nI-nM;const step=(d,h,mat,kind)=>{rows.push({r,y,d,h,mat,kind});y+=h;r+=d};
 for(let i=0;i<3;i++)step(1.1,.3,"seatM","pro");step(.9,1.1,"marble","bal");
 for(let i=0;i<nI;i++)step(.75,.42,"seat","ima");step(1.6,1.2,"marble","bal");
 for(let i=0;i<nM;i++)step(.75,.45,"seat","med");step(1.6,1.2,"marble","bal");
 for(let i=0;i<nS;i++)step(.75,.48,"seat","sum");
 const top=y,rT=r;
 for(const s of rows){const c0=TH-TM,c1=TH+TM;
  band(F,s.kind==="bal"?"marble":"tufa",s.r,s.y,s.h,c0,c1,true,72);
  ring(s.mat,s.r,s.r+s.d+.02,s.y+s.h,-TM,TM)}
 ring("travertine",rT,RB,top,-TM,TM);
 /* the gangway stairs: half steps on every row, 7 in the lower seats and 13 above */
 for(const s of rows){if(s.kind==="bal"||s.kind==="pro")continue;const nS=s.kind==="ima"?6:12;
  for(let k=0;k<=nS;k++){const th=-TM+k*2*TM/nS;const m=at(th,s.r+s.d*.75);put(UNITB,"marbleS",mul(m,new THREE.Matrix4().compose(new THREE.Vector3(0,s.y+s.h+s.h/4,0),new THREE.Quaternion(),new THREE.Vector3(.95,s.h/2,s.d*.5))))}}
 /* stepped end walls closing the cavea at the side entrances */
 {const sh=new THREE.Shape();sh.moveTo(OR,Y);for(const s of rows){sh.lineTo(s.r,s.y+s.h);sh.lineTo(s.r+s.d,s.y+s.h)}sh.lineTo(RB,top);sh.lineTo(RB,Y);sh.lineTo(OR,Y);
  const g=new THREE.ExtrudeGeometry(sh,{depth:.6,bevelEnabled:false});for(const s of[-1,1]){const th=s*TM;put(g,"travertine",mul(F,RY(-th),M(0,0,s>0?0:-.6)))}}
 /* summa cavea portico: columns along the top, a lean-to roof against the back wall */
 {const RP=RB-2.6,nC=Math.round(2*TM*RP/3.4);for(let i=0;i<=nC;i++){const th=-TM+i*2*TM/nC;column(F,RP*Math.cos(th),top,RP*Math.sin(th),8,"cor")}
  band(F,"marbleS",RP,top+8,1.1,TH-TM,TH+TM,false,72);band(F,"marbleS",RP,top+8,1.1,TH-TM,TH+TM,true,72);
  const g=new THREE.CylinderGeometry(RB,RP-.4,1.8,72,1,true,TH-TM,2*TM);g.translate(0,top+9.1+.9,0);flipIn(g,TH);put(g,"tile",F);
  ring("plaster",RP-.4,RB,top+9.05,-TM,TM,true)}
 /* ---- back wall of the cavea, ambulatory floors and roof ---- */
 band(F,"tufa",RB,Y,32.6,0,Math.PI,false,96);band(F,"plaster",RB,top,32.6-(top-Y),TH-TM,TH+TM,true,96);
 ring("travertine",RB,R,Y+.03,-TH,TH);
 for(const yy of[Y+11.5,Y+22]){ring("travertine",RB,R-.4,yy,-TH,TH);ring("tufa",RB,R-.4,yy-.02,-TH,TH,true)}
 ring("travertine",RB-.6,R+.9,Y+32.6,-TH,TH);
 /* ---- the facade: 41 bays, Tuscan below, Ionic above, attic ---- */
 const NB=b.NB||41,D=Math.PI/NB,bay=2*R*Math.tan(D/2),d=1.6;
 const storeys=[{y:Y,fh:11.5,ow:3.1,sp:6.4,cr:.5,ion:false},{y:Y+11.5,fh:10.5,ow:3.1,sp:5.6,cr:.44,ion:true}];
 for(const S of storeys){const AV=archivoltGeo(S.ow,S.sp);const ent=S.fh*.14,hc=S.fh-ent;
  for(let i=0;i<NB;i++){const th=-TH+(i+.5)*D;const m=at(th,R-d/2);put(AV,"travertine",mul(m,M(0,S.y,d/2)));
   put(UNITB,"travertine",mul(m,new THREE.Matrix4().compose(new THREE.Vector3(0,S.y+S.sp+S.ow/2+.12,d/2+.1),new THREE.Quaternion(),new THREE.Vector3(.5,.7,.3))));
}
  /* bayGeo stands on y=0: lift the panels */
  for(let i=0;i<=NB;i++){const th=-TH+i*D;const T=mul(at(th,R),M(0,S.y,0)),c=S.cr;
   put(TUSBASE_H,"travertine",mul(T,SC(c,c,c)));put(HALFCOL,"travertine",mul(T,M(0,c*.62,0),SC(c,hc-c*1.24,c)));put(TUSCAP_H,"travertine",mul(T,M(0,hc-c*.62,0),SC(c,c,c)));
   if(S.ion)for(const sx of[-1,1])put(VOLUTE,"travertine",mul(T,M(sx*c*1.05,hc-c*.45,c*.55),SC(c*.42,c*.42,c*.5)))}
  band(F,"travertine",R+S.cr*.55,S.y+hc,ent*.4,0,Math.PI,false,96);
  band(F,"travertine",R+S.cr*.45,S.y+hc+ent*.4,ent*.38,0,Math.PI,false,96);
  band(F,"travertine",R+S.cr*.95,S.y+hc+ent*.78,ent*.22,0,Math.PI,false,96);
  ring("travertine",R-.2,R+S.cr*.95,S.y+S.fh,-TH,TH)}
 for(const S of storeys)for(let i=0;i<NB;i++){const th=-TH+(i+.5)*D;put(bayGeo2(bay,S.fh,S.ow,S.sp,d),"travertine",mul(at(th,R-d/2),M(0,S.y,0)))}
 /* attic: a solid ring with flat pilasters over the columns (estimated) */
 band(F,"travertine",R,Y+22,10.6,0,Math.PI,false,96);band(F,"plaster",R-1.2,Y+22,10.6,0,Math.PI,true,96);
 for(let i=0;i<=NB;i++){const th=-TH+i*D;const T=at(th,R);box(T,"travertine",0,Y+22.4,.12,.9,8.4,.24);box(T,"travertine",0,Y+30.8,.2,1.2,.6,.4)}
 band(F,"travertine",R+.3,Y+31.6,.5,0,Math.PI,false,96);band(F,"travertine",R+.6,Y+32.1,.5,0,Math.PI,false,96);
 for(const s of[-1,1])box(F,"travertine",.3,Y,s*(RB+R)/2,.6,32.6,R-RB+1.2);
 /* shops in the ground floor bays behind the arches: one dark doorway each in the inner wall */
 for(let i=0;i<NB;i+=1){const th=-TH+(i+.5)*D;const m=at(th,RB);box(m,"dark",0,Y,.06,2,3.2,.1)}
 /* ---- stage (pulpitum), scaenae frons, stage roof, stage building, flanking halls ---- */
 const SY=Y+1.5,ZS=Math.round(R*.655);
 box(F,"travertine",-6.25,Y,0,11.5,1.5,2*ZS);plane(F,"wood",-6.25,SY+.01,0,11.3,2*ZS-.2,0);
 for(let k=-8;k<=8;k++)box(F,k%2?"marbleS":"marble",-.48,Y+.2,k*4.4,.1,1.1,k%2?1.6:2.4);
 const doors=[[0,3.6],[-13,3.4],[13,3.4]];const segs=[];let z0=-ZS;for(const [zc,w] of doors.slice().sort((p,q)=>p[0]-q[0])){segs.push([z0,zc-w/2]);z0=zc+w/2}segs.push([z0,ZS]);
 for(const [za,zb] of segs)box(F,"marble",-13,Y,(za+zb)/2,2,24,zb-za);
 for(const [zc,w] of doors){box(F,"marble",-13,SY+7.2,zc,2,24-8.7,w);box(F,"dark",-14.1,SY,zc,.1,7.2,w);box(F,"marbleS",-11.9,SY+7.2,zc,.3,.6,w+1)}
 box(F,"marble",-13,Y,0,2,1.5,2*ZS);
 const zc=[];for(let k=0;k<Math.ceil(ZS/4.25);k++){zc.push(2.125+k*4.25,-2.125-k*4.25)}
 for(const z of zc){if(Math.abs(z)>ZS-1.5)continue;box(F,"marble",-10.6,SY,z,1.3,1.4,1.3);column(F,-10.6,SY+1.4,z,8.4,"cor");box(F,"marble",-10.6,SY+10.9,z,1.1,.8,1.1);column(F,-10.6,SY+11.7,z,6.6,"cor")}
 box(F,"marbleS",-11.3,SY+9.8,0,2.2,1.1,2*ZS-2);box(F,"marbleS",-11.3,SY+18.3,0,2.2,1,2*ZS-2);box(F,"marbleS",-12.4,Y+24,0,3,.7,2*ZS+1);
 {const Fr=mul(F,RY(Math.PI/2));slope(Fr,2*ZS+1,-1,Y+22.4,-12.5,Y+25)}
 box(F,"travertine",-19,Y,0,10,24,2*ZS);box(F,"travertine",-19,Y+24,0,10.6,.6,2*ZS+.6);
 for(const s of[-1,1]){hall(F,-12,s*(ZS+R)/2,24,R-ZS,Y,22,{mat:"travertine",doors:[{s:s>0?"z-":"z+",o:-6,w:4,h:6},{s:"x-",o:0,w:4,h:6}]});
  box(F,"travertine",-12,Y+22,s*(ZS+R)/2,24.6,.6,R-ZS+.6)}
 b._busy=true;return {top,F,RB,rows}};
NOTREE.marcelli=1;
const VOLUTE=(()=>{const g=new THREE.CylinderGeometry(1,1,1,14);g.rotateX(Math.PI/2);return g})();
if(!K.Z.buildings.some(b=>b.id==="theatrum_marcelli"))K.Z.buildings.push({id:"theatrum_marcelli",type:"marcelli",ko:"마르켈루스 극장",la:"Theatrum Marcelli",cx:-356,cz:11,ang:-67.5,L:120,W:120,floor:12,
 cert:{pos:"rec",size:"rec",look:"rec"},note:"카이사르가 시작하고 아우구스투스가 서기전 13년 또는 11년 조카 마르켈루스의 이름으로 봉헌. 41개 아치의 곡면 트래버틴 정면(아래 도리스식, 위 이오니아식), 높이 약 32 m, 오케스트라 지름 37 m, 1만 1천에서 2만 석, 정면 뒤 둥근 통로와 방사형 볼트, 무대 양옆 애프스 홀, 관객이 남남서쪽 테베레 강과 섬을 바라보는 방향은 기록. 곡면 반지름은 남은 아치(OSM)에 맞춤. 맨 위 층(코린트식 추정), 무대 정면, 무대 지붕, 좌석 줄과 통로는 추정"});

/* Temple of Apollo Medicus Sosianus beside the theatre: rebuilt by C. Sosius after 34 BC. Records: it faced almost due south,
   hexastyle with Corinthian columns of Carrara marble on the front and the two sides of the pronaos, engaged half columns on the
   cella, a podium over 4 m high; its front stair was replaced by two side stairs when the theatre was built next to it.
   Size from the OSM outline of the remains (22 by 36 m). Column height estimated. */
B.sosianus=function(b){const Ft=frame(b.cx,b.cz,b.ang,0),Y=b.floor;levelRect(b.cx,b.cz,b.ang,b.L+6,b.W+6,Y-.05,6,true);
 const o={L:b.L,W:b.W,pod:4.4,cH:14.2,nF:6,plan:"pro",rows:1,stairs:.01,stairW:.1,gods:[[STATUE,"marbleS",3.6]]};
 const t=temple(Ft,Y,o);const hw=b.W/2,r=o.cH/20,ed=r*1.3+.1,sp=(b.W-2*ed)/5;
 for(const k of[1,2])for(const s of[-1,1])column(Ft,-b.L/2+ed+k*sp,t.T,s*(hw-ed),o.cH,"cor");
 for(let i=0;i<5;i++)for(const s of[-1,1])gcol(Ft,t.cx0+3+i*(t.cx1-t.cx0-4)/4,t.T,s*t.cw,o.cH,"travertine");
 /* the two side stairs against the pronaos */
 for(const s of[-1,1]){const ns=15;for(let k=0;k<ns;k++)box(Ft,"marble",-b.L/2+6,Y,s*(hw+4.5-(k+.5)*.3),8,4.4*(k+1)/ns,.3)}
 b._busy=true};
NOTREE.sosianus=1;
if(!K.Z.buildings.some(b=>b.id==="apollo_sosianus"))K.Z.buildings.push({id:"apollo_sosianus",type:"sosianus",ko:"아폴로 소시아누스 신전",la:"Aedes Apollinis Medici (Sosiani)",cx:-337,cz:-71,ang:-90,L:34,W:21,floor:13.6,
 cert:{pos:"rec",size:"rec",look:"rec"},note:"서기전 34년 이후 소시우스가 다시 지음. 거의 정남향, 정면 6주 코린트식 카라라 대리석 기둥과 앞방 양옆 기둥, 신실 벽의 붙은 반기둥, 4 m 넘는 기단, 극장이 생기며 앞 계단 대신 양옆 계단을 둔 점은 기록. 크기는 남은 유구(OSM). 기둥 높이와 신상은 추정. 지금 다시 세운 기둥 세 개가 서 있음"});

/* =====================================================================================================
   Forum Boarium by the river: Temple of Portunus and the round Temple of Hercules Victor.
   Portunus (rebuilt about 120 to 80 BC): Ionic, tetrastyle, pseudoperipteral on a high podium with a front stair;
   a porch four columns across and two deep, then five engaged half columns on each long side and four on the back;
   tuff and travertine under stucco. Hercules Victor (about 143 to 132 BC): round peripteral temple 14.8 m across,
   twenty Corinthian columns 10.66 m tall of Greek marble (ten replaced in Luna marble in the first century AD) on a
   stepped tuff base, round cella of travertine and marble. Positions, sizes and turn from the standing temples (OSM).
   Estimated: the Portunus column height, the Hercules roof (lost) and the door to the east.
   ===================================================================================================== */
B.portunus=function(b){const Ft=frame(b.cx,b.cz,b.ang,0),Y=b.floor;
 levelRect(b.cx-6,b.cz+28,b.ang,90,56,Y-.05,12,false);
 const o={L:b.L,W:b.W,pod:2.6,cH:8.9,nF:4,plan:"pro",rows:2,cella:"stucco",podMat:"travertine"};
 const t=temple(Ft,Y,o);const hw=b.W/2;
 /* engaged Ionic half columns: five on each long side, four on the back */
 for(let i=0;i<5;i++)for(const s of[-1,1])column(Ft,t.cx0+.9+i*(t.cx1-t.cx0-1.8)/4,t.T,s*t.cw,o.cH,"ion");
 for(let i=0;i<4;i++)column(Ft,t.cx1,t.T,-t.cw+.9+i*(2*t.cw-1.8)/3,o.cH,"ion");
 b._busy=true};
NOTREE.portunus=1;
B.tholos=function(b){const Y=b.floor,F=frame(b.cx,b.cz,b.ang,0),R=b.D/2,ch=b.ch||10.66,NC=b.n||20;
 levelRect(b.cx,b.cz,0,b.D+8,b.D+8,Y-.05,8,false);
 const cyl=(r0,r1,h,mat,y,seg,open)=>{const g=new THREE.CylinderGeometry(r1,r0,h,seg||64,1,!!open);g.translate(0,y+h/2,0);put(g,mat,F)};
 /* stepped base: three steps all round on a tuff foundation */
 let T;if(b.pod){cyl(R+.3,R+.3,b.pod,b.podMat||"tufa",Y);cyl(R+.5,R+.5,.4,"marbleS",Y);cyl(R+.45,R+.45,.35,"marbleS",Y+b.pod-.35);T=Y+b.pod;
  const n=Math.round(b.pod/.3);for(let k=0;k<n;k++){const run=(n-k)*.32;box(F,"marble",R+run/2-.4,Y,0,run,b.pod*(k+1)/n,5)}}
 else{cyl(R+1.2,R+1.2,.4,"tufa",Y);for(let k=0;k<3;k++)cyl(R+.9-k*.32,R+.9-k*.32,.34,"marble",Y+.4+k*.34);T=Y+.4+3*.34}
 const RC=R-.75;for(let i=0;i<NC;i++){const a=i/NC*TAU;column(F,Math.cos(a)*RC,T,Math.sin(a)*RC,ch,"cor")}
 /* cella with a door on the east (local +x) */
 const rc=R-2.6,ny=24;
 {const gap=.16;const g=new THREE.CylinderGeometry(rc,rc,ch,72,1,true,Math.PI/2+gap,TAU-2*gap);g.translate(0,T+ch/2,0);put(g,"marble",F);
  const g2=new THREE.CylinderGeometry(rc-.7,rc-.7,ch,72,1,true,Math.PI/2+gap,TAU-2*gap);g2.translate(0,T+ch/2,0);flipIn(g2,Math.PI*1.5);put(g2,"plaster",F)}
 box(F,"marble",rc-.35,T+6.2,0,.7,ch-6.2,2.6);box(F,"dark",rc-.6,T,0,.1,6.2,2.4);box(F,"marbleS",rc+.05,T+6.2,0,.25,.5,3.2);
 /* entablature ring and a low conical tiled roof */
 cyl(RC+.6,RC+.6,.9,"marbleS",T+ch,64,true);cyl(RC+.5,RC+.5,.7,"marble",T+ch+.9,64,true);cyl(RC+.9,RC+.9,.3,"marbleS",T+ch+1.6,64,true);
 {const g=new THREE.RingGeometry(rc-.7,RC+.9,64);g.rotateX(Math.PI/2);g.translate(0,T+ch-.02,0);put(g,"coffers",F)}
 cyl(RC+1.1,.4,3.6,"tile",T+ch+1.9,48,false);
 {const g=new THREE.CircleGeometry(rc-.7,48);g.rotateX(-Math.PI/2);g.translate(0,T+.02,0);put(g,"sectile",F)}
 box(F,"marble",-rc+1.6,T,0,1.4,1.3,1.4);put(STATUE,"marbleS",mul(F,M(-rc+1.6,T+1.3,0),RY(Math.PI/2),SC(1.6,1.6,1.6)));
 b._busy=true};
NOTREE.tholos=1;
if(!K.Z.buildings.some(b=>b.id==="aedes_portuni"))K.Z.buildings.push({id:"aedes_portuni",type:"portunus",ko:"포르투누스 신전",la:"Aedes Portuni",cx:-223.3,cz:284.5,ang:72.5,L:20.7,W:11.6,floor:8.6,
 cert:{pos:"rec",size:"rec",look:"rec"},note:"서기전 120년에서 80년 사이 다시 지음. 높은 기단과 앞 계단, 정면 4주 이오니아식, 앞방 기둥 두 줄, 긴 옆면에 반기둥 다섯, 뒤에 넷(유사 주주식), 응회암과 트래버틴에 회반죽 마감은 기록. 지금도 거의 온전히 서 있어 위치, 크기, 방향은 실측. 기둥 높이는 추정"});
if(!K.Z.buildings.some(b=>b.id==="aedes_herculis_victoris"))K.Z.buildings.push({id:"aedes_herculis_victoris",type:"tholos",ko:"헤라클레스 빅토르 신전 (원형 신전)",la:"Aedes Herculis Victoris",cx:-233.8,cz:340,ang:0,D:14.8,L:18,W:18,floor:8.6,
 cert:{pos:"rec",size:"rec",look:"rec"},note:"서기전 143년에서 132년 무렵. 지름 14.8 m, 높이 10.66 m의 코린트식 기둥 20개(그리스 대리석, 1세기에 열 개를 루나 대리석으로 교체), 계단식 응회암 기초, 트래버틴과 대리석의 둥근 신실은 기록. 로마에 남은 가장 오래된 대리석 건물. 지붕(사라짐)과 동쪽 문은 추정"});

/* =====================================================================================================
   Bridges to the Tiber Island. Pons Fabricius (62 BC, still standing): 62 m long, 5.5 m wide, two arches of
   24.5 m on a central pier pierced by a small flood arch, tuff core faced with brick and travertine, the
   curator's inscription over the arches. Pons Cestius (about 46 BC; before its 1880s rebuild): 48 m long, 8.2 m
   wide, a central arch of 23.65 m between two of 5.8 m. Line of each bridge from OSM; the arch rise, the ramps
   to the banks and the parapets are estimated.
   ===================================================================================================== */
B.pons=function(b){const F=frame(b.cx,b.cz,b.ang,0),W=b.W,a=b.ang*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);
 const Ltot=b.parts.reduce((s,p)=>s+p[1],0),xa=-Ltot/2,xb=Ltot/2;
 const gy=x=>Math.max(8.4,heightAt(b.cx+x*ca,b.cz+x*sa));const y0=gy(xa+1),y1=gy(xb-1),yC=b.crown;
 const deck=x=>{const t=(x-xa)/Ltot;return y0+(y1-y0)*t+(yC-(y0+y1)/2)*(1-(2*t-1)**2)};
 const SPR=7,BOT=3.6;const sh=new THREE.Shape();sh.moveTo(xa,BOT);sh.lineTo(xb,BOT);
 for(let i=40;i>=0;i--){const x=xa+i*Ltot/40;sh.lineTo(x,deck(x))}sh.lineTo(xa,BOT);
 const arches=[];let x=xa;for(const p of b.parts){if(p[0]==="s"){const s=p[1],xc=x+s/2;const rise=Math.min(p[2],deck(xc)-1.3-SPR);const Rr=(s*s/4+rise*rise)/(2*rise),yc=SPR+rise-Rr,t0=Math.asin((Rr-rise)/Rr);
   const h=new THREE.Path();h.moveTo(xc-s/2,BOT+.4);h.lineTo(xc+s/2,BOT+.4);h.lineTo(xc+s/2,SPR);h.absarc(xc,yc,Rr,t0,Math.PI-t0,false);h.lineTo(xc-s/2,BOT+.4);sh.holes.push(h);arches.push({xc,Rr,yc,t0})}
  if(p[0]==="p"&&p[2]){const h=new THREE.Path();const xc=x+p[1]/2,yy=SPR+p[2];h.moveTo(xc+1.1,yy);h.absarc(xc,yy,1.1,0,TAU,false);sh.holes.push(h)}
  x+=p[1]}
 const body=new THREE.ExtrudeGeometry(sh,{depth:W,bevelEnabled:false,curveSegments:24});body.translate(0,0,-W/2);put(body,b.mat||"brick",F);
 /* travertine arch rings on both faces */
 for(const A of arches){const r=new THREE.Shape();r.absarc(A.xc,A.yc,A.Rr+1,A.t0,Math.PI-A.t0,false);r.absarc(A.xc,A.yc,A.Rr,Math.PI-A.t0,A.t0,true);
  const g=new THREE.ExtrudeGeometry(r,{depth:W+.3,bevelEnabled:false,curveSegments:24});g.translate(0,0,-(W+.3)/2);put(g,"travertine",F)}
 /* parapets following the deck */
 const pp=new THREE.Shape();pp.moveTo(xa,deck(xa)-.3);for(let i=0;i<=40;i++){const x=xa+i*Ltot/40;pp.lineTo(x,deck(x)+1.1)}for(let i=40;i>=0;i--){const x=xa+i*Ltot/40;pp.lineTo(x,deck(x)-.3)}
 for(const s of[-1,1]){const g=new THREE.ExtrudeGeometry(pp,{depth:.45,bevelEnabled:false});g.translate(0,0,s>0?W/2-.45:-W/2);put(g,"travertine",F)}
 {const g=new THREE.PlaneGeometry(Ltot,W-.9,40,1);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,deck(p.getX(i))+.03);put(g,"selceT",F)}
 /* pointed cutwaters on the piers, up to the springing (Pons Aemilius) */
 if(b.cut){let x=xa;for(const p of b.parts){if(p[0]==="p"){const xc=x+p[1]/2,pw=p[1],h=SPR+1-BOT;for(const s of[-1,1]){const c=new THREE.Shape();c.moveTo(xc-pw/2,s*W/2);c.lineTo(xc,s*(W/2+pw*.62));c.lineTo(xc+pw/2,s*W/2);c.lineTo(xc-pw/2,s*W/2);
   const g=new THREE.ExtrudeGeometry(c,{depth:h,bevelEnabled:false});g.rotateX(Math.PI/2);g.translate(0,BOT+h,0);put(g,"travertine",F);
   const k=new THREE.ConeGeometry(pw*.5,2.2,3,1);k.rotateY(s>0?Math.PI/2:-Math.PI/2);put(k,"travertine",mul(F,M(xc,BOT+h+1.1,s*(W/2+pw*.21)),SC(1,1,1.24)))}}x+=p[1]}}
 if(b.insc){const id="inscr_"+b.id;MAT[id]=inscriptionMat(b.insc,7,1.4);for(const s of[-1,1])put(new THREE.PlaneGeometry(7,1.4),id,mul(F,M(0,deck(0)-1.6,s*(W/2+.03)),RY(s>0?0:Math.PI)),true)}
 for(const e of[xa,xb])levelRect(b.cx+e*ca,b.cz+e*sa,b.ang,8,W+4,gy(e)-.05,6,false);
 b._busy=true};
NOTREE.pons=1;
for(const e of[
 {id:"pons_fabricius",type:"pons",ko:"파브리키우스 다리",la:"Pons Fabricius",cx:-443.9,cz:80.6,ang:131,L:62,W:5.5,crown:19.5,mat:"brick",
  parts:[["a",3.5],["s",24.5,9],["p",6,5.6],["s",24.5,9],["a",3.5]],insc:["L·FABRICIVS·C·F·CVR·VIAR","FACIVNDVM·COERAVIT","IDEMQVE·PROBAVIT"],
  cert:{pos:"rec",size:"rec",look:"rec"},note:"서기전 62년 도로 감독관 루키우스 파브리키우스가 지음. 길이 62 m, 폭 5.5 m, 24.5 m 아치 둘, 가운데 교각의 작은 홍수용 아치, 응회암 심에 벽돌과 트래버틴 마감, 아치 위 비문은 기록. 지금도 쓰는 로마에서 가장 오래된 다리. 강둑으로 내려가는 경사와 난간은 추정"},
 {id:"pons_cestius",type:"pons",ko:"케스티우스 다리",la:"Pons Cestius",cx:-521,cz:195.3,ang:106.8,L:79,W:8.2,crown:18,mat:"travertine",
  parts:[["a",15.5],["s",5.8,2.9],["p",6.4,0],["s",23.65,9],["p",6.4,0],["s",5.8,2.9],["a",15.5]],
  cert:{pos:"rec",size:"rec",look:"est"},note:"서기전 46년 무렵. 1880년대에 다시 짓기 전 길이 48 m, 폭 8.2 m, 가운데 23.65 m 아치와 양옆 5.8 m 아치는 기록(지금 다리의 가운데 아치가 옛것). 지금 강폭에 맞춘 양끝 둑과 아치 높이는 추정"},
 {id:"pons_aemilius",type:"pons",ko:"아이밀리우스 다리",la:"Pons Aemilius",cx:-369.8,cz:278.7,ang:167,L:156,W:9,crown:19.5,mat:"travertine",cut:true,
  parts:[["a",6],["s",12,3.5],["p",7,0],["s",13,4.5],["p",8,4.6],["s",24,9.5],["p",8,4.6],["s",24,9.5],["p",8,4.6],["s",22,8],["p",7,0],["s",11,3.5],["a",6]],
  cert:{pos:"rec",size:"est",look:"est"},note:"로마 최초의 돌다리. 서기전 179년 교각, 서기전 142년 아치, 아우구스투스가 고침. 강 가운데 남은 아치 하나(폰테 로토)의 자리와 방향은 OSM 실측, 남은 아치 폭 약 24 m, 교각의 뾰족한 물가름돌과 홍수 구멍은 남은 유적대로. 아치 여섯 개 구성, 길이(지금 강폭에 맞춤)와 높이는 추정"},
 {id:"pons_aelius",type:"pons",ko:"아일리우스 다리",la:"Pons Aelius",cx:-1420.1,cz:-1123.4,ang:86.4,L:135,W:10.95,crown:18.4,mat:"travertine",cut:true,
  parts:[["a",4],["s",7,3],["p",4,0],["s",7,3],["p",6,0],["s",18,8.5],["p",7,4.2],["s",18,8.5],["p",7,4.2],["s",18,8.5],["p",6,0],["s",7,3],["p",4,0],["s",7,3],["p",4,0],["s",7,3],["a",4]],
  insc:["IMP·CAESAR·DIVI·TRAIANI·PARTHICI·FILIVS","DIVI·NERVAE·NEPOS·TRAIANVS·HADRIANVS·AVG","PONTIF·MAX·TRIB·POTEST·XVIII·COS·III·P·P·FECIT"],
  cert:{pos:"rec",size:"rec",look:"est"},note:"서기 134년 하드리아누스가 자기 영묘로 건너가려고 놓은 다리(지금의 산탄젤로 다리). 가운데 큰 아치 셋과 양쪽 경사로의 작은 아치(영묘 쪽 둘, 시내 쪽 셋), 폭 10.95 m, 길이 약 135 m, 영묘와 한 줄로 놓인 위치는 기록. 비문은 중세 순례 안내서(아인지델른)에 옮겨 적힌 대로. 아치 높이와 난간은 추정. 베르니니의 천사상은 1600년대 것이라 넣지 않음"}
])if(!K.Z.buildings.some(b=>b.id===e.id))K.Z.buildings.push(e);

/* the travertine ship's prow at the downstream tip of the Tiber Island (first century BC, remains with the staff of Aesculapius) */
B.navis=function(b){const P=b.pts,y0=5.2,y1=heightAt(b.cx,b.cz)+.9;
 for(let i=0;i+1<P.length;i++){const [xa,za]=P[i],[xb,zb]=P[i+1];const L=Math.hypot(xb-xa,zb-za),ang=Math.atan2(zb-za,xb-xa)*180/Math.PI;const F=frame((xa+xb)/2,(za+zb)/2,ang,0);
  box(F,"travertine",0,y0,0,L+.6,y1-y0,1.6);box(F,"travertine",0,y1,0,L+.6,.35,2)}
 const F=frame(-358,226,90,0);box(F,"travertine",0,y1-3.4,1.1,2.2,2.6,.15);put(new THREE.CylinderGeometry(.12,.12,2.3,8),"travertine",mul(F,M(0,y1-2.1,1.25)));
 b._busy=true};
if(!K.Z.buildings.some(b=>b.id==="insula_navis"))K.Z.buildings.push({id:"insula_navis",type:"navis",ko:"티베리나 섬 배 모양 뱃머리",la:"Insula Tiberina",cx:-364,cz:232,ang:0,L:30,W:30,
 pts:[[-383,241],[-378,244],[-374,245],[-370,246],[-366,245],[-362,242],[-359,240],[-357,237],[-355,234],[-355,230],[-355,224],[-356,221],[-365,204],[-368,197]],
 cert:{pos:"rec",size:"rec",look:"est"},note:"섬 하류 끝을 배 뱃머리처럼 트래버틴으로 두른 석축(서기전 1세기)과 아스클레피오스 지팡이 부조 유구는 기록. 섬 모양은 실측(OSM). 높이와 마감은 추정. 아스클레피오스 신전은 위치만 알려져 아직 넣지 않음"});

/* =====================================================================================================
   Stadium of Domitian (Stadium Domitiani), finished by AD 86 for Greek athletic games; Piazza Navona keeps its
   arena. Records: arena outline = the piazza (OSM, about 258 by 54 m, curved north end, straight south end);
   outer width about 106 m; seats for about 30,000; outer facade of travertine arcades in two storeys, Ionic half
   columns below and Corinthian above (remains under Piazza di Tor Sanguigna); entrances in the middle of the
   long sides and the ends. Estimated: storey heights, rows and gangways, the top portico, the south end wall.
   ===================================================================================================== */
B.stadium=function(b){const F=frame(b.cx,b.cz,b.ang,0),Y=b.floor,AW=27,XS=-129,XC=102,O=26,OB=19;
 const a=b.ang*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);levelRect(b.cx+13*ca,b.cz+13*sa,b.ang,292,112,Y-.05,10,false);
 const path=o=>{const P=[];const add=(x,z,nx,nz)=>P.push([x+nx*o,z+nz*o,nx,nz]);
  for(let i=0;i<=6;i++)add(XS+(XC-XS)*i/6,-AW,0,-1);
  for(let i=1;i<48;i++){const t=-Math.PI/2+Math.PI*i/48;add(XC+AW*Math.cos(t),AW*Math.sin(t),Math.cos(t),Math.sin(t))}
  for(let i=0;i<=6;i++)add(XC-(XC-XS)*i/6,AW,0,1);return P};
 const V=(x,y,z)=>new THREE.Vector3(x,y,z);
 const mesh=(tris,mat)=>{const pos=[];for(const [p,q,r,want] of tris){const n=q.clone().sub(p).cross(r.clone().sub(p));const ok=n.dot(want)>=0;
   for(const v of ok?[p,q,r]:[p,r,q])pos.push(v.x,v.y,v.z)}const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();put(g,mat,F)};
 const hband=(o0,o1,y,mat,down)=>{const A=path(o0),Bp=path(o1),T=[],w=V(0,down?-1:1,0);for(let i=0;i+1<A.length;i++){const a0=V(A[i][0],y,A[i][1]),a1=V(A[i+1][0],y,A[i+1][1]),b0=V(Bp[i][0],y,Bp[i][1]),b1=V(Bp[i+1][0],y,Bp[i+1][1]);T.push([a0,a1,b1,w],[a0,b1,b0,w])}mesh(T,mat)};
 const vwall=(o,y0,y1,mat,out)=>{const A=path(o),T=[];for(let i=0;i+1<A.length;i++){const w=V((A[i][2]+A[i+1][2])*out,0,(A[i][3]+A[i+1][3])*out);const p0=V(A[i][0],y0,A[i][1]),p1=V(A[i+1][0],y0,A[i+1][1]),q0=V(A[i][0],y1,A[i][1]),q1=V(A[i+1][0],y1,A[i+1][1]);T.push([p0,p1,q1,w],[p0,q1,q0,w])}mesh(T,mat)};
 /* arena sand */
 {const s=new THREE.Shape();s.moveTo(XS,-AW);s.lineTo(XC,-AW);s.absarc(XC,0,AW,-Math.PI/2,Math.PI/2,false);s.lineTo(XS,AW);s.lineTo(XS,-AW);
  const g=new THREE.ShapeGeometry(s,24);g.rotateX(-Math.PI/2);g.translate(0,Y+.04,0);put(g,"sand",F)}
 /* podium and stepped seats */
 let o=0,y=Y;const rows=[];const step=(d,h,kind)=>{rows.push({o,y,d,h,kind});o+=d;y+=h};
 step(.6,2.5,"bal");for(let i=0;i<2;i++)step(1,.3,"pro");for(let i=0;i<10;i++)step(.75,.42,"r");step(1.4,1,"bal");for(let i=0;i<11;i++)step(.75,.42,"r");
 const top=y,oT=o;
 for(const s of rows){vwall(s.o,s.y,s.y+s.h,s.kind==="bal"?"marble":"tufa",-1);hband(s.o,s.o+s.d+.02,s.y+s.h,s.kind==="pro"?"seatM":s.kind==="bal"?"marble":"seat")}
 hband(oT,OB,top,"travertine");
 /* gangway half steps on the seats every 16 m */
 {const P=path(0);let acc=0,next=8;for(let i=0;i+1<P.length;i++){const L=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);while(acc+L>=next){const t=(next-acc)/L;const x=P[i][0]+(P[i+1][0]-P[i][0])*t,z=P[i][1]+(P[i+1][1]-P[i][1])*t,nx=P[i][2],nz=P[i][3];
    const Fs=mul(F,M(x,0,z),RY(Math.atan2(nx,nz)));for(const s of rows)if(s.kind==="r")box(Fs,"marbleS",0,s.y+s.h,s.o+s.d*.75,.95,s.h/2,s.d*.5);next+=16}acc+=L}}
 /* top portico, back wall, ambulatory */
 {const P=path(OB-1.6);let acc=0,next=1.7;for(let i=0;i+1<P.length;i++){const L=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);while(acc+L>=next){const t=(next-acc)/L;column(F,P[i][0]+(P[i+1][0]-P[i][0])*t,top,P[i][1]+(P[i+1][1]-P[i][1])*t,6,"cor");next+=3.4}acc+=L}}
 vwall(OB-1.6,top+6,top+6.8,"marbleS",-1);vwall(OB-1.6,top+6,top+6.8,"marbleS",1);hband(OB-1.9,OB,top+6.8,"tile");hband(OB-1.9,OB,top+6.75,"plaster",true);
 const H1=10.5,H2=9.5,HT=H1+H2;
 vwall(OB,Y,Y+HT,"tufa",1);vwall(OB,top,Y+HT,"plaster",-1);hband(OB,O,Y+.03,"travertine");
 hband(OB,O-.4,Y+H1,"travertine");hband(OB,O-.4,Y+H1-.02,"tufa",true);hband(OB-.4,O+.9,Y+HT,"travertine");
 /* outer arcades: Ionic below, Corinthian above */
 const d=1.6,sec=[[0,6],[6,54],[54,60]];const P=path(O);
 const bays=[],piers=[];{const seg=[];for(let i=0;i+1<P.length;i++)seg.push(Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]));
  const parts=[[0,6,47],[6,54,34],[54,60,47]];for(const [i0,i1,nb] of parts){let L=0;for(let i=i0;i<i1;i++)L+=seg[i];const w=L/nb;
   const at=s=>{let i=i0;while(i<i1-1&&s>seg[i]){s-=seg[i];i++}const t=Math.min(1,s/seg[i]);return [P[i][0]+(P[i+1][0]-P[i][0])*t,P[i][1]+(P[i+1][1]-P[i][1])*t,P[i][2]+(P[i+1][2]-P[i][2])*t,P[i][3]+(P[i+1][3]-P[i][3])*t]};
   for(let k=0;k<nb;k++)bays.push([...at((k+.5)*w),w*1.01]);for(let k=0;k<=nb;k++)piers.push(at(k*w))}}
 const ST=[{y:Y,fh:H1,ow:3,sp:5.6,cr:.46,ion:true},{y:Y+H1,fh:H2,ow:3,sp:5,cr:.4,ion:false}];
 for(const S of ST){const ent=S.fh*.14,hc=S.fh-ent,AV=archivoltGeo(S.ow,S.sp);
  for(const [x,z,nx,nz,w] of bays){const m=mul(F,M(x-nx*d/2,0,z-nz*d/2),RY(Math.atan2(nx,nz)));put(bayGeo2(w,S.fh,S.ow,S.sp,d),"travertine",mul(m,M(0,S.y,0)));put(AV,"travertine",mul(m,M(0,S.y,d/2)))}
  for(const [x,z,nx,nz] of piers){const T=mul(F,M(x,S.y,z),RY(Math.atan2(nx,nz))),c=S.cr;
   put(TUSBASE_H,"travertine",mul(T,SC(c,c,c)));put(HALFCOL,"travertine",mul(T,M(0,c*.62,0),SC(c,hc-c*1.24,c)));
   if(S.ion){put(TUSCAP_H,"travertine",mul(T,M(0,hc-c*.62,0),SC(c,c,c)));for(const sx of[-1,1])put(VOLUTE,"travertine",mul(T,M(sx*c*1.05,hc-c*.45,c*.55),SC(c*.42,c*.42,c*.5)))}
   else{put(TUSCAP_H,"travertine",mul(T,M(0,hc-c*1.1,0),SC(c*.9,c*1.8,c*.9)));put(TUSCAP_H,"travertine",mul(T,M(0,hc-c*.62,0),SC(c*1.1,c,c*1.1)))}}
  vwall(O+S.cr*.55,S.y+hc,S.y+hc+ent*.4,"travertine",1);vwall(O+S.cr*.45,S.y+hc+ent*.4,S.y+hc+ent*.78,"travertine",1);vwall(O+S.cr*.95,S.y+hc+ent*.78,S.y+S.fh,"travertine",1);
  hband(O-.2,O+S.cr*.95,S.y+S.fh,"travertine");hband(O+S.cr*.45,O+S.cr*.95,S.y+hc+ent*.78,"travertine",true)}
 /* shops behind the ground arches */
 for(const [x,z,nx,nz] of bays){const m=mul(F,M(x-nx*(O-OB),0,z-nz*(O-OB)),RY(Math.atan2(nx,nz)));box(m,"dark",0,Y,.06,2,3.2,.1)}
 /* straight south end: a wall with the main gate (estimated) */
 const ZE=AW+O;for(const [za,zb] of[[-ZE,-3],[3,ZE]])box(F,"travertine",XS-.8,Y,(za+zb)/2,1.6,HT,zb-za);
 box(F,"travertine",XS-.8,Y+8,0,1.6,HT-8,6);box(F,"dark",XS+.05,Y,0,.1,8,6);
 for(let k=-10;k<=10;k++){const z=k*5.2;if(Math.abs(z)<4)continue;box(F,"travertine",XS-1.75,Y,z,.3,HT-1,.9)}
 box(F,"travertine",XS-1.2,Y+HT-1,0,1.2,1,2*ZE);box(F,"travertine",XS-.8,Y+HT,0,1.9,.4,2*ZE+.6);
 b._busy=true};
NOTREE.stadium=1;
if(!K.Z.buildings.some(b=>b.id==="stadium_domitiani"))K.Z.buildings.push({id:"stadium_domitiani",type:"stadium",ko:"도미티아누스 경기장 (지금의 나보나 광장)",la:"Stadium Domitiani",cx:-871.3,cz:-792.1,ang:-93.5,L:284,W:106,floor:15.2,
 cert:{pos:"rec",size:"rec",look:"rec"},note:"서기 86년 무렵 도미티아누스가 그리스식 운동경기를 위해 지음. 경기장 바닥 모양은 지금의 나보나 광장 그대로(북쪽 둥근 끝, 남쪽 곧은 끝), 바깥 폭 약 106 m, 약 3만 석, 트래버틴 2층 아치 정면(아래 이오니아식, 위 코린트식 반기둥)은 기록. 층 높이, 좌석 줄과 통로, 맨 위 회랑, 남쪽 끝 벽은 추정"});

/* =====================================================================================================
   Theatre and Porticus of Pompey (dedicated 55 BC, the first stone theatre in Rome; restored by Augustus,
   Domitian after the fire of 80, and others). Records (Forma Urbis, excavations, Gleason): the cavea opened
   east, its curve survives in the street plan (Via di Grotta Pinta: the centre is fitted to it); the Temple
   of Venus Victrix stood at the top of the seats on the axis; behind the stage the great porticus about 180
   by 135 m with a garden of plane trees in rows; at its east end the Curia of Pompey where Caesar was killed,
   later walled up by Augustus (remains behind the Area Sacra). Cavea radius about 75 m. Estimated: the
   elevation of the facade, the seats and the stage, the temple size, the portico order and height, the
   garden layout in detail, the size of the curia.
   ===================================================================================================== */
B.pompeii=function(b){const th=B.marcelli(b);const F=th.F,Y=b.floor,top=th.top,RB=th.RB;
 /* Venus Victrix at the summit: its steps are the seats */
 {const Ft=mul(F,M(RB-5,0,0)),L=24,W=19;box(Ft,"tufa",0,Y,0,L,top-Y,W);
  /* a broad stair down the seats from the temple to the middle gangway */
  const hAt=r=>{let h=Y;for(const q of th.rows)if(q.r<=r)h=q.y+q.h;return h};let x=RB-5-L/2,yy=top;while(yy>hAt(x)+.1&&x>20){box(F,"marble",x-.16,hAt(x-.32)-.05,0,.34,yy-hAt(x-.32)+.05,13);x-=.32;yy-=.24}
  temple(Ft,top,{L,W,pod:3,cH:12,nF:6,plan:"peri",stairs:3,gods:[[STATUE,"marbleS",3.2]],id:"venus_victrix",insc:"VENERI·VICTRICI"})}
 /* the porticus behind the stage */
 const xa=-205,xb=-25,ZP=67.5,dep=9,h=8.5;
 const a=b.ang*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);levelRect(b.cx-115*ca,b.cz-115*sa,b.ang,200,2*ZP+10,Y-.05,12,false);
 for(const s of[-1,1]){portico(F,xa,xb,s,ZP-dep,dep,Y,"granG",h,{double:true,floor:"paveT"});box(F,"brick",(xa+xb)/2,Y,s*(ZP+.3),xb-xa,h+2.2,.6)}
 {const Fe=mul(F,M(xa+dep,0,0),RY(Math.PI/2));portico(Fe,-(ZP-dep),ZP-dep,-1,0,dep,Y,"granG",h,{double:true,floor:"paveT"})}
 plane(F,"path",(xa+dep+xb)/2,Y+.03,0,xb-xa-dep,2*(ZP-dep)-1,0);
 /* garden: two groves of plane trees in rows either side of a central walk, low hedges round the beds */
 const tr=[],cr=[];const R_=rnd(55);
 for(const zr of[-30,-21,21,30])for(let x=xa+dep+10;x<xb-8;x+=9){tr.push([x,zr]);}
 for(const zr of[-25.5,25.5]){plane(F,"lawn",(xa+dep+xb)/2+1,Y+.05,zr,xb-xa-dep-14,15,0);for(const e of[-1,1])box(F,"hedge",(xa+dep+xb)/2+1,Y,zr+e*7.6,xb-xa-dep-14,.9,.6)}
 {const trunk=new THREE.CylinderGeometry(.28,.42,6,8);trunk.translate(0,3,0);const crown=new THREE.IcosahedronGeometry(3.6,1);crown.scale(1,.8,1);
  for(const [x,z] of tr){const s=.85+R_()*.3;put(trunk,"wood",mul(F,M(x,Y,z),SC(s,s,s)));put(crown,"hedge",mul(F,M(x,Y+6.6*s,z),SC(s,s*(.9+R_()*.2),s)))}}
 /* the Curia of Pompey at the east end, walled up (Suetonius) */
 hall(F,xa-9,0,18,26,Y,14,{mat:"tufa",doors:[{s:"x+",o:0,w:2.2,h:3.2}],win:false});box(F,"tile",xa-9,Y+14,0,18.6,.5,26.6);
 b._busy=true};
NOTREE.pompeii=1;
if(!K.Z.buildings.some(b=>b.id==="theatrum_pompeii"))K.Z.buildings.push({id:"theatrum_pompeii",type:"pompeii",ko:"폼페이우스 극장과 회랑",la:"Theatrum et Porticus Pompei",cx:-803,cz:-385,ang:180,R:75,OR:23,NB:47,L:300,W:150,floor:12.4,
 cert:{pos:"rec",size:"rec",look:"est"},note:"서기전 55년 봉헌, 로마 첫 석조 극장. 동쪽으로 열린 관람석(곡선이 지금의 그로타 핀타 길에 남음), 관람석 꼭대기 축 위 베누스 빅트릭스 신전, 무대 뒤 약 180×135 m 회랑과 줄지어 심은 플라타너스 정원, 동쪽 끝 폼페이우스 쿠리아(카이사르 암살 장소, 아우구스투스가 막아 버림)는 기록(포르마 우르비스, 발굴). 반지름 약 75 m. 정면 입면, 좌석, 무대, 신전 크기, 회랑 기둥, 쿠리아 크기는 추정. 바닥은 고대 지면(지금보다 약 5 m 낮음)"});

/* =====================================================================================================
   Area Sacra di Largo Argentina: four Republican temples in a row, all facing east, on the travertine paving
   laid after the fire of AD 80. Outlines from the excavation (OSM). Records: A peripteral hexastyle; B round
   (Aedes Fortunae Huiusce Diei, 101 BC) with a front stair and a colossal statue of Fortuna; C the oldest,
   peripteral without columns at the back, on a high tuff podium; D the largest, prostyle. Column heights estimated.
   ===================================================================================================== */
B.aedes=function(b){const Ft=frame(b.cx,b.cz,b.ang,0),Y=b.floor;levelRect(b.cx,b.cz,b.ang,b.L+4,b.W+4,Y-.05,4,true);
 temple(Ft,Y,Object.assign({L:b.L,W:b.W},b.t));b._busy=true};
NOTREE.aedes=1;
B.areasacra=function(b){const F=frame(b.cx,b.cz,b.ang,0),Y=b.floor;levelRect(b.cx,b.cz,b.ang,b.L,b.W,Y-.05,10,false);plane(F,"paveT",0,Y+.02,0,b.L-2,b.W-2,3);b._busy=true};
for(const e of[
 {id:"area_sacra",type:"areasacra",ko:"아르젠티나 성역 (신전 넷)",la:"Area Sacra di Largo Argentina",cx:-562,cz:-388,ang:0,L:52,W:118,floor:12.4,
  cert:{pos:"rec",size:"rec",look:"rec"},note:"공화정 시대 신전 넷이 동쪽을 보고 나란히 선 성역. 서기 80년 화재 뒤 깐 트래버틴 바닥. 발굴 유구(OSM) 그대로. 서쪽 뒤에 폼페이우스 쿠리아"},
 {id:"aedes_A",type:"aedes",ko:"아르젠티나 신전 A (유투르나 추정)",la:"Aedes A",cx:-561,cz:-427.5,ang:180,L:26,W:17,floor:12.4,t:{pod:2.6,cH:10,nF:6,plan:"peri",podMat:"tufa"},
  cert:{pos:"rec",size:"rec",look:"rec"},note:"서기전 3세기 중반, 6주 주주식. 크기와 방향은 발굴 유구. 기둥 높이 추정. 중세 산 니콜라 성당이 안에 들어섬"},
 {id:"aedes_B",type:"tholos",ko:"아르젠티나 신전 B (오늘의 행운 여신 원형 신전)",la:"Aedes Fortunae Huiusce Diei",cx:-562,cz:-396.5,ang:0,D:16,n:18,ch:9.5,pod:2.4,podMat:"tufa",L:20,W:20,floor:12.4,
  cert:{pos:"rec",size:"rec",look:"rec"},note:"서기전 101년 카툴루스가 봉헌한 원형 신전, 동쪽 앞 계단, 기둥 18개(여섯 개 남음), 높이 8 m 넘는 포르투나 거상(머리 남음)은 기록. 기둥 높이 추정"},
 {id:"aedes_C",type:"aedes",ko:"아르젠티나 신전 C (페로니아 추정)",la:"Aedes C",cx:-565,cz:-372,ang:180,L:22,W:16,floor:12.4,t:{pod:4.2,cH:9,nF:6,plan:"sine",podMat:"tufa"},
  cert:{pos:"rec",size:"rec",look:"rec"},note:"넷 가운데 가장 오래됨(서기전 4세기 말에서 3세기 초), 높은 응회암 기단, 뒤쪽에 기둥 없는 주주식. 도미티아누스 때 다시 지음. 기둥 높이 추정"},
 {id:"aedes_D",type:"aedes",ko:"아르젠티나 신전 D (라레스 페르마리니 추정)",la:"Aedes D",cx:-566,cz:-348,ang:180,L:39,W:20,floor:12.4,t:{pod:3,cH:12,nF:6,plan:"pro",rows:2,podMat:"tufa",cella:"stucco"},
  cert:{pos:"rec",size:"rec",look:"rec"},note:"넷 가운데 가장 큼, 전주식. 절반은 지금 길 아래에 묻혀 있음. 기둥 높이 추정"}
])if(!K.Z.buildings.some(b=>b.id===e.id))K.Z.buildings.push(e);

/* =====================================================================================================
   Ara Pacis Augustae (vowed 13 BC, dedicated 9 BC) on the Via Flaminia, found under Palazzo Fiano.
   Records (the monument survives, reassembled): marble enclosure about 11.6 by 10.6 m on a podium, doors
   on the west (main, with the stair) and east, walls carved in two registers: acanthus scrolls below, a
   meander band, and above the processions of the imperial family and priests (north and south) and the
   panels of Aeneas, the Lupercal, Tellus and Roma (beside the doors); fluted pilasters at the corners;
   inside, the altar on a stepped base with its stair on the west. Position: under the palace, within
   about 20 m (estimated); the reliefs here are carved patterns, not copies of the panels.
   ===================================================================================================== */
const ARA=(()=>{
 const ac=surface(1024,[1,1],(xc,xh,S,R)=>{xc.fillStyle="#ece6da";xc.fillRect(0,0,S,S);xh.fillStyle="#5a5a5a";xh.fillRect(0,0,S,S);
  const spiral=(x,cx,cy,r0,dir,turns,w,col)=>{x.strokeStyle=col;x.lineWidth=w;x.lineCap="round";x.beginPath();for(let t=0;t<=turns*TAU;t+=.08){const r=r0*(1-t/(turns*TAU)*.85);const px=cx+dir*Math.cos(t)*r,py=cy-Math.sin(t)*r;t?x.lineTo(px,py):x.moveTo(px,py)}x.stroke()};
  const leaves=(x,cx,cy,r0,dir,col)=>{x.fillStyle=col;for(let t=.3;t<TAU*1.6;t+=.55){const r=r0*(1-t/(TAU*1.8)*.85);const px=cx+dir*Math.cos(t)*r,py=cy-Math.sin(t)*r;x.beginPath();x.ellipse(px,py,r0*.12,r0*.05,t*dir,0,TAU);x.fill()}};
  for(const x of[xc,xh]){const H=x===xh;const st=H?"#d0d0d0":"#d8cfbc",lf=H?"#bdbdbd":"#cfc5b0";
   /* the central candelabrum stalk and the scrolls springing from it, mirrored */
   x.strokeStyle=st;x.lineWidth=S*.03;x.beginPath();x.moveTo(S/2,S);x.lineTo(S/2,S*.12);x.stroke();
   x.fillStyle=lf;x.beginPath();x.ellipse(S/2,S*.92,S*.12,S*.06,0,0,TAU);x.fill();
   for(const dir of[-1,1])for(const [cy,r] of[[S*.66,S*.2],[S*.3,S*.17]]){const cx=S/2+dir*S*.25;spiral(x,cx,cy,r,dir,1.6,S*.018,st);leaves(x,cx,cy,r,dir,lf);
    x.strokeStyle=st;x.lineWidth=S*.02;x.beginPath();x.moveTo(S/2,cy+r*.9);x.quadraticCurveTo(S/2+dir*r*.5,cy+r*1.05,cx+dir*r*.1,cy+r*.98);x.stroke()}
   /* small flowers and birds between the scrolls */
   for(let i=0;i<14;i++){const px=R()*S,py=R()*S;x.fillStyle=lf;x.beginPath();x.arc(px,py,S*.012,0,TAU);x.fill()}}
  speck(xc,S,R,5000,.06,"255,255,255","90,80,70",2)},.9,41);
 const pr=surface(1024,[1,1],(xc,xh,S,R)=>{xc.fillStyle="#ece6da";xc.fillRect(0,0,S,S);xh.fillStyle="#5a5a5a";xh.fillRect(0,0,S,S);
  /* a procession in two planes, heads at one level (isocephaly), draped figures walking left */
  const n=7;for(const row of[0,1])for(let i=0;i<n;i++){const u=(i+.5+row*.5)/n*S+(R()-.5)*S*.03,h=S*(row?.78:.84),w=S*.075,yb=S*.97;
   for(const x of[xc,xh]){const H=x===xh;const c=H?(row?"#b4b4b4":"#d4d4d4"):(row?"#d6ccb8":"#e2d9c6");x.fillStyle=c;
    x.beginPath();x.moveTo(u-w*.9,yb);x.quadraticCurveTo(u-w*1.1,yb-h*.5,u-w*.55,yb-h*.82);x.lineTo(u+w*.55,yb-h*.82);x.quadraticCurveTo(u+w*1.0,yb-h*.45,u+w*.8,yb);x.fill();
    x.beginPath();x.ellipse(u,yb-h*.9,w*.36,w*.44,0,0,TAU);x.fill();
    x.strokeStyle=H?"#8a8a8a":"rgba(120,105,85,.45)";x.lineWidth=S*.004;for(let k=0;k<4;k++){x.beginPath();x.moveTo(u-w*.6+k*w*.35,yb-h*.78);x.quadraticCurveTo(u-w*.3+k*w*.3,yb-h*.4,u-w*.5+k*w*.4,yb);x.stroke()}
    if(R()<.35){x.strokeStyle=c;x.lineWidth=S*.008;x.beginPath();x.moveTo(u+w*.5,yb-h*.6);x.lineTo(u+w*.7,yb-h*1.0);x.stroke()}}}
  speck(xc,S,R,5000,.06,"255,255,255","90,80,70",2)},.9,43);
 const mk=s=>new THREE.MeshStandardMaterial({map:s.map,normalMap:s.nmap,normalScale:new THREE.Vector2(1.8,1.8),roughness:.6,envMapIntensity:.3});
 MAT.araAc=mk(ac);MAT.araPr=mk(pr);
 const meander=cnv(512,32,(x,w,h)=>{x.fillStyle="#ece6da";x.fillRect(0,0,w,h);x.strokeStyle="#9c9282";x.lineWidth=3;x.beginPath();for(let i=0;i<16;i++){const u=i*32;x.moveTo(u+2,h-4);x.lineTo(u+2,4);x.lineTo(u+26,4);x.lineTo(u+26,h-10);x.lineTo(u+10,h-10);x.lineTo(u+10,12);x.lineTo(u+18,12)}x.stroke()});
 MAT.araMe=new THREE.MeshStandardMaterial({map:tex(meander,[1,1]),roughness:.6});
 return true})();
B.arapacis=function(b){const F=frame(b.cx,b.cz,b.ang,0),Y=b.floor,L=11.6,W=10.6,t=.6,P=1.3,DW=3.6;
 levelRect(b.cx,b.cz,b.ang,24,20,Y-.05,8,false);
 box(F,"marble",0,Y,0,L+1.2,P,W+1.2);box(F,"marbleS",0,Y+P-.25,0,L+1.4,.25,W+1.4);
 const ns=Math.round(P/.18);for(let k=0;k<ns;k++)box(F,"marble",-(L+1.2)/2-(ns-k)*.32+.16,Y,0,.32,P*(k+1)/ns,6.4);
 const T=Y+P,H=4.6;
 /* walls with the west and east doors */
 for(const s of[-1,1])box(F,"marble",0,T,s*(W/2-t/2),L,H,t);
 for(const s of[-1,1])for(const e of[-1,1])box(F,"marble",s*(L/2-t/2),T,e*(DW/2+(W/2-DW/2)/2),t,H,W/2-DW/2);
 for(const s of[-1,1])box(F,"marble",s*(L/2-t/2),T+H-.9,0,t,.9,DW);
 /* carved registers on the outside: a relief plane on each face piece */
 const face=(x,z,ry,len)=>{const Fs=mul(F,M(x,0,z),RY(ry));
  const pl=(mat,y,h,rep)=>{const g=new THREE.PlaneGeometry(len,h);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*len/rep,uv.getY(i));put(g,mat,mul(Fs,M(0,y+h/2,.02)),true)};
  pl("araAc",T+.35,1.85,2.2);pl("araMe",T+2.2,.28,.9);pl("araPr",T+2.48,1.62,3.6);box(Fs,"marbleS",0,T,.03,len,.35,.12);box(Fs,"marbleS",0,T+4.1,.08,len+.2,.5,.3)};
 for(const s of[-1,1])face(0,s*W/2,s>0?0:Math.PI,L-.8);
 for(const s of[-1,1])for(const e of[-1,1]){const len=W/2-DW/2-.4;face(s*L/2,e*(DW/2+len/2+.05),s>0?Math.PI/2:-Math.PI/2,len)}
 /* fluted corner pilasters */
 for(const s of[-1,1])for(const e of[-1,1])box(F,"marbleS",s*(L/2-.25),T,e*(W/2-.25),.95,H-.5,.95);
 /* the altar: a stepped base, the stair on the west, the table with its side wings */
 box(F,"marble",.4,T,0,7.2,.6,6.2);for(let k=0;k<4;k++)box(F,"marble",-2.6-k*.35,T,0,.35,.6+.28*(4-k),3);
 box(F,"marble",.9,T+.6,0,5.6,1.2,5);box(F,"marble",1.6,T+1.8,0,3.6,1.3,4.4);box(F,"marbleS",1.6,T+3.1,0,3.9,.22,4.7);
 for(const e of[-1,1]){box(F,"marble",1.6,T+3.3,e*2.05,3.4,.5,.45);put(new THREE.CylinderGeometry(.28,.28,3.2,12).rotateZ(Math.PI/2),"marbleS",mul(F,M(1.6,T+4.0,e*2.05)))}
 b._busy=true};
NOTREE.arapacis=1;
if(!K.Z.buildings.some(b=>b.id==="ara_pacis"))K.Z.buildings.push({id:"ara_pacis",type:"arapacis",ko:"아우구스투스 평화의 제단 (아라 파키스)",la:"Ara Pacis Augustae",cx:-366,cz:-1286,ang:0,L:16,W:14,floor:16.6,
 cert:{pos:"est",size:"rec",look:"rec"},note:"서기전 13년 서원, 서기전 9년 봉헌. 플라미니우스 길 옆, 지금의 피아노 궁 아래에서 발견. 약 11.6×10.6 m 대리석 울타리, 서쪽 주 출입구와 계단, 동쪽 문, 아래 아칸서스 덩굴과 위 행렬 부조, 구석 세로 홈 기둥, 안쪽 계단 위 제단은 기록(지금 다시 맞춰 남아 있음). 정확한 자리는 궁 아래 약 20 m 안에서 추정, 부조는 무늬로 나타냄(실제 장면을 그대로 옮긴 것은 아님)"});

/* =====================================================================================================
   Porticus Octaviae (built by Augustus in the name of his sister Octavia after 27 BC over the Porticus
   Metelli; burnt AD 80 and restored; the Severan rebuilding of 203 is later than our date). Records: the
   propylon still stands in Via del Portico d'Ottavia (OSM way 123530471), double tetrastyle Corinthian front
   to the outside and to the court; the Forma Urbis shows a double colonnaded square about 119 by 132 m with
   two temples side by side facing the propylon: Iuppiter Stator by Hermodorus of Salamis, the first marble
   temple in Rome, peripteral (Vitruvius 3.2.5), and Iuno Regina; the Curia and Schola Octaviae with the
   library at the back (Pliny NH 36). Guesses: column heights, the sizes of the temples and the halls.
   ===================================================================================================== */
B.octaviae=function(b){const F=frame(b.cx,b.cz,b.ang,0),Y=b.floor,DL=b.L/2,HW=b.W/2,dep=8,h=7.6;
 levelRect(b.cx,b.cz,b.ang,b.L+14,b.W+6,Y-.05,10,false);
 plane(F,"paveT",0,Y+.02,0,b.L-2*dep-2,b.W-2*dep-2,3);
 /* the two long sides */
 for(const s of[-1,1])portico(F,-DL,DL,s,HW-dep-1,dep,Y,"marble",h,{double:true,floor:"paveT"});
 /* the back, and the front either side of the propylon */
 {const Fe=mul(F,M(DL-dep-1,0,0),RY(Math.PI/2));portico(Fe,-(HW-dep-1),HW-dep-1,1,0,dep,Y,"marble",h,{double:true,floor:"paveT"})}
 {const Fe=mul(F,M(-DL+dep+1,0,0),RY(Math.PI/2));for(const [za,zb] of[[-(HW-dep-1),-10.4],[10.4,HW-dep-1]]){const r=portico(Fe,za,zb,-1,0,dep,Y,"marble",h,{double:true,floor:"paveT",wall:false});
  /* the front is open to the street: an outer colonnade instead of a wall */
  const L=zb-za,xc=(za+zb)/2,n=Math.max(2,Math.round(L/(h*.48)));for(let i=0;i<=n;i++)gcol(Fe,za+.8+i*(L-1.6)/n,Y,-dep,h,"marble");
  box(Fe,"marbleS",xc,Y+h,-dep,L+.4,h*.12,1.2);box(Fe,"marble",xc,Y+h*1.12,-dep,L+.4,r.top-Y-h*1.12,1)}}
 /* propylon: stair to the street, four columns on each face, pediment on both */
 {const Fp=mul(F,M(-DL+.5,0,0)),PL=11.2,PW=19.6,P=1.2,cH=9.2;
  box(Fp,"marble",0,Y,0,PL,P,PW);
  for(let k=0;k<5;k++)box(Fp,"marble",-PL/2-(5-k)*.34+.17,Y,0,.34,P*(k+1)/5,PW-1);
  plane(Fp,"sectile",0,Y+P+.02,0,PL-.4,PW-.4,2.4);
  for(const x of[-PL/2+.9,PL/2-.9])for(const z of[-6.9,-2.3,2.3,6.9])column(Fp,x,Y+P,z,cH,"cor");
  for(const s of[-1,1]){box(Fp,"brick",0,Y+P,s*(PW/2-.6),PL-3.2,cH,1.2);box(Fp,"marble",0,Y+P,s*(PW/2-.6),PL-3.2,.5,1.4)}
  const eY=Y+P+cH,eh=cH*.21;box(Fp,"marbleS",0,eY,0,PL+.2,eh*.42,PW+.2);box(Fp,"marble",0,eY+eh*.42,0,PL+.2,eh*.33,PW+.2);box(Fp,"marbleS",0,eY+eh*.75,0,PL+1,eh*.25,PW+1);
  {const g=new THREE.PlaneGeometry(PL-1,PW-1);g.rotateX(Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*PL/3.2,uv.getY(i)*PW/3.2);put(g,"coffers",mul(Fp,M(0,eY-.03,0)),true)}
  K.gable(Fp,"tile",0,eY+eh,0,PL+1.2,PW+1.2,PW*.2,"marble")}
 /* the two temples, side by side, fronts toward the propylon */
 const TX=6;
 {const Ft=mul(F,M(TX,0,25));temple(Ft,Y,{L:38,W:21,pod:2.4,cH:11,nF:6,plan:"peri",gods:[[STATUE,"marbleS",3]],id:"iovis_statoris"})}
 {const Ft=mul(F,M(TX-2,0,-25));temple(Ft,Y,{L:34,W:19,pod:2.4,cH:10.4,nF:6,plan:"pro",rows:2,gods:[[STATUE,"marbleS",2.8]],id:"iunonis_reginae"})}
 /* Curia and Schola Octaviae with the library, behind the temples */
 hall(F,DL-dep-10,0,16,40,Y,13,{mat:"plaster",doors:[{s:"x-",o:0,w:4,h:6},{s:"x-",o:-12,w:2.4,h:4},{s:"x-",o:12,w:2.4,h:4}],win:false});
 box(F,"tile",DL-dep-10,Y+13,0,16.6,.5,40.6);
 b._busy=true};
NOTREE.octaviae=1;
if(!K.Z.buildings.some(b=>b.id==="porticus_octaviae"))K.Z.buildings.push({id:"porticus_octaviae",type:"octaviae",ko:"옥타비아 회랑과 두 신전",la:"Porticus Octaviae",cx:-387.5,cz:-139.8,ang:-63.4,L:132,W:119,floor:13.2,
 cert:{pos:"rec",size:"rec",look:"est"},note:"아우구스투스가 누이 옥타비아의 이름으로 세운 회랑(서기 80년 화재 뒤 복구, 지금 남은 모습은 203년 세베루스 재건이라 이 시대보다 늦음). 지금도 서 있는 정문(프로필론)의 위치와 방향, 앞뒤 네 기둥 코린트식 정면, 포르마 우르비스의 이중 열주 사각 회랑 약 119×132 m, 정문을 향해 나란히 선 유피테르 스타토르 신전(로마 첫 대리석 신전, 사방 기둥)과 유노 레기나 신전, 뒤편 옥타비아 쿠리아와 도서관은 기록. 기둥 높이, 두 신전과 홀의 크기와 배치 세부는 추정"});

/* =====================================================================================================
   Saepta Iulia (planned by Caesar, dedicated by Agrippa 26 BC, burnt AD 80, restored by Domitian and again
   by Hadrian). Records (Forma Urbis fragments 35hh, 36a and others; Gatti 1937; remains east of the Pantheon
   and under the Palazzo Doria): a travertine enclosure about 310 by 120 m running north to south on the
   Agrippan grid of the Pantheon, a long open court framed by covered porticoes, the Porticus Argonautarum on
   the west (its back wall still stands beside the Pantheon) and the Porticus Meleagri on the east, an arcade
   of at least eight openings at the north end, a solid party wall to the Diribitorium on the south.
   Piers about 1.7 m square under the Palazzo Doria. Guesses: heights, column rhythm, the second storey.
   ===================================================================================================== */
B.saepta=function(b){const F=frame(b.cx,b.cz,b.ang,0),Y=b.floor,DL=b.L/2,HW=b.W/2,dep=13,h=9;
 levelRect(b.cx,b.cz,b.ang,b.L+6,b.W+6,Y-.05,8,false);
 plane(F,"paveT",0,Y+.15,0,b.L-2,b.W-2*dep-2,3);
 for(const s of[-1,1]){portico(F,-DL+1,DL-1,s,HW-dep-1,dep,Y,"marble",h,{double:true,floor:"paveT",wallMat:"travertine"});
  /* the upper storey of the outer wall, travertine with windows over the roof */
  box(F,"travertine",0,Y+h*1.23+dep*.22,s*(HW-.5),b.L,3.2,1)}
 /* north end: an arcade of eight openings */
 {const n=8,w=(b.W-2)/n;for(let i=0;i<=n;i++){const z=-HW+1+i*w;box(F,"travertine",-DL+.6,Y,z,1.8,h+2.4,1.8)}
  for(let i=0;i<n;i++){const z=-HW+1+(i+.5)*w;box(F,"travertine",-DL+.6,Y+h-.6,z,1.8,3,w-1.8)}
  box(F,"marbleS",-DL+.6,Y+h+2.4,0,2.2,.7,b.W)}
 /* south end: solid party wall to the Diribitorium, with the vote bridge (pons) as a raised walk inside */
 box(F,"travertine",DL-.5,Y,0,1,h+3,b.W);
 box(F,"marble",DL-6,Y,0,7,1.6,b.W-2*dep-6);for(let k=0;k<6;k++)box(F,"marble",DL-10-k*.32,Y,0,.32,1.6*(6-k)/6,6);
 /* works of art Pliny saw here: groups on bases along the court */
 for(let i=-3;i<=3;i++)if(i){box(F,"marble",i*38,Y,0,2.4,1.4,2.4);put(STATUE,"marbleS",mul(F,M(i*38,Y+1.4,0),RY(i>0?0:Math.PI),SC(2.4,2.4,2.4)))}
 b._busy=true};
NOTREE.saepta=1;
if(!K.Z.buildings.some(b=>b.id==="saepta_iulia"))K.Z.buildings.push({id:"saepta_iulia",type:"saepta",ko:"사이프타 율리아 (투표장 회랑)",la:"Saepta Iulia",cx:-459,cz:-655,ang:86.1,L:310,W:120,floor:14,
 cert:{pos:"rec",size:"rec",look:"est"},note:"카이사르가 계획하고 아그리파가 서기전 26년 봉헌한 민회 투표장. 서기 80년 화재 뒤 도미티아누스와 하드리아누스가 다시 지음. 판테온 바로 동쪽, 남북 약 310×120 m 트래버틴 울타리, 가운데 열린 마당, 서쪽 아르고나우타이 회랑(뒷벽이 판테온 옆에 남음)과 동쪽 멜레아그로스 회랑, 북쪽 끝 여덟 칸 아케이드, 남쪽 디리비토리움과의 막힌 벽은 기록(포르마 우르비스 조각, 발굴). 이 시대엔 투표보다 사치품 시장과 구경거리 장소. 높이, 기둥 간격, 2층 여부, 조각 배치는 추정"});

/* =====================================================================================================
   Iseum et Serapeum Campense (sanctuary of Isis and Serapis, rebuilt by Domitian after AD 80, Hadrianic
   work). Records: Forma Urbis (beside the Saepta: a southern part with a semicircular apse and exedrae, a
   court with porticoes, an entrance on the east), finds (the Serapeum under Santo Stefano del Cacco, the
   Isis temple east of Santa Maria sopra Minerva, the Piè di Marmo foot, pairs of small red granite
   obelisks from Syene now at the Pantheon, the Minerva and elsewhere, sphinxes). About 220 by 70 m, north
   to south on the grid of the Saepta. Guesses: the elevations, the shape of the Isis temple, heights.
   ===================================================================================================== */
MAT.granR=mkS(surface(256,[1/2,1/2],(xc,xh,S,R)=>{xc.fillStyle="#9c5a4c";xc.fillRect(0,0,S,S);speck(xc,S,R,14000,.55,"214,150,130","40,26,24",2.2);speck(xc,S,R,3000,.6,"236,200,190","20,14,14",1);
 speck(xh,S,R,5000,.1,"180,180,180","90,90,90",1.5)},.15,37),{roughness:.34});
function obelisk(F,x,y,z,h){const b=h*.1;box(F,"marble",x,y,z,b*2.4,h*.16,b*2.4);box(F,"marbleS",x,y+h*.16,z,b*2.1,h*.04,b*2.1);
 const g=new THREE.CylinderGeometry(b*.7*Math.SQRT2/2*1.0,b*Math.SQRT2/2,h*.9,4,1);g.rotateY(Math.PI/4);g.translate(0,h*.2+h*.45,0);put(g,"granR",mul(F,M(x,y,z)));
 const c=new THREE.ConeGeometry(b*.7*Math.SQRT2/2,h*.07,4);c.rotateY(Math.PI/4);c.translate(0,h*1.1+h*.035,0);put(c,"bronze",mul(F,M(x,y,z)))}
function sphinx(F,x,y,z,rot){const S=mul(F,M(x,y,z),RY(rot));box(S,"marble",0,y*0,0,2.6,.5,1.1);box(S,"granG",.1,.5,0,2.2,.55,.9);box(S,"granG",-.95,.5,0,.7,1.25,.8);box(S,"granG",-1.05,1.75,0,.55,.45,.55)}
B.iseum=function(b){const F=frame(b.cx,b.cz,b.ang,0),Y=b.floor,DL=b.L/2,HW=b.W/2;
 levelRect(b.cx,b.cz,b.ang,b.L+4,b.W+4,Y-.05,8,false);
 /* the enclosure wall, brick faced with stucco */
 box(F,"plaster",-DL+.5,Y,0,1,11,b.W);
 /* north court: porticoes on the long sides, entrance arch on the east side */
 const xN0=-DL+1,xN1=-30;
 for(const s of[-1,1])portico(F,xN0,xN1,s,HW-8,7,Y,"granG",7.5,{floor:"paveT"});
 plane(F,"paveT",(xN0+xN1)/2,Y+.03,0,xN1-xN0,b.W-16,3);
 const xg=(xN0+xN1)/2;box(F,"plaster",0,Y,HW-.5,b.L,11,1);box(F,"plaster",(-DL+xg-7)/2,Y,-HW+.5,xg-7+DL,11,1);box(F,"plaster",(xg+7+DL)/2,Y,-HW+.5,DL-xg-7,11,1);
 B.arch({_frame:mul(F,M(xg,Y,-HW+.5)),_y0:Y,L:14,W:4,h:13,cx:0,cz:0,ang:0,front:1});
 /* the gate wall between the north court and the obelisk court */
 for(const s of[-1,1])box(F,"plaster",xN1,Y,s*(HW/2+5),1,9,HW-10);
 /* middle court: obelisks in pairs and sphinxes along the axis, the temple of Isis in the centre */
 plane(F,"paveT",(xN1+DL)/2,Y+.03,0,DL-xN1,b.W-2,3);
 for(const x of[-22,-8,22,36])for(const s of[-1,1])obelisk(F,x,Y,s*12,6.3);
 for(let x=-26;x<40;x+=6)for(const s of[-1,1])sphinx(F,x,Y,s*6,s>0?-Math.PI/2:Math.PI/2);
 {const Ft=mul(F,M(7,0,0));temple(Ft,Y,{L:18,W:11,pod:2,cH:8,nF:4,plan:"pro",colMat:"granG",gods:[[STATUE,"marbleS",2.4]],id:"isidis"})}
 /* south end: the Serapeum, a hemicycle with a half dome, flanked by exedrae */
 const RS=26,xs=DL-RS-1;
 {const Fs=mul(F,M(xs,0,0));band(Fs,"plaster",RS,Y,13,0,Math.PI,false,40);band(Fs,"marble",RS-.8,Y,13,0,Math.PI,true,40);
  /* a columned hemicycle inside the wall (the roofing of the Serapeum is not known) */
  for(let i=1;i<14;i++){const t=i/14*Math.PI;gcol(Fs,Math.sin(t)*(RS-7),Y,Math.cos(t)*(RS-7),9,"granG")}
  {const g=new THREE.RingGeometry(RS-7.6,RS-.6,40,1,-Math.PI/2,Math.PI);g.rotateX(Math.PI/2);put(g,"coffers",mul(Fs,M(0,Y+9.6,0)));const r=new THREE.RingGeometry(RS-7.6,RS,40,1,-Math.PI/2,Math.PI);r.rotateX(-Math.PI/2);put(r,"tile",mul(Fs,M(0,Y+10.4,0)))}
  band(Fs,"marbleS",RS-7,Y+9,1.4,0,Math.PI,false,40);band(Fs,"marbleS",RS-7.1,Y+9,1.4,0,Math.PI,true,40);
  {const g=new THREE.CircleGeometry(RS,32,-Math.PI/2,Math.PI);g.rotateX(-Math.PI/2);put(g,"sectile",mul(Fs,M(0,Y+.04,0)))}
  box(Fs,"marble",RS*.55,Y,0,4,1.6,6);put(STATUE,"marbleS",mul(Fs,M(RS*.55,Y+1.6,0),RY(-Math.PI/2),SC(3.4,3.4,3.4)));
  for(const s of[-1,1]){const Fe=mul(Fs,M(-6,0,s*(RS+5)));band(Fe,"plaster",6,Y,11,s>0?Math.PI/2:-Math.PI/2,s>0?Math.PI*1.5:Math.PI/2,false,20)}}
 b._busy=true};
NOTREE.iseum=1;
if(!K.Z.buildings.some(b=>b.id==="iseum_campense"))K.Z.buildings.push({id:"iseum_campense",type:"iseum",ko:"이시스와 세라피스 성역 (이세움 캄펜세)",la:"Iseum et Serapeum Campense",cx:-364,cz:-688,ang:86.1,L:220,W:70,floor:14,
 cert:{pos:"rec",size:"rec",look:"est"},note:"서기 80년 화재 뒤 도미티아누스가 다시 지은 이집트 신 이시스와 세라피스의 성역. 사이프타 율리아 바로 동쪽, 남북 약 220×70 m. 남쪽 반원 후진과 작은 엑세드라(세라페움, 지붕 모양은 알 수 없어 열주 반원으로 둠, 지금 산토 스테파노 델 카코 아래), 회랑 둘린 마당과 동쪽 입구, 가운데 이시스 신전(산타 마리아 소프라 미네르바 동쪽), 시에네산 붉은 화강암 작은 오벨리스크 쌍과 스핑크스는 기록(포르마 우르비스, 발굴, 지금 판테온과 미네르바 광장의 오벨리스크). 건물 입면, 이시스 신전 모양, 높이는 추정"});

/* =====================================================================================================
   Houses. Each one is built from its own record: a surviving Roman house in the city, or a measured plan from
   Ostia, Pompeii or Herculaneum chosen for the lot. B.insula builds a Hadrianic apartment block: a row of
   tabernae with mezzanines (pergulae) on the street, wide travertine lintels, upper floors with windows in
   brick, an optional balcony on corbels (as at the Casa di Diana, Ostia) and an optional inner court with an
   arcade (Casa dei Dipinti, Ostia). Window rhythm, finish and storeys come from each entry, not a template.
   ===================================================================================================== */
MAT.brickO=mkS(surface(512,[1/2,1/2],(xc,xh,S,R)=>{xc.fillStyle="#8f5a44";xc.fillRect(0,0,S,S);xh.fillStyle="#6a6a6a";xh.fillRect(0,0,S,S);const rows=44,rh=S/rows;
 for(let r=0;r<rows;r++){let u=-(r%2)*S/16;while(u<S){const w=S/9+R()*S/30;const v=R();xc.fillStyle=`rgb(${128+v*40|0},${76+v*30|0},${56+v*20|0})`;xc.fillRect(u+1,r*rh+1.5,w-2,rh-3);xh.fillStyle=`rgb(${150+R()*30|0},${150},${150})`;xh.fillRect(u+1,r*rh+1.5,w-2,rh-3);u+=w}}
 xc.fillStyle="rgba(210,200,180,.08)";for(let r=0;r<rows;r++)xc.fillRect(0,r*rh,S,1.5)},.5,41),{roughness:.85});
MAT.shade=new THREE.MeshStandardMaterial({color:0x17120e,roughness:1});
MAT.shutter=new THREE.MeshStandardMaterial({color:0x5a3d26,roughness:.8});
B.insula=function(b){const F=frame(b.cx,b.cz,b.ang,0),L=b.L,W=b.W,o=b.ins,R=rnd(o.seed||7);const fr=o.front||1;
 /* stand the house on the lowest ground under its street front: the uphill part is set into the slope */
 let Y=1e9;for(let k=-2;k<=2;k++){const a=b.ang*Math.PI/180,c=Math.cos(a),s=Math.sin(a),u=k*L/4,v=fr*W/2;Y=Math.min(Y,K.heightAt(b.cx+u*c-v*s,b.cz+u*s+v*c))}
  if(b.floor!=null)Y=b.floor;b._Y=Y;
 const wm=o.mat||"brickO",G=o.ground||5,FH=o.fh||3.3,N=o.floors||4,H=G+N*FH,t=.6;
 {const a=b.ang*Math.PI/180,sh=fr*4;levelRect(b.cx-Math.sin(a)*sh,b.cz+Math.cos(a)*sh,b.ang,L+4,W+8,Y-.05,5,true)}
 /* a paved strip joins the footway of the street to the shop thresholds */
 if(o.strip)plane(F,"paveT",0,Y+.3,fr*(W/2+o.strip/2),L,o.strip+.1,2);
 /* side walls and back wall, full height */
 for(const s of[-1,1])box(F,wm,s*(L/2-t/2),Y,0,t,H,W);
 box(F,wm,0,Y,-fr*(W/2-t/2),L,H,t);
 /* street front: tabernae */
 const ns=o.shops||Math.max(2,Math.round(L/4.6)),sw=L/ns,zf=fr*(W/2-t/2),depth=o.shopD||5.5;
 for(let i=0;i<ns;i++){const x0=-L/2+i*sw,xc=x0+sw/2,ow=Math.min(3.4,sw-1.2);
  box(F,wm,x0+(sw-ow)/4,Y,zf,(sw-ow)/2,G,t);box(F,wm,x0+sw-(sw-ow)/4,Y,zf,(sw-ow)/2,G,t);
  box(F,"travertine",xc,Y+3.4,zf,ow+.6,.45,t+.05);box(F,wm,xc,Y+3.85,zf,ow,G-3.85,t);
  /* the mezzanine window over the door, the shop room behind */
  box(F,"shade",xc,Y+4.05,zf+fr*.31,1.1,.7,.02);
  box(F,wm,x0+.15,Y,zf-fr*depth/2,.3,G,depth);box(F,"plaster",xc,Y,zf-fr*(depth+.15),sw,G,.3);
  box(F,"wood",xc,Y+2.6,zf-fr*depth/2,sw-.3,.12,depth-.4);
  plane(F,"paveT",xc,Y+.03,zf-fr*depth/2,sw-.3,depth,2)}
 /* upper floors: each floor its own window rhythm */
 for(let f=0;f<N;f++){const y=Y+G+f*FH;const top=f===N-1;const nw=Math.max(2,Math.round(L/(top?2.6:(o.bay||3.1))));const wh=top?.9:(f===0?1.7:1.4),ww=top?.7:(f===0?1.2:1.0);
  box(F,"travertine",0,y-.08,fr*W/2+fr*.04,L,.16,.08);
  for(let i=0;i<nw;i++){if(o.skip&&R()<o.skip)continue;const x=-L/2+(i+.5)*L/nw;const yw=y+FH*.35;
   box(F,"shade",x,yw,fr*(W/2+.01),ww,wh,.02);box(F,"travertine",x,yw-.1,fr*(W/2+.06),ww+.2,.1,.14);
   box(F,"brickO",x,yw+wh,fr*(W/2+.02),ww+.4,.18,.04);
   if(R()<(o.shutters||.3))for(const s of[-1,1])box(F,"shutter",x+s*(ww/2+.25),yw,fr*(W/2+.04),.48,wh,.04)}
  /* side windows */
  for(const s of[-1,1])for(let i=0;i<Math.floor(W/4);i++){if(R()<.5)continue;const z=-W/2+(i+.5)*W/Math.floor(W/4);box(F,"shade",s*(L/2+.01),y+FH*.35,z,.02,wh,ww)}}
 /* the street front wall above the shops */
 box(F,wm,0,Y+G,zf,L,H-G,t);
 /* balcony on brick corbels along the first upper floor */
 if(o.balcony){const yb=Y+G-.1;box(F,"wood",0,yb,fr*(W/2+.6),L-1,.18,1.2);for(let x=-L/2+1;x<=L/2-1;x+=1.6)box(F,wm,x,yb-.5,fr*(W/2+.35),.35,.5,.7);
  box(F,"wood",0,yb+.18,fr*(W/2+1.15),L-1,.9,.08);for(let x=-L/2+1;x<=L/2-1;x+=.8)box(F,"wood",x,yb+.18,fr*(W/2+1.15),.07,.9,.1)}
 /* floors inside (one slab per storey so the stairs and rooms read from the shops), cornice, tiled roof */
 for(let f=0;f<=N;f++){const y=Y+G+f*FH-.25;if(!o.court)box(F,"plaster",0,y,-fr*depth/2,L-2*t,.25,W-depth-2*t);}
 box(F,"travertine",0,Y+H,0,L+.5,.3,W+.5);
 if(o.court){const C=o.court;/* a court open to the sky with an arcade on piers, wings round it */
  const cw=Math.min(C,W-2*depth-2),cl=Math.min(C*1.4,L-10);plane(F,"paveT",0,Y+.03,-fr*(W/2-depth-cw/2-1),cl,cw,2);
  for(let x=-cl/2;x<=cl/2+.01;x+=cl/Math.round(cl/3.6))for(const s of[-1,1])box(F,wm,x,Y,-fr*(W/2-depth-cw/2-1)+s*cw/2,.9,G-.5,.9);
  const Fr=mul(F,M(0,Y+H+.3,0));K.gable(Fr,"tile",0,0,fr*(W/2-depth/2-.6),L+.6,depth+2,(depth+2)*.25,wm);K.gable(Fr,"tile",0,0,-fr*(W/2-depth/2-.6),L+.6,depth+2,(depth+2)*.25,wm)}
 else K.gable(mul(F,M(0,Y+H+.3,0)),"tile",0,0,0,L+.6,W+.6,W*.16,wm);
 b._busy=true};
NOTREE.insula=1;
for(const e of[
 {id:"insula_aracoeli",ko:"아라코엘리 인술라 (공동주택)",la:"Insula ad radices Capitolii (Insula dell'Ara Coeli)",cx:-114.5,cz:-254.3,ang:-73.9,L:40,W:15,
  ins:{seed:11,front:-1,floors:4,ground:5.2,fh:3.2,shops:8,balcony:false,shutters:.25,mat:"brickO"},
  cert:{pos:"rec",size:"rec",look:"rec"},note:"서기 2세기 전반에 지은 공동주택. 카피톨리노 기슭 아라코엘리 계단 옆에 지금도 다섯 층이 서 있음(고대 길은 지금보다 약 9 m 아래). 길 쪽 아치 상점과 다락(페르굴라), 위층 작은 방들, 벽돌 마감은 유적 그대로. 건물 뒤쪽 끝과 지붕 모양은 추정"},
 {id:"insula_caelii",ko:"첼리오의 로마 집 (산티 조반니 에 파올로 아래)",la:"Insula et domus sub SS. Iohanne et Paulo",cx:688.5,cz:591.5,ang:8.7,L:44,W:20,
  ins:{seed:23,front:1,floors:3,ground:5,fh:3.4,shops:9,balcony:true,shutters:.35,mat:"brickO",bay:3.4},
  cert:{pos:"rec",size:"est",look:"rec"},note:"클리부스 스카우리 북쪽, 지금 성당 아래 발굴된 2세기 공동주택. 길 쪽으로 상점 줄이 열리고 그 벽면이 지금 성당 옆벽에 그대로 남음(아치 상점 정면). 위층과 발코니, 안쪽 깊이는 오스티아 디아나의 집을 본뜬 추정"}
]){if(!K.Z.buildings.some(b=>b.id===e.id))K.Z.buildings.push(Object.assign({type:"insula"},e))}

/* =====================================================================================================
   Houses drawn on the Severan marble plan (Forma Urbis, slab VII-7). Fragment 11e shows the vicus Patricius
   between the Viminal and the Cispian: on one side three near identical atrium houses, each with a shop on
   either side of the entrance passage (fauces), then atrium, tablinum, a peristyle and at the back an oecus
   flanked by two small rooms; on the other side a covered arcade in front of back to back tabernae with a
   stair to the floors above. The plan gives the layout, not the heights or finishes: those follow the
   measured Pompeian houses of the same plan (Casa del Poeta Tragico, Casa del Menandro) and are marked as
   estimates. Fragment 11a gives the Porticus Liviae on the clivus Suburanus: about 120 by 70 m, double
   colonnades on all four sides, exedrae in the back wall, entered from the clivus by a central stair.
   ===================================================================================================== */
/* a straight wall in the frame, along x or along z, with openings [{c,w,h}] measured along the wall */
function wallX(F,mat,x0,x1,z,y,h,t,ops){ops=(ops||[]).slice().sort((p,q)=>p.c-q.c);let a=x0;
 for(const p of ops){const b=p.c-p.w/2;if(b>a+.01)box(F,mat,(a+b)/2,y,z,b-a,h,t);if(h-p.h>.01)box(F,mat,p.c,y+p.h,z,p.w,h-p.h,t);a=p.c+p.w/2}
 if(x1>a+.01)box(F,mat,(a+x1)/2,y,z,x1-a,h,t)}
function wallZ(F,mat,z0,z1,x,y,h,t,ops){ops=(ops||[]).slice().sort((p,q)=>p.c-q.c);let a=z0;
 for(const p of ops){const b=p.c-p.w/2;if(b>a+.01)box(F,mat,x,y,(a+b)/2,t,h,b-a);if(h-p.h>.01)box(F,mat,x,y+p.h,p.c,t,h-p.h,p.w);a=p.c+p.w/2}
 if(z1>a+.01)box(F,mat,x,y,(a+z1)/2,t,h,z1-a)}
B.domus=function(b){const F=frame(b.cx,b.cz,b.ang,0),L=b.L,W=b.W,o=b.dom,fr=o.front||1,t=.5,R=rnd(o.seed||5);
 const a=b.ang*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);
 let Y=1e9;for(let k=-1;k<=1;k++){const u=k*L/3,v=fr*W/2;Y=Math.min(Y,K.heightAt(b.cx+u*ca-v*sa,b.cz+u*sa+v*ca))}
 if(b.floor!=null)Y=b.floor;
 {const sh=fr*2;levelRect(b.cx-sa*sh,b.cz+ca*sh,b.ang,L+2,W+4,Y-.05,4,true)}
 /* depth d from the street front to local z */
 const Z=d=>fr*(W/2-d);const zc=(d0,d1)=>(Z(d0)+Z(d1))/2;
 const H1=o.h||6.4,H2=o.h2||9.6,G=4.2,fa=o.fauces||3,sd=o.shopD||6,a1=sd+(o.atrium||12),t1=a1+(o.tab||5);let p1=W-(o.back||6.5);
 const pw0=Math.min(2.8,(L-1)/4),hasP=p1-t1>=2*pw0+3;if(!hasP)p1=t1;
 const xi=L/2-t;/* inner face of the side walls */
 /* the house stands on a brick footing where the ground falls away behind */
 box(F,"brickO",0,Y-6,0,L,6,W);
 if(o.strip)plane(F,"paveT",0,Y+.3,fr*(W/2+o.strip/2),L,o.strip+.1,2);
 /* outer walls: stuccoed, painted inside */
 for(const s of[-1,1])box(F,"stucco",s*(L/2-t/2),Y,zc(sd,W),t,H1,W-sd);
 for(const s of[-1,1])box(F,"stucco",s*(L/2-t/2),Y,zc(0,sd),t,H2,sd);
 box(F,"stucco",0,Y,Z(W-t/2),L,H1,t);
 /* street front: two shops and the fauces between them */
 /* a red painted dado along the street and the sides, as on the Pompeian facades */
 {const xs0=(L/2+fa/2)/2,sw0=Math.min(3.2,L/2-fa/2-1.2);wallX(F,"red",-L/2,L/2,Z(-.02),Y,1.1,.04,[{c:-xs0,w:sw0,h:1.1},{c:0,w:1.7,h:1.1},{c:xs0,w:sw0,h:1.1}])}for(const sx of[-1,1])box(F,"red",sx*(L/2+.02),Y,0,.04,1.1,W);
 const xs=(L/2+fa/2)/2;
 wallX(F,"stucco",-L/2,L/2,Z(t/2),Y,H2,t,[{c:-xs,w:Math.min(3.2,L/2-fa/2-1.2),h:3.3},{c:0,w:1.7,h:3},{c:xs,w:Math.min(3.2,L/2-fa/2-1.2),h:3.3}]);
 for(const s of[-1,1])box(F,"travertine",s*xs,Y+3.3,Z(-.04),Math.min(3.2,L/2-fa/2-1.2)+.5,.4,.12);
 /* windows of the rooms over the shops (cenacula), small and high as in Pompeii */
 for(let i=0;i<4;i++){const x=-L/2+(i+.5)*L/4;if(Math.abs(x)<1)continue;box(F,"shade",x,Y+G+1.8,Z(-.01),.9,1,.02);box(F,"travertine",x,Y+G+1.7,Z(-.06),1.1,.1,.12)}
 for(const s of[-1,1])box(F,"fresco",s*fa/2,Y,zc(t,sd),.3,H2,sd-t);
 for(const s of[-1,1])wallX(F,"fresco",s<0?-xi:fa/2+.15,s<0?-fa/2-.15:xi,Z(sd),Y,H2,.3,[]);
 /* the fauces opens to the atrium; the upper floor over the front rooms */
 box(F,"plaster",0,Y+G,zc(t,sd),L-2*t,.25,sd-t);
 plane(F,"paveT",0,Y+.03,zc(t,sd),L-2*t,sd-t,2);
 /* roof over the front block, ridge along the street */
 K.gable(mul(F,M(0,Y+H2,zc(0,sd))),"tile",0,0,0,L+.5,sd+.6,1.6,"stucco");
 /* atrium: cubicula on both sides, alae at the far end, the impluvium under the compluvium */
 const cw=Math.min(3.2,(L-2*t-6)/2),xr=xi-cw,da=sd+(a1-sd)*.62;
 plane(F,"sectile",0,Y+.03,zc(sd,a1),L-2*t,a1-sd,2.4);
 for(const s of[-1,1]){const mid=(sd+da)/2;wallZ(F,"fresco",Math.min(Z(sd),Z(da)),Math.max(Z(sd),Z(da)),s*xr,Y,H1-.5,.3,[{c:Z((sd+mid)/2),w:1,h:2.4},{c:Z((mid+da)/2),w:1,h:2.4}]);
  wallX(F,"fresco",s<0?-xi:xr,s<0?-xr:xi,Z(mid),Y,H1-.5,.3,[]);wallX(F,"fresco",s<0?-xi:xr,s<0?-xr:xi,Z(da),Y,H1-.5,.3,[]);
  box(F,"plaster",s*(xr+cw/2),Y+H1-.6,zc(sd,da),cw,.2,da-sd)}
 const iw=Math.min(3.4,L-2*cw-4),il=Math.min(4.4,(a1-sd)*.4),di=(sd+a1)/2;
 for(const s of[-1,1]){box(F,"travertine",s*(iw/2-.15),Y,Z(di),.3,.3,il);box(F,"travertine",0,Y,Z(di)+s*(il/2-.15),iw,.3,.3)}
 plane(F,"water",0,Y+.18,Z(di),iw-.6,il-.6);
 /* roof of the atrium sloping in to the opening (compluviate), with the opening left free */
 {const yr=Y+H1,ow=iw+.4,ol=il+.4;const Lr=L-2*t,Dr=a1-sd;
  for(const s of[-1,1]){box(F,"tile",s*(ow/2+(Lr-ow)/4),yr,Z(di),(Lr-ow)/2,.3,Dr);box(F,"tile",0,yr,Z(di)+s*(ol/2+(Dr-ol)/4),ow,.3,(Dr-ol)/2)}}
 /* tablinum between atrium and peristyle, a passage (andron) beside it */
 const tw=Math.min(4.6,L-2*t-5.2),ax=-(xi-1.1);
 wallX(F,"fresco",-xi,xi,Z(a1),Y,H1,.3,[{c:0,w:tw,h:5},{c:ax,w:1.2,h:2.8}]);
 if(hasP)wallX(F,"fresco",-xi,xi,Z(t1),Y,H1,.3,[{c:0,w:tw,h:4.4},{c:ax,w:1.2,h:2.8}]);
 for(const s of[-1,1])wallZ(F,"fresco",Math.min(Z(a1),Z(t1)),Math.max(Z(a1),Z(t1)),s*(tw/2+.15),Y,H1,.3,s>0?[{c:zc(a1,t1),w:1,h:2.4}]:[]);
 plane(F,"sectile",0,Y+.03,zc(a1,t1),L-2*t,t1-a1,2.4);
 box(F,"tile",0,Y+H1,zc(a1,t1),L-2*t,.3,t1-a1);
 /* peristyle: a garden with a colonnade on three sides, the walks roofed */
 if(hasP){ const pw=Math.min(2.8,(L-2*t)/4),gx=xi-pw,g0=t1+pw,g1=p1-pw;
 plane(F,"paveT",0,Y+.03,zc(t1,p1),L-2*t,p1-t1,2);
 plane(F,"lawn",0,Y+.06,zc(g0,g1),2*gx,g1-g0,3);
 {const nc=Math.max(2,Math.round((g1-g0)/2.6));for(let i=0;i<=nc;i++){const d=g0+i*(g1-g0)/nc;for(const s of[-1,1])column(F,s*gx,Y,Z(d),3.8,"ion")}
  const nx=Math.max(1,Math.round(2*gx/2.6));for(let i=1;i<nx;i++)column(F,-gx+i*2*gx/nx,Y,Z(g1),3.8,"ion");
  for(const s of[-1,1])box(F,"stucco",s*gx,Y+3.8,zc(g0,g1),.5,.45,g1-g0+.5);box(F,"stucco",0,Y+3.8,Z(g1),2*gx+.5,.45,.5);box(F,"stucco",0,Y+3.8,Z(g0),2*gx+.5,.45,.5);
  for(const s of[-1,1])box(F,"tile",s*(gx+pw/2),Y+4.25,zc(t1,p1),pw+.4,.25,p1-t1);box(F,"tile",0,Y+4.25,zc(g1,p1),2*gx,.25,p1-g1);
  /* a small basin in the garden */
  box(F,"travertine",0,Y,Z((g0+g1)/2),1.6,.4,1.6);plane(F,"water",0,Y+.38,Z((g0+g1)/2),1.3,1.3)}}
 /* back rooms: the oecus open to the garden between two small rooms */
 const ow=Math.min(5.4,L-2*t-5);
 wallX(F,"fresco",-xi,xi,Z(p1),Y,H1,.3,[{c:0,w:ow-1.4,h:4.2},{c:-(ow/2+(xi-ow/2)/2),w:1,h:2.4},{c:ow/2+(xi-ow/2)/2,w:1,h:2.4}]);
 for(const s of[-1,1])box(F,"fresco",s*ow/2,Y,zc(p1,W-t),.3,H1,W-t-p1);
 plane(F,"sectile",0,Y+.03,zc(p1,W),L-2*t,W-p1-t,2.4);
 K.gable(mul(F,M(0,Y+H1,zc(p1,W))),"tile",0,0,0,L+.5,W-p1+.6,1.2,"stucco");
 b._busy=true};
NOTREE.domus=1;
/* arcade in front of an insula: piers on the street line carrying a terrace, the shops set back behind it */
const _insula=B.insula;
B.insula=function(b){const o=b.ins;if(!o.arc)return _insula(b);
 const fr=o.front||1,d=o.arc,a=b.ang*Math.PI/180,sh=-fr*d/2;
 const nb=Object.assign({},b,{cx:b.cx-Math.sin(a)*sh,cz:b.cz+Math.cos(a)*sh,W:b.W-d,ins:Object.assign({},o,{arc:0,strip:0})});
 _insula(nb);const Y=nb._Y!=null?nb._Y:K.heightAt(b.cx,b.cz);
 const F=frame(b.cx,b.cz,b.ang,0),L=b.L,zf=fr*(b.W/2-.4),zb=fr*(b.W/2-d/2),G=o.ground||5,n=Math.round(L/3.6);
 for(let i=0;i<=n;i++){const x=-L/2+.45+i*(L-.9)/n;box(F,o.mat||"brickO",x,Y,zf,.9,G-.2,.8)}
 box(F,"travertine",0,Y+G-.9,zf,L,.5,.85);box(F,o.mat||"brickO",0,Y+G-.4,zf,L,.6,.8);
 box(F,"plaster",0,Y+G-.25,zb,L,.3,d);box(F,"travertine",0,Y+G+.05,zf,L,.9,.3);
 plane(F,"paveT",0,Y+.04,zb,L,d,2);
 if(o.strip)plane(F,"paveT",0,Y+.3,fr*(b.W/2+o.strip/2),L,o.strip+.1,2);
 b._busy=true};
B.liviae=function(b){const F=frame(b.cx,b.cz,b.ang,0),DL=b.L/2,a=b.ang*Math.PI/180;
 /* the court sits back from the street by the depth of the stair */
 const SD=4,Fi=mul(F,M(0,0,SD/2)),HW=(b.W-SD)/2,dep=8.5,h=7.4;
 const Y=b.floor!=null?b.floor:K.heightAt(b.cx,b.cz);
 levelRect(b.cx-Math.sin(a)*SD/2,b.cz+Math.cos(a)*SD/2,b.ang,b.L,b.W-SD,Y-.05,4,false);
 plane(Fi,"lawn",0,Y+.03,0,b.L-2*dep-2,2*HW-2*dep-2,3);
 /* gravel walks crossing the garden, and the beds where Pliny saw one vine shade the walks (NH 14.11) */
 plane(Fi,"paveT",0,Y+.05,0,b.L-2*dep-2,3.2,2);plane(Fi,"paveT",0,Y+.05,0,3.2,2*HW-2*dep-2,2);
 for(let x=-DL+dep+6;x<DL-dep-4;x+=5)for(const s of[-1,1]){box(Fi,"wood",x,Y,s*(HW-dep-3),.18,3.2,.18)}
 for(const s of[-1,1])box(Fi,"wood",0,Y+3.2,s*(HW-dep-3),b.L-2*dep-12,.12,.6);
 /* long sides: the front (on the clivus) is split by the entrance */
 portico(Fi,-DL,-9,-1,HW-dep-1,dep,Y,"marble",h,{double:true,floor:"paveT",wallMat:"travertine"});
 portico(Fi,9,DL,-1,HW-dep-1,dep,Y,"marble",h,{double:true,floor:"paveT",wallMat:"travertine"});
 const r=portico(Fi,-DL,DL,1,HW-dep-1,dep,Y,"marble",h,{double:true,floor:"paveT",wall:false});
 /* back wall with two semicircular exedrae */
 const zb=HW-.5,ex=[-DL/2,DL/2],er=6.5,wh=r.top-Y;
 wallX(Fi,"travertine",-DL,DL,zb,Y,wh,1,ex.map(c=>({c,w:2*er,h:wh})));
 for(const c of ex){const Fe=mul(Fi,M(c,0,zb));band(Fe,"travertine",er+.8,Y,wh,-Math.PI/2,Math.PI/2,false);band(Fe,"plaster",er,Y,wh,-Math.PI/2,Math.PI/2,true);
  {const g=new THREE.CircleGeometry(er+.8,24,-Math.PI/2,Math.PI);g.rotateX(-Math.PI/2);put(g,"tile",mul(Fe,M(0,Y+wh,0)),false)}
  {const g=new THREE.CircleGeometry(er,24,-Math.PI/2,Math.PI);g.rotateX(-Math.PI/2);put(g,"paveT",mul(Fe,M(0,Y+.02,0)),false)}
  box(Fe,"marble",0,Y,er-1.2,3,1.1,1.2)}
 /* short sides */
 for(const s of[-1,1]){const Fe=mul(Fi,M(s*(DL-dep-1),0,0),RY(Math.PI/2));portico(Fe,-(HW-dep-1),HW-dep-1,s,0,dep,Y,"marble",h,{double:true,floor:"paveT",wallMat:"travertine"})}
 /* the entrance: four columns on the street front, a pediment, the stair down to the clivus */
 {const Fp=mul(Fi,M(0,0,-HW+dep/2)),PW=18,PD=dep+1;
  plane(Fp,"paveT",0,Y+.03,0,PW,PD,2);
  for(const x of[-6.6,-2.2,2.2,6.6])for(const z of[-PD/2+.6,PD/2-.6])gcol(Fp,x,Y,z,h+1,"marble");
  const eY=Y+h+1;box(Fp,"marbleS",0,eY,0,PW+.4,.8,PD+.4);box(Fp,"marble",0,eY+.8,0,PW+.4,.6,PD+.4);
  K.gable(mul(Fp,M(0,eY+1.4,0),RY(Math.PI/2)),"tile",0,0,0,PD+1,PW+1,3.2,"marble")}
 {const ys=K.heightAt(b.cx-Math.sin(a)*(-b.W/2-3),b.cz+Math.cos(a)*(-b.W/2-3));const n=Math.max(0,Math.min(12,Math.round((Y-ys)/.3)));
  if(n>0){const td=SD/n;for(let k=0;k<n;k++){const z=-b.W/2+(k+.5)*td;box(F,"travertine",0,Y-(n-k)*.3-.3,z,16,.6,td+.02)}
   wallX(F,"travertine",-DL,DL,-b.W/2+SD-.3,Y-n*.3-1.5,n*.3+1.5,.6,[{c:0,w:16,h:n*.3+1.5}])}}
 /* in the court the shrine of Concordia dedicated by Livia (Ovid, Fasti 6.637), drawn as a small prostyle aedes */
 {const Fc=mul(Fi,M(0,0,4));box(Fc,"marble",0,Y,0,10,1.6,15);for(let k=0;k<5;k++)box(Fc,"marble",0,Y,-7.5-(5-k)*.34+.17,6,1.6*(k+1)/6,.34);
  box(Fc,"marble",0,Y+1.6,2.2,9,6.4,9.6);for(const x of[-3.6,-1.2,1.2,3.6])column(Fc,x,Y+1.6,-6.4,6.2,"cor");
  box(Fc,"marbleS",0,Y+7.8,-1.2,9.6,.9,14.4);K.gable(mul(Fc,M(0,Y+8.7,-1.2),RY(Math.PI/2)),"tile",0,0,0,14.6,9.8,2.2,"marble")}
 b._busy=true};
NOTREE.liviae=1;
for(const e of[
 {id:"porticus_liviae",type:"liviae",ko:"리비아 회랑 (포르티쿠스 리비아이)",la:"Porticus Liviae",cx:1077.5,cz:-287.1,ang:-19.9,L:120,W:74,
  cert:{pos:"est",size:"rec",look:"est"},note:"아우구스투스가 아내 리비아의 이름으로 지은 회랑(서기전 7년 봉헌). 대리석 지도 조각 10, 11a에 이름과 함께 그려짐: 약 120×70 m, 네 면 이중 열주, 뒷벽의 반원 엑세드라, 클리부스 수부라누스에서 가운데 계단으로 들어감. 위치는 비아 인 셀치와 세테 살레 거리 사이(유적 거의 없음)로 기록, 정확한 자리와 높이, 가운데 콘코르디아 사당 모양은 추정"},
 {id:"domus_patricii_1",type:"domus",ko:"파트리키우스 거리의 아트리움 집 1",la:"Domus in vico Patricio (Forma Urbis fr. 11e)",cx:873.8,cz:-456.7,ang:-56.3,L:14.4,W:40,dom:{front:-1,seed:3,atrium:10,tab:4,back:5.5},
  cert:{pos:"est",size:"est",look:"rec"},note:"대리석 지도 조각 11e에 거의 같은 아트리움 집 세 채가 나란히 그려짐: 입구 통로 양옆 상점, 아트리움, 타블리눔, 열주 정원, 맨 뒤 큰 방과 작은 방 둘. 평면 배치는 지도 그대로, 높이와 마감은 같은 평면의 폼페이 비극 시인의 집을 본뜬 추정"},
 {id:"domus_patricii_2",type:"domus",ko:"파트리키우스 거리의 아트리움 집 2",la:"Domus in vico Patricio (Forma Urbis fr. 11e)",cx:882.1,cz:-469.2,ang:-56.3,L:14.4,W:40,dom:{front:-1,seed:4,atrium:11,tab:4.4,back:5.5,h:6.8},
  cert:{pos:"est",size:"est",look:"rec"},note:"조각 11e의 가운데 집. 평면은 지도 그대로, 아트리움 깊이와 높이는 메난드로스의 집을 본뜬 추정"},
 {id:"domus_patricii_3",type:"domus",ko:"파트리키우스 거리의 아트리움 집 3",la:"Domus in vico Patricio (Forma Urbis fr. 11e)",cx:890.5,cz:-481.7,ang:-56.3,L:14.4,W:40,dom:{front:-1,seed:6,atrium:10,tab:4,back:6.5,h2:10.4},
  cert:{pos:"est",size:"est",look:"rec"},note:"조각 11e의 세 번째 집. 길가 상점 위 다락방(케나쿨룸)이 한 층 더 높음. 높이와 마감은 추정"},
 {id:"insula_patricii_arcus",type:"insula",ko:"파트리키우스 거리의 아케이드 상점 집",la:"Insula cum porticu in vico Patricio (Forma Urbis fr. 11e)",cx:850.1,cz:-493.0,ang:-56.3,L:46,W:19,
  ins:{seed:31,front:1,floors:3,ground:5,fh:3.3,shops:10,arc:3.6,shutters:.3,mat:"brickO",bay:3.2},
  cert:{pos:"est",size:"est",look:"rec"},note:"조각 11e 길 건너편: 길가 아케이드 뒤에 등을 맞댄 상점 줄과 위층으로 가는 계단. 배치는 지도 그대로, 층수와 높이는 오스티아 공동주택을 본뜬 추정"}
]){if(!K.Z.buildings.some(b=>b.id===e.id))K.Z.buildings.push(e)}

/* =====================================================================================================
   Streets: the recorded Roman streets whose line survives in the modern plan (named in the data below), with
   the Roman section: a carriageway of basalt polygons (selce) between raised footways (crepidines) behind
   travertine kerbs. Centre lines from OSM, averaged over both carriageways of the modern street. Widths are
   typical of excavated Roman streets (4.5 to 7 m between kerbs). Streets stop where a building stands.
   ===================================================================================================== */
const VIAE=
[{"la":"Clivus Capitolinus","ko":"클리부스 카피톨리누스","cw":2.4,"sw":1.2,"cert":"est","note":"포룸의 사투르누스 신전 옆에서 카피톨리노 유피테르 신전으로 오르던 개선 행렬의 마지막 오르막. 아래 구간은 발굴로 기록, 위쪽 굽이는 추정","pts":[[22,-58],[5,-50],[-20,-42],[-45,-38],[-70,-36],[-95,-34],[-115,-38]]},{"la":"Via Recta","ko":"비아 렉타","cw":3.0,"sw":2.0,"cert":"rec","note":"캄푸스 마르티우스를 동서로 곧게 가로지르던 길, 지금의 코로나리 거리가 그 선","pts":[[-1322.4,-972.2],[-1322.4,-972.2],[-1313.8,-971.7],[-1302.9,-971.4],[-1291.9,-971.1],[-1280.9,-970.9],[-1267.5,-971.0],[-1255.4,-971.1],[-1244.0,-970.8],[-1231.3,-970.4],[-1220.1,-970.1],[-1209.1,-969.7],[-1195.7,-969.0],[-1183.1,-968.2],[-1170.3,-967.3],[-1158.6,-966.5],[-1147.8,-965.7],[-1137.1,-965.2],[-1125.0,-964.8],[-1112.9,-964.5],[-1100.1,-964.5],[-1087.2,-964.6],[-1074.6,-964.7],[-1063.9,-964.5],[-1052.6,-964.2],[-1039.7,-964.1],[-1028.1,-964.0],[-1016.6,-964.0],[-1004.4,-964.2],[-991.4,-964.4],[-979.4,-964.1],[-967.1,-963.4],[-954.1,-962.2],[-944.7,-960.9],[-933.0,-960.6],[-919.9,-960.5],[-907.5,-961.5],[-904.1,-961.8]]},{"la":"Via Labicana (in urbe)","ko":"라비카나 길 (도심 구간)","cw":3.0,"sw":2.0,"cert":"est","note":"콜로세움에서 동쪽으로 나가던 길, 지금 길이 대체로 같은 선으로 추정","pts":[[891.7,163.0],[894.4,156.8],[904.8,149.9],[917.0,146.6],[928.8,148.5],[940.6,151.5],[952.4,154.5],[964.2,157.5],[976.1,160.5],[987.5,162.9],[998.7,166.2],[1010.5,169.2],[1021.7,172.6],[1033.2,174.9],[1045.0,177.8],[1056.8,180.8],[1068.7,183.7],[1080.0,187.1],[1091.5,189.4],[1103.7,192.4],[1115.8,196.3],[1127.5,199.0],[1138.7,200.1],[1149.5,203.6],[1161.3,207.1],[1174.1,209.4],[1185.3,213.5],[1197.3,215.9],[1209.2,219.7],[1222.2,221.0],[1229.8,226.3],[1243.5,230.1],[1255.7,233.3],[1267.1,237.1],[1277.8,238.5],[1288.5,242.1],[1300.3,245.1],[1312.1,248.1],[1324.1,251.2],[1335.6,253.4],[1346.8,256.8],[1358.7,259.9],[1370.6,262.8],[1382.4,265.7],[1394.2,268.5],[1406.0,271.4],[1417.6,273.5],[1428.5,277.4],[1440.9,279.8],[1452.6,282.9],[1464.3,285.5],[1476.6,288.5],[1487.9,292.0],[1499.7,293.6],[1510.7,296.4],[1523.4,297.9],[1535.8,299.1],[1545.3,299.1],[1560.8,293.0],[1574.6,289.2],[1586.0,287.0],[1600.5,281.9],[1613.8,277.9],[1627.3,272.1],[1639.4,269.5],[1643.6,271.6]]},{"la":"Vicus Tuscus","ko":"비쿠스 투스쿠스","cw":2.6,"sw":1.6,"cert":"rec","note":"포룸의 카스토르 신전 옆에서 벨라브룸과 가축 시장으로 내려가던 상점 거리","pts":[[-28.1,401.7],[-26.7,398.5],[-21.3,388.3],[-14.2,378.1],[-8.4,369.1],[-4.6,358.3],[-2.7,347.5],[-0.8,334.4],[1.0,322.3],[2.7,310.1],[4.6,297.7],[6.5,285.2],[8.3,272.8],[10.4,260.2],[12.9,247.9],[16.0,237.1],[20.0,226.1],[24.6,215.4],[29.9,203.3],[35.4,191.6],[40.4,181.8],[45.5,172.1],[51.3,160.8],[57.1,149.8],[63.2,138.8],[69.1,128.0],[75.1,117.3],[81.1,106.5],[87.1,95.7],[93.1,85.0],[99.0,74.2],[105.0,63.7],[109.4,55.8],[110.2,54.5]]},{"la":"Via Caelimontana","ko":"비아 카일리몬타나","cw":2.6,"sw":1.6,"cert":"rec","note":"첼리오 언덕 등성이를 따라 동쪽으로 가던 길","pts":[[996.0,720.4],[997.4,720.8],[1005.6,722.7],[1018.8,723.9],[1033.3,723.9],[1044.1,723.2],[1056.4,722.1],[1069.7,719.6],[1082.7,715.4],[1092.7,712.0],[1103.9,708.2],[1115.6,703.5],[1127.2,698.8],[1138.7,694.1],[1148.8,690.0],[1158.3,686.1],[1170.9,680.6],[1182.8,674.9],[1193.0,669.9],[1205.0,663.9],[1213.8,659.2],[1224.6,652.6],[1234.8,645.3],[1243.2,639.0],[1253.2,631.7],[1262.9,624.8],[1274.1,617.2],[1283.3,611.3],[1295.2,604.4],[1305.9,598.9],[1316.3,593.9],[1327.5,588.9],[1339.4,583.8],[1349.8,579.3],[1360.0,575.0],[1371.5,570.1],[1383.1,565.2],[1393.4,560.8],[1404.3,556.0],[1417.4,550.6],[1428.8,546.3],[1437.9,543.2],[1448.6,539.6],[1461.0,535.4],[1472.7,531.5],[1483.5,528.2],[1495.5,524.6],[1507.2,521.1],[1519.7,517.5],[1529.3,514.7],[1541.6,510.0],[1552.8,505.8],[1564.8,503.9],[1577.1,502.8],[1590.5,502.6],[1603.2,502.8],[1615.9,502.9],[1629.1,502.8],[1634.0,502.8]]},{"la":"Alta Semita","ko":"알타 세미타","cw":3.0,"sw":2.0,"cert":"rec","note":"퀴리날레 등성이를 따라가던 길","pts":[[291.0,-842.9],[292.1,-844.2],[297.7,-850.5],[303.9,-857.2],[312.7,-865.7],[322.3,-875.0],[331.1,-883.6],[340.0,-892.3],[348.9,-900.9],[357.4,-909.3],[365.4,-917.1],[374.0,-925.5],[382.6,-933.9],[391.2,-942.3],[399.9,-950.7],[408.1,-958.7],[418.2,-968.3],[427.0,-976.8],[435.8,-985.2],[443.6,-992.5],[451.3,-1000.0],[460.4,-1008.5],[469.3,-1016.9],[478.2,-1025.2],[487.1,-1033.6],[496.0,-1041.9],[504.9,-1050.3],[513.8,-1058.6],[522.7,-1066.9],[531.6,-1075.2],[540.4,-1083.5],[549.2,-1091.7],[557.7,-1099.5],[567.0,-1107.7],[576.3,-1116.0],[584.4,-1123.2],[590.7,-1128.9],[592.0,-1130.1]]},{"la":"Via inter Palatium et Caelium","ko":"팔라티노와 첼리오 사이 길 (개선 행렬 길)","cw":3.2,"sw":2.2,"cert":"rec","note":"개선 행렬이 콜로세움 쪽으로 지나던 골짜기 길","pts":[[479.5,726.4],[484.0,722.6],[486.6,710.8],[489.1,698.9],[491.7,687.1],[494.3,675.3],[496.8,663.4],[499.4,651.6],[501.9,639.8],[504.5,627.9],[507.0,616.1],[509.9,605.1],[511.8,593.9],[514.4,582.1],[516.9,570.3],[519.5,558.5],[522.0,546.7],[524.6,534.9],[527.1,523.0],[529.7,511.2],[532.2,499.4],[534.8,487.6],[537.3,475.8],[539.9,464.0],[542.4,452.1],[544.6,440.2],[547.5,428.5],[550.1,416.5],[552.4,405.9],[554.7,395.4],[557.3,383.3],[560.0,371.5],[565.5,359.1],[567.8,351.2],[566.7,347.9]]},{"la":"Via Lata (Via Flaminia)","ko":"비아 라타 (플라미니아 길)","cw":3.6,"sw":2.6,"cert":"rec","note":"지금의 코르소 거리 아래 고대 포장이 발견됨. 카피톨리노 기슭에서 북쪽 플라미니우스 문으로 곧게 뻗은 길","pts":[[-378.6,-1389.6],[-378.6,-1389.6],[-376.1,-1382.1],[-372.2,-1370.0],[-368.6,-1357.8],[-365.5,-1347.2],[-362.3,-1336.5],[-358.5,-1324.2],[-354.8,-1312.1],[-351.1,-1300.1],[-347.9,-1289.6],[-344.7,-1279.0],[-341.1,-1267.0],[-337.3,-1254.4],[-334.1,-1243.7],[-331.0,-1233.3],[-327.5,-1221.3],[-323.9,-1209.4],[-320.3,-1197.5],[-316.0,-1186.5],[-311.1,-1175.3],[-307.4,-1163.5],[-303.8,-1151.7],[-300.1,-1139.8],[-296.9,-1129.5],[-293.6,-1118.8],[-289.6,-1106.2],[-286.0,-1094.9],[-283.1,-1085.7],[-278.9,-1072.6],[-274.8,-1061.1],[-271.4,-1051.7],[-267.5,-1039.2],[-263.6,-1026.8],[-260.2,-1015.8],[-256.8,-1004.8],[-252.8,-992.5],[-249.0,-981.4],[-245.4,-971.1],[-241.3,-958.8],[-237.2,-946.8],[-233.2,-934.8],[-229.4,-923.7],[-225.7,-911.8],[-222.6,-901.1],[-219.1,-889.0],[-216.0,-876.8],[-213.1,-865.1],[-210.6,-854.8],[-208.0,-844.1],[-205.0,-832.1],[-201.6,-820.3],[-197.9,-807.9],[-194.6,-796.8],[-191.4,-785.9],[-187.9,-774.4],[-184.3,-762.2],[-180.6,-749.9],[-177.3,-739.1],[-174.0,-728.0],[-170.3,-715.4],[-167.1,-705.0],[-164.0,-694.8],[-160.4,-683.1],[-156.8,-671.5],[-153.3,-659.8],[-149.7,-648.2],[-146.1,-636.5],[-142.6,-624.9],[-139.3,-614.2],[-135.8,-602.8],[-132.3,-591.3],[-128.7,-579.7],[-124.9,-567.2],[-120.8,-554.7],[-117.7,-545.0],[-116.7,-542.0]]},{"la":"Via Latina","ko":"라티나 길","cw":3.0,"sw":2.0,"cert":"rec","note":"아피아 길에서 갈라져 남동쪽으로 가던 길. 라티나 문은 이 시대보다 늦어 없음","pts":[[1063.5,1387.1],[1063.5,1387.1],[1070.3,1390.6],[1081.2,1396.1],[1092.1,1401.7],[1103.0,1407.3],[1113.9,1412.9],[1125.0,1418.5],[1136.1,1424.4],[1146.1,1429.6],[1157.3,1435.4],[1167.2,1440.5],[1175.9,1445.1],[1187.9,1452.4],[1198.4,1459.9],[1208.4,1466.9],[1218.6,1473.8],[1227.5,1479.9],[1236.4,1486.0],[1246.6,1493.1],[1256.9,1500.3],[1267.2,1507.5],[1277.4,1514.7],[1286.5,1520.9],[1295.7,1526.8],[1306.3,1533.5],[1316.9,1540.2],[1327.5,1546.9],[1337.1,1552.9],[1346.9,1558.9],[1357.4,1565.4],[1368.3,1572.0],[1378.8,1578.4],[1389.3,1584.7],[1399.9,1591.1],[1409.1,1596.7],[1418.3,1602.3],[1428.7,1609.2],[1439.1,1616.5],[1449.5,1623.7],[1459.8,1631.0],[1468.6,1637.6],[1477.3,1644.2],[1487.3,1651.8],[1497.7,1659.1],[1508.4,1666.2],[1518.8,1672.3],[1528.7,1677.4],[1539.0,1682.4],[1550.3,1688.5],[1560.4,1695.1],[1569.4,1700.0],[1577.4,1703.8],[1577.4,1703.8]]},{"la":"Clivus Suburanus","ko":"클리부스 수부라누스","cw":2.6,"sw":1.6,"cert":"rec","note":"수부라에서 에스퀼리노로 오르던 길, 지금 거리 이름 셀치는 고대 현무암 포장석에서 옴","pts":[[862.9,-339.2],[866.7,-329.9],[876.0,-319.8],[889.3,-316.8],[902.6,-315.0],[913.3,-314.3],[926.2,-313.8],[937.4,-313.4],[949.9,-313.4],[962.5,-313.4],[975.0,-313.5],[986.0,-313.6],[997.0,-313.6],[1009.9,-314.1],[1022.9,-316.2],[1034.6,-319.4],[1046.6,-323.5],[1057.5,-327.5],[1068.8,-331.9],[1080.6,-336.8],[1091.3,-341.4],[1102.2,-346.1],[1114.5,-351.9],[1126.0,-358.1],[1130.4,-360.7]]},{"la":"Clivus Publicius","ko":"클리부스 푸블리키우스","cw":2.4,"sw":1.4,"cert":"rec","note":"서기전 3세기 푸블리키우스 형제가 낸 아벤티노 오르막, 이름이 지금 거리에 남음","pts":[[-111.9,511.9],[-112.4,513.3],[-113.7,520.7],[-112.1,533.6],[-107.8,547.0],[-102.5,558.2],[-92.9,569.8],[-85.0,580.1],[-78.8,591.3],[-71.5,602.5],[-65.7,614.4],[-58.5,625.9],[-53.3,636.2],[-52.8,649.4],[-55.7,662.1],[-59.7,674.8],[-64.5,688.1],[-73.7,700.1],[-86.1,712.7],[-97.1,724.9],[-93.3,736.9],[-88.3,747.6],[-83.1,759.4],[-78.7,771.1],[-74.4,783.4],[-71.1,795.0],[-68.5,806.9],[-65.9,819.8],[-63.3,831.4],[-59.9,842.2],[-55.1,854.1],[-50.7,863.7],[-49.9,865.4]]},{"la":"Vicus Armilustri","ko":"비쿠스 아르밀루스트리","cw":2.4,"sw":1.4,"cert":"est","note":"아벤티노 꼭대기를 따라가던 길, 지금 길이 같은 선으로 추정","pts":[[-403.0,962.5],[-399.4,959.1],[-391.2,951.3],[-383.0,943.4],[-347.9,908.2],[-339.5,899.3],[-332.1,891.4],[-324.8,883.6],[-316.4,874.7],[-308.0,865.8],[-299.3,856.5],[-273.2,829.0],[-265.6,821.1],[-257.0,812.2],[-248.4,803.5],[-239.2,794.2],[-231.4,786.3],[-224.0,778.5],[-216.3,770.6],[-207.6,761.9],[-198.1,752.6],[-188.1,744.7],[-177.6,739.7],[-164.2,736.0],[-151.5,733.4],[-138.1,730.8],[-124.7,728.2],[-111.3,725.6],[-100.3,723.6],[-98.6,723.3]]},{"la":"Via Appia","ko":"아피아 길","cw":3.2,"sw":2.2,"cert":"rec","note":"카페나 문에서 남쪽으로 나가던 아피아 길. 카페나 문에서 누마 폼필리우스 광장까지 첫 구간 선은 추정. 성문(아우렐리아누스 성벽)은 이 시대보다 늦어 없음","pts":[[489.0,867.0],[640,1005],[800,1150],[950,1287],[1047.7,1374.8],[1047.7,1374.8],[1052.1,1378.2],[1062.4,1386.3],[1070.9,1394.8],[1079.4,1403.5],[1087.8,1412.3],[1096.0,1420.4],[1104.5,1428.8],[1113.8,1438.1],[1122.2,1446.3],[1130.2,1454.2],[1139.2,1463.1],[1147.9,1471.8],[1156.6,1480.4],[1165.4,1489.1],[1174.1,1497.8],[1182.9,1506.5],[1191.6,1515.1],[1200.3,1523.8],[1209.2,1532.6],[1217.8,1541.0],[1226.7,1549.8],[1235.3,1558.8],[1243.4,1567.9],[1251.1,1576.5],[1258.7,1585.1],[1267.2,1595.0],[1274.1,1603.7],[1281.3,1612.4],[1289.6,1622.4],[1297.5,1632.6],[1304.2,1641.5],[1310.8,1650.5],[1316.9,1659.8],[1323.8,1671.1],[1330.3,1681.5],[1336.3,1690.7],[1343.2,1701.2],[1350.1,1711.7],[1356.9,1722.4],[1362.7,1731.8],[1368.2,1741.6],[1374.4,1752.7],[1380.6,1763.8],[1386.9,1774.9],[1392.3,1784.7],[1398.0,1795.4],[1404.2,1807.4],[1409.3,1816.9],[1414.4,1826.3],[1420.1,1837.2],[1425.5,1848.2],[1430.9,1860.2],[1436.0,1871.9],[1440.5,1882.7],[1445.6,1894.9],[1450.0,1905.6],[1454.0,1916.6],[1458.4,1929.2],[1462.2,1941.7],[1465.5,1954.1],[1468.8,1966.8],[1472.1,1979.4],[1476.3,1990.4],[1479.2,1997.2],[1479.2,1997.2]]},{"la":"Vicus Iugarius","ko":"비쿠스 유가리우스","cw":2.6,"sw":1.6,"cert":"rec","note":"포룸에서 카피톨리노 기슭을 따라 강가 시장으로 가는 길, 이름이 지금 거리에 남음","pts":[[-253.3,100.4],[-250.3,99.7],[-239.8,97.4],[-227.5,94.7],[-215.7,92.5],[-202.7,90.0],[-191.5,87.6],[-180.3,85.7],[-167.4,83.9],[-155.8,82.5],[-145.0,81.5],[-140.4,81.0]]},{"la":"Vicus Patricius","ko":"비쿠스 파트리키우스","cw":2.6,"sw":1.6,"cert":"rec","note":"수부라 골짜기를 따라 비미날레와 에스퀼리노 사이로 난 길","pts":[[780.8,-353.9],[783.1,-358.0],[789.4,-368.9],[795.6,-379.9],[801.1,-389.5],[806.6,-399.1],[813.3,-410.6],[819.8,-421.1],[826.1,-431.2],[833.3,-442.0],[840.1,-452.1],[846.0,-460.9],[851.9,-469.7],[858.6,-479.8],[865.3,-489.9],[872.1,-499.9],[878.8,-510.0],[885.6,-520.1],[892.3,-530.1],[899.1,-540.2],[905.5,-549.9],[912.4,-560.2],[919.4,-570.8],[926.3,-581.4],[932.6,-590.8],[938.6,-600.2],[946.0,-611.7],[952.7,-621.8],[959.4,-631.9],[966.1,-641.9],[972.8,-651.8],[979.5,-661.8],[986.1,-671.8],[992.8,-681.9],[998.6,-690.8],[1004.3,-699.8],[1011.0,-710.0],[1017.7,-720.5],[1024.9,-732.2],[1029.3,-742.0],[1036.0,-752.8],[1043.3,-763.0],[1051.0,-771.3],[1057.5,-780.7],[1064.3,-790.7],[1071.4,-801.1],[1078.5,-811.4],[1085.5,-821.8],[1091.7,-830.8],[1097.8,-839.9],[1100.5,-843.8]]},{"la":"Clivus Scauri","ko":"클리부스 스카우리","cw":2.2,"sw":1.2,"cert":"rec","note":"첼리오 언덕을 오르는 고대 비탈길, 이름과 선이 그대로 남음","pts":[[585.9,593.1],[590.6,593.8],[602.9,595.6],[615.3,597.5],[627.6,599.3],[638.9,600.9],[650.4,602.5],[662.0,604.2],[673.8,606.4],[685.3,608.5],[697.0,610.5],[708.2,612.1],[721.4,614.0],[729.3,615.1],[729.3,615.1]]}];
K.roadDist=function(x,z){let m=1e9;for(const r of VIAE){const P=r.pts;for(let i=0;i<P.length-1;i++){const [ax,az]=P[i],[bx,bz]=P[i+1];const dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz||1;let t=((x-ax)*dx+(z-az)*dz)/l2;t=Math.max(0,Math.min(1,t));const d=Math.hypot(ax+dx*t-x,az+dz*t-z)-r.cw-r.sw;if(d<m)m=d}}return m};
B.viae=function(){const blk=K.Z.buildings.filter(b=>b.type!=="viae"&&!b.noCut&&b.L&&b.W).map(b=>{const a=(b.ang||0)*Math.PI/180;return {cx:b.cx,cz:b.cz,c:Math.cos(a),s:Math.sin(a),hl:b.L/2+.2,hw:b.W/2+.2}});/* a building may stand right at the footway edge (2026-11-30: the old 1 m margin cut streets in front of houses built on them) */
 const inside=(x,z)=>blk.some(r=>{const dx=x-r.cx,dz=z-r.cz;return Math.abs(dx*r.c+dz*r.s)<r.hl&&Math.abs(-dx*r.s+dz*r.c)<r.hw});
 const G={selceT:[[],[]],paveT:[[],[]],travertine:[[],[]]};
 const quad=(k,a,b,c,d)=>{const [P,I]=G[k];const n=P.length/3;P.push(...a,...b,...c,...d);I.push(n,n+2,n+1,n+1,n+2,n+3);if(k==="travertine")I.push(n,n+1,n+2,n+1,n+3,n+2)};
 const hA=K.heightAt;
 /* close the end of a street: the kerb and footway section is walled down to the ground instead of left open */
 const cap=row=>{for(const side of[row.L,row.R]){for(let k=0;k+1<side.length;k++){const a=side[k],b=side[k+1];if(Math.min(a[1],b[1])<-1e3)continue;quad("travertine",a,b,[a[0],hA(a[0],a[2])-.25,a[2]],[b[0],hA(b[0],b[2])-.25,b[2]])}}};
 /* distance from a point to the centre line of every other street, less that street's carriageway: below zero means
    the point lies on the other street's carriageway (junctions: kerbs there are laid flat, and the street that joins
    stops at the other's footway instead of running its kerbs across it) */
 const BB=VIAE.map(q=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const [x,z] of q.pts){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,z);d=Math.max(d,z)}const m=q.cw+3;return [a-m,b+m,c-m,d+m]});
 const onOther=(self,x,z,extra,first)=>{const si=VIAE.indexOf(self);for(let qi=0;qi<VIAE.length;qi++){const q=VIAE[qi],bb=BB[qi];if(q===self||first&&qi>si||x<bb[0]||x>bb[1]||z<bb[2]||z>bb[3])continue;const P=q.pts;for(let i=0;i<P.length-1;i++){const [ax,az]=P[i],[bx,bz]=P[i+1];const dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz||1;let t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2));if(Math.hypot(ax+dx*t-x,az+dz*t-z)<q.cw+(extra||0))return true}}return false};
 for(const r of VIAE){const P=r.pts;const S=[];
  for(let i=0;i<P.length-1;i++){const [ax,az]=P[i],[bx,bz]=P[i+1];const L=Math.hypot(bx-ax,bz-az);if(L<.5)continue;const n=Math.ceil(L/2.5);for(let k=0;k<n;k++){const t=k/n;S.push([ax+(bx-ax)*t,az+(bz-az)*t])}}
  S.push(P[P.length-1]);
  const W=r.cw+r.sw;let prev=null;
  /* where may the street run: first every sample, then short breaks made only by the corner of a building's
     bounding rectangle (a curved end of the circus, an open corner of the ludus) are closed again, so the street
     goes on where nothing actually stands (2026-11-30) */
  const OK=[],BLD=[];
  for(let i=0;i<S.length;i++){const [x,z]=S[i];const a=S[Math.max(0,i-2)],b=S[Math.min(S.length-1,i+2)];let tx=b[0]-a[0],tz=b[1]-a[1];const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;const nx=-tz,nz=tx;
   const base=x>-1395&&x<2005&&z>-1395&&z<2005&&!onOther(r,x,z,1.5,true)&&hA(x,z)>8.5&&K.sacraDist(x,z)>W+3;
   const bl=inside(x,z)||inside(x+nx*(W-.4),z+nz*(W-.4))||inside(x-nx*(W-.4),z-nz*(W-.4));OK.push(base&&!bl);BLD.push(base&&bl)}
  for(let i=1;i<S.length;i++)if(!OK[i]&&BLD[i]&&OK[i-1]){let j=i;while(j<S.length&&BLD[j])j++;if(j<S.length&&OK[j]&&j-i<=6)for(let k=i;k<j;k++)OK[k]=true;i=j}
  for(let i=0;i<S.length;i++){const [x,z]=S[i];const a=S[Math.max(0,i-2)],b=S[Math.min(S.length-1,i+2)];let tx=b[0]-a[0],tz=b[1]-a[1];const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;const nx=-tz,nz=tx;
   const ok=OK[i];
   if(!ok){if(prev)cap(prev);prev=null;continue}
   /* cross section: outer footway edge, kerb top, kerb foot, centre... both sides */
   const at=(o,dy)=>{const px=x+nx*o,pz=z+nz*o;return [px,hA(px,pz)+(dy>.15&&onOther(r,px,pz,.3)?.14:dy),pz]};
   const c=r.cw,e=r.cw+r.sw;
   const row={L:[at(-e,-.25),at(-e,.4),at(-c-.3,.4),at(-c,.4),at(-c,.14)],C:at(0,.15),R:[at(c,.14),at(c,.4),at(c+.3,.4),at(e,.4),at(e,-.25)]};
   if(prev){const p=prev;
    quad("selceT",p.L[4],row.L[4],p.R[0],row.R[0]);
    for(const s of["L","R"]){     if(s==="L"){quad("travertine",p.L[3],row.L[3],p.L[4],row.L[4]);quad("travertine",p.L[2],row.L[2],p.L[3],row.L[3]);quad("paveT",p.L[1],row.L[1],p.L[2],row.L[2]);quad("travertine",p.L[0],row.L[0],p.L[1],row.L[1])}
     else{quad("travertine",p.R[0],row.R[0],p.R[1],row.R[1]);quad("travertine",p.R[1],row.R[1],p.R[2],row.R[2]);quad("paveT",p.R[2],row.R[2],p.R[3],row.R[3]);quad("travertine",p.R[3],row.R[3],p.R[4],row.R[4])}}}
   if(!prev)cap(row);prev=row}
  if(prev)cap(prev)}
 for(const k in G){const [Pp,I]=G[k];if(!I.length)continue;const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(Pp,3));g.setIndex(I);g.computeVertexNormals();
  /* make every face look up or outward: flip when the normal points down */
  const ng=g.toNonIndexed(),pa=ng.attributes.position;for(let i=0;i<pa.count;i+=3){const ax=pa.getX(i),ay=pa.getY(i),az=pa.getZ(i),bx=pa.getX(i+1)-ax,by=pa.getY(i+1)-ay,bz=pa.getZ(i+1)-az,cx=pa.getX(i+2)-ax,cy=pa.getY(i+2)-ay,cz=pa.getZ(i+2)-az;const ny=bz*cx-bx*cz;
   if(ny<-1e-6&&k!=="travertine"){const tx=pa.getX(i+1),ty=pa.getY(i+1),tz=pa.getZ(i+1);pa.setXYZ(i+1,pa.getX(i+2),pa.getY(i+2),pa.getZ(i+2));pa.setXYZ(i+2,tx,ty,tz)}}
  ng.computeVertexNormals();put(ng,k,M(0,0,0))}};
NOTREE.viae=0;
/* =====================================================================================================
   The Subura: the crowded valley of houses between the Viminal, the Cispian and the Oppian (Juvenal 3,
   Martial 12.18). No single house here is recorded apart from those on the marble plan, so each lot along
   the clivus Suburanus and the vicus Patricius takes one measured plan of the same date and is sized from it:
   Ostia, Casa di Diana (four storeys round a court, balcony on corbels); Ostia, Casa dei Dipinti (three
   storeys, no court); Ostia, Case a Giardino (tall narrow apartment blocks); Pompeii, Casa del Poeta Tragico
   and Casa del Menandro (atrium and peristyle); Herculaneum, Casa Sannitica (atrium house without peristyle).
   Insulae after the fire of AD 64 had porticoes on the street by Nero's rule (Tacitus, Annals 15.43), so
   many of them do here. Lot width, depth, storeys, shops and finish change from lot to lot within the range
   of the model. Every card names its model and marks position, size and look as estimates.
   ===================================================================================================== */
{const MODELS=[
  {k:"diana",w:30,type:"insula",ko:"오스티아 디아나의 집",L:[22,30],W:[18,22],ins:R=>({floors:4+(R()<.3?1:0),ground:5,fh:3.2,court:7,balcony:R()<.7,shutters:.35,bay:3.1}),
   note:"4층 이상, 안마당과 우물, 길 쪽 상점과 벽돌 받침 위 발코니(오스티아 디아나의 집 실측)"},
  {k:"dipinti",w:25,type:"insula",ko:"오스티아 그림의 집",L:[24,34],W:[14,18],ins:R=>({floors:3,ground:5.2,fh:3.4,shutters:.5,bay:3.4,skip:.08}),
   note:"3층, 안마당 없이 큰 방들, 길 쪽 상점(오스티아 그림의 집 실측)"},
  {k:"giardino",w:20,type:"insula",ko:"오스티아 정원 주택",L:[28,40],W:[12,15],ins:R=>({floors:4,ground:4.6,fh:3.1,shutters:.3,bay:2.8}),
   note:"좁고 긴 4층 공동주택, 층마다 창이 촘촘함(오스티아 정원 주택 실측)"},
  {k:"poeta",w:12,type:"domus",ko:"폼페이 비극 시인의 집",L:[13,16],W:[34,40],dom:R=>({atrium:10+R()*2,tab:4,back:5.5}),
   note:"입구 양옆 상점, 아트리움, 타블리눔, 열주 정원(폼페이 비극 시인의 집 실측)"},
  {k:"menandro",w:5,type:"domus",ko:"폼페이 메난드로스의 집",L:[19,23],W:[40,46],dom:R=>({atrium:13,tab:5,back:7,h:7.2,h2:10}),
   note:"큰 아트리움과 넓은 열주 정원, 뒤쪽 큰 방(폼페이 메난드로스의 집 실측)"},
  {k:"sannitica",w:8,type:"domus",ko:"헤르쿨라네움 삼니움 사람의 집",L:[10,12],W:[20,24],dom:R=>({atrium:9,tab:4,back:4,shopD:5}),
   note:"열주 정원 없이 아트리움과 뒤쪽 방만 있는 작은 집(헤르쿨라네움 삼니움 사람의 집 실측)"}];
 const tot=MODELS.reduce((a,m)=>a+m.w,0);
 const pick=R=>{let r=R()*tot;for(const m of MODELS){r-=m.w;if(r<=0)return m}return MODELS[0]};
 const rects=K.Z.buildings.filter(b=>b.L&&b.W&&b.cx>-99000).map(b=>({cx:b.cx,cz:b.cz,a:(b.ang||0)*Math.PI/180,hl:b.L/2+2,hw:b.W/2+2}));
 const corners=r=>{const c=Math.cos(r.a),s=Math.sin(r.a);return [[-1,-1],[1,-1],[1,1],[-1,1],[0,0]].map(([u,v])=>[r.cx+u*r.hl*c-v*r.hw*s,r.cz+u*r.hl*s+v*r.hw*c])};
 const inR=(r,x,z)=>{const c=Math.cos(r.a),s=Math.sin(r.a),dx=x-r.cx,dz=z-r.cz;return Math.abs(dx*c+dz*s)<r.hl&&Math.abs(-dx*s+dz*c)<r.hw};
 const hit=(q)=>rects.some(r=>corners(q).some(([x,z])=>inR(r,x,z))||corners(r).some(([x,z])=>inR(q,x,z)));
 const STREETS=[["Clivus Suburanus","클리부스 수부라누스"],["Vicus Patricius","비쿠스 파트리키우스"]];
 let nLot=0;
 STREETS.forEach(([la,ko],si)=>{const v=VIAE.find(r=>r.la===la);if(!v)return;const P=v.pts;
  /* arc length table */
  const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const TL=S[S.length-1];
  const at=s=>{s=Math.max(0,Math.min(TL,s));let i=1;while(i<S.length-1&&S[i]<s)i++;const t=(s-S[i-1])/((S[i]-S[i-1])||1);return [P[i-1][0]+(P[i][0]-P[i-1][0])*t,P[i-1][1]+(P[i][1]-P[i-1][1])*t]};
  for(const side of[1,-1]){const R=rnd(9001+si*77+(side>0?0:13));let s=4+R()*4;
   while(s<TL-6){const m=pick(R);const L=m.L[0]+R()*(m.L[1]-m.L[0]),W=m.W[0]+R()*(m.W[1]-m.W[0]);
    const sc=s+L/2;if(sc+L/2>TL-2)break;
    const A=at(sc-L/2),B2=at(sc+L/2),C=at(sc);let tx=B2[0]-A[0],tz=B2[1]-A[1];const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;const nx=-tz,nz=tx;
    const arc=m.type==="insula"&&R()<.5?3.2:0,off=v.cw+v.sw+1.4+W/2;
    const cx=C[0]+nx*off*side,cz=C[1]+nz*off*side,ang=Math.atan2(tz,tx)*180/Math.PI;
    const q={cx,cz,a:ang*Math.PI/180,hl:L/2+.4,hw:W/2+.4};
    let ok=!hit(q);
    if(ok){const hs=corners(q).map(([x,z])=>K.heightAt(x,z));const lo=Math.min(...hs),hi=Math.max(...hs);if(lo<8.5||hi-lo>8)ok=false}
    if(ok)ok=corners({cx,cz,a:q.a,hl:L/2-.5,hw:W/2-.5}).every(([x,z])=>K.roadDist(x,z)>.6);
    if(ok){rects.push(q);nLot++;const id="subura_"+si+(side>0?"a":"b")+"_"+nLot;const seed=Math.floor(R()*1e6)+1;
     const e={id,type:m.type,ko:ko+" 길가의 "+(m.type==="insula"?"공동주택":"아트리움 집")+" ("+m.ko+" 평면)",la:(m.type==="insula"?"Insula":"Domus")+" in Subura ("+m.k+")",cx:+cx.toFixed(1),cz:+cz.toFixed(1),ang:+ang.toFixed(1),L:+L.toFixed(1),W:+W.toFixed(1),
      cert:{pos:"est",size:"est",look:"est"},note:"수부라 동네의 집. 이 자리의 집 하나하나는 기록이 없어, 같은 시대 실측 평면 하나를 골라 그 범위 안에서 크기와 층수를 바꿔 지음: "+m.note+(arc?". 길 쪽 아케이드는 64년 대화재 뒤 네로의 건축 규정(타키투스 연대기 15.43)":"")};
     if(m.type==="insula")e.ins=Object.assign({seed,front:-side,strip:1.4,mat:R()<.8?"brickO":"stucco"},m.ins(R),arc?{arc}:{});else e.dom=Object.assign({seed,front:-side,strip:1.4},m.dom(R));
     K.Z.buildings.push(e)}
    s+=L+.8+R()*2.2}}});
 console.log("[real] subura lots",nLot)}
/* ---------- aqueducts on arches. Each entry is one straight run (x0,z0 to x1,z1) with the channel floor falling from y0 to y1.
   Bays stand on the ground under each pier, so the arches grow taller across the valleys, as the real ones do; over about 18 m
   the Romans doubled the arcade, and so does this. Entries carry noCut so the street under the arches is kept. ---------- */
B.arcus=function(b){const [x0,z0,x1,z1]=b.pts,dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz);if(len<2)return;const ux=dx/len,uz=dz/len,angD=Math.atan2(dz,dx)*180/Math.PI;
 const bayW=b.bay||7.4,ow=b.ow||4.9,d=b.d||2.4,mat=b.mat||"brick",n=Math.max(1,Math.round(len/bayW)),bay=len/n;
 for(let i=0;i<n;i++){const t=(i+.5)/n,cx=x0+dx*t,cz=z0+dz*t;const yc=b.y0+(b.y1-b.y0)*t;
  const g=Math.min(heightAt(cx-ux*bay/2,cz-uz*bay/2),heightAt(cx,cz),heightAt(cx+ux*bay/2,cz+uz*bay/2));const base=g-.8;const fh=+(yc-base).toFixed(1);
  const F=frame(cx,cz,angD,0);if(fh<3.2){box(F,mat,0,base,0,bay,fh,d);continue}
  if(fh<=18){put(bayGeo(bay,fh,ow,Math.max(1.2,fh-ow/2-1.3),d),mat,mul(F,M(0,base,0)))}
  else{const h1=+(fh*.56).toFixed(1),h2=+(fh-h1).toFixed(1);put(bayGeo(bay,h1,ow,Math.max(1.2,h1-ow/2-1.5),d),mat,mul(F,M(0,base,0)));
   put(bayGeo(bay,h2,ow,Math.max(1.2,h2-ow/2-1.2),d),mat,mul(F,M(0,base+h1,0)));box(F,"travertine",0,base+h1-.25,0,bay,.3,d+.3)}
  /* the channel (specus) on top: walls, a lining of opus signinum, a slab cover */
  box(F,mat,0,yc,0,bay,1.7,d+.2);box(F,"travertine",0,yc+1.7,0,bay,.25,d+.35)}};
{const NOTE_R="실측 유적 위치(OpenStreetMap)를 지나는 구간",NOTE_E="남은 유적 사이를 이은 추정 구간";
 const AQ=[
 /* Arcus Neroniani: Nero's branch of the Aqua Claudia from the Spes Vetus (Porta Maggiore) to the Caelian, AD 60s. Piers of brick faced
    concrete. Recorded piers: Via Statilia and Piazza di Porta Maggiore, the Lateran, Via di Santo Stefano Rotondo, over the Arch of Dolabella. */
 {id:"aq_neron_1",ko:"네로 수도교 (포르타 마조레 쪽)",pts:[2000.6,435.8,1911.5,466.6],y0:60.2,y1:59.9,c:"rec"},
 {id:"aq_neron_2",ko:"네로 수도교 (라테라노 쪽으로)",pts:[1911.5,466.6,1709,493.5],y0:59.9,y1:59.2,c:"est"},
 {id:"aq_neron_3",ko:"네로 수도교 (라테라노)",pts:[1709,493.5,1500,565],y0:59.2,y1:58.5,c:"est"},
 {id:"aq_neron_4",ko:"네로 수도교 (산토 스테파노 로톤도 길)",pts:[1500,565,1013,739],y0:58.5,y1:57.1,c:"est"},
 {id:"aq_neron_5",ko:"네로 수도교 (돌라벨라 아치 위로)",pts:[1013,739,960,688],y0:57.1,y1:56.9,c:"rec"},
 {id:"aq_neron_6",ko:"네로 수도교 (클라우디우스 신전 끝)",pts:[960,688,840,598],y0:56.9,y1:56.6,c:"est"},
 /* Domitian carried the water on to the Palatine across the valley of the Via di San Gregorio: arches up to about 40 m in two tiers.
    Recorded piers on the Palatine slope (Via di San Bonaventura); the line across the valley is estimated. */
 {id:"aq_palat_1",ko:"도미티아누스 팔라티노 수도교 (골짜기 건너기)",pts:[840,598,509,526],y0:56.6,y1:55.4,c:"est"},
 {id:"aq_palat_2",ko:"도미티아누스 팔라티노 수도교 (남은 교각)",pts:[509,526,462,516.5],y0:55.4,y1:55.2,c:"rec"},
 {id:"aq_palat_3",ko:"도미티아누스 팔라티노 수도교 (황궁 물탱크로)",pts:[462,516.5,392,478],y0:55.2,y1:54.9,c:"est"}];
 for(const a of AQ){const [x0,z0,x1,z1]=a.pts;const L=Math.hypot(x1-x0,z1-z0);
  K.Z.buildings.push({id:a.id,type:"arcus",ko:a.ko,la:a.id.startsWith("aq_palat")?"Arcus Neroniani, ramus Palatinus":"Arcus Neroniani",cx:(x0+x1)/2,cz:(z0+z1)/2,ang:Math.atan2(z1-z0,x1-x0)*180/Math.PI,L,W:4,noCut:true,floor:0,
   pts:a.pts,y0:a.y0,y1:a.y1,cert:{pos:a.c,size:"est",look:"est"},note:(a.c==="rec"?NOTE_R:NOTE_E)+". 벽돌로 겉을 싼 콘크리트 교각과 아치. 교각 간격과 수로 높이는 추정이며, 골짜기에서는 두 층 아치로 올라갑니다."})}}
/* ---------- the Servian Wall (4th century BC, opus quadratum of Grotta Oscura tufa, about 4 m thick and 10 m high).
   Under Hadrian the city had long outgrown it: houses and gardens were built against and over it, and only stretches and the gates stood clear.
   So only the stretches that survive today are rebuilt, each at its surveyed place (OpenStreetMap outlines), plus the gates whose place is known. ---------- */
B.murus=function(b){const L=b.L,W=b.W;const [lo,hi]=groundUnder(b,L,W);const F=frame(b.cx,b.cz,b.ang,0);const top=Math.max(lo+(b.h||10),hi+3);
 if(b.embr){const ew=6,ow=2.6;for(const s of[-1,1])box(F,"tufa",s*(L/4+ew/4),lo-1,0,L/2-ew/2,top-lo+1,W);
  put(bayGeo(ew,top-lo+1,ow,Math.max(1.5,top-lo-ow/2-2.6),W),"tufa",mul(F,M(0,lo-1,0)))}
 else box(F,"tufa",0,lo-1,0,L,top-lo+1,W);
 box(F,"tufa",0,top,0,L+.4,.45,W+.4)};
B.porta=function(b){const F=frame(b.cx,b.cz,b.ang,0);const g=heightAt(b.cx,b.cz);const gw=b.gw,ow=b.ow,fh=b.fh,d=b.d,S=b.stub||14;
 put(bayGeo(gw,fh+1,ow,b.spring+1,d),b.mat,mul(F,M(0,g-1,0)));box(F,b.mat,0,g+fh,0,gw+.4,.6,d+.4);
 if(b.attic)box(F,b.mat,0,g+fh+.6,0,gw-.6,b.attic,d-.2);
 for(const sd of[-1,1]){const xc=sd*(gw/2+S/2);const v=new THREE.Vector3(xc,0,0).applyMatrix4(F);const gs=heightAt(v.x,v.z);box(F,"tufa",xc,Math.min(g,gs)-1,0,S,Math.max(g,gs)+10-Math.min(g,gs)+1,4)}};
{const roadAng=(x,z)=>{let m=1e9,ang=0;for(const r of VIAE){const P=r.pts;for(let i=0;i<P.length-1;i++){const [ax,az]=P[i],[bx,bz]=P[i+1];const dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz||1;let t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l2));const d=Math.hypot(ax+dx*t-x,az+dz*t-z);if(d<m){m=d;ang=Math.atan2(dz,dx)*180/Math.PI}}}return m<40?ang:null};
 const NW="세르비우스 성벽. 기원전 4세기에 그로타 오스쿠라 응회암 큰 돌로 쌓은 벽(두께 약 4 m). 하드리아누스 시대에는 도시가 벽을 훌쩍 넘어 커져서 집과 정원이 벽에 붙거나 덮었고, 남은 구간만 드러나 있었습니다. 이 구간은 지금도 남아 있는 자리(OpenStreetMap 실측 윤곽)에 세웠고, 높이와 윗부분은 추정입니다.";
 const MW=[
 ["serv_termini","세르비우스 성벽 (테르미니 역 앞, 가장 긴 구간)",1503.6,-1110.6,63.2,94.7,""],
 ["serv_termini_2","세르비우스 성벽 (테르미니 역 안)",1450.2,-1205.5,60.5,32.9,""],
 ["serv_termini_3","세르비우스 성벽 (마르살라 길)",1374.4,-1298.2,65.3,26.3,""],
 ["serv_fanti","세르비우스 성벽 (만프레도 판티 광장)",1548.5,-681.6,-48.2,24,""],
 ["serv_esq","세르비우스 성벽 (에스퀼리노, 마이케나스 정원 곁)",1404.1,-105.7,-65,8.5,""],
 ["serv_magnanapoli","세르비우스 성벽 (마냐나폴리 광장, 퀴리날레 쪽)",264.4,-516.5,16.6,7,""],
 ["serv_anselmo_1","세르비우스 성벽 (아벤티노, 산탄셀모 길)",-54.8,1284.7,1.2,41.2,""],
 ["serv_anselmo_2","세르비우스 성벽 (아벤티노, 산탄셀모 길 서쪽)",-114.6,1266.9,15.5,28.9,""],
 ["serv_albania","세르비우스 성벽 (알바니아 광장, 투석기 아치)",378.4,1253.2,-32.7,20.5," 벽 가운데의 아치 구멍은 공화정 말기에 투석기를 놓으려고 낸 것으로 기록되어 있습니다."]];
 for(const [id,ko,cx,cz,ang,L,ex] of MW)K.Z.buildings.push({id,type:"murus",ko,la:"Murus Servii Tullii",cx,cz,ang,L,W:4,h:10,embr:id==="serv_albania",floor:0,cert:{pos:"rec",size:"rec",look:"est"},note:NW+ex});
 const GATES=[
 {id:"porta_esquilina",ko:"에스퀼리나 문 (지금의 갈리에누스 아치)",la:"Porta Esquilina",cx:1470.5,cz:-444.5,ang:68.2,gw:11.3,ow:7.2,fh:11.3,spring:5.2,d:3.5,mat:"travertine",attic:1.6,
  note:"세르비우스 성벽의 에스퀼리노 문. 아우구스투스 때 트래버틴으로 다시 지은 아치가 지금도 서 있습니다(높이 8.8 m, 폭 7.3 m, 깊이 3.5 m, 뒷날 갈리에누스에게 다시 바쳐짐). 위치와 크기는 기록, 양옆 성벽 토막과 위쪽 마감은 추정."},
 {id:"porta_capena",ko:"카페나 문 (아피아 가도의 시작)",la:"Porta Capena",cx:572,cz:874,ang:158.6,gw:10,ow:5.4,fh:10,spring:4.8,d:4.2,mat:"tufa",
  note:"아피아 가도가 시작되던 세르비우스 성벽의 문. 1867년에 기초가 발굴된 자리(OpenStreetMap)에 세움. 위로 마르키아 수도의 갈래가 지나 늘 물이 떨어져 젖은 문이라 불렸다는 기록이 있습니다(유베날리스). 문의 모습은 추정."}];
 for(const g of GATES){if(g.ang==null){const ra=roadAng(g.cx,g.cz);g.ang=ra==null?0:ra+90}K.Z.buildings.push(Object.assign({type:"porta",L:g.gw+28,W:5,noCut:true,floor:0,cert:{pos:"rec",size:g.id==="porta_esquilina"?"rec":"est",look:"est"}},g))}}
if(!K.Z.buildings.some(b=>b.id==="viae"))K.Z.buildings.push({id:"viae",type:"viae",ko:"로마의 길",la:"Viae",cx:-99999,cz:-99999,ang:0,L:1,W:1,floor:0,cert:{pos:"rec",size:"est",look:"rec"},note:"기록된 고대 길"});

for(const k in K.MAT)if(K.MAT[k]&&!K.MAT[k].name)K.MAT[k].name=k;/* material names, for profiling */
return {trees,tick}};
})();
