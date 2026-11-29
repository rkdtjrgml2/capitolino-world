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
function paint(g,c){const n=g.attributes.position.count,a=new Float32Array(n*3);const col=new THREE.Color(c);for(let i=0;i<n;i++){a[i*3]=col.r;a[i*3+1]=col.g;a[i*3+2]=col.b}g.setAttribute("color",new THREE.BufferAttribute(a,3));if(!g.attributes.uv)g.setAttribute("uv",new THREE.BufferAttribute(new Float32Array(n*2),2));return g}

/* ---------- the four species: wood, leaf cards, inner core, far LOD ---------- */
function stonePine(R){/* Pinus pinea: straight bare trunk 12 to 16 m, forks into a few limbs that carry a flat wide umbrella */
 const wood=[],leaves=[],core=[];const H=13.5;const lean=[(R()-.5)*.9,(R()-.5)*.9];
 const tr=[];for(let i=0;i<=8;i++){const t=i/8;tr.push([lean[0]*t*t+Math.sin(t*5)*.15,t*H*.78,lean[1]*t*t])}wood.push(tube(tr,tr.map((_,i)=>.42*(1-i/8*.55)),9));
 const top=tr[8];const crownY=H*.88,CR=6.2;const ctr=[top[0],crownY,top[2]];
 const nl=5;for(let k=0;k<nl;k++){const a=k/nl*TAU+R()*.6;const reach=CR*(.45+R()*.35);const pts=[top,[top[0]+Math.cos(a)*reach*.45,top[1]+1.4,top[2]+Math.sin(a)*reach*.45],[top[0]+Math.cos(a)*reach,crownY-.3+R()*.6,top[2]+Math.sin(a)*reach]];
  const g=tube(pts,[.26,.17,.07],6);wood.push(g)}
 for(let k=0;k<78;k++){const a=R()*TAU,r=Math.sqrt(R())*CR;const dome=1-(r/CR)**2;clump(leaves,0,ctr[0]+Math.cos(a)*r,crownY+dome*1.6+(R()-.5)*.5,ctr[2]+Math.sin(a)*r,2.8+R()*1.0,true,R,ctr,2)}
 core.push(blob(CR*.8,1.0,CR*.8,crownY+.8,R,2,.14));
 const far=[paint(tube([tr[0],tr[4],tr[8]],[.42,.32,.2],5),0x6b4a36),paint(blob(CR,1.4,CR,crownY+.8,R,1,.15),0x527040)];
 return {wood,leaves,core,far,H}}
function cypress(R){/* Cupressus sempervirens: a dark narrow flame 14 to 18 m tall, 2 m wide */
 const wood=[],leaves=[],core=[];const H=16,W=1.15;wood.push(tube([[0,0,0],[0,2,0],[0,H*.5,0]],[.25,.2,.1],7));
 const prof=t=>W*Math.pow(Math.sin(Math.PI*Math.min(1,t*1.08)),.75)*(1-.25*t)+.05;
 for(let k=0;k<70;k++){const t=.06+R()*.92;const a=R()*TAU;const r=prof(t)*.85;clump(leaves,1,Math.cos(a)*r,1+t*(H-1),Math.sin(a)*r,1.3+prof(t)*.6,false,R,[0,1+t*(H-1),0],2)}
 const lat=[];for(let i=0;i<=14;i++){const t=i/14;lat.push([prof(t)*.92,1+t*(H-1)])}lat[0][0]=.05;lat[14][0]=.02;
 const g=new THREE.LatheGeometry(lat.map(p=>new THREE.Vector2(p[0],p[1])),9);{const p=g.attributes.position;for(let i=0;i<p.count;i++){const f=1+.1*Math.sin(p.getY(i)*2.3+Math.atan2(p.getZ(i),p.getX(i))*3);p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f)}g.computeVertexNormals()}
 core.push(g.clone());const gf=new THREE.LatheGeometry(lat.filter((_,i)=>i%2===0).map(p=>new THREE.Vector2(p[0]*1.05,p[1])),7);
 const far=[paint(gf,0x3e5e34)];return {wood,leaves,core,far,H}}
