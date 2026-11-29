/* Capitolino World · real/real.js
 * Real scale Rome, zone 1: the Capitoline Hill and the Forum Romanum as they stood under Hadrian (AD 117 to 138).
 * 1 unit = 1 m. x east, z south. y metres above sea level.
 * Ground: real elevation (terrain.json). Buildings: zone1.json (positions and sizes from records, guesses marked).
 * Draw call budget: every building part is merged per material and every column is one instance, so the
 * whole zone draws in a few dozen calls.
 */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const isTouch=matchMedia("(pointer: coarse)").matches||("ontouchstart" in window);
const Q=new URLSearchParams(location.search);

/* ---------- renderer, scene, light ---------- */
const renderer=new THREE.WebGLRenderer({antialias:!isTouch,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,isTouch?1.25:1.5));
renderer.setSize(innerWidth,innerHeight);
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.82;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
$("stage").appendChild(renderer.domElement);
const scene=new THREE.Scene();
const FOG=new THREE.Color(0xcfd9e0);scene.fog=new THREE.Fog(FOG,250,1500);scene.background=FOG;
const camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.3,4000);
const SUNDIR=new THREE.Vector3(-.5,.62,.6).normalize();
{const g=new THREE.SphereGeometry(3000,32,16);const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{top:{value:new THREE.Color(0x3d7cc9)},mid:{value:new THREE.Color(0xa9cbe6)},bot:{value:FOG},sun:{value:SUNDIR}},
  vertexShader:"varying vec3 vd;void main(){vd=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:"uniform vec3 top,mid,bot,sun;varying vec3 vd;void main(){float y=vd.y;vec3 c=y>0.?mix(mid,top,smoothstep(0.,.55,y)):bot;c=mix(bot,c,smoothstep(-.02,.08,y));float s=max(dot(vd,sun),0.);c+=vec3(1.,.86,.62)*(pow(s,700.)*1.4+pow(s,10.)*.22);gl_FragColor=vec4(c,1.);}"});
 scene.add(new THREE.Mesh(g,m))}
scene.add(new THREE.HemisphereLight(0xdfeeff,0x7a6446,.55));
const sun=new THREE.DirectionalLight(0xffe6c4,1.55);sun.castShadow=true;
sun.shadow.mapSize.set(isTouch?1024:2048,isTouch?1024:2048);
const SC=sun.shadow.camera;SC.left=-110;SC.right=110;SC.top=110;SC.bottom=-110;SC.near=10;SC.far=700;sun.shadow.bias=-.0004;sun.shadow.normalBias=.4;
scene.add(sun);scene.add(sun.target);

/* ---------- procedural textures (world space uv, 1 uv = 1 m) ---------- */
function canvasTex(w,h,draw,rep){const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");draw(x,w,h);
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;if(rep)t.repeat.set(rep[0],rep[1]);return t}
function rnd(s){return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}
const R=rnd(7);
function noise(x,w,h,base,amp,n){x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<n;i++){const v=(R()-.5)*amp;x.fillStyle=v>0?`rgba(255,255,255,${v})`:`rgba(0,0,0,${-v})`;x.fillRect(R()*w,R()*h,1+R()*3,1+R()*3)}}
/* marble ashlar: blocks 2 m x 0.8 m */
const texMarble=canvasTex(256,256,(x,w,h)=>{noise(x,w,h,"#ece6da",.08,5000);x.strokeStyle="rgba(120,105,85,.22)";x.lineWidth=1.2;
 for(let r=0;r<5;r++){const y=r*h/5;x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke();const off=r%2?w/4:0;for(let k=0;k<2;k++){const xx=off+k*w/2;x.beginPath();x.moveTo(xx,y);x.lineTo(xx,y+h/5);x.stroke()}}},[1/4,1/4]);
const texTravertine=canvasTex(256,256,(x,w,h)=>{noise(x,w,h,"#d9cfba",.1,6000);x.strokeStyle="rgba(90,75,55,.28)";x.lineWidth=1.5;
 for(let r=0;r<4;r++){const y=r*h/4;x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke();for(let k=0;k<3;k++){const xx=(r%2?w/6:0)+k*w/3;x.beginPath();x.moveTo(xx,y);x.lineTo(xx,y+h/4);x.stroke()}}},[1/6,1/6]);
const texTile=canvasTex(128,128,(x,w,h)=>{x.fillStyle="#a4492c";x.fillRect(0,0,w,h);
 for(let i=0;i<8;i++){const xx=i*w/8;const g=x.createLinearGradient(xx,0,xx+w/8,0);g.addColorStop(0,"#7c3420");g.addColorStop(.5,"#c5643e");g.addColorStop(1,"#8a3a22");x.fillStyle=g;x.fillRect(xx+1,0,w/8-2,h)}
 x.fillStyle="rgba(40,15,8,.35)";for(let r=0;r<6;r++)x.fillRect(0,r*h/6,w,2)},[1/2.4,1/2.4]);
const texGold=canvasTex(64,64,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);for(let i=0;i<=8;i++)g.addColorStop(i/8,i%2?"#f3cf62":"#b88a24");x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle="rgba(80,50,0,.3)";for(let r=0;r<4;r++)x.fillRect(0,r*h/4,w,2)},[1/2.4,1/2.4]);
const texBrick=canvasTex(128,128,(x,w,h)=>{noise(x,w,h,"#b0623e",.12,2500);x.fillStyle="rgba(230,215,190,.55)";for(let r=0;r<16;r++)x.fillRect(0,r*h/16,w,1.5)},[1/2,1/2]);
const texPlaster=canvasTex(128,128,(x,w,h)=>{noise(x,w,h,"#e2cfa8",.1,3000)},[1/5,1/5]);
const texTufa=canvasTex(128,128,(x,w,h)=>{noise(x,w,h,"#b9a27a",.14,4000);x.strokeStyle="rgba(70,55,35,.3)";for(let r=0;r<4;r++){x.beginPath();x.moveTo(0,r*h/4);x.lineTo(w,r*h/4);x.stroke();for(let k=0;k<2;k++){const xx=(r%2?w/4:0)+k*w/2;x.beginPath();x.moveTo(xx,r*h/4);x.lineTo(xx,(r+1)*h/4);x.stroke()}}},[1/2.4,1/2.4]);
/* facade of arches for the amphitheatre and the Tabularium: one bay per texture width */
function arcadeTex(floors,base,dark,attic){return canvasTex(128,128*floors/2,(x,w,h)=>{noise(x,w,h,base,.1,1500);const fh=h/floors;
 for(let f=0;f<floors;f++){const y0=f*fh;if(attic&&f===0){x.fillStyle="rgba(0,0,0,.35)";x.fillRect(w*.4,y0+fh*.35,w*.2,fh*.3);x.fillStyle="rgba(0,0,0,.25)";x.fillRect(0,y0+fh-4,w,4);continue}
  x.fillStyle=dark;const aw=w*.56,ax=(w-aw)/2,top=y0+fh*.22,bot=y0+fh*.96;x.beginPath();x.moveTo(ax,bot);x.lineTo(ax,top+aw/2);x.arc(w/2,top+aw/2,aw/2,Math.PI,0);x.lineTo(ax+aw,bot);x.fill();
  x.fillStyle="rgba(255,255,255,.18)";x.fillRect(4,y0,7,fh);x.fillRect(w-11,y0,7,fh);x.fillStyle="rgba(0,0,0,.28)";x.fillRect(0,y0+fh-5,w,5)}})}
