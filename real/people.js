/* Capitolino World · real/people.js
 * Real scale citizens for real.html. Uses the game's own rigged CC0 Roman (assets/human.glb, Quaternius based)
 * and merges every visible part of one person into a single skinned mesh with vertex colors,
 * so one person costs one draw call (plus its shadow) instead of about fifteen.
 */
(function(){
"use strict";
if(!THREE.GLTFLoader||!THREE.SkeletonUtils){console.warn("[people] loader missing");return}
const HEIGHT=1.7;            /* adult Roman, metres */
const NPC_N=110,SHOW=40,SHOW_D=120,ANIM_FULL=45,HI_D=26,SHADOW_D=40;
const RAND=(()=>{let s=20117;return()=>(s=(s*16807)%2147483647)/2147483647})();
const pick=a=>a[Math.floor(RAND()*a.length)];
const lin=h=>new THREE.Color().setHex(h).convertSRGBToLinear();

/* clothing by era: wool tunics in natural, ochre, madder red and woad blue; women in stola and palla */
const TUNIC=[0xe8dfcc,0xd9ccb0,0xb89a6a,0x9c6b3e,0x8a3b2a,0x6f7f8c,0xc9b48a,0x7a5a3a];
const CLOAK=[0x6b4a32,0x8c7a5e,0x4e5a4a,0x7a3326,0xd8cfba];
const STOLA=[0xe6dcc4,0xc7a46a,0x8f5a8a,0x6c86a0,0xa8523e,0xd2c6a8];
const PALLA=[0xf0e8d8,0x9a7448,0x3f6a7f,0x7c3a34,0xc8b48c];
const SKIN=[0xd4a283,0xc08c6c,0xe0b494,0xa87658,0xcc9a7a,0x8e6248];
const HAIR=[0x2a1a10,0x3a2616,0x1a1210,0x5a3a22,0x6a6460];
const LOOKS=[
 {key:"cit",  parts:["HairM","SkirtM","HemM","Cloak","Fibula"]},
 {key:"beard",parts:["HairM","SkirtM","HemM","Cloak","Fibula","Beard"]},
 {key:"work", parts:["HairM","SkirtM","HemM","ApronM"]},
 {key:"workb",parts:["HairM","SkirtM","HemM","ApronM","Beard"]},
 {key:"woman",parts:["HairF","Bun","Stola","Instita","Palla","Drape"],female:1},
 {key:"girl", parts:["HairF","Bun","SkirtM","HemM"],female:1}
];

let R=null,LIB=null;
const loader=new THREE.GLTFLoader();if(window.MeshoptDecoder)loader.setMeshoptDecoder(window.MeshoptDecoder);
const glP=new Promise((ok,no)=>loader.load("assets/human.glb",ok,undefined,no));
const realP=new Promise(ok=>{if(window.__real)ok(window.__real);else window.__realReady=ok});
Promise.all([glP,realP]).then(([gl,r])=>{R=r;try{LIB=prep(gl);start()}catch(e){console.error("[people]",e)}}).catch(e=>console.warn("[people] load",e));

function normK(arr){return arr instanceof Int16Array?1/32767:arr instanceof Uint16Array?1/65535:arr instanceof Int8Array?1/127:arr instanceof Uint8Array?1/255:1}
function prep(gl){
 const root=gl.scene;root.updateMatrixWorld(true);
 const parts=[];root.traverse(o=>{if(!o.isSkinnedMesh)return;
  const nm=/^V_/.test(o.name)?o.name:(o.parent&&/^V_/.test(o.parent.name)?o.parent.name:"base");parts.push({o,key:nm==="base"?"base":nm.slice(2)})});
 const ref=parts.find(p=>p.key==="base").o;
 const refInv=new THREE.Matrix4().copy(ref.skeleton.boneInverses[0]).invert();
 const refBindInv=new THREE.Matrix4().copy(ref.bindMatrix).invert();
 /* every part has its own inverse bind matrices (the dequantization scale lives there); move each into the reference part's space */
 for(const p of parts){const o=p.o;
  p.M=new THREE.Matrix4().multiplyMatrices(refBindInv,new THREE.Matrix4().multiplyMatrices(refInv,o.skeleton.boneInverses[0])).multiply(o.bindMatrix);
  p.N=new THREE.Matrix3().getNormalMatrix(p.M);p.mat=o.material.name}
 const clips={};for(const a of gl.animations)clips[a.name]=a;
 /* strip the meshes from a copy of the rig; one merged skinned mesh goes in their place */
 const rig=THREE.SkeletonUtils.clone(root);const kill=[];rig.traverse(o=>{if(o.isMesh)kill.push(o)});
 let refParentName=ref.parent.name;kill.forEach(o=>o.parent.remove(o));
 let host=null;rig.traverse(o=>{if(!host&&o.name===refParentName)host=o});host=host||rig;
 const boneByName={};rig.traverse(o=>{if(o.isBone)boneByName[o.name]=o});
 const bones=ref.skeleton.bones.map(b=>boneByName[b.name]);
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,skinning:true,roughness:.82,metalness:0});
 const L={parts,ref,clips,rig,host,bones,boneInv:ref.skeleton.boneInverses,bind:ref.bindMatrix.clone(),mat,geos:{}};
 /* bind-pose height of a reference look gives the scale */
 const g0=mergeLook(L,LOOKS[0],{});g0.computeBoundingBox();const bb=g0.boundingBox.clone().applyMatrix4(L.bind);
 L.scale=HEIGHT/(bb.max.y-bb.min.y);L.cell=.045/L.scale;L.minY=bb.min.y*L.scale;
 return L}