function olive(R){/* Olea europaea: short twisted trunk, two or three leaning stems, open rounded silver crown */
 const wood=[],leaves=[],core=[];const H=6;const n=2+Math.floor(R()*2);const ends=[];
 for(let k=0;k<n;k++){const a=k/n*TAU+R();const pts=[[0,0,0],[Math.cos(a)*.3,.9,Math.sin(a)*.3],[Math.cos(a)*.9+(R()-.5)*.4,2.0,Math.sin(a)*.9],[Math.cos(a)*1.6,3.1+R()*.5,Math.sin(a)*1.6]];
  wood.push(tube(pts,[.34,.27,.18,.1],7));ends.push(pts[3]);for(let j=0;j<2;j++){const b=a+(j?.7:-.7);const q=[pts[2],[pts[2][0]+Math.cos(b)*1.4,pts[2][1]+1.6,pts[2][2]+Math.sin(b)*1.4]];wood.push(tube(q,[.1,.04],5));ends.push(q[1])}}
 const ctr=[0,4.2,0];for(let k=0;k<80;k++){const e=ends[k%ends.length];const a=R()*TAU,r=R()*1.6;clump(leaves,2,e[0]+Math.cos(a)*r,e[1]+.5+(R()-.3)*1.3,e[2]+Math.sin(a)*r,1.5+R()*.6,false,R,ctr,2)}
 core.push(blob(1.9,1.0,1.9,4.1,R,2,.25));
 const far=[paint(tube([[0,0,0],[0,2.4,0]],[.32,.2],5),0x6e6658),paint(blob(2.9,1.7,2.9,4.1,R,1,.2),0x7f8a66)];return {wood,leaves,core,far,H}}
function laurel(R){/* Laurus nobilis: dense dark oval crown on several stems, 6 to 8 m */
 const wood=[],leaves=[],core=[];const H=7;for(let k=0;k<3;k++){const a=k/3*TAU+R();wood.push(tube([[0,0,0],[Math.cos(a)*.4,1.5,Math.sin(a)*.4],[Math.cos(a)*.8,3,Math.sin(a)*.8]],[.16,.12,.06],6))}
 const ctr=[0,4.3,0];for(let k=0;k<110;k++){const v=new THREE.Vector3(R()-.5,R()-.5,R()-.5).normalize().multiplyScalar(.75+R()*.3);clump(leaves,3,v.x*2.1,4.3+v.y*2.6,v.z*2.1,1.4+R()*.5,false,R,ctr,2)}
 core.push(blob(1.55,2.0,1.55,4.3,R,2,.15));const far=[paint(tube([[0,0,0],[0,2,0]],[.2,.12],5),0x4c443a),paint(blob(2.2,2.8,2.2,4.3,R,1,.15),0x34532e)];return {wood,leaves,core,far,H}}

const leafMat=new THREE.MeshStandardMaterial({map:LEAF,alphaTest:.45,side:THREE.DoubleSide,roughness:.78,metalness:0,envMapIntensity:.35});
const leafDepth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:LEAF,alphaTest:.45,side:THREE.DoubleSide});
const SP={pine:{make:stonePine,core:0x3a5528,leafTint:0xffffff},cyp:{make:cypress,core:0x3a5a30,leafTint:0xffffff},olive:{make:olive,core:0x46513a,leafTint:0xffffff},laurel:{make:laurel,core:0x2c4626,leafTint:0xffffff}};

/* ---------- placement: groves on the slopes and in the Palatine gardens, laurels by the temple of Apollo, cypress rows ---------- */
let SETS=null;
function trees(){const Z=K.Z,heightAt=K.heightAt,rectIn=K.rectIn;const R3=rnd(5);const fa=Z.forum.ang*Math.PI/180;
 const busy=Z.buildings.map(b=>({cx:b.cx,cz:b.cz,a:(b.ang||0)*Math.PI/180,L:(b.precinct?b.precinct.L:(b.L||b.D||b.cellaD+b.pronD||20))+8,W:(b.precinct?b.precinct.W:(b.W||b.D||b.cellaW||20))+8}));
 busy.push({cx:Z.forum.cx+Math.cos(fa)*90,cz:Z.forum.cz+Math.sin(fa)*90,a:fa,L:420,W:118});
 const pts=[];const near=(x,z,d)=>pts.some(p=>Math.abs(p.x-x)<d&&Math.abs(p.z-z)<d&&Math.hypot(p.x-x,p.z-z)<d);
 const free=(x,z,gap)=>{const h=heightAt(x,z);if(h<9)return false;if(busy.some(r=>rectIn(r,x,z))||K.SOLID.some(o=>rectIn(o,x,z)))return false;if(K.sacraDist(x,z)<9)return false;return !near(x,z,gap)};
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
 const R=rnd(91);SETS={};const keys=Object.keys(SP);
 for(const k of keys){const list=pts.filter(p=>p.sp===k);if(!list.length)continue;
  /* three variants per species, merged into one geometry each so one instance draws one variant */
  const V=[SP[k].make(R),SP[k].make(R),SP[k].make(R)];
  const one=(sel)=>{const parts=[];V.forEach((v,vi)=>{for(const g of v[sel]){const c=g.clone();c.translate(vi*400,0,0);parts.push(c)}});return parts};
  /* variants sit 400 m apart in x inside one geometry and are shifted back per instance */
  const woodG=mergeAll(one("wood")),leafG=mergeAll(one("leaves")),coreG=mergeAll(one("core").map(g=>paint(g,SP[k].core))),farG=mergeAll(one("far"));
  const woodM=new THREE.MeshStandardMaterial({map:BARK[k],roughness:.95});
  const coreM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95});const farM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95});
  const mk=(g,m,sh)=>{const im=new THREE.InstancedMesh(g,m,list.length);im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(list.length*3).fill(1),3);im.count=0;im.frustumCulled=false;im.castShadow=sh;im.receiveShadow=true;K.scene.add(im);return im};
  const S={list,V,wood:mk(woodG,woodM,true),leaf:mk(leafG,leafMat,true),core:mk(coreG,coreM,true),far:mk(farG,farM,true)};S.leaf.customDepthMaterial=leafDepth;
  /* per tree transform: variant, size and rotation; colour variation per instance */
  const col=new THREE.Color();S.mats=list.map(p=>{const vi=Math.floor(p.r*3)%3;const s=(k==="pine"?.85:.8)+p.r*.45;const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),p.r*97%TAU);
   const m=new THREE.Matrix4().compose(new THREE.Vector3(p.x,p.y-.15,p.z),q,new THREE.Vector3(s,s*(.9+((p.r*13)%1)*.2),s));m.multiply(new THREE.Matrix4().makeTranslation(-vi*400,0,0));return m});
  S.cols=list.map(p=>col.setHSL(0,0,.85+((p.r*7)%1)*.3).clone());SETS[k]=S}
 tick(K.camera.position,0,true);return pts.length}