const texColosseum=arcadeTex(4,"#d8c9a6","#2b2219",true);
const texTabularium=arcadeTex(2,"#c9b28a","#241c15",false);
/* insula walls: plaster with windows, a shop arch on the ground floor */
const texInsula=canvasTex(128,256,(x,w,h)=>{noise(x,w,h,"#ffffff",.12,2000);const fl=4,fh=h/fl;
 for(let f=0;f<fl;f++){const y=h-(f+1)*fh;if(f===0){x.fillStyle="rgba(40,26,18,.85)";x.fillRect(w*.2,y+fh*.25,w*.6,fh*.75)}else{x.fillStyle="rgba(40,30,22,.8)";x.fillRect(w*.18,y+fh*.3,w*.22,fh*.38);x.fillRect(w*.6,y+fh*.3,w*.22,fh*.38)}
  x.fillStyle="rgba(0,0,0,.12)";x.fillRect(0,y+fh-3,w,3)}},[1/4,1/12]);

const MAT={
 marble:new THREE.MeshStandardMaterial({map:texMarble,roughness:.55,metalness:0}),
 travertine:new THREE.MeshStandardMaterial({map:texTravertine,roughness:.8}),
 tile:new THREE.MeshStandardMaterial({map:texTile,roughness:.7}),
 gold:new THREE.MeshStandardMaterial({map:texGold,roughness:.28,metalness:.85,color:0xffe7a0}),
 brick:new THREE.MeshStandardMaterial({map:texBrick,roughness:.9}),
 plaster:new THREE.MeshStandardMaterial({map:texPlaster,roughness:.9}),
 tufa:new THREE.MeshStandardMaterial({map:texTufa,roughness:.95}),
 red:new THREE.MeshStandardMaterial({color:0x9a2b20,roughness:.6}),
 blue:new THREE.MeshStandardMaterial({color:0x2c4f86,roughness:.6}),
 bronze:new THREE.MeshStandardMaterial({color:0x6b4b2a,roughness:.45,metalness:.7}),
 dark:new THREE.MeshStandardMaterial({color:0x1d1611,roughness:1}),
 colosseum:new THREE.MeshStandardMaterial({map:texColosseum,roughness:.85}),
 tabularium:new THREE.MeshStandardMaterial({map:texTabularium,roughness:.9})
};

/* ---------- data ---------- */
let T=null,Z=null;
function heightAt(x,z){const i=(x-T.x0)/T.step,j=(z-T.z0)/T.step;const i0=Math.max(0,Math.min(T.nx-2,Math.floor(i))),j0=Math.max(0,Math.min(T.nz-2,Math.floor(j)));
 const tx=Math.max(0,Math.min(1,i-i0)),tz=Math.max(0,Math.min(1,j-j0)),H=T.h,n=T.nx;
 return (H[j0*n+i0]*(1-tx)*(1-tz)+H[j0*n+i0+1]*tx*(1-tz)+H[(j0+1)*n+i0]*(1-tx)*tz+H[(j0+1)*n+i0+1]*tx*tz)/10}

/* ---------- geometry collection: everything merged per material ---------- */
const BUCKET={};const M4=new THREE.Matrix4(),Q4=new THREE.Quaternion(),V=new THREE.Vector3(),S3=new THREE.Vector3();
/* world space uv: each face projected on its dominant axis plane, 1 uv per metre */
function worldUV(g){const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2);
 for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(ay>=ax&&ay>=az){uv[i*2]=x;uv[i*2+1]=z}else if(ax>=az){uv[i*2]=z;uv[i*2+1]=y}else{uv[i*2]=x;uv[i*2+1]=y}}
 g.setAttribute("uv",new THREE.BufferAttribute(uv,2))}
function put(geo,mat,m,keepUV){let g=geo.index?geo.toNonIndexed():geo.clone();g.applyMatrix4(m);if(!keepUV)worldUV(g);
 for(const k of Object.keys(g.attributes))if(k!=="position"&&k!=="normal"&&k!=="uv")g.deleteAttribute(k);
 (BUCKET[mat]=BUCKET[mat]||[]).push(g)}
const UNIT_BOX=new THREE.BoxGeometry(1,1,1);
/* a frame per building: local x along the axis, local z across, y up */
function frame(cx,cz,ang,y){const f=new THREE.Object3D();f.position.set(cx,y,cz);f.rotation.y=-ang*Math.PI/180;f.updateMatrixWorld();return f.matrixWorld.clone()}
function box(F,mat,x,y,z,sx,sy,sz){M4.compose(V.set(x,y+sy/2,z),Q4.identity(),S3.set(sx,sy,sz));put(UNIT_BOX,mat,new THREE.Matrix4().multiplyMatrices(F,M4))}
/* gable roof prism: along local x, length L, width W, eave height y, ridge rise r */
function gable(F,mat,x,y,z,L,W,r,pedMat){const g=new THREE.BufferGeometry();const a=-L/2,b=L/2,w=W/2;
 const P=[ [a,0,-w],[b,0,-w],[b,r,0], [a,0,-w],[b,r,0],[a,r,0],  [a,0,w],[a,r,0],[b,r,0], [a,0,w],[b,r,0],[b,0,w] ];
 g.setAttribute("position",new THREE.Float32BufferAttribute(P.flat(),3));g.computeVertexNormals();
 M4.makeTranslation(x,y,z);put(g,mat,new THREE.Matrix4().multiplyMatrices(F,M4));
 const t=new THREE.BufferGeometry();const E=[[a,0,w],[a,0,-w],[a,r,0],[b,0,-w],[b,0,w],[b,r,0]];
 t.setAttribute("position",new THREE.Float32BufferAttribute(E.flat(),3));t.computeVertexNormals();put(t,pedMat||"marble",new THREE.Matrix4().multiplyMatrices(F,M4))}
/* hipped / flat tiled roof as a low box */
function flatRoof(F,x,y,z,L,W){box(F,"tile",x,y,z,L+.6,.5,W+.6)}

/* columns: one InstancedMesh per part for the whole zone */
const COL=[];/* {x,y,z,h,r,order} */
function column(F,x,y,z,h,order){const v=new THREE.Vector3(x,y,z).applyMatrix4(F);COL.push({x:v.x,y:v.y,z:v.z,h,r:h/(order==="ion"?9:10)/2,order})}
function buildColumns(){if(!COL.length)return;
 const shaft=new THREE.CylinderGeometry(.86,1,1,18,1,true);shaft.translate(0,.5,0);
 const base=new THREE.CylinderGeometry(1.25,1.35,1,18);base.translate(0,.5,0);
 const cap=new THREE.CylinderGeometry(1.45,.92,1,18);cap.translate(0,.5,0);
 const aba=new THREE.BoxGeometry(2.9,1,2.9);aba.translate(0,.5,0);
 const parts=[[shaft,MAT.marble,(c)=>[c.y+c.r*1.1,c.h-c.r*3.3,c.r]],[base,MAT.marble,(c)=>[c.y,c.r*1.1,c.r]],
  [cap,MAT.marble,(c)=>[c.y+c.h-c.r*2.2,c.r*(c.order==="ion"?1.1:1.8),c.r]],[aba,MAT.marble,(c)=>[c.y+c.h-c.r*.45,c.r*.45,c.r]]];
 const m=new THREE.Matrix4();
 for(const [g,mat,fn] of parts){const im=new THREE.InstancedMesh(g,mat.clone(),COL.length);im.material.map=null;im.material.color.set(0xefe9dd);
  COL.forEach((c,i)=>{const [y,h,r]=fn(c);m.compose(V.set(c.x,y,c.z),Q4.identity(),S3.set(r,h,r));im.setMatrixAt(i,m)});
  im.castShadow=im.receiveShadow=true;scene.add(im)}}

