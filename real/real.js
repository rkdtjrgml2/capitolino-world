/* Capitolino World · real/real.js
 * Real scale Rome, zone 1: the Capitoline Hill and the Forum Romanum as they stood under Hadrian (AD 117 to 138).
 * 1 unit = 1 m. x east, z south. y metres above sea level.
 * Ground: real elevation (terrain.json). Buildings: zone1.json (positions and sizes from records, guesses marked).
 * Draw call budget: every building part is merged per material and every column is one instance, so the
 * whole zone draws in a few dozen calls.
 */
(function(){
"use strict";
/* Embedded in the game (index.html): the game owns the renderer, camera, sun, player and loop and calls
   RomeMap.init({renderer,scene,camera,sun,P,terrain,zone}); it gets back the ground, collision and a tick. */
/* index.html sets ROME_EMBED: true embeds the map, false (/classic) must not start the stand alone page over the old map */
if(window.ROME_EMBED!==undefined){if(window.ROME_EMBED)window.RomeMap={init:main};return}
main(null);
function main(EMB){
const $=id=>document.getElementById(id);
const isTouch=matchMedia("(pointer: coarse)").matches||("ontouchstart" in window);
const Q=new URLSearchParams(location.search);

/* ---------- renderer, scene, light ---------- */
const renderer=EMB?EMB.renderer:new THREE.WebGLRenderer({antialias:!isTouch,powerPreference:"high-performance"});
if(!EMB){renderer.setPixelRatio(Math.min(devicePixelRatio||1,isTouch?1.25:1.5));renderer.setSize(innerWidth,innerHeight)}
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.82;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
if(!EMB)$("stage").appendChild(renderer.domElement);
const scene=EMB?EMB.scene:new THREE.Scene();
const FOG=new THREE.Color(0xcfd9e0);scene.fog=new THREE.Fog(FOG,250,1500);scene.background=FOG;
const camera=EMB?EMB.camera:new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.3,4000);if(EMB){camera.near=.3;camera.far=4000;camera.updateProjectionMatrix()}
const SUNDIR=new THREE.Vector3(-.5,.62,.6).normalize();
{const g=new THREE.SphereGeometry(3000,32,16);const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{top:{value:new THREE.Color(0x3d7cc9)},mid:{value:new THREE.Color(0xa9cbe6)},bot:{value:FOG},sun:{value:SUNDIR}},
  vertexShader:"varying vec3 vd;void main(){vd=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:"uniform vec3 top,mid,bot,sun;varying vec3 vd;void main(){float y=vd.y;vec3 c=y>0.?mix(mid,top,smoothstep(0.,.55,y)):bot;c=mix(bot,c,smoothstep(-.02,.08,y));float s=max(dot(vd,sun),0.);c+=vec3(1.,.86,.62)*(pow(s,700.)*1.4+pow(s,10.)*.22);gl_FragColor=vec4(c,1.);}"});
 const skyM=new THREE.Mesh(g,m);skyM.renderOrder=-1;scene.add(skyM);scene.userData.romeSky=skyM;if(EMB)scene.userData.sky=skyM}
scene.add(new THREE.HemisphereLight(0xdfeeff,0x7a6446,.32));
/* image based light from the sky dome: gives polished marble, bronze and gilding a real sheen */
{const c=document.createElement("canvas");c.width=256;c.height=128;const x=c.getContext("2d");const g=x.createLinearGradient(0,0,0,128);
 g.addColorStop(0,"#3d7cc9");g.addColorStop(.42,"#a9cbe6");g.addColorStop(.5,"#d8dde0");g.addColorStop(.56,"#9c8a6c");g.addColorStop(1,"#6e5f48");x.fillStyle=g;x.fillRect(0,0,256,128);
 const sg=x.createRadialGradient(40,30,1,40,30,26);sg.addColorStop(0,"rgba(255,244,220,1)");sg.addColorStop(1,"rgba(255,244,220,0)");x.fillStyle=sg;x.fillRect(0,0,256,128);
 const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.encoding=THREE.sRGBEncoding;
 const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(t).texture;pm.dispose();t.dispose()}
const sun=EMB?EMB.sun:new THREE.DirectionalLight();sun.color.setHex(0xffe6c4);sun.intensity=1.55;sun.castShadow=true;
sun.shadow.mapSize.set(isTouch?1024:2048,isTouch?1024:2048);
const SC=sun.shadow.camera;SC.left=-80;SC.right=80;SC.top=80;SC.bottom=-80;SC.near=10;SC.far=700;sun.shadow.bias=-.0003;sun.shadow.normalBias=.06;
if(!EMB){scene.add(sun);scene.add(sun.target)}

/* ---------- procedural textures (world space uv, 1 uv = 1 m) ---------- */
function canvasTex(w,h,draw,rep){const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");draw(x,w,h);
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;if(rep)t.repeat.set(rep[0],rep[1]);return t}
function rnd(s){return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}
const R=rnd(7);
function noise(x,w,h,base,amp,n){x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<n;i++){const v=(R()-.5)*amp;x.fillStyle=v>0?`rgba(255,255,255,${v})`:`rgba(0,0,0,${-v})`;x.fillRect(R()*w,R()*h,1+R()*3,1+R()*3)}}
/* marble: warm white Luna marble with soft grey veins; ashlar joints only in the bump map, blocks 2 m x 0.8 m (texture = 4 m) */
function veins(x,w,h,n,col,wid){for(let i=0;i<n;i++){x.strokeStyle=col;x.lineWidth=wid*(.4+R());x.globalAlpha=.04+R()*.1;x.beginPath();let px=R()*w,py=R()*h;x.moveTo(px,py);
 const dx=(R()-.5)*.5,dy=1;for(let k=0;k<5;k++){const nx=px+(dx+(R()-.5)*.25)*w*.3,ny=py+dy*h*.22;x.quadraticCurveTo(px+(R()-.5)*w*.08,(py+ny)/2,nx,ny);px=nx;py=ny}x.stroke()}x.globalAlpha=1}
const texMarble=canvasTex(512,512,(x,w,h)=>{noise(x,w,h,"#efe9de",.05,9000);
 const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,"rgba(255,250,240,.25)");g.addColorStop(.5,"rgba(220,210,195,.12)");g.addColorStop(1,"rgba(255,248,235,.2)");x.fillStyle=g;x.fillRect(0,0,w,h);
 veins(x,w,h,26,"#8d8a86",1.6);veins(x,w,h,14,"#b5a690",3);
 x.strokeStyle="rgba(130,118,100,.16)";x.lineWidth=1;for(let r=0;r<5;r++){const y=r*h/5;x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke();const off=r%2?w/4:0;for(let k=0;k<2;k++){const xx=off+k*w/2;x.beginPath();x.moveTo(xx,y);x.lineTo(xx,y+h/5);x.stroke()}}},[1/4,1/4]);
const bumpMarble=(()=>{const t=canvasTex(256,256,(x,w,h)=>{x.fillStyle="#808080";x.fillRect(0,0,w,h);x.fillStyle="#3a3a3a";
 for(let r=0;r<5;r++){const y=r*h/5;x.fillRect(0,y,w,1.5);const off=r%2?w/4:0;for(let k=0;k<2;k++)x.fillRect(off+k*w/2,y,1.5,h/5)}
 for(let i=0;i<3000;i++){x.fillStyle=`rgba(${R()<.5?0:255},${R()<.5?0:255},${R()<.5?0:255},.05)`;x.fillRect(R()*w,R()*h,2,2)}},[1/4,1/4]);t.encoding=THREE.LinearEncoding;return t})();
/* plain marble for columns, capitals and mouldings: no ashlar joints, faint veins, uv 1 per metre */
const texMarbleSmooth=canvasTex(256,256,(x,w,h)=>{noise(x,w,h,"#f1ece2",.04,4000);veins(x,w,h,10,"#9a958e",1.2)},[1/3,1/3]);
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

/* painted wall: a dark red dado, ochre and red panels with thin black borders, the Pompeian scheme of the period; texture = 4 m wide, 4 m high */
const texFresco=canvasTex(256,256,(x,w,h)=>{x.fillStyle="#9c2e22";x.fillRect(0,0,w,h);x.fillStyle="#2a1a14";x.fillRect(0,h*.78,w,h*.22);
 for(let i=0;i<2;i++){const px=i*w/2+10,pw=w/2-20;x.fillStyle=i?"#c99a3e":"#a8332a";x.fillRect(px,h*.12,pw,h*.6);x.strokeStyle="#1b1310";x.lineWidth=2;x.strokeRect(px+6,h*.12+6,pw-12,h*.6-12);
  x.fillStyle="rgba(255,240,200,.35)";x.fillRect(px+pw/2-2,h*.3,4,h*.22)}
 x.fillStyle="#e8dcc0";x.fillRect(0,h*.76,w,3);x.fillRect(0,h*.08,w,3)},[1/4,1/10]);
/* opus sectile floor: squares and circles of giallo antico, pavonazzetto, porphyry and serpentine */
const texSectile=canvasTex(256,256,(x,w,h)=>{const c=["#c9ab6a","#e6e0d4","#7a3a3c","#4a6650"];x.fillStyle="#e9e2d6";x.fillRect(0,0,w,h);
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){const px=i*w/2,py=j*h/2;x.fillStyle=c[(i+j)%2?0:2];x.fillRect(px+8,py+8,w/2-16,h/2-16);x.fillStyle=c[(i+j)%2?3:1];x.beginPath();x.arc(px+w/4,py+h/4,w/8,0,7);x.fill();
  x.strokeStyle="rgba(0,0,0,.35)";x.lineWidth=1.5;x.strokeRect(px+8,py+8,w/2-16,h/2-16)}},[1/1.6,1/1.6]);
const texSand=canvasTex(256,256,(x,w,h)=>{noise(x,w,h,"#cdb48a",.16,12000)},[1/4,1/4]);
const MAT={
 marble:new THREE.MeshStandardMaterial({map:texMarble,bumpMap:bumpMarble,bumpScale:.025,roughness:.42,metalness:0,envMapIntensity:.55}),
 marbleS:new THREE.MeshStandardMaterial({side:THREE.DoubleSide,map:texMarbleSmooth,roughness:.36,metalness:0,envMapIntensity:.6}),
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
 sand:new THREE.MeshStandardMaterial({map:texSand,roughness:1}),
 seat:new THREE.MeshStandardMaterial({map:texTravertine,roughness:.85,side:THREE.DoubleSide}),
 seatM:new THREE.MeshStandardMaterial({map:texMarble,roughness:.45,side:THREE.DoubleSide,envMapIntensity:.5}),
 wood:new THREE.MeshStandardMaterial({color:0x6a4a2e,roughness:.9}),
 fresco:new THREE.MeshStandardMaterial({map:texFresco,roughness:.8,envMapIntensity:.4}),
 sectile:new THREE.MeshStandardMaterial({map:texSectile,roughness:.28,envMapIntensity:.6}),
 coffer:new THREE.MeshStandardMaterial({color:0x2a4f7a,roughness:.7}),
 tabularium:new THREE.MeshStandardMaterial({map:texTabularium,roughness:.9})
};

/* ---------- data ---------- */
let T=null,Z=null;
/* the ground exactly as drawn: the terrain mesh splits each grid square along the same diagonal as THREE.PlaneGeometry,
   so the height is read from that triangle and feet sit on the visible ground, not on a smoothed version of it */
function heightAt(x,z){const i=(x-T.x0)/T.step,j=(z-T.z0)/T.step;const i0=Math.max(0,Math.min(T.nx-2,Math.floor(i))),j0=Math.max(0,Math.min(T.nz-2,Math.floor(j)));
 const u=Math.max(0,Math.min(1,i-i0)),v=Math.max(0,Math.min(1,j-j0)),H=T.h,n=T.nx;
 const h00=H[j0*n+i0],h10=H[j0*n+i0+1],h01=H[(j0+1)*n+i0],h11=H[(j0+1)*n+i0+1];
 return (u+v<=1?h00+u*(h10-h00)+v*(h01-h00):h11+(1-u)*(h01-h11)+(1-v)*(h10-h11))/10}

/* ---------- geometry collection: everything merged per material ---------- */
const BUCKET={};const COLMESH=[];/* meshes the game's solid world is built from: exactly what is drawn */const M4=new THREE.Matrix4(),Q4=new THREE.Quaternion(),V=new THREE.Vector3(),S3=new THREE.Vector3();
/* world space uv: each face projected on its dominant axis plane, 1 uv per metre */
function worldUV(g){const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2);
 for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(ay>=ax&&ay>=az){uv[i*2]=x;uv[i*2+1]=z}else if(ax>=az){uv[i*2]=z;uv[i*2+1]=y}else{uv[i*2]=x;uv[i*2+1]=y}}
 g.setAttribute("uv",new THREE.BufferAttribute(uv,2))}
function put(geo,mat,m,keepUV){let g=geo.index?geo.toNonIndexed():geo.clone();g.applyMatrix4(m);if(!keepUV)worldUV(g);
 for(const k of Object.keys(g.attributes))if(k!=="position"&&k!=="normal"&&k!=="uv")g.deleteAttribute(k);
 (BUCKET[mat]=BUCKET[mat]||[]).push(g)}
const UNIT_BOX=new THREE.BoxGeometry(1,1,1);
/* the frame's turn about y. Euler angles fold any turn past 90 degrees into x and z flips and give a wrong y,
   which once left the collision of half the buildings pointing the wrong way; read it from the x axis instead */
function yawOf(F){const e=F.elements;return -Math.atan2(e[2],e[0])}
/* a frame per building: local x along the axis, local z across, y up */
function frame(cx,cz,ang,y){const f=new THREE.Object3D();f.position.set(cx,y,cz);f.rotation.y=-ang*Math.PI/180;f.updateMatrixWorld();return f.matrixWorld.clone()}
const BOXES=[];/* every box placed, for the collision audit */
function box(F,mat,x,y,z,sx,sy,sz){M4.compose(V.set(x,y+sy/2,z),Q4.identity(),S3.set(sx,sy,sz));const m=new THREE.Matrix4().multiplyMatrices(F,M4);put(UNIT_BOX,mat,m);BOXES.push({m,mat,sy})}
/* a room you can walk into: walls of thickness t round an L x W floor at local height y, door gaps with a lintel above;
   wall pieces are solid, lintels are not. doors: [{s:"x+"|"x-"|"z+"|"z-",w,h,o}], Fy = world height of the frame origin */
function room(F,mat,cx,cz,L,W,y,h,t,doors,Fy){
 const sides=[["x+",cx+L/2-t/2,cz,true,W],["x-",cx-L/2+t/2,cz,true,W],["z+",cx,cz+W/2-t/2,false,L],["z-",cx,cz-W/2+t/2,false,L]];
 for(const [k,px,pz,alongZ,len] of sides){const ds=doors.filter(d=>d.s===k).sort((a,b)=>(a.o||0)-(b.o||0));let a=-len/2;
  const seg=(u0,u1,y0,hh)=>{if(u1-u0<.05||hh<.05)return;const um=(u0+u1)/2,ul=u1-u0;
   if(alongZ){box(F,mat,px,y+y0,pz+um,t,hh,ul);if(!y0)addSolid(F,px,pz+um,t,ul,Fy+y+hh)}else{box(F,mat,px+um,y+y0,pz,ul,hh,t);if(!y0)addSolid(F,px+um,pz,ul,t,Fy+y+hh)}};
  for(const d of ds){const o=d.o||0;seg(a,o-d.w/2,0,h);seg(o-d.w/2,o+d.w/2,d.h,h-d.h);a=o+d.w/2}seg(a,len/2,0,h)}}
/* stairs from the ground outside up to a floor: along local x (ax="u") or z (ax="v"), dir +1/-1, starting at the edge e */
function stairs(F,b,ax,e,dir,c,wd,yFrom,yTo,Fy,mat){const rise=yTo-yFrom;if(rise<=.7)return;const n=Math.ceil(rise/.3),run=n*.4;
 /* one block per step, side by side: step k fills the strip from rk1 to rk out from the edge, so no tread is hidden inside another */
 for(let k=0;k<n;k++){const rk=run*(1-k/n),rk1=run*(1-(k+1)/n),hk=rise*(k+1)/n,m=(rk+rk1)/2,l=rk-rk1;if(ax==="u")box(F,mat||"marble",e+dir*m,yFrom-Fy-1,c,l,hk+1,wd);else box(F,mat||"marble",c,yFrom-Fy-1,e+dir*m,wd,hk+1,l)}
 if(ax==="u")addSurf(F,e+dir*run/2,c,run,wd,null,{u0:e+dir*run,u1:e,y0:yFrom,y1:yTo,n});else addSurf(F,c,e+dir*run/2,wd,run,null,{v:1,u0:e+dir*run,u1:e,y0:yFrom,y1:yTo,n})}
/* gable roof prism: along local x, length L, width W, eave height y, ridge rise r */
const HOOK={};
function gable(F,mat,x,y,z,L,W,r,pedMat){if(HOOK.gable&&HOOK.gable(F,mat,x,y,z,L,W,r,pedMat))return;const g=new THREE.BufferGeometry();const a=-L/2,b=L/2,w=W/2;
 const P=[ [a,0,-w],[b,0,-w],[b,r,0], [a,0,-w],[b,r,0],[a,r,0],  [a,0,w],[a,r,0],[b,r,0], [a,0,w],[b,r,0],[b,0,w] ];
 g.setAttribute("position",new THREE.Float32BufferAttribute(P.flat(),3));g.computeVertexNormals();
 M4.makeTranslation(x,y,z);put(g,mat,new THREE.Matrix4().multiplyMatrices(F,M4));
 const t=new THREE.BufferGeometry();const E=[[a,0,w],[a,0,-w],[a,r,0],[b,0,-w],[b,0,w],[b,r,0]];
 t.setAttribute("position",new THREE.Float32BufferAttribute(E.flat(),3));t.computeVertexNormals();put(t,pedMat||"marble",new THREE.Matrix4().multiplyMatrices(F,M4))}
/* moulding run around a rectangle: profile = [[out,up],...] in metres from the wall face; corners mitred */
function molding(F,mat,x,y,z,L,W,prof){const pos=[];const sides=[[0,1],[1,0],[0,-1],[-1,0]];
 for(const [sx,sz] of sides){const along=sx===0?L:W,half=along/2,face=sx===0?W/2:L/2;
  for(let i=0;i<prof.length-1;i++){const [o0,u0]=prof[i],[o1,u1]=prof[i+1];
   const P=(t,o,u)=>{const a=t*(half+o),d=face+o;return sx===0?[a*(sz>0?-1:1),u,d*sz]:[d*sx,u,a*(sx>0?1:-1)]};
   const A=P(-1,o0,u0),B=P(1,o0,u0),C=P(1,o1,u1),D=P(-1,o1,u1);pos.push(...A,...B,...C,...A,...C,...D)}}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();
 M4.makeTranslation(x,y,z);put(g,mat,new THREE.Matrix4().multiplyMatrices(F,M4))}
/* scaled profiles: cyma, torus and fillet runs; h = height of the run */
const PROF={
 podBase:h=>[[.0,0],[.45*h,0],[.45*h,.2*h],[.3*h,.32*h],[.18*h,.55*h],[.08*h,.7*h],[.05*h,.85*h],[0,h]],
 podCrown:h=>[[0,0],[.08*h,.15*h],[.25*h,.45*h],[.42*h,.62*h],[.5*h,.75*h],[.5*h,h],[0,h]],
 archi:h=>[[0,0],[0,.3*h],[.04*h,.3*h],[.04*h,.62*h],[.08*h,.62*h],[.08*h,.86*h],[.16*h,.94*h],[.18*h,h],[0,h]],
 cornice:h=>[[0,0],[.12*h,.1*h],[.15*h,.22*h],[.55*h,.3*h],[.62*h,.42*h],[1.05*h,.5*h],[1.1*h,.62*h],[1.12*h,.75*h],[1.3*h,.88*h],[1.32*h,h],[0,h]]};
function dentils(F,mat,x,y,z,L,W,d){const n1=Math.floor(L/(d*1.6)),n2=Math.floor(W/(d*1.6));
 for(let i=0;i<n1;i++)for(const s of[-1,1])box(F,mat,x-L/2+(i+.5)*L/n1,y,z+s*(W/2+d*.3),d,d*1.2,d*.6);
 for(let i=0;i<n2;i++)for(const s of[-1,1])box(F,mat,x+s*(L/2+d*.3),y,z-W/2+(i+.5)*W/n2,d*.6,d*1.2,d)}
/* hipped / flat tiled roof as a low box */
function flatRoof(F,x,y,z,L,W){box(F,"tile",x,y,z,L+.6,.5,W+.6)}

/* columns: one InstancedMesh per part for the whole zone */
const COL=[];/* {x,y,z,h,r,order,a} */
function column(F,x,y,z,h,order){const v=new THREE.Vector3(x,y,z).applyMatrix4(F);const r=h/(order==="ion"?9:10)/2;const a=yawOf(F);
 COL.push({x:v.x,y:v.y,z:v.z,h,r,order,a});SOLID.push({cx:v.x,cz:v.z,a:0,L:r*2.3,W:r*2.3,top:v.y+h,bot:v.y})}
/* column parts in units of the lower shaft radius r. Proportions after Vitruvius and the surviving Forum columns:
   attic base about r tall on a plinth, shaft with entasis and 24 flutes, Ionic capital about 0.9 r, Corinthian about 2.3 r */
const ORD={ion:{base:1,cap:.95},cor:{base:1,cap:2.3}};
function lathe(pts,seg){return new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg||32)}
function merge(list){const out=list.map(g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!=="position"&&k!=="normal")g.deleteAttribute(k);return g});
 const m=THREE.BufferGeometryUtils.mergeBufferGeometries(out,false);worldUV(m);return m}
function geoBase(){const pl=new THREE.BoxGeometry(2.7,.32,2.7);pl.translate(0,.16,0);
 const l=lathe([[0,.32],[1.3,.32],[1.33,.4],[1.31,.48],[1.22,.54],[1.12,.56],[1.08,.6],[1.06,.66],[1.12,.7],[1.15,.76],[1.12,.84],[1.04,.88],[1.0,.93],[1.0,1]],40);return merge([pl,l])}
function geoShaft(fl){const seg=fl?72:14,g=new THREE.CylinderGeometry(1,1,1,seg,fl?10:1,true);g.translate(0,.5,0);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const th=Math.atan2(z,x);const taper=1-.15*Math.pow(y,1.3)+.015*Math.sin(Math.PI*y*.9);
  const f=fl&&y>.04&&y<.97?1-.045*(.5+.5*Math.cos(th*24)):1;const rr=taper*f;p.setXYZ(i,Math.cos(th)*rr,y,Math.sin(th)*rr)}
 g.computeVertexNormals();return g}
function geoIonic(){const parts=[];
 const ech=lathe([[.86,0],[.92,.06],[1.02,.16],[1.0,.26],[.6,.3]],32);parts.push(ech);
 /* the bolster runs along the building axis, the scrolls face front and back */
 const bol=new THREE.CylinderGeometry(.3,.3,2.0,20,1,false);bol.rotateZ(Math.PI/2);bol.translate(0,.48,0);parts.push(bol);
 for(const sx of[-1,1])for(const sz of[-1,1]){const t=new THREE.TorusGeometry(.24,.075,8,20);t.rotateY(Math.PI/2);t.translate(sx*1.0,.42,sz*.9);parts.push(t);
  const d=new THREE.CylinderGeometry(.18,.18,.06,16);d.rotateZ(Math.PI/2);d.translate(sx*1.02,.42,sz*.9);parts.push(d);
  const e=new THREE.SphereGeometry(.07,8,6);e.translate(sx*1.06,.42,sz*.9);parts.push(e)}
 const ab=new THREE.BoxGeometry(2.25,.14,2.25);ab.translate(0,.86,0);parts.push(ab);return merge(parts)}