function mergeLook(L,look,col){
 const V=new THREE.Vector3(),pos=[],nor=[],ski=[],skw=[],clr=[],idx=[];let base=0;
 for(const p of L.parts){if(p.key!=="base"&&!look.parts.some(w=>p.key.startsWith(w)))continue;
  const g=p.o.geometry,pa=g.attributes.position,na=g.attributes.normal,ia=g.attributes.skinIndex,wa=g.attributes.skinWeight;
  const kp=pa.normalized?normK(pa.array):1,kn=na&&na.normalized?normK(na.array):1,kw=wa.normalized?normK(wa.array):1;
  const c=col[p.mat]||(p.o.material.color?p.o.material.color.clone():new THREE.Color(1,1,1));
  for(let i=0;i<pa.count;i++){V.set(pa.getX(i)*kp,pa.getY(i)*kp,pa.getZ(i)*kp).applyMatrix4(p.M);pos.push(V.x,V.y,V.z);
   if(na){V.set(na.getX(i)*kn,na.getY(i)*kn,na.getZ(i)*kn).applyMatrix3(p.N).normalize();nor.push(V.x,V.y,V.z)}else nor.push(0,1,0);
   ski.push(ia.getX(i),ia.getY(i),ia.getZ(i),ia.getW(i));
   let w0=wa.getX(i)*kw,w1=wa.getY(i)*kw,w2=wa.getZ(i)*kw,w3=wa.getW(i)*kw;const ws=w0+w1+w2+w3||1;skw.push(w0/ws,w1/ws,w2/ws,w3/ws);
   clr.push(c.r,c.g,c.b)}
  if(g.index){const a=g.index.array;for(let i=0;i<a.length;i++)idx.push(a[i]+base)}else for(let i=0;i<pa.count;i++)idx.push(i+base);
  base+=pa.count}
 const G=new THREE.BufferGeometry();
 G.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));G.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));
 G.setAttribute("skinIndex",new THREE.Uint16BufferAttribute(ski,4));G.setAttribute("skinWeight",new THREE.Float32BufferAttribute(skw,4));
 G.setAttribute("color",new THREE.Float32BufferAttribute(clr,3));G.setIndex(base>65535?new THREE.Uint32BufferAttribute(idx,1):new THREE.Uint16BufferAttribute(idx,1));
 return G}