/* walkable surfaces and solid blocks (rectangles in a building frame) */
const SURF=[],SOLID=[];
function rectIn(o,x,z){const dx=x-o.cx,dz=z-o.cz,c=Math.cos(o.a),s=Math.sin(o.a);const u=dx*c+dz*s,v=-dx*s+dz*c;return Math.abs(u)<=o.L/2&&Math.abs(v)<=o.W/2?[u,v]:null}
function addSurf(F,x,z,L,W,top,ramp){const p=new THREE.Vector3(x,0,z).applyMatrix4(F);const a=-new THREE.Euler().setFromRotationMatrix(F).y;SURF.push({cx:p.x,cz:p.z,a,L,W,top,ramp})}
function addSolid(F,x,z,L,W,top){const p=new THREE.Vector3(x,0,z).applyMatrix4(F);const a=-new THREE.Euler().setFromRotationMatrix(F).y;SOLID.push({cx:p.x,cz:p.z,a,L,W,top})}

function groundUnder(b,L,W){let lo=1e9,hi=-1e9;const a=(b.ang||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const u=i*L/4,v=j*W/4;const h=heightAt(b.cx+u*c-v*s,b.cz+u*s+v*c);lo=Math.min(lo,h);hi=Math.max(hi,h)}return [lo,hi]}

/* ---------- building types ---------- */
const B={};
B.temple=function(b){const L=b.L,W=b.W,pod=b.pod,C=b.cols;const [lo,hi]=groundUnder(b,L,W);const y0=b.base!=null?b.base:lo;
 const F=frame(b.cx,b.cz,b.ang,y0);const fr=b.front;const ends=fr===0?[1,-1]:[fr];
 const deep=y0-lo+.5;
 box(F,"marble",0,-deep,0,L+1,deep+.6,W+1);box(F,"marble",0,0,0,L,pod,W);box(F,"marble",0,pod-.5,0,L+.5,.5,W+.5);
 addSurf(F,0,0,L,W,y0+pod);
 /* front steps: from the ground in front up to the podium top */
 const stepRun=Math.max(4,pod*1.35),sw=W*(C.peri==="peripteral"?.9:.8);
 for(const e of ends){const n=Math.max(2,Math.round(pod/.32));const gx=L/2*e;const groundFront=heightAt(...rot(b,gx+e*stepRun,0));
  const yb=Math.min(groundFront,y0)-y0;for(let k=0;k<n;k++){const h=yb+(pod-yb)*(k+1)/n;const run=stepRun*(1-k/n);box(F,"marble",gx+e*run/2,yb-1,0,run,h-yb+1,sw)}
  addSurf(F,gx+e*stepRun/2,0,stepRun,sw,null,{u0:gx+e*stepRun,u1:gx,y0:y0+yb,y1:y0+pod,e})}
 /* colonnade */
 const top=pod,ch=C.h,r=ch/20,ent=ch*.24;const inset=r*1.6+.3;
 const Lc=L-2*inset,Wc=W-2*inset;const nf=C.front,sp=Wc/(nf-1);
 const pts=[];
 const front=(ex,rows)=>{for(let row=0;row<rows;row++)for(let i=0;i<nf;i++){const x=ex*(Lc/2-row*sp);pts.push([x,-Wc/2+i*sp])}};
 let cellaL,cellaX;
 if(C.peri==="peripteral"){const ns=C.side;const sl=Lc/(ns-1);for(let i=0;i<ns;i++){pts.push([-Lc/2+i*sl,-Wc/2]);pts.push([-Lc/2+i*sl,Wc/2])}
  for(let i=1;i<nf-1;i++){pts.push([Lc/2,-Wc/2+i*sp]);pts.push([-Lc/2,-Wc/2+i*sp])}
  cellaL=Lc-2*sl*(fr===0?1.2:1.6);cellaX=fr===0?0:-(fr)*sl*.4}
 else if(C.peri==="sine_postico"){front(fr,C.rows);const ns=C.side;const sl=Lc/(ns-1);for(let i=C.rows;i<ns;i++){const x=fr*(Lc/2-i*sl);pts.push([x,-Wc/2]);pts.push([x,Wc/2])}
  cellaL=Lc-C.rows*sp-sp*.2;cellaX=-fr*(Lc/2-cellaL/2)}
 else{front(fr,C.rows);cellaL=L-C.rows*sp-inset*2;cellaX=-fr*(L/2-cellaL/2-.2)}
 const seen=new Set();for(const [x,z] of pts){const k=Math.round(x*10)+","+Math.round(z*10);if(seen.has(k))continue;seen.add(k);column(F,x,top,z,ch,C.order)}
 const cw=C.peri==="peripteral"?Wc-2*sp*1.1:(C.peri==="sine_postico"?Wc-2*sp*.9:W-2*inset);
 box(F,"marble",cellaX,top,0,cellaL,ch,cw);addSolid(F,cellaX,0,cellaL,cw,y0+top+ch);
 /* doors */
 for(const e of ends)box(F,"bronze",cellaX+e*(cellaL/2+.05),top,0,.2,ch*.62,Math.min(6,cw*.3));
 /* entablature: architrave, painted frieze, cornice */
 const eL=L-2*inset+r*2.2,eW=W-2*inset+r*2.2;
 box(F,"marble",0,top+ch,0,eL,ent*.4,eW);box(F,"red",0,top+ch+ent*.4,0,eL+.05,ent*.32,eW+.05);box(F,"marble",0,top+ch+ent*.72,0,eL+1,ent*.28,eW+1);
 gable(F,b.roof==="gold"?"gold":"tile",0,top+ch+ent,0,eL+1.2,eW+1.2,eW*.2,"marble");
 /* blue tympanum inset at the front */
 for(const e of ends)gable(F,"blue",e*(eL/2+.65),top+ch+ent+.25,0,.1,eW*.86,eW*.2*.86,"blue");
 if(b.precinct){const P=b.precinct;const pw=2;for(const s of[-1,1]){box(F,"plaster",0,-deep,s*P.W/2,P.L,deep+9,pw);box(F,"plaster",s*P.L/2,-deep,0,pw,deep+9,P.W)}
  box(F,"travertine",0,-deep,0,P.L,deep+.4,P.W);addSurf(F,0,0,P.L,P.W,y0+.4);
  for(const s of[-1,1])for(let i=0;i<=24;i++)column(F,-P.L/2+3+i*(P.L-6)/24,.4,s*(P.W/2-4),8.5,"cor");
  gable(F,"tile",0,9,P.W/2-3,P.L,6.5,1.2);gable(F,"tile",0,9,-P.W/2+3,P.L,6.5,1.2)}
};
function rot(b,u,v){const a=b.ang*Math.PI/180;return [b.cx+u*Math.cos(a)-v*Math.sin(a),b.cz+u*Math.sin(a)+v*Math.cos(a)]}
B.concordia=function(b){const [lo]=groundUnder(b,b.cellaD+b.pronD,b.cellaW);const y0=lo,F=frame(b.cx,b.cz,b.ang,y0),pod=b.pod,fr=b.front,ch=b.cols.h,ent=ch*.24;
 const cx=-fr*b.pronD/2;box(F,"marble",cx,-1,0,b.cellaD,pod+1,b.cellaW);box(F,"marble",cx,pod,0,b.cellaD,ch,b.cellaW);addSolid(F,cx,0,b.cellaD,b.cellaW,y0+pod+ch);
 const px=fr*b.cellaD/2;box(F,"marble",px,-1,0,b.pronD,pod+1,b.pronW);addSurf(F,px,0,b.pronD,b.pronW,y0+pod);
 const n=b.cols.front,sp=(b.pronW-3)/(n-1);for(let row=0;row<2;row++)for(let i=0;i<n;i++)column(F,px+fr*(b.pronD/2-1.5-row*sp),pod,-(b.pronW-3)/2+i*sp,ch,"cor");
 box(F,"marble",cx,pod+ch,0,b.cellaD+.6,ent,b.cellaW+.6);box(F,"red",cx,pod+ch+ent*.4,0,b.cellaD+.7,ent*.3,b.cellaW+.7);
 box(F,"marble",px,pod+ch,0,b.pronD,ent,b.pronW);gable(F,"tile",cx,pod+ch+ent,0,b.cellaD+1,b.cellaW+1,4);gable(F,"tile",px+.5,pod+ch+ent,0,b.pronD+1,b.pronW+1,b.pronW*.18);
 const n2=Math.round(pod/.32);for(let k=0;k<n2;k++){const run=6*(1-k/n2);box(F,"marble",px+fr*(b.pronD/2+run/2),-1,0,run,1+pod*(k+1)/n2,b.pronW*.7)}
 addSurf(F,px+fr*(b.pronD/2+3),0,6,b.pronW*.7,null,{u0:px+fr*(b.pronD/2+6),u1:px+fr*b.pronD/2,y0:y0,y1:y0+pod,e:fr})};