function leaf(w,h,curl){const g=new THREE.PlaneGeometry(w,h,3,5);g.translate(0,h/2,0);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);const t=y/h;const ww=Math.sin(Math.PI*Math.min(1,t*1.15))*(1-.25*t);p.setX(i,x*ww);p.setZ(i,curl*t*t*h*.55+Math.abs(x)*.25)}
 g.computeVertexNormals();return g}
function geoCorinth(){const parts=[];
 parts.push(lathe([[.86,0],[.88,.15],[.94,.9],[1.02,1.6],[1.1,2.0],[.4,2.02]],32));
 const ring=(n,rad,w,h,y0,rot,curl)=>{for(let i=0;i<n;i++){const a=rot+i/n*Math.PI*2;const l=leaf(w,h,curl);l.rotateY(-a+Math.PI/2);l.translate(Math.cos(a)*rad,y0,Math.sin(a)*rad);parts.push(l)}};
 ring(8,.9,.62,.95,.05,0,.9);ring(8,.97,.6,1.35,.35,Math.PI/8,1.1);
 /* corner volutes and the small central helices */
 for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;const t=new THREE.TorusGeometry(.17,.06,6,14);t.rotateY(-a);t.translate(Math.cos(a)*1.42,1.92,Math.sin(a)*1.42);parts.push(t);
  const st=new THREE.CylinderGeometry(.06,.09,.8,6);st.rotateZ(.5);st.rotateY(-a);st.translate(Math.cos(a)*1.15,1.55,Math.sin(a)*1.15);parts.push(st);
  const b2=new THREE.SphereGeometry(.13,8,6);b2.translate(Math.cos(a+Math.PI/4)*1.16,2.06,Math.sin(a+Math.PI/4)*1.16);parts.push(b2)}
 /* concave abacus: four bevelled slabs */
 const ab=new THREE.CylinderGeometry(1.62,1.45,.24,4,1);ab.rotateY(Math.PI/4);ab.translate(0,2.12,0);parts.push(ab);return merge(parts)}
function geoFar(){const g=new THREE.CylinderGeometry(.92,1.05,1,10,1,false);g.translate(0,.5,0);return g}
let colSets=null;
function buildColumns(){if(!COL.length)return;const mat=MAT.marbleS;
 const mk=(g,n)=>{const im=new THREE.InstancedMesh(g,mat,n);im.castShadow=im.receiveShadow=true;im.count=0;im.frustumCulled=false;scene.add(im);return im};
 const n=COL.length;colSets={base:mk(geoBase(),n),shaft:mk(geoShaft(true),n),ion:mk(geoIonic(),n),cor:mk(geoCorinth(),n),far:mk(geoFar(),n),farCap:mk(new THREE.BoxGeometry(2.4,1,2.4).translate(0,.5,0),n),last:-1e9};
 updateColumns(camera.position,true)}
/* near columns get the carved parts, the rest a plain shaft; re-sorted a few times a second */
const CM=new THREE.Matrix4(),CQ=new THREE.Quaternion(),CY=new THREE.Vector3(0,1,0);
function updateColumns(cp,force){const S=colSets;if(!S)return;const now=performance.now();if(!force&&now-S.last<250)return;S.last=now;
 let nb=0,ns=0,ni=0,nc=0,nf=0;const NEAR=95;
 for(const c of COL){const d=Math.hypot(c.x-cp.x,c.z-cp.z);const r=c.r,o=ORD[c.order]||ORD.cor;CQ.setFromAxisAngle(CY,c.a);
  if(d<NEAR){const hb=o.base*r,hc=o.cap*r,hs=c.h-hb-hc;
   CM.compose(V.set(c.x,c.y,c.z),CQ,S3.set(r,r,r));S.base.setMatrixAt(nb++,CM);
   CM.compose(V.set(c.x,c.y+hb,c.z),CQ,S3.set(r,hs,r));S.shaft.setMatrixAt(ns++,CM);
   CM.compose(V.set(c.x,c.y+hb+hs,c.z),CQ,S3.set(r*.86,r,r*.86));(c.order==="ion"?S.ion:S.cor).setMatrixAt(c.order==="ion"?ni++:nc++,CM)}
  else{CM.compose(V.set(c.x,c.y,c.z),CQ,S3.set(r,c.h-r*.5,r));S.far.setMatrixAt(nf,CM);CM.compose(V.set(c.x,c.y+c.h-r*.5,c.z),CQ,S3.set(r,r*.5,r));S.farCap.setMatrixAt(nf++,CM)}}
 S.base.count=nb;S.shaft.count=ns;S.ion.count=ni;S.cor.count=nc;S.far.count=nf;S.farCap.count=nf;
 for(const k of["base","shaft","ion","cor","far","farCap"])S[k].instanceMatrix.needsUpdate=true}

/* walkable surfaces and solid blocks (rectangles in a building frame) */
const SURF=[],SOLID=[];
function rectIn(o,x,z){const dx=x-o.cx,dz=z-o.cz,c=Math.cos(o.a),s=Math.sin(o.a);const u=dx*c+dz*s,v=-dx*s+dz*c;return Math.abs(u)<=o.L/2&&Math.abs(v)<=o.W/2?[u,v]:null}
function addSurf(F,x,z,L,W,top,ramp){const p=new THREE.Vector3(x,0,z).applyMatrix4(F);const a=-yawOf(F);SURF.push({cx:p.x,cz:p.z,a,L,W,top,ramp})}
function addSolid(F,x,z,L,W,top){const p=new THREE.Vector3(x,0,z).applyMatrix4(F);const a=-yawOf(F);SOLID.push({cx:p.x,cz:p.z,a,L,W,top})}

function groundUnder(b,L,W){let lo=1e9,hi=-1e9;const a=(b.ang||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const u=i*L/4,v=j*W/4;const h=heightAt(b.cx+u*c-v*s,b.cz+u*s+v*c);lo=Math.min(lo,h);hi=Math.max(hi,h)}return [lo,hi]}

/* ---------- building types ---------- */
const B={};
B.temple=function(b){const L=b.L,W=b.W,pod=b.pod,C=b.cols;const [lo,hi]=groundUnder(b,L,W);const y0=b.base!=null?b.base:lo;
 const F=frame(b.cx,b.cz,b.ang,y0);const fr=b.front;const ends=fr===0?[1,-1]:[fr];
 const deep=y0-lo+.5;
 box(F,"marble",0,-deep,0,L+1,deep+.6,W+1);box(F,"marble",0,0,0,L,pod,W);molding(F,"marbleS",0,0,0,L,W,PROF.podBase(Math.min(1.2,pod*.16)));molding(F,"marbleS",0,pod-Math.min(1,pod*.14),0,L,W,PROF.podCrown(Math.min(1,pod*.14)));
 addSurf(F,0,0,L+1,W+1,y0+.6);addSurf(F,0,0,L,W,y0+pod);/* the plinth lip round the foot of the podium */
 /* front steps: from the ground in front up to the podium top */
 const stepRun=Math.max(4,pod*1.35),sw=W*(C.peri==="peripteral"?.9:.8);
 for(const e of ends){const n=Math.max(2,Math.round(pod/.32));const gx=L/2*e;const groundFront=heightAt(...rot(b,gx+e*stepRun,0));
  const yb=Math.min(groundFront,y0)-y0;for(let k=0;k<n;k++){const h=yb+(pod-yb)*(k+1)/n;const r0=stepRun*(1-k/n),r1=stepRun*(1-(k+1)/n);box(F,"marble",gx+e*(r0+r1)/2,yb-1,0,r0-r1,h-yb+1,sw)}
  addSurf(F,gx+e*stepRun/2,0,stepRun,sw,null,{u0:gx+e*stepRun,u1:gx,y0:y0+yb,y1:y0+pod,e,n})}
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
 if(b.inside&&fr===0){cellaInside(b,F,y0,top,ch,cellaX-cellaL/4,cellaL/2,cw,-1,b.inside.statue2);cellaInside(b,F,y0,top,ch,cellaX+cellaL/4,cellaL/2,cw,1)}
 else if(b.inside)cellaInside(b,F,y0,top,ch,cellaX,cellaL,cw,fr);
 else{box(F,"marble",cellaX,top,0,cellaL,ch,cw);addSolid(F,cellaX,0,cellaL,cw,y0+top+ch);
  for(const e of ends)box(F,"bronze",cellaX+e*(cellaL/2+.05),top,0,.2,ch*.62,Math.min(6,cw*.3))}
 /* entablature: architrave, painted frieze, cornice */
 const eL=L-2*inset+r*2.2,eW=W-2*inset+r*2.2;
 box(F,"marbleS",0,top+ch,0,eL,ent*.38,eW);molding(F,"marbleS",0,top+ch,0,eL,eW,PROF.archi(ent*.38));
 box(F,"marbleS",0,top+ch+ent*.38,0,eL,ent*.3,eW);
 box(F,"marbleS",0,top+ch+ent*.68,0,eL,ent*.32,eW);dentils(F,"marbleS",0,top+ch+ent*.7,0,eL,eW,ent*.07);molding(F,"marbleS",0,top+ch+ent*.68,0,eL,eW,PROF.cornice(ent*.32));
 gable(F,b.roof==="gold"?"gold":"tile",0,top+ch+ent,0,eL+1.2,eW+1.2,eW*.2,"marble");
 /* blue tympanum inset at the front */
 for(const e of ends)gable(F,"blue",e*(eL/2+.65),top+ch+ent+.25,0,.1,eW*.86,eW*.2*.86,"blue");
 if(b.precinct){const P=b.precinct;const pw=2;box(F,"plaster",0,-deep,0,P.L+pw,deep,P.W+pw);
  room(F,"plaster",0,0,P.L+pw,P.W+pw,0,9,pw,[{s:"x+",w:10,h:7},{s:"x-",w:10,h:7},{s:"z+",w:10,h:7},{s:"z-",w:10,h:7}],y0)
  box(F,"travertine",0,-deep,0,P.L,deep+.4,P.W);addSurf(F,0,0,P.L,P.W,y0+.4);
  for(const s of[-1,1])for(let i=0;i<=24;i++)column(F,-P.L/2+3+i*(P.L-6)/24,.4,s*(P.W/2-4),8.5,"cor");
  gable(F,"tile",0,9,P.W/2-3,P.L,6.5,1.2);gable(F,"tile",0,9,-P.W/2+3,P.L,6.5,1.2)}
};
/* a cella you can walk into: walls, a bronze door standing open, painted walls, inlaid floor, coffered ceiling and the cult statue */
const INSIDE=[];
function cellaInside(b,F,y0,top,ch,cx,cL,cw,fr,look2){const t=1.3,dw=Math.min(5.2,cw*.36),dh=ch*.66,fx=cx+fr*(cL/2-t/2);
 /* walls: back, two sides, front either side of the door and the lintel above it */
 box(F,"marble",cx-fr*(cL/2-t/2),top,0,t,ch,cw);addSolid(F,cx-fr*(cL/2-t/2),0,t,cw,y0+top+ch);
 for(const s of[-1,1]){box(F,"marble",cx,top,s*(cw/2-t/2),cL,ch,t);addSolid(F,cx,s*(cw/2-t/2),cL,t,y0+top+ch);
  const seg=(cw-dw)/2;box(F,"marble",fx,top,s*(dw/2+seg/2),t,ch,seg);addSolid(F,fx,s*(dw/2+seg/2),t,seg,y0+top+ch);
  /* door frame and the open bronze leaves */
  box(F,"marbleS",fx+fr*(t/2+.05),top,s*(dw/2+.35),.3,dh+.5,.7);
  const leaf=new THREE.BoxGeometry(.18,dh,dw/2);leaf.translate(0,dh/2,-s*dw/4);leaf.rotateY(-s*fr*1.25);M4.makeTranslation(fx-fr*(t/2),top,s*dw/2);
  const lg=leaf.clone();lg.translate(0,0,0);put(lg,"bronze",new THREE.Matrix4().multiplyMatrices(F,M4.clone().multiply(new THREE.Matrix4().makeTranslation(0,0,-s*0))))}
 box(F,"marble",fx,top+dh,0,t,ch-dh,dw);box(F,"marbleS",fx+fr*(t/2+.05),top+dh,0,.3,.6,dw+1.4);
 /* inside */
 const iL=cL-2*t,iW=cw-2*t;
 box(F,"sectile",cx,top,0,iL,.06,iW);MAT.fresco.map.offset.y=-(y0+top+.06)/10;/* dado starts at the floor */
 for(const s of[-1,1]){box(F,"fresco",cx,top+.06,s*(iW/2-.02),iL,ch*.92,.04)}
 box(F,"fresco",cx-fr*(iL/2-.02),top+.06,0,.04,ch*.92,iW);
 for(const s of[-1,1])box(F,"fresco",cx+fr*(iL/2-.02),top+.06,s*(dw/2+(iW-dw)/4),.04,ch*.92,(iW-dw)/2);
 /* coffered ceiling: a grid of sunken panels with gilded rosettes */
 const cy=top+ch-.9;box(F,"coffer",cx,cy+.5,0,iL,.4,iW);const nc=Math.floor(iL/2.6),nw=Math.floor(iW/2.6);
 for(let i=0;i<=nc;i++)box(F,"marbleS",cx-iL/2+i*iL/nc,cy,0,.28,.5,iW);for(let j=0;j<=nw;j++)box(F,"marbleS",cx,cy,-iW/2+j*iW/nw,iL,.5,.28);
 for(let i=0;i<nc;i++)for(let j=0;j<nw;j++)box(F,"gold",cx-iL/2+(i+.5)*iL/nc,cy+.38,-iW/2+(j+.5)*iW/nw,.35,.1,.35);
 /* pilasters along the walls */
 const np=Math.max(2,Math.floor(iL/4));for(let i=0;i<=np;i++)for(const s of[-1,1])box(F,"marbleS",cx-iL/2+.4+i*(iL-.8)/np,top,s*(iW/2-.25),.7,ch-.9,.5);
 addSurf(F,cx,0,iL+t*2,cw,y0+top);
 /* the cult statue stands on a high base at the back, facing the door */
 const sx=cx-fr*(iL/2-2.6);box(F,"marbleS",sx,top,0,2.6,1.6,2.6);molding(F,"marbleS",sx,top,0,2.6,2.6,PROF.podBase(.3));molding(F,"marbleS",sx,top+1.3,0,2.6,2.6,PROF.podCrown(.3));
 addSolid(F,sx,0,2.6,2.6,y0+top+1.6);
 const sp=new THREE.Vector3(sx,top+1.6,0).applyMatrix4(F);const yaw=yawOf(F)+(fr>0?Math.PI/2:-Math.PI/2);
 const ip=new THREE.Vector3(cx,top,0).applyMatrix4(F);
 INSIDE.push({id:b.id,x:ip.x,z:ip.z,y:ip.y,r:Math.max(iL,iW)/2+1,statue:{x:sp.x,y:sp.y,z:sp.z,yaw,scale:2.4,look:look2||b.inside.statue||"beard"},light:new THREE.Vector3(cx,top+ch*.55,0).applyMatrix4(F)})}
function rot(b,u,v){const a=b.ang*Math.PI/180;return [b.cx+u*Math.cos(a)-v*Math.sin(a),b.cz+u*Math.sin(a)+v*Math.cos(a)]}
B.concordia=function(b){const [lo]=groundUnder(b,b.cellaD+b.pronD,b.cellaW);const y0=lo,F=frame(b.cx,b.cz,b.ang,y0),pod=b.pod,fr=b.front,ch=b.cols.h,ent=ch*.24;
 const cx=-fr*b.pronD/2;box(F,"marble",cx,-1,0,b.cellaD,pod+1,b.cellaW);box(F,"marble",cx,pod,0,b.cellaD,ch,b.cellaW);addSolid(F,cx,0,b.cellaD,b.cellaW,y0+pod+ch);
 const px=fr*b.cellaD/2;box(F,"marble",px,-1,0,b.pronD,pod+1,b.pronW);addSurf(F,px,0,b.pronD,b.pronW,y0+pod);
 const n=b.cols.front,sp=(b.pronW-3)/(n-1);for(let row=0;row<2;row++)for(let i=0;i<n;i++)column(F,px+fr*(b.pronD/2-1.5-row*sp),pod,-(b.pronW-3)/2+i*sp,ch,"cor");
 box(F,"marble",cx,pod+ch,0,b.cellaD+.6,ent,b.cellaW+.6);box(F,"red",cx,pod+ch+ent*.4,0,b.cellaD+.7,ent*.3,b.cellaW+.7);
 box(F,"marble",px,pod+ch,0,b.pronD,ent,b.pronW);gable(F,"tile",cx,pod+ch+ent,0,b.cellaD+1,b.cellaW+1,4);gable(F,"tile",px+.5,pod+ch+ent,0,b.pronD+1,b.pronW+1,b.pronW*.18);
 const n2=Math.round(pod/.32);for(let k=0;k<n2;k++){const r0=6*(1-k/n2),r1=6*(1-(k+1)/n2);box(F,"marble",px+fr*(b.pronD/2+(r0+r1)/2),-1,0,r0-r1,1+pod*(k+1)/n2,b.pronW*.7)}
 addSurf(F,px+fr*(b.pronD/2+3),0,6,b.pronW*.7,null,{u0:px+fr*(b.pronD/2+6),u1:px+fr*b.pronD/2,y0:y0,y1:y0+pod,e:fr,n:n2})};
B.round=function(b){const y0=heightAt(b.cx,b.cz),r=b.D/2,pod=b.pod,ch=b.cols.h;const F=frame(b.cx,b.cz,0,y0);
 const cyl=(rr,h,mat,y,seg)=>{const g=new THREE.CylinderGeometry(rr,rr,h,seg||36);M4.makeTranslation(0,y+h/2,0);put(g,mat,new THREE.Matrix4().multiplyMatrices(F,M4))};
 cyl(r,pod+1,"marble",-1);addSurf(F,0,0,b.D*.7,b.D*.7,y0+pod);
 for(let i=0;i<b.cols.n;i++){const a=i/b.cols.n*Math.PI*2;column(F,Math.cos(a)*(r-.7),pod,Math.sin(a)*(r-.7),ch,"cor")}
 cyl(r*.68,ch,"marble",pod);addSolid(F,0,0,r*1.3,r*1.3,y0+pod+ch);cyl(r+.2,ch*.22,"marble",pod+ch);cyl(r+.25,ch*.07,"red",pod+ch+ch*.08);
 const cone=new THREE.ConeGeometry(r+.6,r*.75,36,1,true);M4.makeTranslation(0,pod+ch*1.22+r*.375,0);put(cone,"bronze",new THREE.Matrix4().multiplyMatrices(F,M4),true)};
B.basilica=function(b){const [lo,hi]=groundUnder(b,b.L,b.W);const y0=lo,F=frame(b.cx,b.cz,b.ang,y0),L=b.L,W=b.W,h=b.h,pod=1.4;
 box(F,"marble",0,-1,0,L,pod+1,W);addSurf(F,0,0,L,W,y0+pod);
 /* steps along both long sides, so the podium can be climbed anywhere */
 for(const sd of[-1,1])for(let k=0;k<4;k++){const run=(4-k)*.45,top=pod*(k+1)/5;box(F,"marble",0,-1,sd*(W/2+run/2),L,top+1,run);addSurf(F,0,sd*(W/2+run/2),L,run,y0+top)}
 /* outer two storey arcade of piers, the floors and the attic */
 const bay=5.2,nb=Math.floor((L-2)/bay),nw=Math.floor((W-2)/bay),fh=(h*.62)/2;
 for(let f=0;f<2;f++){const y=pod+f*fh;
  for(let i=0;i<=nb;i++){const x=-L/2+1+i*(L-2)/nb;for(const s of[-1,1]){box(F,"marble",x,y,s*(W/2-1),1.6,fh*.78,1.6);if(!f)addSolid(F,x,s*(W/2-1),1.6,1.6,y0+y+fh*.78)}}
  for(let i=0;i<=nw;i++){const z=-W/2+1+i*(W-2)/nw;for(const s of[-1,1]){box(F,"marble",s*(L/2-1),y,z,1.6,fh*.78,1.6);if(!f)addSolid(F,s*(L/2-1),z,1.6,1.6,y0+y+fh*.78)}}
  box(F,"marble",0,y+fh*.78,-(W/2-1),L-.4,fh*.22,1.8);box(F,"marble",0,y+fh*.78,W/2-1,L-.4,fh*.22,1.8);
  box(F,"marble",-(L/2-1),y+fh*.78,0,1.8,fh*.22,W-.4);box(F,"marble",L/2-1,y+fh*.78,0,1.8,fh*.22,W-.4)}
 for(const s of[-1,1]){box(F,"travertine",0,pod+fh*.78,s*(W-6)/4*2/2*1,L-3,.4,3);box(F,"travertine",s*(L-6)/2,pod+fh*.78,0,3,.4,W-9)}
 /* inner hall: walls with a door on every side, a marble floor, two rows of columns along the nave; clerestory above */
 const nW=W*.36,hL=L-9,hW=W-9;room(F,"plaster",0,0,hL,hW,pod,h*.62,1.2,[{s:"x+",w:6,h:8},{s:"x-",w:6,h:8},{s:"z+",w:6,h:8,o:-hL/4},{s:"z+",w:6,h:8},{s:"z+",w:6,h:8,o:hL/4},{s:"z-",w:6,h:8,o:-hL/4},{s:"z-",w:6,h:8},{s:"z-",w:6,h:8,o:hL/4}],y0);
 box(F,"sectile",0,pod,0,hL-2.4,.05,hW-2.4);box(F,"plaster",0,pod+h*.62,0,L-12,h*.38,nW);
 {const nc=Math.floor((hL-8)/6);for(let i=0;i<=nc;i++)for(const s of[-1,1])column(F,-(hL-8)/2+i*(hL-8)/nc,pod,s*nW/2,h*.62-.6,"cor")}
 flatRoof(F,0,pod+h*.62,0,L-1,W-1);gable(F,"tile",0,pod+h,0,L-11,nW+1,nW*.2,"plaster");
 box(F,"red",0,pod+h*.62-.9,-(W/2-.1),L,.7,.3);box(F,"red",0,pod+h*.62-.9,W/2-.1,L,.7,.3)};