/* far copy: vertex clustering on a coarse grid in bind space keeps the silhouette at a fraction of the triangles */
function lowLOD(G,cell){const pa=G.attributes.position,n=pa.count,map=new Map(),remap=new Int32Array(n),keep=[];
 for(let i=0;i<n;i++){const k=Math.round(pa.getX(i)/cell)+","+Math.round(pa.getY(i)/cell)+","+Math.round(pa.getZ(i)/cell);
  let j=map.get(k);if(j===undefined){j=keep.length;map.set(k,j);keep.push(i)}remap[i]=j}
 const ia=G.index.array,idx=[];for(let t=0;t<ia.length;t+=3){const a=remap[ia[t]],b=remap[ia[t+1]],c=remap[ia[t+2]];if(a!==b&&b!==c&&a!==c)idx.push(a,b,c)}
 const L=new THREE.BufferGeometry();for(const name of ["position","normal","skinIndex","skinWeight","color"]){const A=G.attributes[name],sz=A.itemSize,arr=new A.array.constructor(keep.length*sz);
  keep.forEach((i,j)=>{for(let q=0;q<sz;q++)arr[j*sz+q]=A.array[i*sz+q]});L.setAttribute(name,new THREE.BufferAttribute(arr,sz))}
 L.setIndex(new THREE.Uint16BufferAttribute(idx,1));return L}
/* a person: own rig copy and mixer, geometry shared by everyone with the same look and colors */
function makePerson(look,col,key){
 const L=LIB;const gk=key||look.key+JSON.stringify(col);
 const geo=L.geos[gk]||(L.geos[gk]=mergeLook(L,look,col));const lo=L.geos[gk+"_lo"]||(L.geos[gk+"_lo"]=lowLOD(geo,L.cell));
 const rig=THREE.SkeletonUtils.clone(L.rig);let host=null;const bn={};
 rig.traverse(o=>{if(o.isBone)bn[o.name]=o;if(!host&&o.name===L.host.name)host=o});host=host||rig;
 const mesh=new THREE.SkinnedMesh(geo,L.mat);mesh.frustumCulled=false;mesh.castShadow=true;
 host.add(mesh);rig.updateMatrixWorld(true);
 mesh.bind(new THREE.Skeleton(L.bones.map(b=>bn[b.name]),L.boneInv),L.bind);
 const holder=new THREE.Group();rig.scale.setScalar(L.scale);rig.position.y=0;/* the rig already stands with its soles at y=0 */holder.add(rig);
 const mixer=new THREE.AnimationMixer(rig);const acts={};for(const n in L.clips)acts[n]=mixer.clipAction(L.clips[n]);
 const I={holder,mixer,acts,cur:null,mesh,hi:geo,lo};play(I,"Idle",0);return I}
function play(I,name,fade,speed){const a=I.acts[name];if(!a)return;a.timeScale=speed||1;if(I.cur===a)return;
 a.reset();a.setLoop(THREE.LoopRepeat);a.enabled=true;a.setEffectiveWeight(1);a.fadeIn(fade==null?.25:fade);a.play();if(I.cur)I.cur.fadeOut(fade==null?.25:fade);I.cur=a}
function colorsFor(look){const c={Skin:lin(pick(SKIN)),Hair:lin(pick(HAIR)),HairF:lin(pick(HAIR))};
 if(look.female&&look.key==="woman"){c.Stola=lin(pick(STOLA));c.Palla=lin(pick(PALLA));c.Tunic=lin(pick(TUNIC))}
 else{c.Tunic=lin(pick(TUNIC));c.Cloak=lin(pick(CLOAK))}return c}