B.round=function(b){const y0=heightAt(b.cx,b.cz),r=b.D/2,pod=b.pod,ch=b.cols.h;const F=frame(b.cx,b.cz,0,y0);
 const cyl=(rr,h,mat,y,seg)=>{const g=new THREE.CylinderGeometry(rr,rr,h,seg||36);M4.makeTranslation(0,y+h/2,0);put(g,mat,new THREE.Matrix4().multiplyMatrices(F,M4))};
 cyl(r,pod+1,"marble",-1);addSurf(F,0,0,b.D*.7,b.D*.7,y0+pod);
 for(let i=0;i<b.cols.n;i++){const a=i/b.cols.n*Math.PI*2;column(F,Math.cos(a)*(r-.7),pod,Math.sin(a)*(r-.7),ch,"cor")}
 cyl(r*.68,ch,"marble",pod);addSolid(F,0,0,r*1.3,r*1.3,y0+pod+ch);cyl(r+.2,ch*.22,"marble",pod+ch);cyl(r+.25,ch*.07,"red",pod+ch+ch*.08);
 const cone=new THREE.ConeGeometry(r+.6,r*.75,36,1,true);M4.makeTranslation(0,pod+ch*1.22+r*.375,0);put(cone,"bronze",new THREE.Matrix4().multiplyMatrices(F,M4),true)};
B.basilica=function(b){const [lo,hi]=groundUnder(b,b.L,b.W);const y0=lo,F=frame(b.cx,b.cz,b.ang,y0),L=b.L,W=b.W,h=b.h,pod=1.4;
 box(F,"marble",0,-1,0,L,pod+1,W);addSurf(F,0,0,L,W,y0+pod);
 /* outer two storey arcade of piers, the floors and the attic */
 const bay=5.2,nb=Math.floor((L-2)/bay),nw=Math.floor((W-2)/bay),fh=(h*.62)/2;
 for(let f=0;f<2;f++){const y=pod+f*fh;
  for(let i=0;i<=nb;i++){const x=-L/2+1+i*(L-2)/nb;for(const s of[-1,1])box(F,"marble",x,y,s*(W/2-1),1.6,fh*.78,1.6)}
  for(let i=0;i<=nw;i++){const z=-W/2+1+i*(W-2)/nw;for(const s of[-1,1])box(F,"marble",s*(L/2-1),y,z,1.6,fh*.78,1.6)}
  box(F,"marble",0,y+fh*.78,-(W/2-1),L-.4,fh*.22,1.8);box(F,"marble",0,y+fh*.78,W/2-1,L-.4,fh*.22,1.8);
  box(F,"marble",-(L/2-1),y+fh*.78,0,1.8,fh*.22,W-.4);box(F,"marble",L/2-1,y+fh*.78,0,1.8,fh*.22,W-.4)}
 box(F,"travertine",0,pod+fh*.78,0,L-3,.4,W-3);
 /* inner hall and clerestory nave */
 const nW=W*.36;box(F,"plaster",0,pod,0,L-9,h*.62,W-9);box(F,"plaster",0,pod+h*.62,0,L-12,h*.38,nW);
 addSolid(F,0,0,L-9,W-9,y0+pod+h);
 flatRoof(F,0,pod+h*.62,0,L-1,W-1);gable(F,"tile",0,pod+h,0,L-11,nW+1,nW*.2,"plaster");
 box(F,"red",0,pod+h*.62-.9,-(W/2-.1),L,.7,.3);box(F,"red",0,pod+h*.62-.9,W/2-.1,L,.7,.3)};
B.curia=function(b){const [lo]=groundUnder(b,b.L,b.W);const y0=lo,F=frame(b.cx,b.cz,b.ang,y0),L=b.L,W=b.W,h=b.h,fr=b.front;
 box(F,"brick",0,-1,0,L,h*.82+1,W);box(F,"plaster",0,0,0,L+.15,h*.3,W+.15);addSolid(F,0,0,L,W,y0+h);
 box(F,"marble",0,h*.82,0,L+.8,1,W+.8);gable(F,"tile",0,h*.82+1,0,L+1,W+1,W*.32,"brick");
 box(F,"bronze",fr*(L/2+.1),0,0,.2,7,3.5);for(let k=0;k<5;k++)box(F,"marble",fr*(L/2+2.5-k*.5),-1,0,5-k,1.3+k*.3,9);
 for(let i=0;i<3;i++)box(F,"dark",fr*(L/2+.1),h*.5,-5+i*5,.15,3.6,1.6)};