B.curia=function(b){const [lo]=groundUnder(b,b.L,b.W);const y0=lo,F=frame(b.cx,b.cz,b.ang,y0),L=b.L,W=b.W,h=b.h,fr=b.front;
 box(F,"brick",0,-1,0,L,2.5,W);addSurf(F,0,0,L,W,y0+1.5);
 room(F,"brick",0,0,L,W,1.5,h*.82-1.5,1.6,[{s:fr>0?"x+":"x-",w:4,h:7.5}],y0);
 box(F,"sectile",0,1.5,0,L-3.2,.05,W-3.2);for(const sd of[-1,1])for(let k=0;k<3;k++){const zz=sd*(W/2-1.6-.6-k*1.2),hh=.4*(3-k);box(F,"marble",0,1.5,zz,L-8,hh,1.2);addSurf(F,0,zz,L-8,1.2,y0+1.5+hh)}
 box(F,"marbleS",-fr*(L/2-3.2),1.5,0,1.4,1.1,1.4);addSolid(F,-fr*(L/2-3.2),0,1.4,1.4,y0+2.6);
 box(F,"marble",0,h*.82,0,L+.8,1,W+.8);gable(F,"tile",0,h*.82+1,0,L+1,W+1,W*.32,"brick");
 for(const sd of[-1,1])box(F,"bronze",fr*(L/2-1.6)-fr*.9,1.5,sd*1.95,1.8,7.4,.15);for(let k=0;k<5;k++){box(F,"marble",fr*(L/2+2.5-k*.5),-1,0,5-k,1.3+k*.3,9);addSurf(F,fr*(L/2+2.5-k*.5),0,5-k,9,y0+.3+k*.3)}
 for(let i=0;i<3;i++)box(F,"dark",fr*(L/2+.1),h*.5,-5+i*5,.15,3.6,1.6)};
B.box=function(b){const [lo,hi]=groundUnder(b,b.L,b.W);if(b.door){const fl=hi-lo+.2,F=frame(b.cx,b.cz,b.ang,lo),fr=b.front||1;box(F,b.mat||"plaster",0,-1,0,b.L,fl+1,b.W);addSurf(F,0,0,b.L,b.W,lo+fl);
  room(F,b.mat||"plaster",0,0,b.L,b.W,fl,b.h-fl,1.2,[{s:fr>0?"x+":"x-",w:3.4,h:4.6}],lo);box(F,"sectile",0,fl,0,b.L-2.4,.05,b.W-2.4);
  stairs(F,b,"u",fr*b.L/2,fr,0,4,heightAt(...rot(b,fr*(b.L/2+2),0)),lo+fl,lo);box(F,"marble",0,b.h,0,b.L+.5,.5,b.W+.5);flatRoof(F,0,b.h+.5,0,b.L-.5,b.W-.5);return}
 const F=frame(b.cx,b.cz,b.ang,lo);box(F,b.mat||"plaster",0,-1,0,b.L,b.h+1,b.W);box(F,"marble",0,b.h,0,b.L+.5,.5,b.W+.5);flatRoof(F,0,b.h+.5,0,b.L-.5,b.W-.5);addSolid(F,0,0,b.L,b.W,lo+b.h)};
B.court=function(b){const [lo,hi]=groundUnder(b,b.L,b.W);const F=frame(b.cx,b.cz,b.ang,lo),L=b.L,W=b.W,h=b.h,d=11;
 box(F,"tufa",0,-(hi-lo)-1,0,L,hi-lo+1.3,W);
 const gate=b.front||1,gw=5,gl=(W-2*d-gw)/2;
 for(const s of[-1,1]){box(F,"brick",0,0,s*(W/2-d/2),L,h,d);addSolid(F,0,s*(W/2-d/2),L,d,lo+h);
  if(s!==gate){box(F,"brick",s*(L/2-d/2),0,0,d,h,W-2*d);addSolid(F,s*(L/2-d/2),0,d,W-2*d,lo+h)}
  else{for(const t of[-1,1]){box(F,"brick",s*(L/2-d/2),0,t*(gw/2+gl/2),d,h,gl);addSolid(F,s*(L/2-d/2),t*(gw/2+gl/2),d,gl,lo+h)}box(F,"brick",s*(L/2-d/2),5.5,0,d,h-5.5,gw);box(F,"travertine",s*(L/2-d/2),0,0,d,.3,gw);addSurf(F,s*(L/2-d/2),0,d,gw,lo+.3)}}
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
 /* the speakers climbed from behind: a flight of steps on the back face */
 {const n=Math.round((h+.4)/.3),run=n*.32,bk=-fr;for(let k=0;k<n;k++){const r0=run*(1-k/n),r1=run*(1-(k+1)/n);box(F,"marble",bk*(W/2+(r0+r1)/2),-1,0,r0-r1,1+(h+.4)*(k+1)/n,7)}
  addSurf(F,bk*(W/2+run/2),0,run,7,null,{u0:bk*(W/2+run),u1:bk*W/2,y0:lo,y1:lo+h+.4,n})}
 for(let i=0;i<6;i++)box(F,"bronze",fr*(W/2+.6),h*.45,-L/2+2+i*(L-4)/5,1.2,.7,.5);
 for(let i=0;i<10;i++)box(F,"marble",0,h+.4,-L/2+1.2+i*(L-2.4)/9,.35,1,.35)};
B.portico=function(b){const [lo]=groundUnder(b,b.L,b.W);const F=frame(b.cx,b.cz,b.ang,lo);box(F,"marble",0,-1,0,b.L,2,b.W);addSurf(F,0,0,b.L,b.W,lo+1);
 box(F,"marble",0,-1,-(b.W/2+.4),b.L,1.5,.8);addSurf(F,0,-(b.W/2+.4),b.L,.8,lo+.5);box(F,"marble",0,1,b.W/2-1,b.L,b.h,2);
 for(let i=0;i<=8;i++)column(F,-b.L/2+1+i*(b.L-2)/8,1,-b.W/2+1,b.h-1,"cor");box(F,"marble",0,b.h,0,b.L,1,b.W);flatRoof(F,0,b.h+1,0,b.L,b.W);addSolid(F,0,b.W/2-1,b.L,2,lo+b.h)};
B.tabularium=function(b){const [lo,hi]=groundUnder(b,b.L,b.W);const F=frame(b.cx,b.cz,b.ang,lo),L=b.L,W=b.W;const top=b.top-lo;
 box(F,"tufa",0,-1,0,L,top-10+1,W);
 const g=new THREE.BoxGeometry(1,1,1);/* gallery storey with the arcade texture on the forum face */
 M4.compose(V.set(0,top-10+5,0),Q4.identity(),S3.set(L,10,W));const gg=g.toNonIndexed();gg.applyMatrix4(new THREE.Matrix4().multiplyMatrices(F,M4));
 const uv=gg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*L/7.5,uv.getY(i));(BUCKET.tabularium=BUCKET.tabularium||[]).push(gg);
 box(F,"marble",0,top,0,L+.6,.8,W+.6);flatRoof(F,0,top+.8,0,L-2,W-2);addSolid(F,0,0,L,W,lo+top);addSurf(F,0,0,L,W,lo+top+.8)};
/* ---------- the Flavian Amphitheatre, walkable ----------
   Records: outer ellipse 188 x 156 m, height 48 m, 80 arches per storey, arena 83 x 48 m, podium about 4 m.
   Storeys: arcades at 0, 10.5, 22.35 m with Tuscan, Ionic and Corinthian orders, attic from 33.95 m with pilasters.
   The cavea is modelled as stepped rows between the podium and the outer corridor; eight stairways lead up to it.
   Collision uses an elliptic coordinate s: s=0 at the podium, s=1 at the outer face. */
const CUST=[];
function ringPt(E,s,th){return [(E.ai+(E.ao-E.ai)*s)*Math.cos(th),(E.ci+(E.co-E.ci)*s)*Math.sin(th)]}
function sOf(E,u,v){let lo=-.85,hi=1.6;for(let i=0;i<18;i++){const m=(lo+hi)/2,A=E.ai+(E.ao-E.ai)*m,C=E.ci+(E.co-E.ci)*m;((u/A)**2+(v/C)**2>1)?lo=m:hi=m}const sv=(lo+hi)/2;const A=E.ai+(E.ao-E.ai)*sv,C=E.ci+(E.co-E.ci)*sv;return [sv,Math.atan2(v/C,u/A)]}
/* a band of the ellipse ring between s0 and s1 at height y (flat), or a wall at s from y0 to y1; angle range optional */
function ringFlat(F,mat,E,s0,s1,y,t0,t1,n){const pos=[];for(let i=0;i<n;i++){const a0=t0+(t1-t0)*i/n,a1=t0+(t1-t0)*(i+1)/n;const p00=ringPt(E,s0,a0),p01=ringPt(E,s0,a1),p10=ringPt(E,s1,a0),p11=ringPt(E,s1,a1);
  pos.push(p00[0],y,p00[1],p11[0],y,p11[1],p10[0],y,p10[1],p00[0],y,p00[1],p01[0],y,p01[1],p11[0],y,p11[1])}return flush(F,mat,pos)}
function ringWall(F,mat,E,sv,y0,y1,t0,t1,n){const pos=[];for(let i=0;i<n;i++){const a0=t0+(t1-t0)*i/n,a1=t0+(t1-t0)*(i+1)/n;const p0=ringPt(E,sv,a0),p1=ringPt(E,sv,a1);
  pos.push(p0[0],y0,p0[1],p1[0],y0,p1[1],p1[0],y1,p1[1],p0[0],y0,p0[1],p1[0],y1,p1[1],p0[0],y1,p0[1])}return flush(F,mat,pos)}
function flush(F,mat,pos){if(!pos.length)return;const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();put(g,mat,F)}
B.amphi=function(b){const y0=heightAt(b.cx,b.cz)-.5;const F=frame(b.cx,b.cz,b.ang,y0);const E={ao:b.L/2,co:b.W/2,ai:44,ci:26.5};
 /* level the ground under and just around the building so the terrain never pokes through the floor */
 {const a=b.ang*Math.PI/180,c=Math.cos(a),sn=Math.sin(a);for(let j=0;j<T.nz;j++)for(let i=0;i<T.nx;i++){const x=T.x0+i*T.step,z=T.z0+j*T.step;const dx=x-b.cx,dz=z-b.cz;
  const [sv]=sOf(E,dx*c+dz*sn,-dx*sn+dz*c);if(sv<1.38)T.h[j*T.nx+i]=Math.round(y0*10);else if(sv<1.6){const k=(sv-1.38)/.22;const cur=T.h[j*T.nx+i];T.h[j*T.nx+i]=Math.round(y0*10*(1-k)+cur*k)}}}
 const NR=72,S0=.03,S1=.9,TOP=38,BAYS=80,TAU=Math.PI*2;
 const seatH=sv=>{const k=Math.min(NR-1,Math.max(0,Math.floor((sv-S0)/(S1-S0)*NR)));return 4+(k+1)*(TOP-4)/NR};
 const STAIR=[];for(let k=0;k<8;k++)STAIR.push((k+.5)*Math.PI/4);const SW=.045,SA=.4;
 const inStair=th=>STAIR.some(c=>Math.abs(Math.atan2(Math.sin(th-c),Math.cos(th-c)))<SW);
 const stH=sv=>{const rise=seatH(SA),n=Math.ceil(rise/.3);const t=Math.max(0,Math.min(1,(S1-sv)/(S1-SA)));return Math.floor(t*n)/n*rise};
 /* floors: travertine ring and the sand of the arena */
 ringFlat(F,"travertine",E,-.85,1,.02,0,TAU,96);
 /* the platea: a travertine apron 17.5 m wide all round, bounded by stone cippi (the holes for the awning ropes) */
 ringFlat(F,"travertine",E,1,1.35,.04,0,TAU,192);
 for(let i=0;i<80;i++){const th=(i+.5)/80*TAU,p=ringPt(E,1.33,th);box(F,"travertine",p[0],0,p[1],.6,1.6,.6)}
 {const g=new THREE.CircleGeometry(1,64);g.rotateX(-Math.PI/2);M4.compose(V.set(0,.06,0),Q4.identity(),S3.set(E.ai-.2,1,E.ci-.2));put(g,"sand",new THREE.Matrix4().multiplyMatrices(F,M4))}
 /* podium wall with the two gates on the long axis */
 const gate=th=>Math.abs(Math.sin(th))<.07&&Math.abs(Math.cos(th))>.9;
 const N=192;const ranges=[];{let st=null;for(let i=0;i<=N;i++){const th=i/N*TAU;const ok=i<N&&!gate(th+.5/N*TAU);if(ok&&st==null)st=i;if(!ok&&st!=null){ranges.push([st/N*TAU,i/N*TAU]);st=null}}}
 for(const [t0,t1] of ranges){const n=Math.max(2,Math.round((t1-t0)/TAU*N));ringWall(F,"marble",E,0,0,4,t0,t1,n);ringWall(F,"red",E,.002,3.2,3.6,t0,t1,n);ringFlat(F,"marble",E,0,S0,4,t0,t1,n)}
 /* cavea: rows of seats, marble for the first maenianum, travertine above; gaps where the stairways cut through */
 const seg=[];{let st=null;for(let i=0;i<=N;i++){const th=(i+.5)/N*TAU;const ok=i<N&&!inStair(th);if(ok&&st==null)st=i;if(!ok&&st!=null){seg.push([st/N*TAU,i/N*TAU]);st=null}}}
 for(let k=0;k<NR;k++){const s0=S0+k*(S1-S0)/NR,s1=S0+(k+1)*(S1-S0)/NR,h=4+(k+1)*(TOP-4)/NR,hp=4+k*(TOP-4)/NR;const mat=k<16?"seatM":"seat";
  for(const [t0,t1] of seg){const n=Math.max(1,Math.round((t1-t0)/TAU*N));ringFlat(F,mat,E,s0,s1,h,t0,t1,n);ringWall(F,mat,E,s0,hp,h,t0,t1,n)}}
 /* praecinctio walls between the maeniana */
 for(const sv of[S0+16*(S1-S0)/NR,S0+40*(S1-S0)/NR])for(const [t0,t1] of seg)ringWall(F,"plaster",E,sv,seatH(sv-.001),seatH(sv-.001)+1.3,t0,t1,Math.max(1,Math.round((t1-t0)/TAU*N)));
 /* stairways: steps rising inward from the corridor to the middle of the cavea, with side walls */
 for(const c of STAIR){const n=Math.ceil(seatH(SA)/.3);for(let i=0;i<n;i++){const sa=S1-(i)*(S1-SA)/n,sb=S1-(i+1)*(S1-SA)/n;const h=stH((sa+sb)/2+1e-4);
   ringFlat(F,"seat",E,sb,sa,h,c-SW,c+SW,3);ringWall(F,"seat",E,sa,stH(sa+.002),h,c-SW,c+SW,3)}
  for(const side of[-1,1]){const th=c+side*SW;const pos=[];const m=40;for(let i=0;i<m;i++){const sa=SA+(S1-SA)*i/m,sb=SA+(S1-SA)*(i+1)/m;const pa=ringPt(E,sa,th),pb=ringPt(E,sb,th);
    const ya=stH(sa),yb=stH(sb),ta=seatH(sa),tb=seatH(sb);pos.push(pa[0],ya,pa[1],pb[0],yb,pb[1],pb[0],tb,pb[1],pa[0],ya,pa[1],pb[0],tb,pb[1],pa[0],ta,pa[1])}flush(F,"plaster",pos)}}
 /* outer facade: 80 bays, three arcades and the attic */
 const ST=[[0,10.5,7.1,"tus"],[10.5,22.35,6.5,"ion"],[22.35,33.95,6.3,"cor"]];
 if(!(HOOK.amphiFacade&&HOOK.amphiFacade(F,E,b,ringPt,BAYS)))
 for(let i=0;i<BAYS;i++){const ta=i/BAYS*TAU,tb=(i+1)/BAYS*TAU,tm=(ta+tb)/2;const pa=ringPt(E,1,ta),pb=ringPt(E,1,tb),pm=ringPt(E,1,tm);
  const tang=Math.atan2(pb[1]-pa[1],pb[0]-pa[0]);const bay=Math.hypot(pb[0]-pa[0],pb[1]-pa[1]);
  const Fb=new THREE.Matrix4().multiplyMatrices(F,new THREE.Matrix4().compose(V.set(pm[0],0,pm[1]),Q4.setFromAxisAngle(new THREE.Vector3(0,1,0),-tang),S3.set(1,1,1)));
  const pw=2.5,ow=bay-pw,dep=2.4;/* local x along the facade, local z: positive outward */
  const outN=-1;/* the outward normal of a counter clockwise ellipse is to the right of the tangent: local -z */
  for(const [ya,yb,oh,ord] of ST){
   box(Fb,"travertine",-bay/2+pw/4,ya,outN*-dep/2,pw/2,yb-ya,dep);box(Fb,"travertine",bay/2-pw/4,ya,outN*-dep/2,pw/2,yb-ya,dep);
   box(Fb,"travertine",0,ya+oh,outN*-dep/2,ow,yb-ya-oh,dep);
   const arc=new THREE.TorusGeometry(ow/2-.15,.32,4,12,Math.PI);M4.makeTranslation(0,ya+oh-ow/2+.15,outN*.15);put(arc,"travertine",new THREE.Matrix4().multiplyMatrices(Fb,M4));
   /* engaged half column on the pier, entablature band and cornice */
   const cr=.55;for(const sx of[-1,1]){box(Fb,"travertine",sx*bay/2,ya+.4,outN*.3,cr*1.6,yb-ya-1.6,cr*.9);box(Fb,"travertine",sx*bay/2,yb-1.6,outN*.35,cr*2.3,.5,cr*1.1)}
   box(Fb,"travertine",0,yb-1.1,outN*.25,bay+.02,.7,.7);box(Fb,"travertine",0,yb-.4,outN*.4,bay+.02,.4,1);
   if(ya>0){box(Fb,"travertine",0,ya,outN*.1,ow,1.05,.5)}/* parapet in the upper arches */}
  /* attic: wall, pilasters, a window every other bay, brackets for the velarium masts */
  box(Fb,"travertine",0,33.95,outN*-dep/2,bay+.02,14.05,dep);box(Fb,"travertine",bay/2,34.5,outN*.25,1.1,12.4,.5);
  if(i%2===0)box(Fb,"dark",0,39.5,outN*.02,1.4,2.2,.1);for(const sx of[-.3,.3])box(Fb,"travertine",sx*bay,44.2,outN*.3,.45,.6,.6);
  box(Fb,"travertine",0,47.2,outN*.35,bay+.02,.8,1.1);
  /* velarium mast every bay */
  box(Fb,"wood",0,40,outN*.55,.32,12,.32)}
 /* corridor ceilings at each storey and the back of the arcades */
 for(const y of[10.5,22.35,33.95])ringFlat(F,"seat",E,S1,.975,y,0,TAU,BAYS*2);
 ringWall(F,"seat",E,S1,TOP,48,0,TAU,BAYS*2);ringFlat(F,"seat",E,S1,.975,48,0,TAU,BAYS*2);
 /* collision and walking surfaces in elliptic coordinates */
 const a=b.ang*Math.PI/180,ca=Math.cos(a),sa_=Math.sin(a);
 const loc=(x,z)=>{const dx=x-b.cx,dz=z-b.cz;return sOf(E,dx*ca+dz*sa_,-dx*sa_+dz*ca)};
 CUST.push({cx:b.cx,cz:b.cz,R:E.ao+4,
  stand(x,z,feet,g){const [sv,th]=loc(x,z);if(sv>1)return g;let best=y0;const cand=[y0];
   if(sv>=S0&&sv<S1){if(inStair(th)&&sv>=SA)cand.push(y0+stH(sv));else cand.push(y0+seatH(sv))}
   if(sv>=0&&sv<S0)cand.push(y0+4);
   for(const t of cand)if(t<=feet+.7&&t>best)best=t;return best},
  block(x,z,feet){const [sv,th]=loc(x,z);if(sv>1.001)return false;
   if(sv>=.975){const f=((th/TAU*BAYS)%1+1)%1;const open=f>.2&&f<.8&&feet<y0+6.5;return !open}
   if(sv>=0&&sv<S0&&feet<y0+3.4&&!gate(th))return true;
   const h=sv>=S0&&sv<S1?(inStair(th)&&sv>=SA?y0+stH(sv):y0+seatH(sv)):null;
   if(h!=null&&h>feet+.7&&h<feet+1.9)return true;
   if(sv>=SA&&sv<S1&&!inStair(th)){/* the stairway side walls */for(const c of STAIR){const d=Math.atan2(Math.sin(th-c),Math.cos(th-c));if(Math.abs(d)<SW+.012&&Math.abs(d)>=SW-.002&&y0+seatH(sv)>feet+.7)return true}}
   return false}});
 INSIDE.push({id:b.id,x:b.cx,z:b.cz,y:y0,r:E.ao,amphi:1})};
/* Meta Sudans: the cone fountain west of the amphitheatre, rebuilt by the Flavians. Basin, cone and finial; size from the excavated base */
B.meta=function(b){const y0=heightAt(b.cx,b.cz);const F=frame(b.cx,b.cz,0,y0),r=b.D/2;
 const lathe=(pts,mat,seg)=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg||48);put(g,mat,F)};
 lathe([[r-.6,.3],[r-.6,.8],[r,.8],[r,-.5]],"marbleS",64);
 {const g=new THREE.CircleGeometry(r-.6,48);g.rotateX(-Math.PI/2);M4.makeTranslation(0,.3,0);put(g,"travertine",new THREE.Matrix4().multiplyMatrices(F,M4))}
 lathe([[3.2,.3],[3.2,1.4],[3.0,2.2],[1.9,b.h*.5],[1,b.h-1.2],[.45,b.h-1],[.3,b.h-.4],[0,b.h]],"brick",32);
 lathe([[3.1,2.2],[3.1,2.6],[2.6,3.2]],"marble",32);
 const wg=new THREE.CircleGeometry(r-.62,48);wg.rotateX(-Math.PI/2);wg.translate(b.cx,y0+.62,b.cz);
 const wm=new THREE.Mesh(wg,new THREE.MeshStandardMaterial({color:0x4f7f8a,roughness:.08,metalness:.1,transparent:true,opacity:.78}));scene.add(wm)};
/* Ludus Magnus: the gladiators' school by the amphitheatre. A ring of rooms round a court, an oval training arena with a few rows of seats,
   gates on the long axis. Plan after the excavated north half (OSM) mirrored; heights estimated */
/* flatten the terrain under a rectangle (plus a margin) to height y, blending back to the hill over 'blend' metres */
function levelRect(b,L,W,y,margin,blend){const a=b.ang*Math.PI/180,c=Math.cos(a),sn=Math.sin(a);for(let j=0;j<T.nz;j++)for(let i=0;i<T.nx;i++){const x=T.x0+i*T.step,z=T.z0+j*T.step,dx=x-b.cx,dz=z-b.cz;
  const u=Math.abs(dx*c+dz*sn)-L/2-margin,v=Math.abs(-dx*sn+dz*c)-W/2-margin,d=Math.max(u,v);if(d>blend)continue;const k=Math.max(0,d)/blend,o=j*T.nx+i;T.h[o]=Math.round(y*10*(1-k)+T.h[o]*k)}}