/* ---------- contact shadows: a soft dark disc under every drawn person grounds the feet ---------- */
let BLOB=null;const BM=new THREE.Matrix4(),BQ=new THREE.Quaternion(),BS=new THREE.Vector3(),BP=new THREE.Vector3();
function setupBlobs(){const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d");
 const g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,"rgba(0,0,0,.62)");g.addColorStop(.45,"rgba(0,0,0,.38)");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,64,64);
 const geo=new THREE.PlaneGeometry(1,1);geo.rotateX(-Math.PI/2);
 const m=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 BLOB=new THREE.InstancedMesh(geo,m,SHOW+1);BLOB.frustumCulled=false;BLOB.renderOrder=1;R.scene.add(BLOB)}
let blobN=0;function blob(x,y,z,s){if(blobN>SHOW)return;BS.set(s,1,s*.8);BP.set(x,y+.03,z);BM.compose(BP,BQ,BS);BLOB.setMatrixAt(blobN++,BM)}

/* ---------- the player ---------- */
let PL=null,lastP=null;
function setupPlayer(){const look=LOOKS[0];const col={Skin:lin(0xc98a5e),Hair:lin(0x2a1a10),Tunic:lin(0xe8dfcc),Cloak:lin(0x7a3326)};
 PL=makePerson(look,col,"player");R.body.children.forEach(ch=>ch.visible=false);R.body.add(PL.holder)}
function tickPlayer(dt){const P=R.P;if(!lastP)lastP={x:P.x,z:P.z};
 const s=Math.hypot(P.x-lastP.x,P.z-lastP.z)/Math.max(dt,1e-3);lastP.x=P.x;lastP.z=P.z;
 const g=R.standAt(P.x,P.z,P.y);
 if(P.y>g+.25)play(PL,"JumpLoop",.12);
 else if(s<.3)play(PL,"Idle",.25);
 else if(s<2.6)play(PL,"Walk",.2,s/1.35);
 else if(s<6.5)play(PL,"Run",.18,Math.max(.8,s/4.6));
 else play(PL,"Sprint",.18,Math.max(.8,s/7.5));
 if(!P.fly){PL.mixer.update(dt);blob(P.x,Math.min(P.y,g),P.z,.95)}}

/* ---------- citizens of the Forum ---------- */
const NPC=[];let FR=null;
function inFR(x,z){return R.rectIn(FR,x,z)}
function freePoint(){for(let k=0;k<40;k++){let x,z;
  if(RAND()<.7){const u=(RAND()-.5)*FR.L*.92,v=(RAND()-.5)*FR.W*.9,c=Math.cos(FR.a),s=Math.sin(FR.a);x=FR.cx+u*c-v*s;z=FR.cz+u*s+v*c}
  else{const S=R.SACRA,i=Math.floor(RAND()*(S.length-1)),t=RAND();x=S[i][0]+(S[i+1][0]-S[i][0])*t+(RAND()-.5)*8;z=S[i][1]+(S[i+1][1]-S[i][1])*t+(RAND()-.5)*8}
  const y=R.heightAt(x,z);if(!R.blocked(x,z,y))return [x,z]}
 return [FR.cx,FR.cz]}
function setupCrowd(){const fa=R.Z.forum.ang*Math.PI/180;FR={cx:R.Z.forum.cx+Math.cos(fa)*60,cz:R.Z.forum.cz+Math.sin(fa)*60,a:fa,L:300,W:95};
 for(let i=0;i<NPC_N;i++){const look=LOOKS[i%10<3?0:i%10<4?1:i%10<6?2:i%10<7?3:i%10<9?4:5];
  /* a limited palette keeps the geometry count small: colors repeat across the crowd */
  const key=look.key+"_"+(i%7);const I=makePerson(look,colorsFor(look),key);
  let [x,z]=freePoint();if(Math.hypot(x-R.P.x,z-R.P.z)<4){x+=6;z+=6}const n={I,x,z,y:R.heightAt(x,z),tx:x,tz:z,wait:RAND()*6,speed:1.05+RAND()*.45,yaw:RAND()*6.28,mode:"idle",skip:i%2};
  I.holder.visible=false;R.scene.add(I.holder);NPC.push(n);
  if(RAND()<.25)n.talk=1}
 /* a few pairs stand and talk */
 for(let i=0;i+1<NPC.length;i+=9){const a=NPC[i],b=NPC[i+1];b.x=a.x+1.1;b.z=a.z+.4;b.y=R.standAt(b.x,b.z,a.y+.5);a.pair=b;b.pair=a;a.wait=b.wait=20+RAND()*40}}