B.box=function(b){const [lo]=groundUnder(b,b.L,b.W);const F=frame(b.cx,b.cz,b.ang,lo);box(F,b.mat||"plaster",0,-1,0,b.L,b.h+1,b.W);box(F,"marble",0,b.h,0,b.L+.5,.5,b.W+.5);flatRoof(F,0,b.h+.5,0,b.L-.5,b.W-.5);addSolid(F,0,0,b.L,b.W,lo+b.h)};
B.court=function(b){const [lo,hi]=groundUnder(b,b.L,b.W);const F=frame(b.cx,b.cz,b.ang,lo),L=b.L,W=b.W,h=b.h,d=11;
 box(F,"tufa",0,-(hi-lo)-1,0,L,hi-lo+1.3,W);
 for(const s of[-1,1]){box(F,"brick",0,0,s*(W/2-d/2),L,h,d);box(F,"brick",s*(L/2-d/2),0,0,d,h,W-2*d);addSolid(F,0,s*(W/2-d/2),L,d,lo+h);addSolid(F,s*(L/2-d/2),0,d,W-2*d,lo+h)}
 for(const s of[-1,1]){gable(F,"tile",0,h,s*(W/2-d/2),L,d+.8,2.2,"brick");gable(F,"tile",s*(L/2-d/2),h,0,d+.8,W-2*d,1,"brick")}
 box(F,"travertine",0,0,0,L-2*d,.3,W-2*d);addSurf(F,0,0,L-2*d,W-2*d,lo+.3);
 const iL=L-2*d-3,iW=W-2*d-3;for(let i=0;i<=Math.floor(iL/4);i++)for(const s of[-1,1])column(F,-iL/2+i*iL/Math.floor(iL/4),.3,s*iW/2,5,"ion")};
B.palace=function(b){const [lo,hi]=groundUnder(b,b.L,b.W);const yc=heightAt(b.cx,b.cz);const F=frame(b.cx,b.cz,b.ang,yc),L=b.L,W=b.W,h=b.h;
 box(F,"brick",0,lo-yc-1,0,L,yc-lo+1,W);
 const g=new THREE.BoxGeometry(1,1,1).toNonIndexed();M4.compose(V.set(0,h/2,0),Q4.identity(),S3.set(L,h,W));g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(F,M4));
 const uv=g.attributes.uv;const nn=g.attributes.normal;for(let i=0;i<uv.count;i++){const along=Math.abs(nn.getX(i))>.5||Math.abs(nn.getZ(i))>.5;uv.setXY(i,uv.getX(i)*(Math.abs(nn.getX(i))>.5?W:L)/7,uv.getY(i)*h/10)}(BUCKET.tabularium=BUCKET.tabularium||[]).push(g);
 box(F,"plaster",0,h,0,L*.5,h*.35,W*.5);box(F,"marble",0,h*1.35,0,L*.5+.6,.6,W*.5+.6);box(F,"marble",0,h,0,L+1,.8,W+1);flatRoof(F,0,h+.8,0,L-6,W-6);
 addSolid(F,0,0,L,W,yc+h)};
B.arch=function(b){const y0=heightAt(b.cx,b.cz);const F=frame(b.cx,b.cz,b.ang,y0),L=b.L,W=b.W,h=b.h;const ow=5.3,oh=8.3,pier=(L-ow)/2;
 for(const s of[-1,1]){box(F,"marble",s*(ow/2+pier/2),0,0,pier,oh+1,W);addSolid(F,s*(ow/2+pier/2),0,pier,W,y0+h);
  for(const t of[-1,1])column(F,s*(ow/2+.7),.9,t*(W/2+.35),oh-.4,"cor")}
 box(F,"marble",0,oh+1,0,L,h*.2,W);box(F,"marble",0,oh+1+h*.2,0,L+.4,.6,W+.4);box(F,"marble",0,oh+1.6+h*.2,0,L-.6,h-(oh+1.6+h*.2),W-.3);
 const ring=new THREE.TorusGeometry(ow/2,.35,6,16,Math.PI);for(const t of[-1,1]){M4.compose(V.set(0,oh+1-ow/2*0,t*(W/2+.05)),Q4.identity(),S3.set(1,1,1));put(ring,"marble",new THREE.Matrix4().multiplyMatrices(F,M4))}};
B.rostra=function(b){const [lo]=groundUnder(b,b.L,b.W);const F=frame(b.cx,b.cz,b.ang,lo),L=b.L,W=b.W,h=b.h,fr=b.front;
 box(F,"marble",0,-1,0,W,h+1,L);box(F,"marble",0,h,0,W+.4,.4,L+.4);addSurf(F,0,0,W,L,lo+h+.4);
 for(let i=0;i<6;i++)box(F,"bronze",fr*(W/2+.6),h*.45,-L/2+2+i*(L-4)/5,1.2,.7,.5);
 for(let i=0;i<10;i++)box(F,"marble",0,h+.4,-L/2+1.2+i*(L-2.4)/9,.35,1,.35)};
B.portico=function(b){const [lo]=groundUnder(b,b.L,b.W);const F=frame(b.cx,b.cz,b.ang,lo);box(F,"marble",0,-1,0,b.L,2,b.W);box(F,"marble",0,1,b.W/2-1,b.L,b.h,2);
 for(let i=0;i<=8;i++)column(F,-b.L/2+1+i*(b.L-2)/8,1,-b.W/2+1,b.h-1,"cor");box(F,"marble",0,b.h,0,b.L,1,b.W);flatRoof(F,0,b.h+1,0,b.L,b.W);addSolid(F,0,b.W/2-1,b.L,2,lo+b.h)};
B.tabularium=function(b){const [lo,hi]=groundUnder(b,b.L,b.W);const F=frame(b.cx,b.cz,b.ang,lo),L=b.L,W=b.W;const top=b.top-lo;
 box(F,"tufa",0,-1,0,L,top-10+1,W);
 const g=new THREE.BoxGeometry(1,1,1);/* gallery storey with the arcade texture on the forum face */
 M4.compose(V.set(0,top-10+5,0),Q4.identity(),S3.set(L,10,W));const gg=g.toNonIndexed();gg.applyMatrix4(new THREE.Matrix4().multiplyMatrices(F,M4));
 const uv=gg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*L/7.5,uv.getY(i));(BUCKET.tabularium=BUCKET.tabularium||[]).push(gg);
 box(F,"marble",0,top,0,L+.6,.8,W+.6);flatRoof(F,0,top+.8,0,L-2,W-2);addSolid(F,0,0,L,W,lo+top);addSurf(F,0,0,L,W,lo+top+.8)};
B.amphi=function(b){const y0=heightAt(b.cx,b.cz);const F=frame(b.cx,b.cz,b.ang,y0);const a=b.L/2,c=b.W/2,h=b.h;
 const outer=new THREE.CylinderGeometry(1,1,h,120,1,true);const og=outer.toNonIndexed();M4.compose(V.set(0,h/2,0),Q4.identity(),S3.set(a,1,c));og.applyMatrix4(new THREE.Matrix4().multiplyMatrices(F,M4));
 const uv=og.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*80,uv.getY(i));(BUCKET.colosseum=BUCKET.colosseum||[]).push(og);
 const cav=new THREE.CylinderGeometry(.97,.55,h*.85,96,1,true);M4.compose(V.set(0,h*.85/2,0),Q4.identity(),S3.set(a,-1,c));
 const cg=cav.toNonIndexed();cg.applyMatrix4(new THREE.Matrix4().multiplyMatrices(F,M4));worldUV(cg);(BUCKET.travertine=BUCKET.travertine||[]).push(cg);
 const ar=new THREE.CircleGeometry(1,64);ar.rotateX(-Math.PI/2);M4.compose(V.set(0,.6,0),Q4.identity(),S3.set(a*.46,1,c*.44));put(ar,"plaster",new THREE.Matrix4().multiplyMatrices(F,M4));
 addSolid(F,0,0,b.L,b.W,y0+h)};