B.ludus=function(b){const [lo,hi]=groundUnder(b,b.L,b.W);const y0=Math.round((lo+hi)*5)/10;levelRect(b,b.L,b.W,y0,3,12);const F=frame(b.cx,b.cz,b.ang,y0),L=b.L,W=b.W,h=b.h,d=b.d||6,gw=5,TAU=Math.PI*2;
 box(F,"tufa",0,-(hi-lo)-1,0,L,hi-lo+1.05,W);
 for(const sz of[-1,1])box(F,"brick",0,0,sz*(W/2-d/2),L,h,d);
 const gl=(W-2*d-gw)/2;for(const sx of[-1,1])for(const t of[-1,1])box(F,"brick",sx*(L/2-d/2),0,t*(gw/2+gl/2),d,h,gl);
 for(const sx of[-1,1]){box(F,"brick",sx*(L/2-d/2),5.5,0,d,h-5.5,gw);box(F,"travertine",sx*(L/2-d/2),0,0,d,.05,gw)}
 box(F,"tile",0,h,0,L,.4,W);box(F,"travertine",0,0,0,L-2*d,.05,W-2*d);
 const E={ai:b.arena[0]/2,ci:b.arena[1]/2,ao:b.arena[0]/2+b.cavea,co:b.arena[1]/2+b.cavea};
 {const g=new THREE.CircleGeometry(1,48);g.rotateX(-Math.PI/2);M4.compose(V.set(0,.07,0),Q4.identity(),S3.set(E.ai,1,E.ci));put(g,"sand",new THREE.Matrix4().multiplyMatrices(F,M4))}
 const ROWS=5,POD=1.2,RISE=.45,GA=.09,ranges=[[GA,Math.PI-GA],[Math.PI+GA,TAU-GA]];
 for(const [t0,t1] of ranges){const n=40;
  for(let k=0;k<ROWS;k++){const top=POD+RISE*k,s0=k/ROWS,s1=(k+1)/ROWS;ringFlat(F,"seat",E,s0,s1,top,t0,t1,n);ringWall(F,"seat",E,s0,k?top-RISE:0,top,t0,t1,n)}
  ringWall(F,"seat",E,1,0,POD+RISE*(ROWS-1),t0,t1,n);
  for(const th of[t0,t1]){const pos=[];for(let k=0;k<ROWS;k++){const top=POD+RISE*k,a=ringPt(E,k/ROWS,th),c=ringPt(E,(k+1)/ROWS,th);
    pos.push(a[0],0,a[1],c[0],0,c[1],c[0],top,c[1],a[0],0,a[1],c[0],top,c[1],a[0],top,a[1])}flush(F,"seat",pos)}}
 const iL=L-2*d-2,iW=W-2*d-2,nc=Math.floor(iL/4);for(let i=0;i<=nc;i++)for(const sz of[-1,1])column(F,-iL/2+i*iL/nc,0,sz*iW/2,4.5,"tus")};
/* shared pieces for the bath buildings: matrices, curved walls as runs of short blocks, half discs */
const tRY=a=>new THREE.Matrix4().makeRotationY(a),tT=(x,y,z)=>new THREE.Matrix4().makeTranslation(x,y,z),tMul=(...m)=>m.reduce((a,c)=>new THREE.Matrix4().multiplyMatrices(a,c));
/* points at (cx + R sin a, cz + R cos a), a from a0 to a1 in degrees */
function arcRun(Fr,mat,cx,cz,R,a0,a1,y,h,t,n){const d=(a1-a0)/n*Math.PI/180;for(let i=0;i<n;i++){const a=(a0*Math.PI/180)+(i+.5)*d;
 box(tMul(Fr,tT(cx+R*Math.sin(a),0,cz+R*Math.cos(a)),tRY(a)),mat,0,y,0,2*R*Math.sin(Math.abs(d)/2)+.25,h,t)}}
function halfDisc(Fr,mat,cx,cz,R,a0,y){const g=new THREE.CircleGeometry(R,24,a0*Math.PI/180,Math.PI);g.rotateX(-Math.PI/2);put(g,mat,tMul(Fr,tT(cx,y,cz)))}
/* the Baths of Trajan on the Oppian (dedicated AD 109, architect Apollodorus of Damascus), the first of the great imperial baths.
   Records: the plan in Platner and Ashby 1929 after the 16th century drawings (Palladio), the surviving exedrae and walls in the
   Colle Oppio park (OSM ruins), the Sette Sale cistern to the north east. Layout after the plan: a walled precinct with side exedrae,
   the bath block set toward the north east street front, natatio, frigidarium, tepidarium and caldarium on one axis turned to the
   south west for the afternoon sun, two palaestrae with domed rooms, the hemicycle of seats on the south west side.
   Sizes are rounded from the plan, heights and roofs are reconstructions. */
B.thermaeTr=function(b){const L=b.L,W=b.W,TAU=Math.PI*2;const [lo,hi]=groundUnder(b,L,W);const y0=Math.round((hi-(hi-lo)*.35)*10)/10;
 levelRect(b,L,W,y0,1,22);const F=frame(b.cx,b.cz,b.ang,y0);const hu=L/2,hv=W/2;
 const RY=tRY,T=tT,mul=tMul,arc=arcRun,half=halfDisc;
 const dome=(Fr,cx,cz,R,y,door)=>{arc(Fr,"brick",cx,cz,R,door+20,door+340,.4,y-.4,1.2,20);
  const d=new THREE.SphereGeometry(R+.6,28,8,0,TAU,0,Math.PI/2);d.scale(1,.55,1);put(d,"tile",mul(Fr,T(cx,y,cz)));
  const di=new THREE.SphereGeometry(R-.5,28,8,0,TAU,0,Math.PI/2);di.scale(-1,.5,1);put(di,"plaster",mul(Fr,T(cx,y,cz)))};
 /* ---- the precinct wall, 12 m, with the gate on the street front (north east, local -z) ---- */
 const EH=12;room(F,"brick",0,0,L,W,0,EH,1.8,[{s:"z-",o:0,w:12,h:9},{s:"z-",o:-80,w:6,h:6},{s:"z-",o:80,w:6,h:6},{s:"z+",o:-100,w:6,h:6},{s:"z+",o:100,w:6,h:6}],y0);
 box(F,"marbleS",0,EH,-hv,L+.6,.6,2.4);box(F,"marbleS",0,EH,hv,L+.6,.6,2.4);box(F,"marbleS",-hu,EH,0,2.4,.6,W);box(F,"marbleS",hu,EH,0,2.4,.6,W);
 /* gate porch: four columns and a pediment */
 for(const x of[-7.5,-2.5,2.5,7.5])column(F,x,0,-hv-4,10,"cor");box(F,"marble",0,10,-hv-4,18,1.2,3);gable(F,"tile",0,11.2,-hv-3,18.6,7,2.4,"marble");box(F,"travertine",0,-.4,-hv-4,20,.45,7);
 /* side exedrae bulging out of the short sides, colonnade across the mouth */
 for(const s of[-1,1]){const cx=s*hu,cz=40,R=28;arc(F,"brick",cx,cz,R,s>0?2:182,s>0?178:358,0,14,1.6,22);half(F,"tile",cx,cz,R+.8,s>0?-90:90,14);
  box(F,"marbleS",cx,13.4,cz,2,.6,2*R);for(let i=0;i<=10;i++)column(F,cx-s*.6,0,cz-R+2+i*(2*R-4)/10,10,"cor");box(F,"marble",cx-s*.6,10,cz,1.6,1,2*R-2)}
 /* two smaller exedrae on the street front near the corners */
 for(const s of[-1,1]){const cx=s*(hu-40),cz=-hv,R=15;arc(F,"brick",cx,cz,R,92,268,0,12,1.4,14);half(F,"tile",cx,cz,R+.7,180,12)}
 /* the hemicycle of seats on the south west side, facing the gardens */
 {const cz=hv-2,R=46,N=9;for(let k=0;k<N;k++){const r=R-k*.85,top=(N-k)*.45;arc(F,"travertine",0,cz,r,92,268,0,top,.9,40)}
  arc(F,"brick",0,cz,R+.9,90,270,0,9,1.2,40)}
 /* gravel walks in the gardens */
 box(F,"travertine",0,0,40,L-70,.06,6);for(const x of[-120,120])box(F,"travertine",x,0,10,6,.06,W-40);
 /* ---- the bath block ---- */
 const BZ=-hv+14+65,FB=mul(F,T(0,0,BZ)),BL=250,BW=130,BY=.4;
 /* floor plinth, cut round the natatio pool */
 const px=30,pz0=-57,pz1=-35;
 box(FB,"travertine",0,-1,(-BW/2+pz0)/2,BL,1+BY,pz0+BW/2);box(FB,"travertine",0,-1,(pz1+BW/2)/2,BL,1+BY,BW/2-pz1);for(const s of[-1,1])box(FB,"travertine",s*(px+BL/2)/2,-1,(pz0+pz1)/2,BL/2-px,1+BY,pz1-pz0);
 box(FB,"marbleS",0,-1.6,(pz0+pz1)/2,2*px,.8,pz1-pz0);/* pool floor 0.8 m under the plinth */
 for(const s of[-1,1])for(let k=0;k<2;k++)box(FB,"marbleS",s*(px-1-k*.8),-1.6,(pz0+pz1)/2,.8+(1-k)*0,.8+(k+1)*.4,pz1-pz0);
 {const wg=new THREE.PlaneGeometry(2*px,pz1-pz0);wg.rotateX(-Math.PI/2);const wp=new THREE.Vector3(0,BY-.25,(pz0+pz1)/2).applyMatrix4(FB);
  const wm=new THREE.Mesh(wg,new THREE.MeshStandardMaterial({color:0x4f7f8a,roughness:.08,metalness:.1,transparent:true,opacity:.78}));wm.position.copy(wp);wm.rotation.y=-b.ang*Math.PI/180;scene.add(wm)}
 /* outer walls of the block, 18 m */
 room(FB,"brick",0,0,BL,BW,BY,18,1.8,[{s:"z-",o:0,w:10,h:10},{s:"z-",o:-80,w:6,h:7},{s:"z-",o:80,w:6,h:7},{s:"z+",o:-80,w:6,h:7},{s:"z+",o:80,w:6,h:7},{s:"x-",o:-5,w:6,h:7},{s:"x+",o:-5,w:6,h:7}],y0);
 box(FB,"marbleS",0,18+BY,-BW/2,BL+.4,.5,2.2);box(FB,"marbleS",0,18+BY,BW/2,BL+.4,.5,2.2);
 const hall=(cx,cz,l,w,h,doors,mat)=>{room(FB,mat||"brick",cx,cz,l,w,BY,h,1.4,doors||[],y0);box(FB,"tile",cx,BY+h,cz,l+.6,.5,w+.6)};
 const win=(cx,cz,l,h,y,face)=>{for(const s of face)box(FB,"dark",cx,BY+y,cz+s,l,h,.15)};
 /* natatio screen: columns in two storeys on the frigidarium side of the pool */
 for(let st=0;st<2;st++){for(let i=0;i<=12;i++)column(FB,-30+i*5,BY+st*8,-31.5,7,"cor");box(FB,"marbleS",0,BY+st*8+7,-31.5,62,1,1.6)}
 /* frigidarium: 60 by 26 m, three vaulted bays on eight columns, clerestory half round windows */
 {const fh=30,fz=-14;hall(0,fz,60,26,fh,[{s:"z-",o:0,w:10,h:12},{s:"z+",o:0,w:6,h:8},{s:"x-",o:0,w:6,h:9},{s:"x+",o:0,w:6,h:9}],"brick");
  gable(FB,"tile",0,BY+fh+.5,fz,61,27,5,"brick");for(const x of[-20,0,20])win(x,fz,12,6,fh-9,[-13.75,13.75]);
  for(const x of[-10,10,-28.5,28.5])for(const s of[-1,1])column(FB,x,BY,fz+s*11,16,"cor");
  box(FB,"sectile",0,BY,fz,57,.04,23)}
 /* tepidarium and the caldarium with its big apse to the south west */
 hall(0,6,20,14,18,[{s:"z-",o:0,w:6,h:8},{s:"z+",o:0,w:6,h:8}]);
 {const cz=24;hall(0,cz,46,22,26,[{s:"z-",o:0,w:6,h:8}]);win(0,cz,30,8,12,[11.1]);
  arc(FB,"brick",0,cz+11,13,-88,88,BY,26,1.6,16);half(FB,"tile",0,cz+11,13.8,-90,BY+26);arc(FB,"dark",0,cz+11,13.9,-70,70,BY+10,9,.2,12);
  for(const [x,z] of[[-6,cz+14],[6,cz+14],[0,cz+18]])box(FB,"marbleS",x,BY,z,4,.5,3)}
 /* heated halls beside the caldarium, windows to the gardens */
 for(const s of[-1,1]){hall(s*36,26,26,20,20,[{s:s>0?"x-":"x+",o:0,w:4,h:6}]);win(s*36,26,18,7,8,[10.1]);hall(s*60,24,20,24,18,[{s:"z-",o:0,w:4,h:6}])}
 /* changing rooms between frigidarium and palaestrae */
 for(const s of[-1,1])hall(s*39,-14,16,26,18,[{s:"x-",o:0,w:4,h:6},{s:"x+",o:0,w:4,h:6}]);
 /* domed rooms at the corners of the natatio */
 for(const s of[-1,1])dome(FB,s*44,-44,8,12,s>0?270:90);
 /* the two palaestrae: open courts with porticoes */
 for(const s of[-1,1]){const cx=s*84,cz=-16,l=48,w=50,sp=4.4;
  for(let i=0;i<=Math.round(l/sp);i++)for(const z of[-w/2,w/2])column(FB,cx-l/2+i*l/Math.round(l/sp),BY,cz+z,7,"cor");
  for(let i=1;i<Math.round(w/sp);i++)for(const x of[-l/2,l/2])column(FB,cx+x,BY,cz-w/2+i*w/Math.round(w/sp),7,"cor");
  for(const z of[-w/2-3,w/2+3])box(FB,"tile",cx,BY+7.6,cz+z,l+12,.4,6.4);for(const x of[-l/2-3,l/2+3])box(FB,"tile",cx+x,BY+7.6,cz,6.4,.4,w);
  box(FB,"sand",cx,BY,cz,l-1,.03,w-1)}
 /* the end wings: halls of small rooms toward the side gardens */
 for(const s of[-1,1]){hall(s*118,-36,12,50,14,[{s:s>0?"x-":"x+",o:0,w:4,h:6}]);hall(s*118,30,12,56,14,[{s:s>0?"x-":"x+",o:0,w:4,h:6}])}
};
/* the Baths of Titus (AD 80) on the Oppian slope above the Colosseum valley, built in haste for the opening of the amphitheatre.
   Records: the plan in Platner and Ashby 1929 after Palladio's drawing, the front about 18 m above the Colosseum square with the great
   stair down to it. Layout after the plan: a podium terrace, the colonnaded front to the south, the bath rooms on the middle axis
   (natatio at the back, frigidarium, tepidarium, caldarium with its apse toward the sun), a palaestra on each side.
   Size rounded from the records, heights and roofs are reconstructions. */
B.thermaeTi=function(b){const L=b.L,W=b.W;const [lo]=groundUnder(b,L,W);const y0=Math.round((heightAt(...rot(b,0,W/2+30))+18)*10)/10;/* 18 m above the square in front */
 levelRect(b,L,W,y0,0,6);const F=frame(b.cx,b.cz,b.ang,y0);const hu=L/2,hv=W/2,BY=.4;
 /* the podium: brick faced concrete down to the slope, a cornice at the top */
 box(F,"brick",0,lo-y0-1,0,L,y0-lo+1+BY,W);box(F,"marbleS",0,BY-.5,0,L+.8,.5,W+.8);
 /* the stair down to the Colosseum square, between two brick cheeks */
 {let yb=heightAt(...rot(b,0,hv+26));for(let k=0;k<3;k++)yb=heightAt(...rot(b,0,hv+Math.ceil((y0+BY-yb)/.3)*.4+.5));
  const run=Math.ceil((y0+BY-yb)/.3)*.4;let gl=yb;for(let t=0;t<=run;t+=2)for(const u of[-13,0,13])gl=Math.min(gl,heightAt(...rot(b,u,hv+t)));
  box(F,"brick",0,gl-y0-1,hv+run/2,22,yb-gl+1,run);stairs(F,b,"v",hv,1,0,22,yb,y0+BY,y0,"travertine");
  for(const s of[-1,1])box(F,"brick",s*12,gl-y0-1,hv+run/2,2,y0+BY-gl+2,run)}
 const hall=(cx,cz,l,w,h,doors,mat)=>{room(F,mat||"brick",cx,cz,l,w,BY,h,1.4,doors||[],y0);box(F,"tile",cx,BY+h,cz,l+.6,.5,w+.6)};
 const win=(cx,cz,l,h,y,zs)=>{for(const z of zs)box(F,"dark",cx,BY+y,z,l,h,.15)};
 /* outer wall with the doors behind the portico */
 room(F,"brick",0,-6,L,W-12,BY,14,1.6,[{s:"z+",o:0,w:8,h:9},{s:"z+",o:-40,w:5,h:6},{s:"z+",o:40,w:5,h:6},{s:"z-",o:0,w:6,h:7}],y0);
 box(F,"marbleS",0,BY+14,-6,L+.4,.5,W-11.4);
 /* the front portico: a long colonnade facing the Colosseum */
 {const n=22;for(let i=0;i<=n;i++)column(F,-hu+3+i*(L-6)/n,BY,hv-1.5,9,"cor");box(F,"marble",0,BY+9,hv-1.5,L-4,1,1.6);box(F,"tile",0,BY+10,hv-4,L-2,.45,8)}
 /* the middle axis */
 {const nz=-hv+18;/* natatio, open to the sky, at the back */
  box(F,"marbleS",0,BY,nz,40,.5,.4);box(F,"marbleS",0,BY,nz+14,40,.5,.4);for(const s of[-1,1])box(F,"marbleS",s*20,BY,nz+7,.4,.5,14);
  const wg=new THREE.PlaneGeometry(39,13.4);wg.rotateX(-Math.PI/2);const wp=new THREE.Vector3(0,BY+.35,nz+7).applyMatrix4(F);
  const wm=new THREE.Mesh(wg,new THREE.MeshStandardMaterial({color:0x4f7f8a,roughness:.08,metalness:.1,transparent:true,opacity:.78}));wm.position.copy(wp);wm.rotation.y=-b.ang*Math.PI/180;scene.add(wm);
  for(let i=0;i<=8;i++)column(F,-16+i*4,BY,nz+16.5,7,"cor")}
 {const fz=-14;hall(0,fz,36,18,22,[{s:"z-",o:0,w:8,h:10},{s:"z+",o:0,w:6,h:8},{s:"x-",o:0,w:5,h:7},{s:"x+",o:0,w:5,h:7}]);gable(F,"tile",0,BY+22.5,fz,37,19,4,"brick");
  for(const x of[-9,9])win(x,fz,9,5,15,[fz-9.05,fz+9.05]);for(const x of[-9,9])for(const s of[-1,1])column(F,x,BY,fz+s*7,13,"cor");box(F,"sectile",0,BY,fz,33,.04,15)}
 hall(0,4,16,14,16,[{s:"z-",o:0,w:6,h:8},{s:"z+",o:0,w:6,h:8}]);
 {const cz=20;hall(0,cz,30,18,20,[{s:"z-",o:0,w:6,h:8}]);win(0,cz,20,7,9,[cz+9.1]);
  arcRun(F,"brick",0,cz+9,10,-88,88,BY,20,1.4,14);halfDisc(F,"tile",0,cz+9,10.7,-90,BY+20);arcRun(F,"dark",0,cz+9,10.8,-65,65,BY+8,8,.2,10);
  for(const x of[-5,5])box(F,"marbleS",x,BY,cz+13,4,.5,3)}
 /* the two palaestrae with porticoes, and the heated rooms in front of them */
 for(const s of[-1,1]){const cx=s*38,cz=-16,l=30,w=36,sp=4;
  for(let i=0;i<=Math.round(l/sp);i++)for(const z of[-w/2,w/2])column(F,cx-l/2+i*l/Math.round(l/sp),BY,cz+z,7,"cor");
  for(let i=1;i<Math.round(w/sp);i++)for(const x of[-l/2,l/2])column(F,cx+x,BY,cz-w/2+i*w/Math.round(w/sp),7,"cor");
  for(const z of[-w/2-2.5,w/2+2.5])box(F,"tile",cx,BY+7.6,cz+z,l+10,.4,5.4);for(const x of[-l/2-2.5,l/2+2.5])box(F,"tile",cx+x,BY+7.6,cz,5.4,.4,w);
  box(F,"sand",cx,BY,cz,l-1,.03,w-1);
  hall(s*36,26,26,16,15,[{s:"z+",o:0,w:4,h:6},{s:s>0?"x-":"x+",o:0,w:4,h:6}]);win(s*36,26,16,6,6,[26+8.05])}
};
/* Temple of the Deified Claudius on the Caelian: a garden terrace about 180 x 200 m held up by arcaded substructures,
   a nymphaeum of niches on the east face, porticoes round three sides, the temple in the middle facing west to the Palatine */