let lastTick=-1e9;
function tick(cp,now,force){if(!SETS)return;const t=performance.now();if(!force&&t-lastTick<300)return;lastTick=t;
 const NEAR=110,NEAR2=NEAR*NEAR;
 for(const S of Object.values(SETS)){let nn=0,nf=0;
  for(let i=0;i<S.list.length;i++){const p=S.list[i];const dx=p.x-cp.x,dz=p.z-cp.z;const d2=dx*dx+dz*dz;
   if(d2<NEAR2){S.wood.setMatrixAt(nn,S.mats[i]);S.leaf.setMatrixAt(nn,S.mats[i]);S.core.setMatrixAt(nn,S.mats[i]);S.leaf.setColorAt(nn,S.cols[i]);nn++}
   else{S.far.setMatrixAt(nf,S.mats[i]);S.far.setColorAt(nf,S.cols[i]);nf++}}
  S.wood.count=S.leaf.count=S.core.count=nn;S.far.count=nf;
  for(const m of[S.wood,S.leaf,S.core,S.far]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}}


/* =====================================================================================================
   Architecture detail: tiled roofs, pediments, the two great basilicas of the Forum, the Rostra's ship rams
   ===================================================================================================== */
const {MAT,put,box,frame,addSolid,addSurf,column,groundUnder,heightAt,room,stairs,B}=K;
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
MAT.tymp=new THREE.MeshStandardMaterial({color:0x34507a,roughness:.75});
/* shared small parts */
const IMB=(()=>{const g=new THREE.CylinderGeometry(.11,.13,1,6,1,true,Math.PI/2,Math.PI);g.rotateX(Math.PI/2);return g})();/* half pipe along z, opening down */
const ANTE=(()=>{const sh=new THREE.Shape();sh.moveTo(-.16,0);sh.lineTo(.16,0);sh.lineTo(.2,.18);for(let i=0;i<=6;i++){const a=Math.PI*(i/6);sh.lineTo(Math.cos(a)*.22,.22+Math.sin(a)*.24+(i%2)*.05)}sh.lineTo(-.2,.18);sh.lineTo(-.16,0);
 const g=new THREE.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:false});g.translate(0,0,-.025);return g})();