B.precinct=function(b){const [lo,hi]=groundUnder(b,b.L,b.W);const F=frame(b.cx,b.cz,b.ang,hi),L=b.L,W=b.W,h=b.h;
 box(F,"travertine",0,lo-hi-1,0,L,hi-lo+1.4,W);addSurf(F,0,0,L,W,hi+.4);for(const s of[-1,1]){box(F,"tufa",0,0,s*W/2,L,h,2);box(F,"tufa",s*L/2,0,0,2,h,W);addSolid(F,0,s*W/2,L,2,lo+h);addSolid(F,s*L/2,0,2,W,lo+h)}
 for(const s of[-1,1]){gable(F,"tile",0,h*.6,s*(W/2-4),L-2,8,1.3,"tufa");for(let i=0;i<=16;i++)column(F,-L/2+5+i*(L-10)/16,.4,s*(W/2-7.5),h*.6-.4,"cor")}};

/* ---------- city filler: blocks of insulae outside the monuments ---------- */
function filler(){const keep=[];const pad=9;const rects=Z.buildings.map(b=>({cx:b.cx,cz:b.cz,a:(b.ang||0)*Math.PI/180,L:(b.precinct?b.precinct.L:(b.L||b.D||b.cellaD+b.pronD||20))+pad*2,W:(b.precinct?b.precinct.W:(b.W||b.D||b.cellaW||20))+pad*2}));
 const fa=Z.forum.ang*Math.PI/180;
 rects.push({cx:Z.forum.cx+Math.cos(fa)*90,cz:Z.forum.cz+Math.sin(fa)*90,a:fa,L:420,W:125});/* Forum floor and Sacra Via */
 rects.push({cx:-90,cz:-150,a:0,L:170,W:220});/* Capitoline summit */
 rects.push({cx:230,cz:240,a:.7,L:330,W:300});/* Palatine palaces and gardens */
 const BL=42,BW=30,ST=5,ca=Math.cos(.42),sa=Math.sin(.42);const R2=rnd(11);
 for(let i=-22;i<=22;i++)for(let j=-26;j<=26;j++){if(R2()<.06)continue;
  const n=2+Math.floor(R2()*3);const parts=[];let acc=0;for(let k=0;k<n;k++){const w=.6+R2();parts.push(w);acc+=w}
  let u0=i*(BL+ST)-BL/2;for(let k=0;k<n;k++){const w=parts[k]/acc*BL;const uc=u0+w/2;u0+=w;
   for(const side of[-1,1]){const d=BW/2,vc=j*(BW+ST)+side*d/2;
    const x=uc*ca-vc*sa+60,z=uc*sa+vc*ca+40;
    if(x<T.x0+20||x>T.x0+(T.nx-1)*T.step-20||z<T.z0+20||z>T.z0+(T.nz-1)*T.step-20)continue;
    if(rects.some(r=>rectIn(r,x,z)))continue;
    const h0=heightAt(x,z);if(h0<8.2)continue;
    const sl=Math.abs(heightAt(x+6,z)-heightAt(x-6,z))+Math.abs(heightAt(x,z+6)-heightAt(x,z-6));if(sl>10)continue;
    if(R2()<.05)continue;
    const h=6.5+Math.floor(R2()*5)*3.1;keep.push({x,z,y:h0-sl*.5-1,w:w-.2,d:d-.2,h,a:.42,c:R2()})}}}
 const n=keep.length;const wall=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({map:texInsula,roughness:.9}),n);
 const roofG=new THREE.ConeGeometry(.7071,1,4,1);roofG.rotateY(Math.PI/4);const roof=new THREE.InstancedMesh(roofG,new THREE.MeshStandardMaterial({map:texTile,roughness:.75}),n);
 /* insula uv: repeat the window texture per metre on the box faces */
 {const g=wall.geometry,uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i),uv.getY(i))}
 const PAL=[0xe8c9a0,0xdcb48a,0xc98b62,0xe6d3b3,0xb9735a,0xd9a477];const m=new THREE.Matrix4(),col=new THREE.Color();
 keep.forEach((k,i)=>{const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),-k.a);m.compose(new THREE.Vector3(k.x,k.y+(k.h+2)/2,k.z),q,new THREE.Vector3(k.w,k.h+2,k.d));wall.setMatrixAt(i,m);
  wall.setColorAt(i,col.set(PAL[Math.floor(k.c*PAL.length)]));
  m.compose(new THREE.Vector3(k.x,k.y+k.h+2+1.1,k.z),q,new THREE.Vector3(k.w*1.05,2.2,k.d*1.05));roof.setMatrixAt(i,m)});
 wall.castShadow=wall.receiveShadow=roof.castShadow=true;scene.add(wall);scene.add(roof);
 /* each insula is solid */
 keep.forEach(k=>SOLID.push({cx:k.x,cz:k.z,a:k.a,L:k.w,W:k.d,top:k.y+k.h+2}));
 return n}

/* ---------- trees: umbrella pines and cypresses on the slopes and in the palace gardens ---------- */
function trees(){const R3=rnd(5);const pts=[];const fa=Z.forum.ang*Math.PI/180;
 const busy=Z.buildings.map(b=>({cx:b.cx,cz:b.cz,a:(b.ang||0)*Math.PI/180,L:(b.precinct?b.precinct.L:(b.L||b.D||b.cellaD+b.pronD||20))+6,W:(b.precinct?b.precinct.W:(b.W||b.D||b.cellaW||20))+6}));
 busy.push({cx:Z.forum.cx+Math.cos(fa)*90,cz:Z.forum.cz+Math.sin(fa)*90,a:fa,L:420,W:118});
 for(let k=0;k<9000&&pts.length<900;k++){const x=-320+R3()*820,z=-330+R3()*720;const h=heightAt(x,z);if(h<9)continue;
  const sl=Math.abs(heightAt(x+5,z)-heightAt(x-5,z))+Math.abs(heightAt(x,z+5)-heightAt(x,z-5));
  const garden=Math.hypot(x-230,z-250)<190;if(!(sl>3.5||garden&&R3()<.5))continue;
  if(busy.some(r=>rectIn(r,x,z))||SOLID.some(o=>rectIn(o,x,z)))continue;pts.push([x,h,z,R3()])}
 const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.18,.3,1,6),new THREE.MeshStandardMaterial({color:0x5a4230,roughness:1}),pts.length);
 const crownG=new THREE.SphereGeometry(1,10,7);const crown=new THREE.InstancedMesh(crownG,new THREE.MeshStandardMaterial({color:0x3e5a2a,roughness:.95}),pts.length);
 const m=new THREE.Matrix4(),q=new THREE.Quaternion(),col=new THREE.Color();
 pts.forEach(([x,y,z,r],i)=>{const pine=r<.55;const th=pine?8+r*6:2;m.compose(new THREE.Vector3(x,y+th/2,z),q,new THREE.Vector3(1,th,1));trunk.setMatrixAt(i,m);
  if(pine)m.compose(new THREE.Vector3(x,y+th+1,z),q,new THREE.Vector3(4.5+r*3,1.8,4.5+r*3));else m.compose(new THREE.Vector3(x,y+7,z),q,new THREE.Vector3(1.3,7,1.3));crown.setMatrixAt(i,m);
  crown.setColorAt(i,col.setHSL(.24+r*.06,.38,.2+r*.08))});
 trunk.castShadow=crown.castShadow=true;scene.add(trunk);scene.add(crown)}