/* people on the streets: citizens far from the camera are moved to the streets round it, out of view,
   and walk from one street point to another, so every quarter has passers by at the same cost */
function streetPoint(x,z,r0,r1,away){const S=window.__romeStreets;if(!S||!S.length)return null;
 /* only the street segments that pass within reach */
 const segs=[];for(const s of S)for(let i=0;i<s.p.length-1;i++){const [ax,az]=s.p[i],[bx,bz]=s.p[i+1];const dx=bx-ax,dz=bz-az;let t=((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz);t=Math.max(0,Math.min(1,t));if(Math.hypot(x-ax-t*dx,z-az-t*dz)<r1)segs.push([s,i])}
 if(!segs.length)return null;
 for(let k=0;k<40;k++){const [s,i]=segs[Math.floor(RAND()*segs.length)],t=RAND();const [ax,az]=s.p[i],[bx,bz]=s.p[i+1];
  const L=Math.hypot(bx-ax,bz-az)||1,o=(RAND()*2-1)*(s.hw+.9);const px=ax+(bx-ax)*t-(bz-az)/L*o,pz=az+(bz-az)*t+(bx-ax)/L*o;const d=Math.hypot(px-x,pz-z);
  if(d<r0||d>r1)continue;if(away&&((px-x)*away[0]+(pz-z)*away[1])/d>.2)continue;const y=R.heightAt(px,pz);if(!R.blocked(px,pz,y+.5))return [px,pz]}return null}
let streetT=0;
function streetMoves(dt){if((streetT+=dt)<.4)return;streetT=0;const cam=R.camera.position;
 if(R.rectIn({cx:FR.cx,cz:FR.cz,a:FR.a,L:FR.L+160,W:FR.W+160},cam.x,cam.z)){/* back in the Forum: bring the walkers home */
  let k=0;for(const n of NPC)if(n.street&&n.d>SHOW_D+10&&k<3){const t=freePoint();n.x=t[0];n.z=t[1];n.y=R.heightAt(n.x,n.z);n.street=0;n.wait=RAND()*3;k++}return}
 const f=new THREE.Vector3();R.camera.getWorldDirection(f);let moved=0;
 for(const n of NPC){if(moved>=3)break;if(n.d<SHOW_D+10||n.pair)continue;const q=streetPoint(cam.x,cam.z,50,115,[f.x,f.z]);if(!q)continue;
  n.x=q[0];n.z=q[1];n.y=R.standAt(n.x,n.z,R.heightAt(n.x,n.z)+.5);n.street=1;n.wait=RAND()*2;n.talk=0;moved++}}
function tickCrowd(dt,now){const cam=R.camera.position,P=R.P;streetMoves(dt);
 for(const n of NPC){
  if(n.wait>0){n.wait-=dt;if(n.pair){const o=n.pair;n.yaw=Math.atan2(o.x-n.x,o.z-n.z)}
   n.mode=n.pair?"talk":n.talk?"talk":"idle";if(n.wait<=0){const t=(n.street&&streetPoint(n.x,n.z,15,70))||freePoint();n.tx=t[0];n.tz=t[1];if(n.pair){n.pair.pair=null;n.pair=null}}}
  else{const dx=n.tx-n.x,dz=n.tz-n.z,d=Math.hypot(dx,dz);
   if(d<.6){n.wait=3+RAND()*12;n.talk=RAND()<.3}
   else if(Math.hypot(n.x-P.x,n.z-P.z)<1.3&&!P.fly){n.wait=1.5;n.tx=n.x;n.tz=n.z}
   else{const st=Math.min(d,n.speed*dt),nx=n.x+dx/d*st,nz=n.z+dz/d*st;
    if(R.blocked(nx,nz,n.y)){n.wait=1+RAND()*2;n.tx=n.x;n.tz=n.z}
    else{n.x=nx;n.z=nz;n.y=R.standAt(nx,nz,n.y);const ty=Math.atan2(dx,dz);let dy=ty-n.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));n.yaw+=dy*Math.min(1,dt*6)}}
   n.mode=n.wait>0?"idle":"walk"}
  n.d=Math.hypot(n.x-cam.x,n.z-cam.z)}
 /* only the nearest few are drawn and animated */
 const order=NPC.slice().sort((a,b)=>a.d-b.d);
 order.forEach((n,i)=>{const show=!P.fly&&i<SHOW&&n.d<SHOW_D;const h=n.I.holder;h.visible=show;if(!show)return;
  h.position.set(n.x,n.y,n.z);h.rotation.y=n.yaw;const M=n.I.mesh,g=n.d<HI_D?n.I.hi:n.I.lo;if(M.geometry!==g)M.geometry=g;M.castShadow=n.d<SHADOW_D;
  if(n.mode==="walk")play(n.I,"Walk",.3,n.speed/1.35);else if(n.mode==="talk")play(n.I,"Talk",.4);else play(n.I,(n.x*7|0)%5===0?"LookAround":"Idle",.4);
  blob(n.x,n.y,n.z,.9);if(n.d<ANIM_FULL)n.I.mixer.update(dt);else if((n.skip=(n.skip+1)%3)===0)n.I.mixer.update(dt*3)})}