B.claudium=function(b){const L=b.L,W=b.W;const [lo,hi]=groundUnder(b,L,W);const y0=Math.round((hi-2)*10)/10;
 /* cut the hill down inside the terrace only; outside, the ground keeps its own slope up to the foot of the substructures */
 {const a=b.ang*Math.PI/180,c=Math.cos(a),sn=Math.sin(a);for(let j=0;j<T.nz;j++)for(let i=0;i<T.nx;i++){const dx=T.x0+i*T.step-b.cx,dz=T.z0+j*T.step-b.cz;
  if(Math.abs(dx*c+dz*sn)<=L/2&&Math.abs(-dx*sn+dz*c)<=W/2){const o=j*T.nx+i;T.h[o]=Math.min(T.h[o],Math.round(y0*10))}}}
 const F=frame(b.cx,b.cz,b.ang,y0);const hu=L/2,hv=W/2,BY=.4;
 box(F,"brick",0,lo-y0-1,0,L,y0-lo+1+BY,W);box(F,"travertine",0,BY-.6,0,L+1,.6,W+1);
 /* the faces: two storeys of rusticated travertine arches on the west, brick arcades north and south, the nymphaeum east */
 const face=(ax,e,len,mat,bay,ow)=>{const n=Math.floor(len/bay);for(let i=0;i<n;i++){const t=-len/2+bay*(i+.5);
   for(let k=0;k<2;k++){const yb=-6-k*8.5;const gy=heightAt(...rot(b,ax==="u"?e:t,ax==="u"?t:e))-y0;if(yb<gy+1)continue;const h=Math.min(6,yb+6-gy-.4);
    if(ax==="u")box(F,"dark",e,yb+6-h,t,.3,h,ow);else box(F,"dark",t,yb+6-h,e,ow,h,.3)}
   if(ax==="u")box(F,mat,e,-1.6,t,.5,.5,bay-ow);else box(F,mat,t,-1.6,e,bay-ow,.5,.5)}};
 for(const e of[-1,1])face("u",e*(hu+.05)*(e<0?1:1),W,e<0?"travertine":"brick",e<0?6.5:7,e<0?3.6:4.2);
 for(const e of[-1,1])face("v",e*(hv+.05),L,"brick",7,4.2);
 {const n=9,sp=W/n;for(let i=0;i<n;i++){const v=-hv+sp*(i+.5),round=i%2===0;const gy=heightAt(...rot(b,hu+1,v))-y0;const top=-2;if(top-gy<4)continue;const h=Math.min(9,top-gy-.5);
   box(F,"dark",hu+.2,top-h,v,.3,h,round?7:9);if(!round)for(const s of[-1,1])column(F,hu+1.2,top-h,v+s*5.2,h,"cor");else box(F,"marbleS",hu+.6,top-h,v,1,.6,8)}}
 /* the west stair up from the Clivus Scauri, on the temple axis */
 {let yb=heightAt(...rot(b,-hu-26,0));for(let k=0;k<3;k++)yb=heightAt(...rot(b,-hu-Math.ceil((y0+BY-yb)/.3)*.4-.5,0));
  const run=Math.ceil((y0+BY-yb)/.3)*.4;let gl=yb;for(let t=0;t<=run;t+=2)for(const v of[-13,0,13])gl=Math.min(gl,heightAt(...rot(b,-hu-t,v)));
  box(F,"brick",-hu-run/2,gl-y0-1,0,run,yb-gl+1,24);stairs(F,b,"u",-hu,-1,0,24,yb,y0+BY,y0,"travertine");
  for(const s of[-1,1])box(F,"travertine",-hu-run/2,gl-y0-1,s*13,run,y0+BY-gl+2,2)}
 /* a second stair on the north, toward the Colosseum valley */
 {const u0=-45;let yb=heightAt(...rot(b,u0,-hv-20));for(let k=0;k<3;k++)yb=heightAt(...rot(b,u0,-hv-Math.ceil((y0+BY-yb)/.3)*.4-.5));
  const run=Math.ceil((y0+BY-yb)/.3)*.4;let gl=yb;for(let t=0;t<=run;t+=2)for(const u of[u0-7,u0,u0+7])gl=Math.min(gl,heightAt(...rot(b,u,-hv-t)));
  box(F,"brick",u0,gl-y0-1,-hv-run/2,14,yb-gl+1,run);stairs(F,b,"v",-hv,-1,u0,14,yb,y0+BY,y0,"travertine");
  for(const s of[-1,1])box(F,"brick",u0+s*8,gl-y0-1,-hv-run/2,2,y0+BY-gl+2,run)}
 /* porticoes on north, east and south: a back wall on the edge, a row of columns, a lean-to tile roof */
 const PH=8,PD=8;
 const portico=(ax,e,len,gaps)=>{const n=Math.round(len/4.5);for(let i=0;i<=n;i++){const t=-len/2+i*len/n;if(gaps.some(g=>Math.abs(t-g[0])<g[1]))continue;
   if(ax==="v")column(F,t,BY,e-Math.sign(e)*PD,PH,"cor");else column(F,e-Math.sign(e)*PD,BY,t,PH,"cor")}
  const segs=[];let a=-len/2;for(const g of gaps.slice().sort((p,q)=>p[0]-q[0])){segs.push([a,g[0]-g[1]]);a=g[0]+g[1]}segs.push([a,len/2]);
  for(const [s0,s1] of segs){const l=s1-s0,m=(s0+s1)/2;if(l<.5)continue;if(ax==="v")box(F,"plaster",m,BY,e-Math.sign(e)*.6,l,PH+1.2,1.2);else box(F,"plaster",e-Math.sign(e)*.6,BY,m,1.2,PH+1.2,l)}
  if(ax==="v"){box(F,"marble",0,BY+PH,e-Math.sign(e)*PD,len,.9,1.4);box(F,"tile",0,BY+PH+.9,e-Math.sign(e)*PD/2,len,.4,PD+1.4)}
  else{box(F,"marble",e-Math.sign(e)*PD,BY+PH,0,1.4,.9,len);box(F,"tile",e-Math.sign(e)*PD/2,BY+PH+.9,0,PD+1.4,.4,len)}};
 portico("v",-hv,L,[[-45,7.5]]);portico("v",hv,L,[]);portico("u",hu,W-2*PD-2,[]);
 /* the temple, its front to the west */
 const tm=b.temple;const tc=rot(b,tm.u,0);B.temple(Object.assign({},tm,{id:b.id+"_aedes",cx:tc[0],cz:tc[1],ang:b.ang,front:-1,base:y0+BY}));
 /* paved walk from the west stair to the temple steps, gravel paths and clipped hedge beds in the garden */
 box(F,"travertine",(-hu+tm.u-tm.L/2)/2-4,BY,0,tm.u-tm.L/2+hu-4,.05,14);
 /* the whole top is gravel, with lawn beds edged by clipped box hedges, as in the garden terraces of the Forma Urbis */
 box(F,MAT.path?"path":"sand",0,BY,0,L-2,.04,W-2);
 const bed=(u,v,l,w)=>{box(F,"lawn",u,BY,v,l,.08,w);for(const s of[-1,1]){box(F,"hedge",u,BY,v+s*(w/2-.4),l,1,.8);box(F,"hedge",u+s*(l/2-.4),BY,v,.8,1,w-1.6)}};
 for(const u of[-64,-42])for(const v of[-56,-36,36,56])bed(u,v,16,14);
 for(let i=0;i<4;i++)for(const s of[-1,1])for(let j=0;j<3;j++)bed(30+i*14,s*(24+j*18),10,12);
 box(F,"travertine",50,BY,0,64,.06,8);
 const tr=[];for(let i=0;i<9;i++)for(const s of[-1,1])tr.push([-72+i*12,s*20,0]);for(let i=0;i<7;i++)for(const s of[-1,1])tr.push([24+i*10,s*12,0]);
 for(let i=0;i<5;i++)for(const s of[-1,1])tr.push([24+i*14,s*78,1]);for(const s of[-1,1])for(const v of[-46,46])tr.push([s*0+(-53),v,1]);
 const tk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.16,.26,1,6),new THREE.MeshStandardMaterial({color:0x5a4230,roughness:1}),tr.length);
 const cr=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,7),new THREE.MeshStandardMaterial({color:0x31502a,roughness:.95}),tr.length);
 const m=new THREE.Matrix4(),q=new THREE.Quaternion();tr.forEach(([u,v],i)=>{const p=new THREE.Vector3(u,BY,v).applyMatrix4(F);
  const k=tr[i][2];m.compose(new THREE.Vector3(p.x,p.y+(k?2.5:1.5),p.z),q,new THREE.Vector3(1,k?5:3,1));tk.setMatrixAt(i,m);
  if(k)m.compose(new THREE.Vector3(p.x,p.y+6.5,p.z),q,new THREE.Vector3(3.6,2.8,3.6));else m.compose(new THREE.Vector3(p.x,p.y+6,p.z),q,new THREE.Vector3(1.2,5.5,1.2));cr.setMatrixAt(i,m)});
 tk.castShadow=cr.castShadow=true;scene.add(tk);scene.add(cr);COLMESH.push(tk)};
/* Arch of Augustus (Parthian arch, 19 BC) between the temples of Divus Iulius and Castor: a round central bay with an attic,
   lower side passages with flat lintels framed by columns and pediments, after the foundations and the coin images */
B.archAug=function(b){const y0=heightAt(b.cx,b.cz);const F=frame(b.cx,b.cz,b.ang,y0),L=b.L,W=b.W;
 const body=(x0,x1,H,hole)=>{const sh=new THREE.Shape();sh.moveTo(x0,0);sh.lineTo(x1,0);sh.lineTo(x1,H);sh.lineTo(x0,H);sh.lineTo(x0,0);
  const p=new THREE.Path(),[cx,ow,sp,round]=hole;p.moveTo(cx-ow/2,0);p.lineTo(cx+ow/2,0);p.lineTo(cx+ow/2,sp);if(round)p.absarc(cx,sp,ow/2,0,Math.PI,false);else p.lineTo(cx-ow/2,sp);p.lineTo(cx-ow/2,0);sh.holes.push(p);
  const g=new THREE.ExtrudeGeometry(sh,{depth:W,bevelEnabled:false,curveSegments:16});g.translate(0,0,-W/2);put(g,"marble",F)};
 const cw=8.4,ch=11.2,sw=(L-cw)/2,sh=8.2,cOw=4.6,cSp=6.6,sOw=2.9,sSp=6.2;
 box(F,"travertine",0,-1.2,0,L+.8,1.4,W+.8);
 body(-cw/2,cw/2,ch,[0,cOw,cSp,true]);
 for(const s of[-1,1]){const xm=s*(cw/2+sw/2);body(Math.min(s*cw/2,s*L/2),Math.max(s*cw/2,s*L/2),sh,[xm,sOw,sSp,false]);
  /* columns either side of the side passage, entablature, pediment */
  for(const fz of[-1,1]){for(const x of[xm-sw/2+.55,xm+sw/2-.55])column(F,x,.2,fz*(W/2+.4),sh-1.4,"cor");
   box(F,"marbleS",xm,sh-1.2,fz*(W/2+.4),sw+.4,1.2,.9)}
  const Fp=tMul(F,tT(xm,0,0),tRY(Math.PI/2));gable(Fp,"marble",0,sh,0,W+1.6,sw+.4,1.5,"marble")}
 /* archivolt and keystone of the central bay, the attic for the inscription, and a cornice */
 for(const fz of[-1,1]){const t=new THREE.TorusGeometry(cOw/2+.25,.25,6,18,Math.PI);M4.compose(V.set(0,cSp,fz*(W/2+.08)),Q4.identity(),S3.set(1,1,1));put(t,"marbleS",new THREE.Matrix4().multiplyMatrices(F,M4));
  box(F,"marbleS",0,cSp+cOw/2-.2,fz*(W/2+.15),.8,1.2,.3);
  for(const x of[-cw/2+.5,cw/2-.5])column(F,x,.2,fz*(W/2+.4),ch-2.6,"cor");box(F,"marbleS",0,ch-2.4,fz*(W/2+.4),cw+.4,1.2,.9)}
 box(F,"marbleS",0,ch,0,cw+1,.6,W+1.2);box(F,"marble",0,ch+.6,0,cw,2.8,W);box(F,"dark",0,ch+1.2,-(W/2+.02),cw-1.6,1.4,.06);box(F,"dark",0,ch+1.2,W/2+.02,cw-1.6,1.4,.06);
 box(F,"marbleS",0,ch+3.4,0,cw+.6,.5,W+.6)};
/* small monuments of the Forum square */
function cyl(F,mat,x,y,z,r,h,seg){const g=new THREE.CylinderGeometry(r,r,h,seg||24);g.translate(x,y+h/2,z);put(g,mat,F)}
function parapet(F,mat,L,W,h,t,gap){/* a low wall round an L x W rectangle; gap: an opening in the z+ side */
 for(const s of[-1,1])box(F,mat,s*(L/2-t/2),0,0,t,h,W);box(F,mat,0,0,-(W/2-t/2),L,h,t);
 if(gap){const l=(L-gap)/2;for(const s of[-1,1])box(F,mat,s*(L/2-l/2),0,W/2-t/2,l,h,t)}else box(F,mat,0,0,W/2-t/2,L,h,t)}
const yForum=b=>heightAt(b.cx,b.cz)+.06;
/* Umbilicus Urbis: the navel of the city, a round brick drum faced with marble, about 4.45 m across */
B.umbilicus=function(b){const F=frame(b.cx,b.cz,b.ang||0,yForum(b)),r=b.D/2;
 cyl(F,"travertine",0,-.6,0,r+.3,.9,32);cyl(F,"marble",0,.3,0,r,.4,32);cyl(F,"brick",0,.7,0,r-.35,2.1,32);cyl(F,"marbleS",0,2.8,0,r-.2,.35,32)};
/* Milliarium Aureum: Augustus' gilded bronze column listing the distances from Rome to the cities of the empire */
B.milliarium=function(b){const F=frame(b.cx,b.cz,b.ang||0,yForum(b));
 box(F,"marble",0,-.3,0,2,.6,2);box(F,"marbleS",0,.3,0,1.6,1.3,1.6);box(F,"marble",0,1.6,0,1.8,.25,1.8);
 cyl(F,"gold",0,1.85,0,.42,2.9,20);cyl(F,"gold",0,4.75,0,.55,.35,20);box(F,"gold",0,5.1,0,1.1,.25,1.1)};
/* Lapis Niger: a square of black marble paving fenced by white slabs, over the archaic shrine of Vulcan in the Comitium */
B.lapisNiger=function(b){const F=frame(b.cx,b.cz,b.ang||0,yForum(b));
 box(F,"dark",0,-.2,0,b.L,.26,b.W);parapet(F,"marbleS",b.L+.6,b.W+.6,.9,.22,0)};
/* Lacus Curtius: a paved trapezoid with a parapet and an altar, where the chasm of the legend opened */
B.lacusCurtius=function(b){const F=frame(b.cx,b.cz,b.ang||0,yForum(b));
 box(F,"travertine",0,-.2,0,b.L,.24,b.W);parapet(F,"marble",b.L,b.W,.85,.3,3);
 cyl(F,"marbleS",0,0,-b.W/4,.8,1.1,20);cyl(F,"marble",0,1.1,-b.W/4,.95,.18,20)};
/* Lacus Iuturnae: the spring of Juturna where the Dioscuri watered their horses, a marble basin with a pedestal in the middle */
B.lacusIuturnae=function(b){const F=frame(b.cx,b.cz,b.ang||0,yForum(b)),L=b.L,W=b.W;
 box(F,"marble",0,-.4,0,L,.45,W);parapet(F,"marbleS",L,W,.9,.45,0);
 const wg=new THREE.PlaneGeometry(L-1,W-1);wg.rotateX(-Math.PI/2);const wp=new THREE.Vector3(0,.62,0).applyMatrix4(F);
 const wm=new THREE.Mesh(wg,new THREE.MeshStandardMaterial({color:0x4f7f8a,roughness:.08,metalness:.1,transparent:true,opacity:.8}));wm.position.copy(wp);wm.rotation.y=-(b.ang||0)*Math.PI/180;scene.add(wm);
 box(F,"marble",0,.05,0,1.6,1.4,1.6);box(F,"marbleS",0,1.45,0,1.9,.3,1.9)};
/* Horrea Agrippiana: Agrippa's warehouses on the Vicus Tuscus, three storeys of rooms round a court with travertine arcades
   and a small shrine of the Genius of the horrea in the middle; plan after the excavated ground floor, heights estimated */
B.horrea=function(b){const L=b.L,W=b.W;const [lo,hi]=groundUnder(b,L,W);const y0=Math.round((lo+hi)*5)/10;levelRect(b,L,W,y0,2,8);
 const F=frame(b.cx,b.cz,b.ang,y0),D=b.D||10,cL=L-2*D,cW=W-2*D,H=b.h||15,BY=.3,dw=4.4,dh=5.6;
 box(F,"travertine",0,lo-y0-1,0,L,y0-lo+1+BY,W);
 room(F,"brick",0,0,L,W,BY,H,1.2,[{s:"z+",o:0,w:dw,h:dh}],y0);
 room(F,"brick",0,0,cL,cW,BY,H,.9,[{s:"z+",o:0,w:dw,h:dh}],y0);
 /* the entrance passage from the street, vaulted, with a travertine portal */
 for(const s of[-1,1])box(F,"brick",s*(dw/2+.4),BY,cW/2+D/2,.8,dh,D-1.8);box(F,"brick",0,BY+dh,cW/2+D/2,dw+1.6,1.2,D-1.8);
 for(const s of[-1,1])box(F,"travertine",s*(dw/2+.45),BY,W/2+.1,.9,dh+.6,.5);box(F,"travertine",0,BY+dh,W/2+.1,dw+1.8,.8,.5);
 /* rooms: doors on the court, small windows on the street, all three storeys */
 const dk=(ax,e,t,y,w,h)=>{if(ax==="x")box(F,"dark",t,BY+y,e,w,h,.12);else box(F,"dark",e,BY+y,t,.12,h,w)};
 for(let x=-cL/2+3;x<=cL/2-3;x+=4.6)for(const e of[-1,1]){if(e>0&&Math.abs(x)<4)continue;dk("x",e*(cW/2+.47),x,0,2.2,3.1);for(const y of[5.4,10.2])dk("x",e*(cW/2+.47),x,y,1.4,1.8)}
 for(let z=-cW/2+3;z<=cW/2-3;z+=4.6)for(const e of[-1,1]){dk("z",e*(cL/2+.47),z,0,2.2,3.1);for(const y of[5.4,10.2])dk("z",e*(cL/2+.47),z,y,1.4,1.8)}
 for(let x=-L/2+3;x<=L/2-3;x+=4.6)for(const e of[-1,1])for(const y of[6,10.8]){if(e>0&&Math.abs(x)<4&&y<7)continue;dk("x",e*(W/2+.62),x,y,.9,1.3)}
 for(let z=-W/2+3;z<=W/2-3;z+=4.6)for(const e of[-1,1])for(const y of[6,10.8])dk("z",e*(L/2+.62),z,y,.9,1.3);
 /* string courses at the floor levels and the roofs over the wings */
 for(const y of[4.9,9.7])for(const [l,w] of[[L+.3,W+.3]])for(const e of[-1,1]){box(F,"travertine",0,BY+y,e*w/2,l,.35,.3);box(F,"travertine",e*l/2,BY+y,0,.3,.35,w)}
 for(const e of[-1,1]){box(F,"tile",0,BY+H,e*(cW/2+D/2),L+.6,.5,D+.6);box(F,"tile",e*(cL/2+D/2),BY+H,0,D+.6,.5,cW)}
 /* the court: a travertine arcade round it on piers, lean-to roofs, the shrine in the middle */
 const ar=3.2,pl=cL-2*ar,pw=cW-2*ar;
 for(const [ax,len,e] of[["x",pl,pw/2],["x",pl,-pw/2],["z",pw,pl/2],["z",pw,-pl/2]]){const n=Math.round(len/4.2);
  for(let i=0;i<=n;i++){const t=-len/2+i*len/n;if(ax==="x"&&e>0&&Math.abs(t)<2.5)continue;if(ax==="x")box(F,"travertine",t,BY,e,1,4.4,1);else box(F,"travertine",e,BY,t,1,4.4,1)}
  if(ax==="x"){box(F,"travertine",0,BY+4.4,e,len+1,.9,1.1);box(F,"tile",0,BY+5.3,e+Math.sign(e)*ar/2,len+1,.35,ar+1.2)}else{box(F,"travertine",e,BY+4.4,0,1.1,.9,len+1);box(F,"tile",e+Math.sign(e)*ar/2,BY+5.3,0,ar+1.2,.35,len-2)}}
 box(F,"travertine",0,BY,0,pl-1,.04,pw-1);
 box(F,"marble",0,BY,0,3.4,1.1,2.6);for(const x of[-1.2,1.2])for(const z of[-.8,.8])column(F,x,BY+1.1,z,2.8,"cor");box(F,"marbleS",0,BY+3.9,0,3.4,.4,2.6);
 const Fs=tMul(F,tT(0,0,0),tRY(Math.PI/2));gable(Fs,"tile",0,BY+4.3,0,3.4,3.6,.8,"marble")};
/* Arch of Dolabella and Silanus (AD 10): a plain travertine arch on the Caelian, probably a gate rebuilt in the old wall line;
   Nero carried his aqueduct over it, so it sits under one bay of the Arcus Neroniani */
B.archDol=function(b){const g=Math.min(heightAt(b.cx,b.cz),heightAt(...rot(b,-b.L/2,0)),heightAt(...rot(b,b.L/2,0)));
 const F=frame(b.cx,b.cz,b.ang,g),L=b.L,W=b.W,H=b.h,ow=b.ow,sp=H-ow/2-2.3;
 const sh=new THREE.Shape();sh.moveTo(-L/2,-1);sh.lineTo(L/2,-1);sh.lineTo(L/2,H);sh.lineTo(-L/2,H);sh.lineTo(-L/2,-1);
 const p=new THREE.Path();p.moveTo(-ow/2,-1);p.lineTo(ow/2,-1);p.lineTo(ow/2,sp);p.absarc(0,sp,ow/2,0,Math.PI,false);p.lineTo(-ow/2,-1);sh.holes.push(p);
 const geo=new THREE.ExtrudeGeometry(sh,{depth:W,bevelEnabled:false,curveSegments:16});geo.translate(0,0,-W/2);put(geo,"travertine",F);
 /* voussoirs standing proud on both faces, the impost mouldings, the cornice with the consuls' inscription below it */
 for(const fz of[-1,1]){const t=new THREE.TorusGeometry(ow/2+.45,.42,4,14,Math.PI);M4.compose(V.set(0,sp,fz*(W/2+.02)),Q4.identity(),S3.set(1,1,.5));put(t,"travertine",new THREE.Matrix4().multiplyMatrices(F,M4));
  for(const s of[-1,1])box(F,"travertine",s*(ow/2+.5),sp-.3,fz*(W/2+.08),1,.3,.16);
  box(F,"travertine",0,H-1.9,fz*(W/2+.1),L-.6,.9,.2);box(F,"dark",0,H-1.65,fz*(W/2+.21),L-2.4,.4,.03)}
 box(F,"travertine",0,H-.5,0,L+.5,.5,W+.5)};
/* Porticus Aemilia (193 BC, rebuilt 174 BC): the great warehouse behind the river harbour of the Emporium, 487 by 60 m,
   fifty parallel naves each about 8.3 m wide under barrel vaults that step up the slope in four levels, separated by
   294 piers in lines of six (Forma Urbis fragments and the opus incertum walls still standing in Testaccio).
   Line and position from the OSM outline of the remains; heights and the openings are estimated */