/* ---------- terrain ---------- */
function terrain(){const nx=T.nx,nz=T.nz,s=T.step;const g=new THREE.PlaneGeometry((nx-1)*s,(nz-1)*s,nx-1,nz-1);g.rotateX(-Math.PI/2);
 g.translate(T.x0+(nx-1)*s/2,0,T.z0+(nz-1)*s/2);const p=g.attributes.position,col=new Float32Array(p.count*3),uv=new Float32Array(p.count*2);
 const fa=Z.forum.ang*Math.PI/180,fr={cx:Z.forum.cx+Math.cos(fa)*60,cz:Z.forum.cz+Math.sin(fa)*60,a:fa,L:300,W:95};
 const caps=[{cx:-125,cz:-75,a:-15*Math.PI/180,L:92,W:92},{cx:-35,cz:-225,a:0,L:76,W:56},{cx:-50,cz:-150,a:0,L:56,W:46}];
 const c=new THREE.Color();const grass=new THREE.Color(0x58692f),dry=new THREE.Color(0x6f7440),earth=new THREE.Color(0x9a7b58),pave=new THREE.Color(0xb9ad94),basalt=new THREE.Color(0x6d6a66);
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=heightAt(x,z);p.setY(i,h);uv[i*2]=x;uv[i*2+1]=z;
  const sl=Math.abs(heightAt(x+5,z)-heightAt(x-5,z))+Math.abs(heightAt(x,z+5)-heightAt(x,z-5));
  c.copy(grass).lerp(dry,Math.min(1,Math.max(0,(h-20)/40))).lerp(earth,Math.min(1,sl/10));
  if(h<8)c.copy(earth);
  if(rectIn(fr,x,z)||caps.some(r=>rectIn(r,x,z)))c.copy(pave);
  if(sacraDist(x,z)<4)c.copy(basalt);
  col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
 g.setAttribute("color",new THREE.BufferAttribute(col,3));g.setAttribute("uv",new THREE.BufferAttribute(uv,2));g.computeVertexNormals();
 const tex=canvasTex(256,256,(x,w,h)=>{noise(x,w,h,"#ffffff",.16,9000)},[1/6,1/6]);tex.encoding=THREE.LinearEncoding;
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,map:tex,roughness:.95}));m.receiveShadow=true;scene.add(m);
 const w=new THREE.Mesh(new THREE.PlaneGeometry(4000,4000),new THREE.MeshStandardMaterial({color:0x4f7480,roughness:.25,metalness:.1,transparent:true,opacity:.92}));w.rotation.x=-Math.PI/2;w.position.y=6.7;scene.add(w)}
/* Sacra Via: from the Capitoline slope along the Forum to the Arch of Titus */
const SACRA=[[25,-80],[95,-45],[180,-55],[245,-35],[300,10],[360,70],[413,125],[470,140]];
function sacraDist(x,z){let m=1e9;for(let i=0;i<SACRA.length-1;i++){const [ax,az]=SACRA[i],[bx,bz]=SACRA[i+1];const dx=bx-ax,dz=bz-az;let t=((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz);t=Math.max(0,Math.min(1,t));m=Math.min(m,Math.hypot(ax+dx*t-x,az+dz*t-z))}return m}

/* ---------- player ---------- */
const P={x:128,z:-66,y:13,vy:0,yaw:0,pitch:.18,dist:9,fly:false};
const body=new THREE.Group();{const tunic=new THREE.Mesh(new THREE.CylinderGeometry(.26,.34,1,12),new THREE.MeshStandardMaterial({color:0xb8862f,roughness:.8}));tunic.position.y=.95;
 const toga=new THREE.Mesh(new THREE.CylinderGeometry(.3,.38,.7,12),new THREE.MeshStandardMaterial({color:0xf1ebdf,roughness:.9}));toga.position.y=.62;
 const head=new THREE.Mesh(new THREE.SphereGeometry(.15,14,10),new THREE.MeshStandardMaterial({color:0xc58f6a}));head.position.y=1.62;
 const legs=new THREE.Mesh(new THREE.CylinderGeometry(.12,.1,.4,8),new THREE.MeshStandardMaterial({color:0xc58f6a}));legs.position.y=.2;
 [tunic,toga,head,legs].forEach(o=>{o.castShadow=true;body.add(o)})}
scene.add(body);
function standAt(x,z,feet){let g=heightAt(x,z);
 for(const s of SURF){if(!rectIn(s,x,z))continue;let t=s.top;
  if(s.ramp){const R=s.ramp;const tt=Math.max(0,Math.min(1,(projU(s,x,z)-R.u0)/(R.u1-R.u0)));t=R.y0+(R.y1-R.y0)*tt}
  if(t<=feet+.7&&t>g)g=t}return g}
/* the ramp's u coordinates are in the building frame; store the frame origin with the surface */
function projU(s,x,z){const F=s.F;if(!F)return 0;const c=Math.cos(F.a),sn=Math.sin(F.a);return (x-F.cx)*c+(z-F.cz)*sn}
function blocked(x,z,feet){for(const o of SOLID){if(o.top<=feet+.7)continue;if(rectIn(o,x,z))return true}return false}
const KEY={};addEventListener("keydown",e=>{KEY[e.code]=true;if(e.code==="KeyF"){P.fly=!P.fly;hint()}if(e.code==="F3"){e.preventDefault();perfOn=!perfOn}if(e.code==="KeyH")$("help").hidden=!$("help").hidden});
addEventListener("keyup",e=>{KEY[e.code]=false});
let drag=null;renderer.domElement.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId};renderer.domElement.setPointerCapture(e.pointerId)});
addEventListener("pointermove",e=>{if(!drag||drag.id!==e.pointerId)return;if(drag.stick)return;P.yaw-=(e.clientX-drag.x)*.005;P.pitch=Math.max(-.2,Math.min(1.35,P.pitch+(e.clientY-drag.y)*.004));drag.x=e.clientX;drag.y=e.clientY});
addEventListener("pointerup",()=>{drag=null});
addEventListener("wheel",e=>{P.dist=Math.max(2.5,Math.min(P.fly?600:60,P.dist*(e.deltaY>0?1.12:.89)))},{passive:true});
/* touch: left half drag moves */
const stick={on:false,x:0,y:0,dx:0,dy:0};
if(isTouch){const el=renderer.domElement;el.addEventListener("touchstart",e=>{for(const t of e.changedTouches)if(t.clientX<innerWidth*.4&&!stick.on){stick.on=t.identifier;stick.x=t.clientX;stick.y=t.clientY;drag&&(drag.stick=true)}},{passive:true});
 el.addEventListener("touchmove",e=>{for(const t of e.changedTouches)if(t.identifier===stick.on){stick.dx=(t.clientX-stick.x)/50;stick.dy=(t.clientY-stick.y)/50}},{passive:true});
 el.addEventListener("touchend",e=>{for(const t of e.changedTouches)if(t.identifier===stick.on){stick.on=false;stick.dx=stick.dy=0}},{passive:true})}