/* one roof slope: from the eave line (z=ze,y=ye) to the ridge (z=zr,y=yr), x from -L/2 to L/2 */
function slope(F,L,ze,ye,zr,yr,gilt,ante,anteMat){const dz=zr-ze,dy=yr-ye,len=Math.hypot(dz,dy),ov=.5;
 const ux=new THREE.Vector3(1,0,0),uv_=new THREE.Vector3(0,dy,dz).normalize();const n=new THREE.Vector3().crossVectors(uv_,ux);if(n.y<0)n.negate();
 const p0=new THREE.Vector3(-L/2,ye,ze).addScaledVector(uv_,-ov);const g=new THREE.BufferGeometry();const LL=len+ov;
 const A=p0.clone(),Bv=p0.clone().addScaledVector(ux,L),C=Bv.clone().addScaledVector(uv_,LL),D=A.clone().addScaledVector(uv_,LL);
 const P=[A,Bv,C,A,C,D].flatMap(v=>[v.x,v.y,v.z]);g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));
 g.setAttribute("normal",new THREE.Float32BufferAttribute(Array(6).fill([n.x,n.y,n.z]).flat(),3));
 g.setAttribute("uv",new THREE.Float32BufferAttribute([0,0,L/1.2,0,L/1.2,LL/2,0,0,L/1.2,LL/2,0,LL/2],2));put(g,gilt?"giltTile":"tegula",F,true);
 /* the imbrices: a half pipe over every joint, running eave to ridge, raised a little above the tile plane */
 const rot=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),uv_);const cnt=Math.floor(L/.6);
 for(let i=0;i<=cnt;i++){const x=-L/2+i*L/cnt;const c=new THREE.Vector3(x,ye,ze).addScaledVector(uv_,LL/2-ov).addScaledVector(n,.03);
  put(IMB,gilt?"giltImbrex":"imbrex",mul(F,new THREE.Matrix4().compose(c,rot,new THREE.Vector3(1,1,LL))));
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
 if(mat!=="tile"&&mat!=="gold"&&mat!=="blue")return false;const w=W/2;
 if(mat==="blue"){/* the painted tympanum behind the sculpture group, set back in its frame */
  const g=new THREE.BufferGeometry();const P=[[x,y,w],[x,y,-w],[x,y+r,0]];g.setAttribute("position",new THREE.Float32BufferAttribute(P.flat(),3));g.computeVertexNormals();
  put(g,"tymp",mul(F,M(0,0,z)));const face=Math.sign(x)||1;pediment(F,x+face*.05,L,W,r,y,face);return true}
 const gilt=mat==="gold";const Fz=mul(F,M(0,0,z));const big=W>9;
 slope(mul(Fz,M(x,0,0)),L,-w,y,0,y+r,gilt,big,"marbleS");slope(mul(Fz,M(x,0,0)),L,w,y,0,y+r,gilt,big,"marbleS");
 /* ridge cover */
 {const g=new THREE.CylinderGeometry(.16,.16,L+.6,8,1,true,Math.PI,Math.PI);g.rotateZ(-Math.PI/2);put(g,gilt?"giltImbrex":"imbrex",mul(Fz,M(x,y+r+.04,0)))}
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
 const g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:14});g.translate(0,0,-d/2);return BAYG[k]=g}
/* archivolt: a moulded ring standing proud of the face */
function archivoltGeo(ow,spring){const k="av"+ow.toFixed(2)+spring.toFixed(2);if(BAYG[k])return BAYG[k];const sh=new THREE.Shape();const r0=ow/2,r1=ow/2+.38;
 sh.absarc(0,spring,r1,0,Math.PI,false);sh.lineTo(-r0,spring);sh.absarc(0,spring,r0,Math.PI,0,true);sh.lineTo(r1,spring);
 const g=new THREE.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:1,curveSegments:14});return BAYG[k]=g}
const HALFCOL=(()=>{const g=new THREE.CylinderGeometry(1,1.06,1,14,1,true,-Math.PI/2,Math.PI);g.translate(0,.5,0);return g})();
const TUSCAP=K.lathe([[1.02,0],[1.1,.12],[1.3,.34],[1.42,.44],[1.42,.62],[0,.62]],14);
const TUSBASE=K.lathe([[1.4,0],[1.4,.2],[1.28,.32],[1.14,.46],[1.05,.55],[1.04,.62]],14);
const half=g=>{const c=g.clone();const p=c.attributes.position;for(let i=0;i<p.count;i++)if(p.getZ(i)<0)p.setZ(i,0);c.computeVertexNormals();return c};
const TUSCAP_H=half(TUSCAP),TUSBASE_H=half(TUSBASE);
/* one storey of arcade along a facade line: local frame Fs has x along the facade, z outward; bays centred */
function arcadeRow(Fs,len,y,fh,bayW,d,colR,opts){const nb=Math.max(1,Math.round(len/bayW));const bay=len/nb;const ow=bay-2.2,spring=Math.min(fh*.62,fh-ow/2-1.6);
 const G=bayGeo(bay,fh,ow,spring,d),AV=archivoltGeo(ow,spring);const ent=Math.max(1,fh*.13);
 for(let i=0;i<nb;i++){const xc=-len/2+(i+.5)*bay;
  put(G,"marble",mul(Fs,M(xc,y,0)));put(AV,"marbleS",mul(Fs,M(xc,y,d/2)));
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
const BALU=K.lathe([[.07,0],[.09,.08],[.06,.25],[.1,.55],[.06,.85],[.09,.95],[.08,1.05],[0,1.05]],8);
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

return {trees,tick}};
})();