B.porticusAem=function(b){const L=b.L,W=b.W,N=b.n||50,P=L/N,pw=P-8.3,Ri=(P-pw)/2,Ro=P/2,S=7.5,a=b.ang*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);
 const F=frame(b.cx,b.cz,b.ang,0);const bay=W/7,vj=j=>-W/2+j*bay;
 /* four floor levels, the lowest on the river side (v = +W/2) */
 const lv=[{v0:vj(0),v1:vj(2),y:b.y0+6},{v0:vj(2),v1:vj(4),y:b.y0+4},{v0:vj(4),v1:vj(6),y:b.y0+2},{v0:vj(6),v1:vj(7),y:b.y0}];
 const fy=v=>{for(const l of lv)if(v>=l.v0-1e-6&&v<=l.v1+1e-6)return l.y;return b.y0};
 /* ground: each level cut or filled flat, blended into the slope outside */
 /* a cell takes the lower of its own level and the level 10 m towards the river, so the 10 m grid never rises through a floor */
 for(let j=0;j<T.nz;j++)for(let i=0;i<T.nx;i++){const x=T.x0+i*T.step,z=T.z0+j*T.step,dx=x-b.cx,dz=z-b.cz,u=dx*ca+dz*sa,v=-dx*sa+dz*ca;
  const du=Math.abs(u)-L/2,dv=Math.abs(v)-W/2,d=Math.max(du,dv);if(d>22)continue;const vc=Math.max(-W/2,Math.min(W/2,v)),y=Math.min(fy(vc),fy(Math.min(W/2,vc+10)))-.1,o=j*T.nx+i;
  if(d<=0)T.h[o]=Math.round(y*10);else if(d<=10)T.h[o]=v>W/2&&du<0?Math.round((y-.2)*10):Math.min(T.h[o],Math.round(y*10));else{const k=(d-10)/12;T.h[o]=Math.round(Math.min(T.h[o],y*10)*(1-k)+T.h[o]*k)}}
 const ext=(sh,depth,mat,M)=>{const g=new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:false,curveSegments:10});put(g,mat,M)};
 const Mv=(u,y,v)=>tMul(F,tT(u,y,v));
 for(const l of lv){const len=l.v1-l.v0,y=l.y;
  /* opus spicatum floor */
  box(F,"brick",0,y-1,(l.v0+l.v1)/2,L,1,len);
  /* the vaults: one half ring per nave */
  for(let n=0;n<N;n++){const uc=-L/2+P/2+n*P;const r=new THREE.Shape();r.absarc(0,0,Ro,0,Math.PI,false);r.absarc(0,0,Ri,Math.PI,0,true);
   ext(r,len,"tufa",Mv(uc,y+S,l.v0));
   /* haunches filled up to the valley between two vaults */
   if(n<N-1)box(F,"tufa",uc+P/2,y+S,(l.v0+l.v1)/2,2.2,1.9,len)}
  /* the pier lines between the naves, arched between the piers; solid walls with small windows at the two ends */
  for(let i=0;i<=N;i++){const uc=-L/2+i*P,end=i===0||i===N,t=end?pw+.4:pw;const sh=new THREE.Shape();sh.moveTo(l.v0,0);sh.lineTo(l.v1,0);sh.lineTo(l.v1,S+.3);sh.lineTo(l.v0,S+.3);sh.lineTo(l.v0,0);
   const nb=Math.round(len/bay);for(let k=0;k<nb;k++){const c0=l.v0+k*bay+pw/2+(k===0&&l.v0===-W/2?.5:0),c1=l.v0+(k+1)*bay-pw/2-(k===nb-1&&l.v1===W/2?.5:0),cm=(c0+c1)/2,hw=(c1-c0)/2;
    const h=new THREE.Path();if(end){h.moveTo(cm-.7,4.6);h.lineTo(cm+.7,4.6);h.lineTo(cm+.7,5.8);h.absarc(cm,5.8,.7,0,Math.PI,false);h.lineTo(cm-.7,4.6)}
    else{h.moveTo(c0,0);h.lineTo(c1,0);h.lineTo(c1,S-hw-.4);h.absarc(cm,S-hw-.4,hw,0,Math.PI,false);h.lineTo(c0,0)}sh.holes.push(h)}
   const g=new THREE.ExtrudeGeometry(sh,{depth:t,bevelEnabled:false,curveSegments:10});g.rotateY(-Math.PI/2);g.translate(t/2,0,0);put(g,"tufa",Mv(uc,y,0))}}
 /* the steps between levels: a lunette wall over the lower vault, a riser, and a flight of stairs in every fifth nave */
 for(let k=1;k<lv.length;k++){const hi=lv[k-1],lo=lv[k],vs=lo.v0,dy=hi.y-lo.y;
  box(F,"tufa",0,lo.y-1,vs-.4,L,dy+1,.8);
  for(let n=0;n<N;n++){const uc=-L/2+P/2+n*P;const sh=new THREE.Shape();sh.moveTo(-Ro,0);sh.lineTo(Ro,0);sh.lineTo(Ro,dy+S);sh.absarc(0,dy+S,Ro,0,Math.PI,false);sh.lineTo(-Ro,0);
   const h=new THREE.Path();h.moveTo(-Ri,0);h.lineTo(Ri,0);h.lineTo(Ri,S);h.absarc(0,S,Ri,0,Math.PI,false);h.lineTo(-Ri,0);sh.holes.push(h);
   const w=new THREE.Path();w.moveTo(-1,S+Ri+.5);w.lineTo(1,S+Ri+.5);w.lineTo(1,dy+S+Ri-.6);w.lineTo(-1,dy+S+Ri-.6);w.lineTo(-1,S+Ri+.5);if(dy+S+Ri-.6-(S+Ri+.5)>.6)sh.holes.push(w);
   ext(sh,.8,"tufa",Mv(uc,lo.y,vs-.8));
   if(n%5===2)stairs(F,b,"v",vs,1,uc,3.2,lo.y,hi.y,0,"travertine")}}
 /* end walls of the naves: on the river front a wide arched doorway into each nave, on the back a door and a window */
 for(const [e,vv,yy] of[[1,W/2,lv[3].y],[-1,-W/2,lv[0].y]])for(let n=0;n<N;n++){const uc=-L/2+P/2+n*P;const sh=new THREE.Shape();sh.moveTo(-Ro,0);sh.lineTo(Ro,0);sh.lineTo(Ro,S);sh.absarc(0,S,Ro,0,Math.PI,false);sh.lineTo(-Ro,0);
  const dw=e>0?4.2:2.6,dh=e>0?5:3.6;const h=new THREE.Path();h.moveTo(-dw/2,0);h.lineTo(dw/2,0);h.lineTo(dw/2,dh-dw/2);h.absarc(0,dh-dw/2,dw/2,0,Math.PI,false);h.lineTo(-dw/2,0);sh.holes.push(h);
  const w=new THREE.Path();w.moveTo(-1.3,S+.3);w.lineTo(1.3,S+.3);w.lineTo(1.3,S+1.6);w.absarc(0,S+1.6,1.3,0,Math.PI,false);w.lineTo(-1.3,S+.3);sh.holes.push(w);
  ext(sh,.9,"tufa",Mv(uc,yy,e>0?vv-.9:vv));
  /* travertine thresholds */
  box(F,"travertine",uc,yy-.2,vv-e*.45,dw+.6,.25,1.1)}
 b._busy=true};
/* Mausoleum of Augustus (28 BC): a drum 87 m across (300 Roman feet) of concrete faced with travertine, about 12 m high,
   under an earth mound planted with evergreen trees (Strabo 5.3.8), a second drum and the bronze statue of Augustus on
   top; the entrance on the south with the bronze pillars of the Res Gestae and two granite obelisks. Inside, a passage
   to a ring corridor round the core and the round burial chamber with its central pillar and niches (excavated plan).
   Outline from OSM; the heights above the drum, the mound profile and the statue are estimated */
B.mausAug=function(b){const y0=b.y0,R=b.D/2,F=frame(b.cx,b.cz,0,y0),dw=3.6,g=2*Math.asin((dw/2+.6)/R);
 for(let j=0;j<T.nz;j++)for(let i=0;i<T.nx;i++){const d=Math.hypot(T.x0+i*T.step-b.cx,T.z0+j*T.step-b.cz),o=j*T.nx+i;
  if(d<=R+14)T.h[o]=Math.round((y0-.1)*10);else if(d<R+40){const k=(d-R-14)/26;T.h[o]=Math.round((y0-.1)*10*(1-k)+T.h[o]*k)}}
 /* a ring sector in the ground plan (angle 0 east, -90 south), raised from y to y+h */
 const sector=(mat,r0,r1,a0,a1,y,h)=>{const sh=new THREE.Shape();sh.moveTo(r1*Math.cos(a0),r1*Math.sin(a0));sh.absarc(0,0,r1,a0,a1,false);
  if(r0>0){sh.lineTo(r0*Math.cos(a1),r0*Math.sin(a1));sh.absarc(0,0,r0,a1,a0,true)}else sh.lineTo(0,0);
  const geo=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false,curveSegments:Math.max(8,Math.round(r1*1.2))});geo.rotateX(-Math.PI/2);geo.translate(0,y,0);put(geo,mat,F)};
 const S=-Math.PI/2,N=Math.PI/2,FULL=[0,Math.PI*2];
 /* floor inside, the drum, its base, frieze and cornice */
 sector("brick",0,R-2,...FULL,-.6,.6);
 sector("travertine",R-2,R,S+g/2,S+2*Math.PI-g/2,0,12);sector("travertine",R-2,R,S-g/2,S+g/2,6.6,5.4);
 sector("travertine",R,R+1.2,...FULL,-.6,.45);sector("travertine",R,R+.6,...FULL,-.6,.9);
 sector("marble",R,R+.18,...FULL,9.3,1.5);sector("travertine",R-.3,R+.7,...FULL,11.2,.8);
 /* the mound and the upper drum, as surfaces of revolution */
 const lathe=(mat,pts)=>{for(const P of[pts,pts.slice().reverse()]){const geo=new THREE.LatheGeometry(P.map(([r,y])=>new THREE.Vector2(r,y)),72);put(geo,mat,F)}};
 const M1=[[R+.6,12],[R-.6,12.3],[R-6,15.6],[R-12,19.2],[R-18,22.4],[R-24,24.8],[17.4,25.6],[16.6,25.6]].reverse(),R2=16.6;
 lathe("lawn",M1);
 sector("travertine",R2-1.6,R2,...FULL,25,8);sector("marble",R2,R2+.14,...FULL,30.6,1.2);sector("travertine",R2-.2,R2+.5,...FULL,32.4,.7);
 const M2=[[R2+.3,33.1],[R2-2,33.6],[R2-6,35.6],[R2-10,37.3],[3,38.1],[0,38.2]].reverse();lathe("lawn",M2);
 cyl(F,"marble",0,38,0,2.8,.6,24);cyl(F,"marble",0,38.6,0,2.3,2.6,24);cyl(F,"marble",0,41.2,0,2.7,.5,24);
 {const p=new THREE.Vector3(0,41.7,0).applyMatrix4(F);INSIDE.push({id:b.id,x:p.x,z:p.z,y:p.y,r:0,statue:{x:p.x,y:p.y,z:p.z,yaw:0,scale:4.2/1.8,look:"cit",gilt:1}})}
 /* evergreen trees on the mound: cypresses in rings (the planting pattern is a guess) */
 const hM=(P,r)=>{for(let i=0;i<P.length-1;i++){const [ra,ya]=P[i],[rb,yb]=P[i+1];if((r-ra)*(r-rb)<=0)return ya+(yb-ya)*(r-ra)/(rb-ra||1)}return P[P.length-1][1]};
 const TR=window.__romeTrees||(window.__romeTrees=[]);let sd=7;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(const [r,n] of[[R-5,46],[R-12,36],[R-19,26],[R2-5,14]]){const P=r>R2?M1:M2;for(let k=0;k<n;k++){const a=(k+.5*(n%2))/n*Math.PI*2+rr()*.05;const x=Math.cos(a)*r,z=Math.sin(a)*r;
  if(r>R2&&Math.abs(Math.atan2(z,x)-N)<.12)continue;const w=new THREE.Vector3(x,hM(P,r),z).applyMatrix4(F);TR.push({x:w.x,z:w.z,y:w.y-.15,sp:"cyp",r:rr()})}}
 /* the entrance passage through the drum, the ring corridor and the core */
 const HD=6;box(F,"travertine",0,0,(R+19.7)/2,dw+2,.02,R-19.7);
 for(const s of[-1,1])box(F,"tufa",s*(dw/2+.5),0,(R-1+19.7)/2,1,HD+.6,R-1-19.7);box(F,"tufa",0,HD,(R-1+19.7)/2,dw+2,.8,R-1-19.7);
 const gc=2*Math.asin((dw/2+.2)/19.7);sector("tufa",18.5,19.7,S+gc/2,S+2*Math.PI-gc/2,0,HD+.6);sector("tufa",18.5,19.7,S-gc/2,S+gc/2,HD,.6);
 sector("tufa",14.3,19.7,...FULL,HD+.6,.6);
 const pw=2.8,gk=2*Math.asin((pw/2+.2)/15.5);sector("tufa",14.3,15.5,N+gk/2,N+2*Math.PI-gk/2,0,HD+.6);sector("tufa",14.3,15.5,N-gk/2,N+gk/2,4.4,HD+.6-4.4);
 /* passage through the core to the burial chamber, on the north */
 for(const s of[-1,1])box(F,"tufa",s*(pw/2+.4),0,-(7.2+14.3)/2,.8,HD+.6,14.3-7.2);box(F,"tufa",0,4.4,-(7.2+14.3)/2,pw+1.6,.6,14.3-7.2);
 sector("tufa",7.2,14.3,...FULL,HD+.6,.6);
 const gp=2*Math.asin((pw/2+.2)/7.2);sector("marble",6,7.2,N+gp/2,N+2*Math.PI-gp/2,0,8);sector("marble",6,7.2,N-gp/2,N+gp/2,4.4,3.6);sector("marble",0,7.2,...FULL,8,.6);
 sector("marbleS",0,6,...FULL,0,.04);cyl(F,"marble",0,0,0,1.7,8,24);
 /* three niches for the urns in the chamber wall, the travertine door frame outside */
 for(const a of[0,Math.PI,S]){const x=Math.cos(a)*5.95,z=-Math.sin(a)*5.95;const Fn=tMul(F,tT(x,0,z),tRY(Math.atan2(x,z)));box(Fn,"dark",0,1.2,0,2,2.6,.1);box(Fn,"marble",0,1.1,-.3,2.4,.12,.7)}
 for(const s of[-1,1])box(F,"travertine",s*(dw/2+.45),0,R+.25,.9,6.8,.6);box(F,"travertine",0,6.6,R+.25,dw+1.8,1,.6);
 /* the Res Gestae on two bronze pillars at the door, and the two granite obelisks of the forecourt */
 for(const s of[-1,1]){box(F,"travertine",s*4.6,-.1,R+3,1.6,.8,1.6);box(F,"bronze",s*4.6,.7,R+3,1.2,4.6,1.2);box(F,"travertine",s*4.6,5.3,R+3,1.6,.4,1.6);
  const ox=s*11,oz=R+9;box(F,"travertine",ox,-.1,oz,3.2,1.2,3.2);box(F,"marble",ox,1.1,oz,2.6,1.6,2.6);
  const sh=new THREE.CylinderGeometry(.82,1.15,14.75,4,1);sh.rotateY(Math.PI/4);sh.translate(ox,2.7+14.75/2,oz);put(sh,"granR",F);
  const tp=new THREE.ConeGeometry(.82,1.1,4);tp.rotateY(Math.PI/4);tp.translate(ox,2.7+14.75+.55,oz);put(tp,"bronze",F)}
 box(F,"travertine",0,-.6,R+8,30,.62,14);
 b._busy=true};
/* Mausoleum of Hadrian, as a building site in the last years of Hadrian (begun about AD 130, finished by Antoninus Pius in 139):
   the square base, 84 m a side, faced with marble, is done; the drum, 64 m across and planned 21 m high, is rising in
   concrete and travertine behind timber scaffolding, with a treadwheel crane, stacked blocks and an earth ramp for the
   carts. Plan sizes recorded (excavation; Procopius); position and line from OSM (the drum inside Castel Sant'Angelo,
   square to the Pons Aelius). How far the work had gone, the scaffolding, crane and ramp are estimated */
B.mausHad=function(b){const y0=b.y0,L=b.L,H=b.hBase,R=b.D/2,a=b.ang*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),F=frame(b.cx,b.cz,b.ang,y0);
 for(let j=0;j<T.nz;j++)for(let i=0;i<T.nx;i++){const dx=T.x0+i*T.step-b.cx,dz=T.z0+j*T.step-b.cz,u=dx*ca+dz*sa,v=-dx*sa+dz*ca,o=j*T.nx+i;
  const d=Math.max(Math.abs(u),Math.abs(v))-L/2;if(d>20||T.h[o]<66)continue;if(d<=6)T.h[o]=Math.round((y0-.1)*10);else{const k=(d-6)/14;T.h[o]=Math.round((y0-.1)*10*(1-k)+T.h[o]*k)}}
 const sector=(mat,r0,r1,a0,a1,y,h)=>{const sh=new THREE.Shape();sh.moveTo(r1*Math.cos(a0),r1*Math.sin(a0));sh.absarc(0,0,r1,a0,a1,false);
  if(r0>0){sh.lineTo(r0*Math.cos(a1),r0*Math.sin(a1));sh.absarc(0,0,r0,a1,a0,true)}else sh.lineTo(0,0);
  const geo=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false,curveSegments:Math.max(8,Math.round(r1*1.2*(a1-a0)/6.283))});geo.rotateX(-Math.PI/2);geo.translate(0,y,0);put(geo,mat,F)};
 /* the base: concrete core faced with marble, moulded plinth and cornice, a frieze band, the door to the spiral ramp facing the bridge */
 box(F,"travertine",0,-1,0,L,H+1,L);box(F,"marble",0,-1,0,L+1.4,1.6,L+1.4);box(F,"marble",0,.6,0,L+.8,.5,L+.8);
 box(F,"marble",0,H-2.6,0,L+.3,1.6,L+.3);box(F,"marble",0,H-.9,0,L+1.6,.9,L+1.6);
 for(const s of[-1,1])for(const t of[-1,1])box(F,"marble",s*(L/2-.2),1.1,t*(L/2-.2),2.2,H-3.7,2.2);
 for(const [nx,nz] of[[1,0],[-1,0],[0,1],[0,-1]])for(let k=-3;k<=3;k++){if(nx>0&&k===0)continue;const o=k*10.5,x=nx?nx*(L/2+.12):o,z=nz?nz*(L/2+.12):o;
  if(nx)box(F,"marble",x,1.1,z,.25,H-3.7,1.4);else box(F,"marble",x,1.1,z,1.4,H-3.7,.25)}
 box(F,"dark",L/2+.05,.6,0,.12,5.4,3.8);for(const s of[-1,1])box(F,"marble",L/2+.3,.6,s*2.35,.6,6,.9);box(F,"marble",L/2+.3,6.6,0,.6,.9,5.6);
 for(const s of[-1,1])box(F,"dark",L/2+.14,7.6,s*9,.06,2,7);
 /* the drum, built to about two thirds of its height: travertine facing, the top left ragged where the courses stop */
 const top=H,hD=b.hDone;sector("travertine",R-3,R,0,Math.PI*2,top,hD-2);
 for(let k=0;k<16;k++){const a0=k/16*Math.PI*2,a1=(k+1)/16*Math.PI*2,hh=[2,1.2,.6,0,0,.6,1.2,1.8,2,2,1.4,.6,0,.6,1.4,2][k];if(hh>0)sector("travertine",R-3,R,a0,a1,top+hD-2,hh)}
 sector("tufa",0,R-3,0,Math.PI*2,top,hD-3.2);
 for(let k=0;k<12;k++){const ang=k/12*Math.PI*2;const Fr=tMul(F,tRY(-ang));box(Fr,"tufa",(R-3)/2+3,top+hD-3.2,0,R-6,1.6,1.4)}
 sector("tufa",3.5,7.5,0,Math.PI*2,top+hD-3.2,2.4);
 /* timber scaffolding round the unfinished side of the drum: standards, ledgers and plank decks */
 const sc=[];for(let k=0;k<=22;k++){const ang=-1.1+k*.1;sc.push(ang)}
 for(const ang of sc)for(const r of[R+1,R+2.6]){const x=Math.cos(ang)*r,z=-Math.sin(ang)*r;box(F,"wood",x,top,z,.22,hD+3.2,.22)}
 for(let i=0;i<sc.length-1;i++){const am=(sc[i]+sc[i+1])/2,len=R*.1+.2;const Fr=tMul(F,tRY(am));
  for(let yy=2;yy<=hD+2;yy+=2.2){for(const r of[R+1,R+2.6])box(Fr,"wood",r,top+yy,0,.16,.16,len*(r/R));if((yy|0)%4===2)box(Fr,"wood",R+1.8,top+yy+.16,0,1.9,.08,len*1.04)}}
 /* a treadwheel crane on the base, lifting a block to the top of the drum */
 {const Fc=tMul(F,tT(-R-4.5,top,R*.5),tRY(.7));box(Fc,"wood",0,0,0,4.2,.4,4.2);const w=new THREE.TorusGeometry(2.6,.18,6,24);put(w,"wood",tMul(Fc,tT(0,3,0)));
  for(let k=0;k<6;k++){const g=new THREE.BoxGeometry(.12,5.2,.12);g.rotateZ(k*Math.PI/6);put(g,"wood",tMul(Fc,tT(0,3,0)))}
  for(const s of[-1,1]){const g=new THREE.BoxGeometry(.35,16,.35);g.rotateZ(-.42);g.rotateX(s*.12);g.translate(3.3,7.8,s*.9);put(g,"wood",Fc)}
  box(Fc,"wood",6.6,13.6,0,.1,-9.2+13.4,.1);box(Fc,"travertine",6.6,4.4,0,1.8,1,1.2)}
 /* blocks waiting on the base and on the ground, and the earth ramp the carts come up by */
 for(let k=0;k<7;k++){box(F,"travertine",-L/2+5+k*2.2,top,L/2-4,1.9,1,1.1);if(k<4)box(F,"travertine",-L/2+6+k*2.2,top+1,L/2-4,1.9,1,1.1)}
 for(let k=0;k<6;k++)box(F,"marble",L/2+8,0,-30+k*1.6,2.6,.8,1.3);for(let k=0;k<5;k++)box(F,"travertine",L/2+11,0,-28+k*2,1.8,1,1.6);
 {const sh=new THREE.Shape();sh.moveTo(L/2+18,0);sh.lineTo(-L/2+20,H);sh.lineTo(-L/2,H);sh.lineTo(-L/2,0);sh.lineTo(L/2+18,0);
  const g=new THREE.ExtrudeGeometry(sh,{depth:7,bevelEnabled:false});g.translate(0,0,-L/2-7);put(g,"sand",F);
  for(const z of[-L/2-7.1,-L/2-.05]){const e=new THREE.Shape();e.moveTo(L/2+18,0);e.lineTo(-L/2+20,H);e.lineTo(-L/2,H);e.lineTo(-L/2,H+.5);e.lineTo(-L/2+20,H+.5);e.lineTo(L/2+18,.5);e.lineTo(L/2+18,0);
   const eg=new THREE.ExtrudeGeometry(e,{depth:.15,bevelEnabled:false});eg.translate(0,0,z);put(eg,"wood",F)}}
 b._busy=true};
/* The Baths of Agrippa (Thermae Agrippae), the first great public baths of Rome (25 to 19 BC), burnt in AD 80 and restored, and
   still in use in Hadrian's day beside his new Pantheon. Records: the standing curve of the great round hall (the Arco della Ciambella,
   about 25 m across inside), the Forma Urbis fragments 37, the drawings of Palladio and Peruzzi, Huelsen 1910, and the Basilica of Neptune
   behind the Pantheon with its dolphin and trident frieze (a hall about 45 x 19 m). Positions of the round hall and of the basilica come
   from the remains; the outline of the block, the rooms around the round hall and all heights are reconstructions. */