/* ---------- cult statues and the lamp light inside a cella ---------- */
const IVORY=lin(0xf1e6cf),GILT=lin(0xd9aa48);let LAMP=null;
function setupStatues(){const all={};for(const k of["Skin","Leather","Tunic","Hair","EyeWhite","Iris","Lip","HairF","Cloak","Palla","Stola"])all[k]=IVORY;all.Bronze=GILT;all.Leather=GILT;
 for(const it of R.INSIDE||[]){const st=it.statue;if(!st)continue;const look=LOOKS.find(l=>l.key===st.look)||LOOKS[1];
  const I=makePerson(look,all,"statue_"+look.key);I.mesh.material=new THREE.MeshStandardMaterial({vertexColors:true,skinning:true,roughness:.3,envMapIntensity:.8});
  const h=I.holder;h.position.set(st.x,st.y,st.z);h.rotation.y=st.yaw;h.scale.setScalar(st.scale);play(I,"Talk",0);I.mixer.update(.7);R.scene.add(h)}
 LAMP=new THREE.PointLight(0xffb866,0,30,1.6);R.scene.add(LAMP)}
function tickLamp(){if(!LAMP)return;const P=R.P;let on=null;for(const it of R.INSIDE||[])if(it.statue&&Math.hypot(P.x-it.x,P.z-it.z)<it.r+6&&Math.abs(P.y-it.y)<4)on=it;
 if(on){LAMP.position.copy(on.light);LAMP.intensity=1.6}else LAMP.intensity=0}
function start(){const EMB=!!window.ROME_EMBED;setupBlobs();if(!EMB)setupPlayer();setupStatues();setupCrowd();
 const prev=window.__realTick;window.__realTick=(dt,now)=>{if(prev)prev(dt,now);blobN=0;tickLamp();if(PL)tickPlayer(dt);tickCrowd(dt,now);BLOB.count=blobN;BLOB.instanceMatrix.needsUpdate=true};
 window.__people={NPC,LIB,PL}}
})();