function hint(){$("mode").textContent=P.fly?"하늘에서 보기 (F로 걷기)":"걷기 (F로 하늘에서 보기)"}

/* ---------- info card for the nearest building ---------- */
const CERT={rec:["기록","rec"],est:["추정","est"]};let near=null;
function updateCard(){let best=null,bd=1e9;for(const b of Z.buildings){const r=Math.max(b.L||b.D||45,b.W||b.D||30)/2+18;const d=Math.hypot(b.cx-P.x,b.cz-P.z);if(d<r&&d<bd){bd=d;best=b}}
 if(best===near)return;near=best;const el=$("card");if(!best){el.hidden=true;return}el.hidden=false;
 const c=best.cert||{};const tag=(k,l)=>{const v=CERT[c[k]]||CERT.est;return `<span class="tag ${v[1]}">${l} ${v[0]}</span>`};
 el.innerHTML=`<div class="la">${best.la}</div><div class="ko">${best.ko}</div><div>${tag("pos","위치")}${tag("size","크기")}${tag("look","모습")}</div>${best.note?`<p>${best.note}</p>`:""}`}

/* ---------- performance panel ---------- */
let perfOn=Q.get("perf")==="1",frames=0,last=performance.now(),fps=0;
function perf(now){frames++;if(now-last>=500){fps=frames*1000/(now-last);frames=0;last=now;const el=$("perf");
  if(perfOn){const r=renderer.info.render;el.hidden=false;el.textContent=`FPS   ${fps.toFixed(0)}\nDraw  ${r.calls}\nTris  ${(r.triangles/1000).toFixed(0)}k\nPos   ${P.x.toFixed(0)}, ${P.z.toFixed(0)}\n해발   ${P.y.toFixed(1)} m`}else el.hidden=true}}

/* ---------- loop ---------- */
let lastT=performance.now();
function loop(now){const dt=Math.min(.05,(now-lastT)/1000);lastT=now;
 const run=KEY.ShiftLeft||KEY.ShiftRight;let f=(KEY.KeyW||KEY.ArrowUp?1:0)-(KEY.KeyS||KEY.ArrowDown?1:0)-stick.dy,s=(KEY.KeyD||KEY.ArrowRight?1:0)-(KEY.KeyA||KEY.ArrowLeft?1:0)+stick.dx;
 if(KEY.KeyQ)P.yaw+=1.6*dt;if(KEY.KeyE)P.yaw-=1.6*dt;
 const sp=(P.fly?60:(run?8.5:4.2))*dt;const mag=Math.hypot(f,s);if(mag>1){f/=mag;s/=mag}
 const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),rx=-fz,rz=fx;
 const nx=P.x+(fx*f+rx*s)*sp,nz=P.z+(fz*f+rz*s)*sp;
 if(P.fly){P.x=nx;P.z=nz;if(KEY.Space)P.y+=30*dt;if(KEY.KeyC)P.y-=30*dt;P.y=Math.max(heightAt(P.x,P.z)+2,P.y)}
 else{if(!blocked(nx,nz,P.y)){P.x=nx;P.z=nz}else if(!blocked(nx,P.z,P.y))P.x=nx;else if(!blocked(P.x,nz,P.y))P.z=nz;
  const g=standAt(P.x,P.z,P.y);if(KEY.Space&&P.y<=g+.01)P.vy=4.6;P.vy-=12*dt;P.y+=P.vy*dt;if(P.y<=g){P.y=g;P.vy=0}
  if(mag>.1)body.rotation.y=Math.atan2(fx*f+rx*s,fz*f+rz*s)}
 body.position.set(P.x,P.y,P.z);body.visible=!P.fly;
 const d=P.fly?Math.max(P.dist,80):P.dist,cp=Math.cos(P.pitch);const tx=P.x,ty=P.y+1.55,tz=P.z;
 camera.position.set(tx+Math.sin(P.yaw)*d*cp,ty+Math.sin(P.pitch)*d,tz+Math.cos(P.yaw)*d*cp);
 const gy=heightAt(camera.position.x,camera.position.z)+.6;if(camera.position.y<gy)camera.position.y=gy;camera.lookAt(tx,ty,tz);
 sun.position.set(P.x+SUNDIR.x*350,P.y+SUNDIR.y*350,P.z+SUNDIR.z*350);sun.target.position.set(P.x,P.y,P.z);
 if(window.__realTick)window.__realTick(dt,now);updateCard();$("alt").textContent=`해발 ${P.y.toFixed(1)} m`;
 renderer.render(scene,camera);perf(now);requestAnimationFrame(loop)}
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});

/* ---------- start ---------- */
Promise.all([fetch("real/terrain.json").then(r=>r.json()),fetch("real/zone1.json").then(r=>r.json())]).then(([t,z])=>{
 const bin=atob(t.data),buf=new ArrayBuffer(bin.length),u8=new Uint8Array(buf);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);t.h=new Int16Array(buf);T=t;Z=z;
 const fc=[Z.forum.cx,Z.forum.cz];
 for(const b of Z.buildings){if(b.front==null&&b.ang!=null){const a=b.ang*Math.PI/180;b.front=(Math.cos(a)*(fc[0]-b.cx)+Math.sin(a)*(fc[1]-b.cz))>=0?1:-1}
  const n0=SURF.length;try{(B[b.type]||B.box)(b)}catch(err){console.warn("[real]",b.id,err)}
  /* remember the frame for ramp surfaces */
  for(let i=n0;i<SURF.length;i++)if(SURF[i].ramp)SURF[i].F={cx:b.cx,cz:b.cz,a:(b.ang||0)*Math.PI/180}}
 terrain();const n=filler();trees();buildColumns();
 for(const [k,list] of Object.entries(BUCKET)){const g=THREE.BufferGeometryUtils.mergeBufferGeometries(list,false);const m=new THREE.Mesh(g,MAT[k]);m.castShadow=m.receiveShadow=true;scene.add(m)}
 P.y=heightAt(P.x,P.z);P.yaw=Math.atan2(-(fc[0]-60-P.x),-(fc[1]-120-P.z))+Math.PI;
 if(Q.get("view")==="sky"){P.fly=true;P.dist=260;P.pitch=.55}
 if(Q.get("x")){P.x=+Q.get("x");P.z=+Q.get("z");P.y=standAt(P.x,P.z,999);P.yaw=+(Q.get("yaw")||0);P.pitch=+(Q.get("pitch")||.18);P.dist=+(Q.get("dist")||9)}
 hint();$("load").hidden=true;window.__real={P,T,Z,heightAt,standAt,blocked,rectIn,SACRA,SOLID,scene,camera,body,insulae:n,columns:COL.length,renderer};if(window.__realReady)window.__realReady(window.__real);requestAnimationFrame(loop)}).catch(e=>{$("load").textContent="불러오기 실패: "+e.message;console.error(e)});
})();