B.thermaeAgr=function(b){const L=b.L,W=b.W,y0=b.y0,BY=.4,a=b.ang*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);
 const loc=(x,z)=>{const dx=x-b.cx,dz=z-b.cz;return [dx*ca+dz*sa,-dx*sa+dz*ca]};
 levelRect(b,L,W,y0-.05,4,10);const F=frame(b.cx,b.cz,b.ang,y0);const hu=L/2,hv=W/2;
 const [ru,rv]=loc(...b.rot);
 /* the floor of the block, and the outer wall with its doors */
 box(F,"travertine",0,-1.2,0,L,1.2+BY,W);
 room(F,"brick",0,0,L,W,BY,15,1.6,[{s:"x-",o:rv,w:6,h:8},{s:"x-",o:24,w:5,h:6},{s:"z+",o:-18,w:5,h:6},{s:"z+",o:40,w:5,h:6},{s:"x+",o:22,w:5,h:6},{s:"z-",o:-40,w:4,h:6}],y0);
 box(F,"marbleS",0,BY+15,hv-.8,L+.4,.5,1.8);box(F,"marbleS",0,BY+15,-hv+.8,L+.4,.5,1.8);box(F,"marbleS",hu-.8,BY+15,0,1.8,.5,W);box(F,"marbleS",-hu+.8,BY+15,0,1.8,.5,W);
 /* small high windows round the outside */
 for(let u=-hu+8;u<hu-4;u+=9)for(const s of[-1,1])box(F,"dark",u,BY+10,s*(hv+.02),3.2,2.6,.1);
 for(let v=-hv+8;v<hv-4;v+=9)for(const s of[-1,1])if(Math.abs(v-rv)>5)box(F,"dark",s*(hu+.02),BY+10,v,.1,2.6,3.2);
 const hall=(cx,cz,l,w,h,doors,mat)=>{room(F,mat||"brick",cx,cz,l,w,BY,h,1.4,doors||[],y0);box(F,"tile",cx,BY+h,cz,l+.6,.5,w+.6)};
 /* --- the bath suite on the axis of the round hall: open pool, cold hall, warm room, the round hall --- */
 {const nu=-41;/* the natatio, open to the sky */
  for(const s of[-1,1]){box(F,"marbleS",nu+s*10,BY,rv,.5,.4,30);box(F,"marbleS",nu,BY,rv+s*15,20,.4,.5)}
  const wg=new THREE.PlaneGeometry(19.4,29.4);wg.rotateX(-Math.PI/2);const wp=new THREE.Vector3(nu,BY+.35,rv).applyMatrix4(F);
  const wm=new THREE.Mesh(wg,new THREE.MeshStandardMaterial({color:0x3f7f93,roughness:.08,metalness:.1,transparent:true,opacity:.8}));wm.position.copy(wp);wm.rotation.y=-a;scene.add(wm);
  box(F,"marbleS",nu,BY,rv,19.4,.2,29.4);
  for(let i=0;i<=7;i++)column(F,nu+11.5,BY,rv-14+i*4,7,"cor");box(F,"marble",nu+11.5,BY+7,rv,1.4,.9,30);
  for(const s of[-1,1])box(F,"marbleS",nu-3,BY,rv+s*13,1.2,2.2,1.2)}
 {const fu=-13;/* the frigidarium, a tall hall with four granite columns */
  hall(fu,rv,26,34,22,[{s:"x-",o:0,w:8,h:10},{s:"x+",o:0,w:6,h:8},{s:"z+",o:0,w:5,h:7},{s:"z-",o:0,w:5,h:7}]);
  gable(F,"tile",fu,BY+22.5,rv,27,35,4,"brick");for(const s of[-1,1])box(F,"dark",fu,BY+15,rv+s*17.05,12,5,.15);
  for(const x of[-7,7])for(const s of[-1,1])column(F,fu+x,BY,rv+s*10,13,"cor");box(F,"sectile",fu,BY,rv,23,.04,31);
  for(const s of[-1,1]){box(F,"marbleS",fu,BY,rv+s*14.2,9,.9,3);const g=new THREE.PlaneGeometry(8.4,2.6);g.rotateX(-Math.PI/2);const p=new THREE.Vector3(fu,BY+.75,rv+s*14.2).applyMatrix4(F);
   const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x4a8aa0,roughness:.08,transparent:true,opacity:.75}));m.position.copy(p);m.rotation.y=-a;scene.add(m)}}
 hall(9,rv,14,16,14,[{s:"x-",o:0,w:6,h:8},{s:"x+",o:0,w:6,h:8}]);box(F,"sectile",9,BY,rv,11.4,.04,13.4);
 /* the round hall: a brick drum with niches, a concrete dome with an eye; the door to the warm room and one to the east rooms */
 {const Ri=12.5,Ro=15,H=18;const mid=(Ri+Ro)/2,t=Ro-Ri;
  for(const [a0,a1] of[[-76,166],[194,256]])arcRun(F,"brick",ru,rv,mid,a0,a1,BY,H,t,Math.round((a1-a0)/6));
  for(const [a0,a1] of[[-102,-76],[166,194]]){arcRun(F,"brick",ru,rv,mid,a0,a1,BY+9,H-9,t,5)}
  arcRun(F,"marbleS",ru,rv,Ri-.15,-76,256,BY,1.2,.3,54);arcRun(F,"marbleS",ru,rv,Ri+.3,-180,180,BY+H-.6,.6,1.2,60);arcRun(F,"marbleS",ru,rv,Ro+.25,-180,180,BY+H,.7,.6,60);
  for(const k of[-45,0,45,90,135,225])arcRun(F,"dark",ru,rv,Ri-.05,k-9,k+9,BY+1.5,7,.1,4);/* the big niches inside */
  for(const k of[-45,0,45,90,135,180,225])arcRun(F,"dark",ru,rv,Ro+.06,k-7,k+7,BY+11,4.5,.1,3);/* windows high on the drum */
  const prof=[];const n=14;for(let i=0;i<=n;i++){const th=i/n*Math.PI/2;const r=Math.max(2.6,Ro*Math.cos(th));prof.push([r,BY+H+Ro*.82*Math.sin(th)]);if(r<=2.6)break}
  const top=prof[prof.length-1][1];const inner=[];for(let i=n;i>=0;i--){const th=i/n*Math.PI/2;const r=Math.max(2.6,Ri*Math.cos(th));const y=BY+H+Ri*.82*Math.sin(th);if(r<=2.6&&y>top-1.2)continue;inner.push([r,y])}
  const pts=prof.concat([[2.6,top-1.4]]).concat(inner);
  const M0=tMul(F,tT(ru,0,rv));put(lathe(pts,48),"plaster",M0);put(lathe(pts.slice().reverse(),48),"plaster",M0);
  const fg=new THREE.CircleGeometry(Ri,48);fg.rotateX(-Math.PI/2);put(fg,"sectile",tMul(F,tT(ru,BY+.03,rv)));
  box(F,"marbleS",ru+3,BY,rv,5,.8,3)}
 /* heated rooms east of the round hall, opening off it */
 hall(ru,-hv+6.4,18,10,12,[{s:"z+",o:0,w:4,h:6},{s:"x-",o:0,w:4,h:6}]);
 /* --- west half: the palaestra court with porticoes, the dressing rooms behind it --- */
 {const cu=-18,cv=23,l=62,w=30,sp=4;
  for(let i=0;i<=Math.round(l/sp);i++)for(const z of[-w/2,w/2])column(F,cu-l/2+i*l/Math.round(l/sp),BY,cv+z,7,"cor");
  for(let i=1;i<Math.round(w/sp);i++)for(const x of[-l/2,l/2])column(F,cu+x,BY,cv-w/2+i*w/Math.round(w/sp),7,"cor");
  for(const z of[-w/2-2.5,w/2+2.5])box(F,"tile",cu,BY+7.6,cv+z,l+10,.4,5.4);for(const x of[-l/2-2.5,l/2+2.5])box(F,"tile",cu+x,BY+7.6,cv,5.4,.4,w);
  box(F,"sand",cu,BY,cv,l-1,.03,w-1)}
 hall(40,23,30,30,13,[{s:"x-",o:0,w:5,h:6},{s:"z-",o:0,w:4,h:6},{s:"x+",o:0,w:5,h:6}]);box(F,"sectile",40,BY,23,27,.04,27);
 for(let k=0;k<6;k++)box(F,"marbleS",28+k*4.4,BY,35.6,3.6,.6,1.6);
 /* --- the Basilica of Neptune behind the Pantheon: a long hall with columns, niches and the dolphin frieze --- */
 {const [nu,nv]=loc(...b.nept);const l=20,w=46,h=18;
  hall(nu,nv,l,w,h,[{s:"z+",o:0,w:5,h:8},{s:"z-",o:0,w:5,h:8},{s:"x+",o:0,w:7,h:10}],"brick");box(F,"travertine",nu,-1,nv,l+.4,1+BY-.02,w+.4);
  box(F,"sectile",nu,BY,nv,l-3,.04,w-3);
  for(let i=0;i<8;i++)for(const s of[-1,1])column(F,nu+s*(l/2-3),BY,nv-w/2+4+i*(w-8)/7,11,"cor");
  for(let i=0;i<5;i++)if(i!==2)box(F,"dark",nu-l/2+1.42,BY+3,nv-w/2+7+i*(w-14)/4,.1,6,3.4);
  if(!MAT.nept)MAT.nept=new THREE.MeshStandardMaterial({roughness:.5,map:canvasTex(1024,96,(x,W_,H_)=>{x.fillStyle="#e8e2d6";x.fillRect(0,0,W_,H_);
   x.fillStyle="#cfc6b6";x.fillRect(0,0,W_,8);x.fillRect(0,H_-10,W_,10);const R=rnd(31);
   for(let k=0;k<8;k++){const cx=k*128+64;x.save();x.translate(cx,H_/2);
    for(const s of[-1,1]){x.save();x.scale(s,1);x.strokeStyle="#9c9283";x.fillStyle="#d9d1c3";x.lineWidth=3;x.beginPath();x.moveTo(8,-6);x.bezierCurveTo(30,-34,62,-18,58,6);x.bezierCurveTo(54,22,30,26,16,14);x.closePath();x.fill();x.stroke();
     x.beginPath();x.moveTo(56,2);x.lineTo(64,-10);x.lineTo(62,10);x.closePath();x.stroke();x.restore()}
    x.strokeStyle="#8c8273";x.lineWidth=4;x.beginPath();x.moveTo(0,-34);x.lineTo(0,34);x.moveTo(-9,-24);x.lineTo(-9,-34);x.moveTo(9,-24);x.lineTo(9,-34);x.moveTo(-9,-24);x.lineTo(9,-24);x.stroke();x.restore();
    x.fillStyle="rgba(120,110,95,"+(.05+R()*.06)+")";x.fillRect(k*128,10,128,H_-20)}},[1,1])});
  for(const s of[-1,1]){const g=new THREE.PlaneGeometry(w-2,1.6);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*(w-2)/16);
   put(g,"nept",tMul(F,tT(nu+s*(l/2+.03),BY+h-2.2,nv),tRY(s*Math.PI/2)),true);
   const gi=new THREE.PlaneGeometry(w-4,1.4);const ui=gi.attributes.uv;for(let i=0;i<ui.count;i++)ui.setX(i,ui.getX(i)*(w-4)/16);
   put(gi,"nept",tMul(F,tT(nu+s*(l/2-1.42),BY+11.4,nv),tRY(-s*Math.PI/2)),true)}
  box(F,"marbleS",nu,BY+h-.6,nv,l+1.2,.6,w+1.2)}
 /* the street in front, toward the Pantheon */
 box(F,"travertine",-hu-6,-.95,rv,12,1,24);
};
/* The Circus Flaminius (221 BC): in Hadrian's day not a stadium but a long open square with no permanent seats (Varro, Strabo),
   used for markets, the assembly of triumphs and the Ludi Taurii, when wooden stands went up for the days of the games.
   Records: the long open area on the Forma Urbis (fragment 31 and others, Gatti 1960), the Porticus Octaviae at its east end, and the
   Tabula Siarensis on the arch for Germanicus (AD 19) 'in circo Flaminio' with his gilt statue on top. Outline rounded, the
   stands, the curbs and the place of the arch are reconstructions. */
B.circusFlam=function(b){const L=b.L,W=b.W;const [lo,hi]=groundUnder(b,L,W);const y0=b.y0||Math.round((lo+hi)*5)/10;
 levelRect(b,L,W,y0-.05,3,12);const F=frame(b.cx,b.cz,b.ang,y0);const hu=L/2,hv=W/2;
 /* the ground: beaten sand in the middle, a travertine walk round the edge, a low curb between */
 box(F,"sand",0,-.4,0,L-12,.42,W-12);
 for(const s of[-1,1]){box(F,"travertine",0,-.4,s*(hv-3),L,.42,6);box(F,"travertine",s*(hu-3),-.4,0,6,.42,W-12)}
 const gaps=[-60,0,60];
 for(const s of[-1,1]){let a=-hu+6;for(const g of gaps){box(F,"travertine",(a+g-3)/2,0,s*(hv-6),g-3-a,.28,.6);a=g+3}box(F,"travertine",(a+hu-6)/2,0,s*(hv-6),hu-6-a,.28,.6)}
 for(const s of[-1,1]){box(F,"travertine",s*(hu-6),0,-hv/2-3,.6,.28,hv-6);box(F,"travertine",s*(hu-6),0,hv/2+3,.6,.28,hv-6)}
 /* bollards along the curb */
 for(let u=-hu+10;u<hu-6;u+=8)for(const s of[-1,1])if(!gaps.some(g=>Math.abs(u-g)<4))box(F,"travertine",u,0,s*(hv-6),.5,.9,.5);
 /* wooden stands for the games along the north side: rows of plank seats on a timber frame, a back rail and awning masts */
 {const u0=b.standU||10,len=b.standL||130,rows=7,dp=.9,rs=.4,v0=hv-7.5;
  for(let k=0;k<rows;k++){const v=v0-k*dp;box(F,"wood",u0,0,v-dp/2+0*0,len,(rows-k)*rs,dp)}
  box(F,"wood",u0,rows*rs,v0+.1,len,1.1,.15);
  for(let u=u0-len/2;u<=u0+len/2+.1;u+=6){box(F,"wood",u,0,v0-rows*dp-.2,.25,rows*rs*.9,.25);box(F,"wood",u,rows*rs,v0,.3,7,.3)}
  for(const s of[-1,1]){box(F,"wood",u0+s*(len/2+.1),0,v0-rows*dp/2+dp/2,.2,rows*rs+1,rows*dp)}
  /* a striped awning over the upper rows */
  {const g=new THREE.PlaneGeometry(len,4.4);g.rotateX(-Math.PI/2+.18);const p=new THREE.Vector3(u0,rows*rs+6.6,v0-2).applyMatrix4(F);
   if(!MAT.awning)MAT.awning=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.9,map:canvasTex(256,32,(x,w,h)=>{for(let i=0;i<16;i++){x.fillStyle=i%2?"#e9dcc0":"#a8402e";x.fillRect(i*16,0,16,h)}},[len/16,1])});
   const m=new THREE.Mesh(g,MAT.awning);m.position.copy(p);m.rotation.y=-b.ang*Math.PI/180;scene.add(m)}}
 /* the arch of Germanicus over the walk near the east end, with his gilt statue on top */
 {const ua=-hu+28;B.arch({id:b.id+"_arcus",cx:0,cz:0,L:12,W:5,h:13,ang:0,_y0:y0,_frame:tMul(F,tT(ua,0,0),tRY(Math.PI/2))});
  const p=new THREE.Vector3(ua,13.2,0).applyMatrix4(F);INSIDE.push({id:b.id+"_arcus",x:p.x,z:p.z,y:p.y,r:0,statue:{x:p.x,y:p.y,z:p.z,yaw:-(b.ang+90)*Math.PI/180,scale:2.6/1.8,look:"cit",gilt:1}})}
 /* small altars and a statue base on the axis, where the processions gathered */
 for(const u of[-40,20,80]){box(F,"marble",u,0,0,2.4,1.1,1.6);box(F,"marbleS",u,1.1,0,2.8,.25,2)}
};
/* The obelisk of Augustus in the Campus Martius (brought from Heliopolis, set up 10 BC as the gnomon of a sun line; today in
   Piazza di Montecitorio). Records: the red granite shaft 21.79 m, the dedication to the Sun on the base (CIL VI 702), the bronze
   globe on top (Pliny, NH 36.72), the find of the base under Piazza del Parlamento and the meridian line with bronze letters and
   Greek zodiac names excavated at Via di Campo Marzio 48 (Buchner, Rakob; Haselberger 2014; Heslin 2007), relaid under Domitian.
   Read here as a meridian (the noon shadow runs north along a bronze scale), not as the huge dial once proposed.
   Height of the base, the paved square and the spacing of the marks are reconstructions from the latitude (41.9 N). */
B.horolog=function(b){const y0=b.y0;const F=frame(b.cx,b.cz,b.ang,y0);
 const u0=b.paveU||28;/* centre of the paving, north of the obelisk */
 {const [px,pz]=rot(b,u0,0);levelRect({cx:px,cz:pz,ang:b.ang},b.L,b.W,y0-.05,4,12)}
 box(F,"travertine",u0,-.6,0,b.L,.62,b.W);
 /* the base: three steps, a moulded pedestal with the dedication on both broad faces */
 const PB=6.2,PW=4.6;box(F,"travertine",0,0,0,PW+4.4,.4,PW+4.4);box(F,"travertine",0,.4,0,PW+3,.4,PW+3);box(F,"travertine",0,.8,0,PW+1.6,.4,PW+1.6);
 const py=1.2;box(F,"marble",0,py,0,PW+.6,.6,PW+.6);box(F,"marble",0,py+.6,0,PW,PB-1.4,PW);box(F,"marble",0,py+PB-.8,0,PW+.5,.8,PW+.5);
 if(!MAT.ded_aug)MAT.ded_aug=new THREE.MeshStandardMaterial({roughness:.5,map:canvasTex(512,384,(x,w,h)=>{x.fillStyle="#ebe5d8";x.fillRect(0,0,w,h);
  x.fillStyle="#3e2f22";x.textAlign="center";const L=["IMP·CAESAR·DIVI·F","AVGVSTVS","PONTIFEX·MAXIMVS","IMP·XII·COS·XI·TRIB·POT·XIV","AEGVPTO·IN·POTESTATEM","POPVLI·ROMANI·REDACTA","SOLI·DONVM·DEDIT"];
  L.forEach((t,i)=>{x.font=(i<2?"bold 40px":"bold 31px")+" serif";x.fillText(t,w/2,52+i*48)})})});
 for(const s of[-1,1]){const g=new THREE.PlaneGeometry(PW-.8,(PB-1.4)*.8);put(g,"ded_aug",tMul(F,tT(0,py+.6+(PB-1.4)/2,s*(PW/2+.02)),tRY(s>0?0:Math.PI)),true)}
 /* the shaft: red granite, tapering, with columns of hieroglyphs cut on each face, the pyramidion */
 const sy=py+PB,H=21.79,b0=2.38,b1=1.62;
 if(!MAT.granR)MAT.granR=new THREE.MeshStandardMaterial({roughness:.5,map:canvasTex(256,1024,(x,w,h)=>{const R=rnd(77);x.fillStyle="#8a4a3e";x.fillRect(0,0,w,h);
  for(let i=0;i<9000;i++){const v=R();x.fillStyle=v<.4?"rgba(40,20,18,.5)":v<.75?"rgba(200,150,140,.35)":"rgba(20,10,10,.6)";x.fillRect(R()*w,R()*h,1+R()*2,1+R()*2)}
  x.fillStyle="rgba(45,20,15,.55)";for(let c=0;c<3;c++){const cx=w*(.22+c*.28);for(let y=24;y<h-24;y+=22){const k=Math.floor(R()*5);
   if(k===0)x.fillRect(cx-8,y,16,4);else if(k===1){x.beginPath();x.arc(cx,y+6,6,0,6.3);x.fill()}else if(k===2)x.fillRect(cx-3,y-2,6,14);else if(k===3){x.beginPath();x.moveTo(cx-8,y+10);x.lineTo(cx,y-2);x.lineTo(cx+8,y+10);x.fill()}else{x.fillRect(cx-8,y,6,6);x.fillRect(cx+2,y+6,6,6)}}}})});
 {const g=new THREE.CylinderGeometry(b1/Math.SQRT2,b0/Math.SQRT2,H,4,1,true);g.rotateY(Math.PI/4);
  const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*4);put(g,"granR",tMul(F,tT(0,sy+H/2,0)),true);
  const p=new THREE.ConeGeometry(b1/Math.SQRT2,1.5,4);p.rotateY(Math.PI/4);put(p,"granR",tMul(F,tT(0,sy+H+.75,0)))}
 /* the gilt bronze globe on a short stem, and the spike whose point casts the shadow read on the line */
 const top=sy+H+1.5;box(F,"gold",0,top-.2,0,.3,1.2,.3);{const g=new THREE.SphereGeometry(1.1,24,16);g.translate(0,top+1.9,0);put(g,"gold",F)}
 box(F,"gold",0,top+2.9,0,.12,1.3,.12);
 /* the meridian: a strip of travertine slabs with the bronze line, cross bars for each month and the zodiac names in Greek */
 const tip=top+4.2,lat=41.9*Math.PI/180;const sh=d=>tip/Math.tan(Math.PI/2-lat+d*Math.PI/180);
 const decl=[[23.44,"ΚΑΡΚΙΝΟΣ"],[20.2,"ΔΙΔΥΜΟΙ ΛΕΩΝ"],[11.5,"ΤΑΥΡΟΣ ΠΑΡΘΕΝΟΣ"],[0,"ΚΡΙΟΣ ΖΥΓΟΣ ΙΣΗΜΕΡΙΑ"],[-11.5,"ΙΧΘΥΕΣ ΣΚΟΡΠΙΟΣ"],[-20.2,"ΥΔΡΟΧΟΟΣ ΤΟΞΟΤΗΣ"],[-23.44,"ΑΙΓΟΚΕΡΩΣ"]];
 const L0=sh(23.44)-2,L1=Math.min(b.L+u0-b.L/2-3,sh(-23.44)+3);
 box(F,"marbleS",(L0+L1)/2,0,0,L1-L0,.06,6);box(F,"gold",(L0+L1)/2,.06,0,L1-L0,.03,.16);
 for(let k=0;k<decl.length;k++){const [d,name]=decl[k];const u=sh(d);if(u>L1)continue;box(F,"gold",u,.06,0,.14,.03,4.6);
  const key="zod"+k;if(!MAT[key])MAT[key]=new THREE.MeshStandardMaterial({transparent:true,roughness:.35,metalness:.6,color:0xd8b060,map:canvasTex(512,64,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle="#fff";x.font="bold 40px serif";x.textAlign="center";x.fillText(name,w/2,46)})});
  const g=new THREE.PlaneGeometry(8,1);g.rotateX(-Math.PI/2);put(g,key,tMul(F,tT(u,.08,4.2),tRY(Math.PI/2)),true)}
 /* small day ticks between the month marks */
 for(let d=-23;d<=23;d+=2){const u=sh(d);if(u<L1)box(F,"gold",u,.06,0,.06,.03,1.2)}
 /* stone benches along the paving for people waiting for noon */
 for(const s of[-1,1])for(let k=0;k<4;k++)box(F,"travertine",u0-b.L/2+12+k*20,0,s*(b.W/2-3),4,.45,.8);
};
/* the base of the Colossus, moved here by Hadrian, with the gilt bronze sun god on it (the base is excavated; the figure is a guess) */
B.colossus=function(b){const y0=heightAt(b.cx,b.cz);const F=frame(b.cx,b.cz,b.ang,y0);
 box(F,"brick",0,-1,0,b.L,b.base+1,b.W);box(F,"marble",0,b.base-.6,0,b.L+.4,.6,b.W+.4);box(F,"marble",0,-1,0,b.L+.5,1.6,b.W+.5);
 const p=new THREE.Vector3(0,b.base,0).applyMatrix4(F);INSIDE.push({id:b.id,x:p.x,z:p.z,y:p.y,r:0,statue:{x:p.x,y:p.y,z:p.z,yaw:-(b.ang+90)*Math.PI/180,scale:b.h/1.8,look:"cit",gilt:1}})};
B.precinct=function(b){const [lo,hi]=groundUnder(b,b.L,b.W);const F=frame(b.cx,b.cz,b.ang,hi),L=b.L,W=b.W,h=b.h;
 box(F,"travertine",0,lo-hi-1,0,L,hi-lo+1.4,W);addSurf(F,0,0,L,W,hi+.4);room(F,"tufa",0,0,L+2,W+2,.4,h,2,[{s:"x+",w:9,h:8},{s:"x-",w:9,h:8},{s:"z+",w:9,h:8},{s:"z-",w:9,h:8}],hi);
 for(const [ax,e,dir] of [["u",L/2+1,1],["u",-L/2-1,-1],["v",W/2+1,1],["v",-W/2-1,-1]]){const g=ax==="u"?rot(b,e+dir*3,0):rot(b,0,e+dir*3);stairs(F,b,ax,e,dir,0,9,heightAt(...g),hi+.4,hi,"travertine")}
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
    if(sacraDist(x,z)<15||Math.hypot((x-719)/1.2,z-156)<120)continue;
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
 trunk.castShadow=crown.castShadow=true;scene.add(trunk);scene.add(crown);COLMESH.push(trunk)}

/* ---------- terrain ---------- */
/* the Tiber: one water plane at 6.5 m over the whole map; the terrain is cut below it along the river */
function water(){const L=(T.nx-1)*T.step,W=(T.nz-1)*T.step;const g=new THREE.PlaneGeometry(L,W,1,1);g.rotateX(-Math.PI/2);
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x4f7f86,roughness:.25,metalness:.1,transparent:true,opacity:.92}));m.position.set(T.x0+L/2,6.5,T.z0+W/2);m.receiveShadow=true;scene.add(m)}
function terrain(){const nx=T.nx,nz=T.nz,s=T.step;const g=new THREE.PlaneGeometry((nx-1)*s,(nz-1)*s,nx-1,nz-1);g.rotateX(-Math.PI/2);
 g.translate(T.x0+(nx-1)*s/2,0,T.z0+(nz-1)*s/2);const p=g.attributes.position,col=new Float32Array(p.count*3),uv=new Float32Array(p.count*2);
 const fa=Z.forum.ang*Math.PI/180,fr={cx:Z.forum.cx+Math.cos(fa)*60,cz:Z.forum.cz+Math.sin(fa)*60,a:fa,L:300,W:95};
 const caps=[{cx:-125,cz:-75,a:-15*Math.PI/180,L:92,W:92},{cx:-35,cz:-225,a:0,L:76,W:56},{cx:-50,cz:-150,a:0,L:56,W:46}];
 const c=new THREE.Color();const grass=new THREE.Color(0x4a6327),dry=new THREE.Color(0x7a7a3c),earth=new THREE.Color(0x8a6a48),pave=new THREE.Color(0xb9ad94),basalt=new THREE.Color(0x6d6a66);
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=heightAt(x,z);p.setY(i,h);uv[i*2]=x;uv[i*2+1]=z;
  const sl=Math.abs(heightAt(x+5,z)-heightAt(x-5,z))+Math.abs(heightAt(x,z+5)-heightAt(x,z-5));
  c.copy(grass).lerp(dry,Math.min(1,Math.max(0,(h-15)/45))).lerp(earth,Math.min(.85,sl/6));
  if(h<8)c.copy(earth);
  if(rectIn(fr,x,z)||caps.some(r=>rectIn(r,x,z)))c.copy(pave);
  if(sacraDist(x,z)<4)c.copy(basalt);
  col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
 g.setAttribute("color",new THREE.BufferAttribute(col,3));g.setAttribute("uv",new THREE.BufferAttribute(uv,2));g.computeVertexNormals();
 const tex=canvasTex(256,256,(x,w,h)=>{noise(x,w,h,"#ffffff",.16,9000)},[1/6,1/6]);tex.encoding=THREE.LinearEncoding;
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,map:tex,roughness:.95}));m.receiveShadow=true;scene.add(m);
 pavement(fr,caps);
 const w=new THREE.Mesh(new THREE.PlaneGeometry(4000,4000),new THREE.MeshStandardMaterial({color:0x4f7480,roughness:.25,metalness:.1,transparent:true,opacity:.92}));w.rotation.x=-Math.PI/2;w.position.y=6.7;scene.add(w)}
/* paving laid over the terrain: travertine slabs on the Forum square and the Capitoline platforms, basalt polygons on the Sacra Via */
const texPave=canvasTex(512,512,(x,w,h)=>{x.fillStyle="#968c7c";x.fillRect(0,0,w,h);const rows=5,rh=h/rows;
 for(let r=0;r<rows;r++){let u=-(r*97%60);while(u<w){const sw=70+R()*90;const v=168+R()*26|0;x.fillStyle=`rgb(${v},${v-10|0},${v-28|0})`;x.fillRect(u+1.5,r*rh+1.5,sw-3,rh-3);
  for(let k=0;k<40;k++){x.fillStyle=`rgba(${R()<.5?90:255},${R()<.5?80:250},60,.06)`;x.fillRect(u+R()*sw,r*rh+R()*rh,2+R()*5,1+R()*2)}u+=sw}}},[1/6,1/6]);
const texBasalt=canvasTex(256,256,(x,w,h)=>{x.fillStyle="#2c2a28";x.fillRect(0,0,w,h);const pts=[];for(let i=0;i<34;i++)pts.push([R()*w,R()*h]);
 const id=x.getImageData(0,0,w,h),d=id.data;for(let j=0;j<h;j++)for(let i=0;i<w;i++){let b1=1e9,b2=1e9,bi=0;for(let k=0;k<pts.length;k++)for(const ox of[-w,0,w])for(const oy of[-h,0,h]){const dd=(pts[k][0]+ox-i)**2+(pts[k][1]+oy-j)**2;if(dd<b1){b2=b1;b1=dd;bi=k}else if(dd<b2)b2=dd}
  const edge=Math.sqrt(b2)-Math.sqrt(b1);const v=edge<2.2?40:78+(bi*37%30);const o=(j*w+i)*4;d[o]=v;d[o+1]=v-2;d[o+2]=v-5;d[o+3]=255}x.putImageData(id,0,0)},[1/3.5,1/3.5]);
function pavement(fr,caps){const mk=(rects,mat)=>{const geos=[];for(const r of rects){const nu=Math.ceil(r.L/2.5),nv=Math.ceil(r.W/2.5);const g=new THREE.PlaneGeometry(r.L,r.W,nu,nv);g.rotateX(-Math.PI/2);
   const c=Math.cos(r.a),sn=Math.sin(r.a),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getZ(i);const x=r.cx+u*c-v*sn,z=r.cz+u*sn+v*c;p.setXYZ(i,x,heightAt(x,z)+.04,z);uv.setXY(i,x,z)}
   g.computeVertexNormals();geos.push(g)}
  const m=new THREE.Mesh(THREE.BufferGeometryUtils.mergeBufferGeometries(geos),mat);m.receiveShadow=true;scene.add(m);m.userData.pave=1;COLMESH.push(m)};
 mk([fr,...caps],new THREE.MeshStandardMaterial({map:texPave,roughness:.75,envMapIntensity:.3,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
 /* Sacra Via ribbon, 7 m wide */
 const pos=[],uvs=[],idx=[];let n=0;for(let i=0;i<SACRA.length-1;i++){const [ax,az]=SACRA[i],[bx,bz]=SACRA[i+1];const L=Math.hypot(bx-ax,bz-az),steps=Math.ceil(L/2.5),nx=-(bz-az)/L,nz=(bx-ax)/L;
  for(let k=0;k<=steps;k++){const t=k/steps,x=ax+(bx-ax)*t,z=az+(bz-az)*t;for(const sd of[-3.5,3.5]){const px=x+nx*sd,pz=z+nz*sd;pos.push(px,heightAt(px,pz)+.07,pz);uvs.push(px,pz)}
   if(k<steps){idx.push(n,n+1,n+2,n+1,n+3,n+2)}n+=2}}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uvs,2));g.setIndex(idx);g.computeVertexNormals();
 const sm=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:texBasalt,roughness:.6,envMapIntensity:.4,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));sm.receiveShadow=true;scene.add(sm);sm.userData.pave=1;COLMESH.push(sm)}
/* Sacra Via: from the Capitoline slope along the Forum to the Arch of Titus */
const SACRA=[[25,-80],[95,-45],[180,-55],[245,-35],[300,10],[360,70],[413,125],[470,140],[540,152],[600,156]];
function sacraDist(x,z){let m=1e9;for(let i=0;i<SACRA.length-1;i++){const [ax,az]=SACRA[i],[bx,bz]=SACRA[i+1];const dx=bx-ax,dz=bz-az;let t=((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz);t=Math.max(0,Math.min(1,t));m=Math.min(m,Math.hypot(ax+dx*t-x,az+dz*t-z))}return m}

/* ---------- player ---------- */
const P=EMB?EMB.P:{x:128,z:-66,y:13,vy:0,yaw:0,pitch:.18,dist:9,fly:false};
const body=new THREE.Group();{const tunic=new THREE.Mesh(new THREE.CylinderGeometry(.26,.34,1,12),new THREE.MeshStandardMaterial({color:0xb8862f,roughness:.8}));tunic.position.y=.95;
 const toga=new THREE.Mesh(new THREE.CylinderGeometry(.3,.38,.7,12),new THREE.MeshStandardMaterial({color:0xf1ebdf,roughness:.9}));toga.position.y=.62;
 const head=new THREE.Mesh(new THREE.SphereGeometry(.15,14,10),new THREE.MeshStandardMaterial({color:0xc58f6a}));head.position.y=1.62;
 const legs=new THREE.Mesh(new THREE.CylinderGeometry(.12,.1,.4,8),new THREE.MeshStandardMaterial({color:0xc58f6a}));legs.position.y=.2;
 [tunic,toga,head,legs].forEach(o=>{o.castShadow=true;body.add(o)})}
if(!EMB)scene.add(body);
/* spatial grid over solids and surfaces: 16 m cells, each entry listed in every cell its rectangle touches */
const GRID=new Map(),GC=16;
function gridAdd(o,kind){const r=Math.hypot(o.L,o.W)/2;for(let i=Math.floor((o.cx-r)/GC);i<=Math.floor((o.cx+r)/GC);i++)for(let j=Math.floor((o.cz-r)/GC);j<=Math.floor((o.cz+r)/GC);j++){const k=i*100003+j;let c=GRID.get(k);if(!c)GRID.set(k,c={s:[],f:[]});c[kind].push(o)}}
function buildGrid(){GRID.clear();SOLID.forEach(o=>gridAdd(o,"s"));SURF.forEach(o=>gridAdd(o,"f"))}
const EMPTY={s:[],f:[]};function cell(x,z){return GRID.get(Math.floor(x/GC)*100003+Math.floor(z/GC))||EMPTY}
function surfTop(s,x,z){if(!s.ramp)return s.top;const R=s.ramp;const tt=Math.max(0,Math.min(1,((R.v?projV(s,x,z):projU(s,x,z))-R.u0)/(R.u1-R.u0)));return R.y0+(R.y1-R.y0)*(R.n?Math.min(1,(Math.floor(R.n*tt+1e-6)+1)/R.n):tt)}
function standAt(x,z,feet){let g=heightAt(x,z);for(const c of CUST)if(Math.abs(x-c.cx)<c.R&&Math.abs(z-c.cz)<c.R)g=c.stand(x,z,feet,g);
 for(const s of cell(x,z).f){if(!rectIn(s,x,z))continue;const t=surfTop(s,x,z);if(t<=feet+.7&&t>g)g=t}return g}
/* the ramp's u coordinates are in the building frame; store the frame origin with the surface */
function projU(s,x,z){const F=s.F;if(!F)return 0;const c=Math.cos(F.a),sn=Math.sin(F.a);return (x-F.cx)*c+(z-F.cz)*sn}
function projV(s,x,z){const F=s.F;if(!F)return 0;const c=Math.cos(F.a),sn=Math.sin(F.a);return -(x-F.cx)*sn+(z-F.cz)*c}
/* blocked: a solid taller than a step, or a raised floor (podium, terrace) whose edge is higher than a step */
function blocked(x,z,feet){for(const k of CUST)if(Math.abs(x-k.cx)<k.R&&Math.abs(z-k.cz)<k.R&&k.block(x,z,feet))return true;const c=cell(x,z);for(const o of c.s){if(o.top<=feet+.7||(o.bot!=null&&o.bot>feet+1.9))continue;if(rectIn(o,x,z))return true}
 for(const s of c.f){if(s.ramp){/* a flight of steps is climbed from below, never walked into from the side */if(rectIn(s,x,z)){const t=surfTop(s,x,z);if(t>feet+.7&&t<feet+60)return true}continue}
  if(s.top<=feet+.7||s.top>feet+60)continue;if(s.thin&&s.top-2.5>feet)continue;if(rectIn(s,x,z))return true}return false}
const KEY={};const stick={on:false,x:0,y:0,dx:0,dy:0};let drag=null;
if(!EMB){
addEventListener("keydown",e=>{KEY[e.code]=true;if(e.code==="KeyF"){P.fly=!P.fly;hint()}if(e.code==="F3"){e.preventDefault();perfOn=!perfOn}if(e.code==="KeyH")$("help").hidden=!$("help").hidden});
addEventListener("keyup",e=>{KEY[e.code]=false});
drag=null;renderer.domElement.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId};renderer.domElement.setPointerCapture(e.pointerId)});
addEventListener("pointermove",e=>{if(!drag||drag.id!==e.pointerId)return;if(drag.stick)return;P.yaw-=(e.clientX-drag.x)*.005;P.pitch=Math.max(-.2,Math.min(1.35,P.pitch+(e.clientY-drag.y)*.004));drag.x=e.clientX;drag.y=e.clientY});
addEventListener("pointerup",()=>{drag=null});
addEventListener("wheel",e=>{P.dist=Math.max(2.5,Math.min(P.fly?600:60,P.dist*(e.deltaY>0?1.12:.89)))},{passive:true});
/* touch: left half drag moves */

if(isTouch){const el=renderer.domElement;el.addEventListener("touchstart",e=>{for(const t of e.changedTouches)if(t.clientX<innerWidth*.4&&!stick.on){stick.on=t.identifier;stick.x=t.clientX;stick.y=t.clientY;drag&&(drag.stick=true)}},{passive:true});
 el.addEventListener("touchmove",e=>{for(const t of e.changedTouches)if(t.identifier===stick.on){stick.dx=(t.clientX-stick.x)/50;stick.dy=(t.clientY-stick.y)/50}},{passive:true});
 el.addEventListener("touchend",e=>{for(const t of e.changedTouches)if(t.identifier===stick.on){stick.on=false;stick.dx=stick.dy=0}},{passive:true})}
}
function hint(){if(EMB)return;$("mode").textContent=P.fly?"하늘에서 보기 (F로 걷기)":"걷기 (F로 하늘에서 보기)"}

/* ---------- info card for the nearest building ---------- */
const CERT={rec:["기록","rec"],est:["추정","est"]};let near=null;
function updateCard(){let best=null,bd=1e9;for(const b of Z.buildings){const r=Math.max(b.L||b.D||45,b.W||b.D||30)/2+18;const d=Math.hypot(b.cx-P.x,b.cz-P.z);if(d<r&&d<bd){bd=d;best=b}}
 if(best===near)return;near=best;const el=$(EMB?"rcard":"card");if(!el)return;if(!best){el.hidden=true;return}el.hidden=false;
 const c=best.cert||{};const tag=(k,l)=>{const v=CERT[c[k]]||CERT.est;return `<span class="tag ${v[1]}">${l} ${v[0]}</span>`};
 el.innerHTML=`<div class="la">${best.la}</div><div class="ko">${best.ko}</div><div>${tag("pos","위치")}${tag("size","크기")}${tag("look","모습")}</div>${best.note?`<p>${best.note}</p>`:""}`}

/* ---------- performance panel ---------- */
let perfOn=Q.get("perf")==="1",frames=0,last=performance.now(),fps=0;
function perf(now){frames++;if(now-last>=500){fps=frames*1000/(now-last);frames=0;last=now;const el=$("perf");
  if(perfOn){const r=renderer.info.render;el.hidden=false;el.textContent=`FPS   ${fps.toFixed(0)}\nDraw  ${r.calls}\nTris  ${(r.triangles/1000).toFixed(0)}k\nPos   ${P.x.toFixed(0)}, ${P.z.toFixed(0)}\n해발   ${P.y.toFixed(1)} m`}else el.hidden=true}}

/* ---------- loop ---------- */
let loop=null;if(!EMB){
let lastT=performance.now();
loop=function(now){const dt=Math.min(.05,(now-lastT)/1000);lastT=now;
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
 if(window.__realTick)window.__realTick(dt,now);updateColumns(camera.position);if(X&&X.tick)X.tick(camera.position,now);updateCard();$("alt").textContent=`해발 ${P.y.toFixed(1)} m`;
 renderer.render(scene,camera);perf(now);requestAnimationFrame(loop)}
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});

}
/* ---------- start ---------- */
const SPOTS={saturn:{x:41,z:-69,yaw:2.53,pitch:.12,dist:3.2},colosseum:{x:590,z:150,yaw:-1.57,pitch:.15,dist:14},arena:{x:727,z:170,y:24,yaw:-1.15,pitch:.25,dist:9},forum:{x:128,z:-66,yaw:2.2,pitch:.18,dist:9}};
let nIns=0,X=null;
function build(t,z){
 if(!t.h){const bin=atob(t.data),buf=new ArrayBuffer(bin.length),u8=new Uint8Array(buf);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);t.h=new Int16Array(buf)}T=t;Z=z;
 /* landmarks.js: extra builders (Circus Maximus), detailed trees and per frame updates; gets the builder kit */
 if(window.RomeExtra)try{X=window.RomeExtra({THREE,B,Z,T,MAT,BUCKET,PROF,COL,CUST,COLMESH,INSIDE,SOLID,SURF,scene,camera,renderer,sun,box,put,gable,molding,dentils,column,frame,addSolid,addSurf,heightAt,groundUnder,rot,canvasTex,rnd,worldUV,rectIn,sacraDist,merge,lathe,leaf,HOOK,room,stairs,yawOf,flatRoof,cellaInside})}catch(e){console.warn("[real] extra",e)}
 const fc=[Z.forum.cx,Z.forum.cz];
 for(const b of Z.buildings){if(b.front==null&&b.ang!=null){const a=b.ang*Math.PI/180;b.front=(Math.cos(a)*(fc[0]-b.cx)+Math.sin(a)*(fc[1]-b.cz))>=0?1:-1}
  const n0=SURF.length;try{(B[b.type]||B.box)(b)}catch(err){console.warn("[real]",b.id,err)}
  /* remember the frame for ramp surfaces */
  for(let i=n0;i<SURF.length;i++)if(SURF[i].ramp)SURF[i].F={cx:b.cx,cz:b.cz,a:(b.ang||0)*Math.PI/180}}
 /* the auto-filled insulae are off: only buildings with records stand for now (ROME_FILLER=true brings them back) */
 terrain();water();nIns=window.ROME_FILLER?filler():0;if(X&&X.trees)X.trees();else trees();buildColumns();buildGrid();
 /* merged per material and per 360 m square of the city, so the camera only draws (and the sun only shadows) the squares in view */
 const CH=360;for(const [k,list] of Object.entries(BUCKET)){const cells={};for(const g of list){if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox;const key=Math.floor((bb.min.x+bb.max.x)/2/CH)+","+Math.floor((bb.min.z+bb.max.z)/2/CH);(cells[key]=cells[key]||[]).push(g)}
  for(const l of Object.values(cells)){const g=THREE.BufferGeometryUtils.mergeBufferGeometries(l,false);g.computeBoundingSphere();const m=new THREE.Mesh(g,MAT[k]);m.castShadow=m.receiveShadow=true;m.userData.chunk=1;scene.add(m);COLMESH.push(m)}}
 /* columns are drawn as instances whose detail changes with distance; for the solid world each one is a 12 sided
    shaft of the same radius and height, kept in the scene but not drawn */
 if(COL.length){const geos=COL.map(c=>{const g=new THREE.CylinderGeometry(c.r*1.04,c.r*1.12,c.h,12,1,false);g.translate(c.x,c.y+c.h/2,c.z);const b=new THREE.BoxGeometry(c.r*2.7,c.r*.32,c.r*2.7);b.translate(c.x,c.y+c.r*.16,c.z);return THREE.BufferGeometryUtils.mergeBufferGeometries([g.toNonIndexed(),b.toNonIndexed()],false)});
  const cm=new THREE.Mesh(THREE.BufferGeometryUtils.mergeBufferGeometries(geos,false),new THREE.MeshBasicMaterial());cm.visible=false;scene.add(cm);cm.userData.hiddenCol=true;COLMESH.push(cm)}}
/* a solid at a point and height: for the game's camera, which must not pass into walls */
function solidAt(x,z,y){return blocked(x,z,y-1)&&standAt(x,z,y+60)>y}
if(EMB){build(EMB.terrain,EMB.zone);
 const api={SPOTS,INSIDE,P,T,Z,heightAt,standAt,blocked,solidAt,rectIn,SACRA,SOLID,SURF,BOXES,COL,COLMESH,scene,camera,insulae:nIns,columns:COL.length,renderer,
  tick(dt,now){if(window.__realTick)window.__realTick(dt,now);
   /* haze opens up with height, so a crow high over the city sees the hills and the river */
   {const agl=Math.max(0,camera.position.y-heightAt(camera.position.x,camera.position.z));const f=scene.fog;if(f){f.near=Math.max(250,agl*2.6);f.far=Math.min(3800,Math.max(1500,agl*11))}}updateColumns(camera.position);if(X&&X.tick)X.tick(camera.position,now);updateCard()}};
 window.__real=api;if(window.__realReady)window.__realReady(api);return api}
Promise.all([fetch("real/terrain.json").then(r=>r.json()),fetch("real/zone1.json").then(r=>r.json())]).then(([t,z])=>{
 build(t,z);const fc=[Z.forum.cx,Z.forum.cz];const n=nIns;
 P.y=heightAt(P.x,P.z);P.yaw=Math.atan2(-(fc[0]-60-P.x),-(fc[1]-120-P.z))+Math.PI;
 if(Q.get("view")==="sky"){P.fly=true;P.dist=260;P.pitch=.55}
 if(Q.get("x")){P.x=+Q.get("x");P.z=+Q.get("z");P.y=standAt(P.x,P.z,Q.get("y")?+Q.get("y"):999);P.yaw=+(Q.get("yaw")||0);P.pitch=+(Q.get("pitch")||.18);P.dist=+(Q.get("dist")||9)}
 function go(n){const s=SPOTS[n];if(!s)return false;P.fly=false;P.x=s.x;P.z=s.z;P.y=standAt(s.x,s.z,s.y!=null?s.y:999);P.yaw=s.yaw;P.pitch=s.pitch;P.dist=s.dist;P.vy=0;return true}
 if(location.hash)go(location.hash.slice(1));addEventListener("hashchange",()=>go(location.hash.slice(1)));
 hint();$("load").hidden=true;window.__real={go,SPOTS,INSIDE,P,T,Z,heightAt,standAt,blocked,rectIn,SACRA,SOLID,scene,camera,body,insulae:n,columns:COL.length,renderer};if(window.__realReady)window.__realReady(window.__real);requestAnimationFrame(loop)}).catch(e=>{$("load").textContent="불러오기 실패: "+e.message;console.error(e)});
}
})();
