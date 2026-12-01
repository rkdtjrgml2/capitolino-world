/* Capitolino World · real/air.js
 * Clear air and real ground for the real scale Rome map (user 2026-11-30: the far city sank in a pale pastel haze and
 * the open ground was one flat green; the first hill map had a clear blue sky and good grass colour).
 *  1. the haze starts about twice as far, takes the blue of the horizon instead of grey white, and the sky dome is a
 *     deeper blue; the city squares hidden past the fog follow the new distance (software GPUs keep the short view)
 *  2. open ground mixes photo grass, dry summer grass, worn earth and stony soil per pixel (ambientCG CC0),
 *     by the colour real.js painted, by slope and in slow patches, so no two fields look alike
 * Wraps window.RomeExtra at RomeMap.init, like the other Rome files. ?air=0 turns it off for comparison.
 */
(function(){
"use strict";
const Q=new URLSearchParams(location.search).get("air");
if(Q==="0")return;
function wrapExtra(){const prev=window.RomeExtra;
 window.RomeExtra=function(K){let X={};if(prev)try{X=prev(K)||{}}catch(e){console.warn("[air] previous",e)}
  try{install(K)}catch(e){console.warn("[air]",e)}return X}}
function hook(v){if(v&&v.init&&!v.__air){const init=v.init;v.init=function(){wrapExtra();return init.apply(this,arguments)};v.__air=1}return v}
if(window.RomeMap)hook(window.RomeMap);
else{let rm;const d=Object.getOwnPropertyDescriptor(window,"RomeMap");
 if(d&&d.set){const s0=d.set,g0=d.get;Object.defineProperty(window,"RomeMap",{configurable:true,enumerable:true,get:g0,set(v){s0(hook(v))}})}
 else Object.defineProperty(window,"RomeMap",{configurable:true,enumerable:true,get(){return rm},set(v){rm=hook(v)}})}
const BASE=(()=>{const s=document.currentScript&&document.currentScript.src;return s?s.replace(/real\/air\.js.*$/,""):""})();
/* every colour comes from real/palette.js (one place); these defaults only cover a page that forgot to load it */
const PAL=Object.assign({grass:"#6ccf2e",soil:"#c9a35c",groundGain:1,dry:.05,earth:.6,leaf:"#3fa83a",leafPull:.85,leafGain:1,
 water:"#1e8fd6",waterGain:1,skyTop:"#1f6fdc",skyMid:"#4aa3f0",haze:"#9cccf2",toneMapping:false,paveA:"#d4cdbf",paveB:"#a49c8d",paveJoint:"#5e564a",paveGain:.62,paveSlab:[1.6,1.1],townEarthGain:1},window.ROME_PALETTE||{});
function softGPU(){return !!(window.__gpu&&window.__gpu.soft)}

function install(K){
const THREE=K.THREE,scene=K.scene,renderer=K.renderer;
const TL=new THREE.TextureLoader();const maxAniso=Math.min(8,renderer.capabilities.getMaxAnisotropy());
function tex(name,metres,srgb){const t=TL.load(BASE+"assets/look/"+name);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/metres,1/metres);
 t.anisotropy=maxAniso;if(srgb)t.encoding=THREE.sRGBEncoding;return t}
const NOISE=`
varying vec3 lkWP;
float lkH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float lkV(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(lkH(i),lkH(i+vec2(1,0)),f.x),mix(lkH(i+vec2(0,1)),lkH(i+vec2(1,1)),f.x),f.y);}
`;
function clearAir(){const f=scene.fog;if(!f||f.userData||softGPU())return;f.userData={look:1};
 const kN=2.4,kF=2.1;let n=f.near*kN,fa=Math.min(f.far*kF,3600);
 Object.defineProperty(f,"near",{configurable:true,get(){return n},set(v){n=v*kN}});
 Object.defineProperty(f,"far",{configurable:true,get(){return fa},set(v){fa=Math.min(v*kF,3600)}});
 f.color.set(PAL.haze);if(scene.background&&scene.background.isColor)scene.background.copy(f.color);
 const sky=scene.userData.romeSky;if(sky&&sky.material.uniforms){const u=sky.material.uniforms;u.top.value.set(PAL.skyTop);u.mid.value.set(PAL.skyMid);u.bot.value=f.color}}
clearAir();
/* first version colours (user 2026-11-30, the 25 Nov map): no film tone mapping, so greens and blues stay saturated
   instead of washing toward white; leaves take a deep living green */
const DONE=new WeakSet(),LEAF=new THREE.Color(PAL.leaf).convertSRGBToLinear().multiplyScalar(PAL.leafGain||1),WATER=new THREE.Color(PAL.water).convertSRGBToLinear().multiplyScalar(PAL.waterGain||1);
function vivid(){if(Q==="film")return;if(!PAL.toneMapping)renderer.toneMapping=THREE.NoToneMapping;
 scene.traverse(o=>{if(!o.isMesh)return;const ms=Array.isArray(o.material)?o.material:[o.material];
  for(const m of ms){if(!m||DONE.has(m)||m.userData.lookGround||m.userData.flora)continue;DONE.add(m);const c=m.color;
   /* every crown: leaf cards, crown lumps and far trees (vertex coloured), and plain green foliage */
   const green=c&&c.g>c.r*1.12&&c.g>c.b*1.12;
   const crown=(m.alphaTest>0&&m.map)||(green&&!m.transparent&&!m.vertexColors);
   if(crown&&c)c.lerp(LEAF.clone().multiplyScalar(1.6),PAL.leafPull);
   /* the Tiber and pools: deep blue green water instead of a pale sky mirror */
   else if(m.transparent&&m.opacity>.7&&c&&c.b>c.r&&c.g>c.r&&!m.map&&!Array.isArray(o.material)){const w=new THREE.MeshLambertMaterial({color:WATER});DONE.add(w);o.material=w;continue}
   m.needsUpdate=true}})}

const URB0=new THREE.DataTexture(new Uint8Array(4),1,1,THREE.RGBAFormat);URB0.needsUpdate=true;
const lin=h=>new THREE.Color(h).convertSRGBToLinear();
function groundSplat(m){
 const U={uGrass:{value:new THREE.Color(PAL.grass).convertSRGBToLinear()},uSoil:{value:new THREE.Color(PAL.soil).convertSRGBToLinear()},uGain:{value:PAL.groundGain},uDry:{value:PAL.dry},uEarth:{value:PAL.earth},uVar:{value:PAL.grassVar==null?.6:PAL.grassVar},tG:{value:tex("ground_grass.webp",5,true)},tY:{value:tex("ground_dry.webp",6,true)},tE:{value:tex("ground_dirt.webp",4,true)},tR:{value:tex("ground_rock.webp",7,true)},
  /* the paved city (real/urban.js, user 2026-12-01): stone slabs between and around the buildings, empty quarters too */
  tU:{value:URB0},uUB:{value:new THREE.Vector4(0,0,0,0)},uPA:{value:lin(PAL.paveA)},uPB:{value:lin(PAL.paveB)},uPJ:{value:lin(PAL.paveJoint)},uPG:{value:PAL.paveGain},uPEG:{value:PAL.townEarthGain},uPS:{value:new THREE.Vector2(PAL.paveSlab[0],PAL.paveSlab[1])}};
 const hook=u=>{U.tU.value=u.tex;U.uUB.value.set(u.box[0],u.box[1],u.box[2],u.box[3])};if(window.__urban)hook(window.__urban);else(window.__urbanWait=window.__urbanWait||[]).push(hook);
 m.map=U.tG.value;m.normalMap=tex("ground_n.webp",5,false);m.normalScale.set(.8,.8);m.roughness=1;
 const prevOBC=m.onBeforeCompile;
 m.onBeforeCompile=function(sh,r){if(prevOBC)prevOBC.call(this,sh,r);Object.assign(sh.uniforms,U);
  sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 lkWP;varying float lkUp;").replace("#include <worldpos_vertex>",
   "#include <worldpos_vertex>\nlkWP=(modelMatrix*vec4(transformed,1.0)).xyz;lkUp=normalize(mat3(modelMatrix)*objectNormal).y;");
  sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nuniform sampler2D tG,tY,tE,tR,tU;uniform vec3 uGrass,uSoil,uPA,uPB,uPJ;uniform vec4 uUB;uniform vec2 uPS;uniform float uGain,uDry,uEarth,uVar,uPG,uPEG;varying float lkUp;"+NOISE)
   .replace("#include <map_fragment>",`{vec2 q=lkWP.xz;
    vec3 g=texture2D(tG,q/5.).rgb,y=texture2D(tY,q/6.).rgb,e=texture2D(tE,q/4.).rgb,rk=texture2D(tR,q/7.).rgb;
    g=mapTexelToLinear(vec4(g,1.)).rgb;y=mapTexelToLinear(vec4(y,1.)).rgb;e=mapTexelToLinear(vec4(e,1.)).rgb;rk=mapTexelToLinear(vec4(rk,1.)).rgb;
    vec3 vc=vColor;float rg=vc.r/max(vc.g,.001);
    float wE=smoothstep(1.2,1.35,rg)*uEarth,wY=0.;
    float n1=lkV(q*.035),n2=lkV(q*.11+7.3),n3=lkV(q*.6);
    wY=smoothstep(.8,.88,n1)*uDry*(1.-wE);
    float lkPa=smoothstep(.76,.82,n2*.7+n3*.3);wE=max(wE,lkPa*.3*uEarth);
    float wR=smoothstep(.3,.5,1.-lkUp)*.7;
    /* living green like the first hill map: the photo keeps only its blade detail, the hue is a fresh meadow green */
    float lg=dot(g,vec3(.2126,.7152,.0722))/.144;g=uGrass*mix(1.,lg,.6);{float va=lkV(q*.018+11.),vb=lkV(q*.07+5.);g*=mix(vec3(1.),mix(vec3(.78,.86,.9),vec3(1.22,1.04,.62),va),uVar*smoothstep(.15,.85,vb*.6+va*.4));}float le=dot(e,vec3(.2126,.7152,.0722))/.18;e=uSoil*mix(1.,le,.5);
    vec3 c=mix(g,y,wY);c=mix(c,e,wE);c=mix(c,rk,wR);
    c*=.86+.28*lkV(q*.02+3.1);
    c*=uGain;
    /* city paving: courses of limestone and travertine slabs in running bond, each slab its own tone, worn and
       stained in broad patches, joints that fade out with distance so far paving does not shimmer; at the edge of
       town grass first creeps into the joints, then takes over */
    float urb=uUB.z>0.?texture2D(tU,(q-uUB.xy)*uUB.zw).r:0.;
    if(urb>.01){vec2 s=q/uPS;float row=floor(s.y);s.x+=lkH(vec2(row,3.7))*7.;
     float ln=.7+lkH(vec2(row,9.1))*.6;float sx=s.x/ln;float col=floor(sx);vec2 id=vec2(col,row);
     vec2 f=vec2(fract(sx),fract(s.y));float ed=min(min(f.x,1.-f.x)*uPS.x*ln,min(f.y,1.-f.y)*uPS.y);
     float fw=length(fwidth(q));float jw=.018;float jt=smoothstep(jw-fw*.7,jw+fw*.7,ed);jt=mix(jt,1.,smoothstep(.1,.35,fw));
     float t=lkH(id+.37);vec3 st=mix(uPA,uPB,t*t);
     st*=.93+.12*lkV(q*1.7+id)+.05*lkV(q*7.);
     st*=mix(.86,1.04,lkV(q*.045+19.));
     st=mix(st,st*vec3(.95,.93,.9),smoothstep(.55,.9,lkV(q*.21+id*.13)));
     float bev=smoothstep(jw,jw+.06,ed);st*=.9+.1*bev;
     st=mix(st,(uPA+uPB)*.5*mix(.9,1.03,lkV(q*.045+19.)),smoothstep(.2,.6,fw));/* far away: one even stone tone, no speckle */
     float edge=1.-smoothstep(.35,.75,urb);
     vec3 jc=mix(uPJ,c/max(uPG,.001),edge*.85);
     vec3 pv=mix(jc,st,jt)*uPG;
     /* open ground of town that is neither square nor street: beaten earth in broad patches, more of it toward the edge
        of town (user 2026-12-01: where it is unclear whether stone or earth, earth is fine, only no lawn) */
     float ea=smoothstep(.64,.72,lkV(q*.011+5.)*.85+lkV(q*.05+2.)*.15+.12*(1.-urb));
     vec3 be=mix(e,vec3(dot(e,vec3(.2126,.7152,.0722))),.3)*vec3(.95,.9,.84)*(.9+.12*lkV(q*.9))*uGain*uPEG;pv=mix(pv,be,ea);
     float w=smoothstep(.08,.45,urb);w*=1.-smoothstep(.55,.95,edge*lkV(q*.6+id*.7)*1.3);
     c=mix(c,pv,w*(1.-wR*.7));}
    diffuseColor.rgb*=c;}`)
   .replace("#include <color_fragment>","");
 };
 /* first version look (user 2026-11-30): that map drew without film tone mapping, so the grass stayed a deep living green */
 m.toneMapped=false;m.extensions=Object.assign(m.extensions||{},{derivatives:true});m.customProgramCacheKey=()=>"lookGround2";m.needsUpdate=true}
function scan(){let n=0;scene.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh)return;const m=o.material;
 if(m&&!Array.isArray(m)&&m.vertexColors&&m.map&&o.geometry&&o.geometry.attributes.position&&o.geometry.attributes.position.count>20000&&!m.userData.lookGround){m.userData.lookGround=1;groundSplat(m);n++}});return n}
/* 4. faces of two different materials laid in exactly the same plane (a marble facing on a brick wall, a step on a
   floor) took turns in the depth test and blinked as the camera moved (user 2026-11-30). Every city material now gets
   its own small fixed depth bias, ordered as the materials were made (details are made after the bulk they sit on),
   so one of two coincident faces always wins and the picture is steady. ?air=bias0 turns it off. */
function bias(){if(Q==="bias0"||!K.MAT)return;const keys=Object.keys(K.MAT);
 keys.forEach((k,i)=>{const m=K.MAT[k];if(!m||!m.isMaterial||m.userData.lkBias)return;m.userData.lkBias=1;if(m.transparent||m.polygonOffset)return;
  m.polygonOffset=true;m.polygonOffsetFactor=0;m.polygonOffsetUnits=-(i%7);m.needsUpdate=true})}
/* 5. the cover tiles (imbrex) are thin half round ridges; from far away each is narrower than a pixel, so they sparkled
   as the camera moved (measured on a real GPU: 88 percent of the remaining shimmer came from roofs). They now fade out
   between 60 and 170 m, where the tiled roof texture underneath carries the pattern. ?air=roof0 turns it off. */
function roofFade(){if(Q==="roof0")return;for(const k of["imbrex","giltImbrex","bronzeImbrex"]){const m=K.MAT&&K.MAT[k];if(!m||m.userData.lkFade)continue;m.userData.lkFade=1;
 m.transparent=true;m.depthWrite=true;const prev=m.onBeforeCompile;m.onBeforeCompile=function(sh,r){if(prev)prev.call(this,sh,r);
  sh.fragmentShader=sh.fragmentShader.replace("#include <dithering_fragment>","#include <dithering_fragment>\ngl_FragColor.a*=1.-smoothstep(60.,170.,length(vViewPosition));")};
 const k0=m.customProgramCacheKey?m.customProgramCacheKey():"";m.customProgramCacheKey=()=>k0+"lkFade";m.needsUpdate=true}}
/* 6. weathering (user 2026-11-30: better materials). Stone, brick, plaster and tile were the same tone over a whole
   wall, so walls read as printed cards. Every textured city material now carries slow stains and lighter sun bleached
   patches in world space (a few metres and tens of metres across), and white stone is a touch less than paper white
   so it no longer burns out in the sun. ?air=weather0 turns it off. */
const WEATHER_SKIP={lawn:1,hedge:1,water:1,path:1,gold:1,bronze:1,bronzeS:1,giltTile:1,giltImbrex:1,giltDome:1,bronzeTile:1,bronzeImbrex:1};
const WHITE={marble:.9,marbleS:.9,travertine:.92,plaster:.92,stucco:.92,seat:.92,seatM:.92};
function weather(){if(Q==="weather0"||!K.MAT)return;for(const [k,m] of Object.entries(K.MAT)){if(!m||!m.isMaterial||m.userData.lkWeather||WEATHER_SKIP[k]||m.transparent||!m.map)continue;m.userData.lkWeather=1;
 if(WHITE[k]&&m.color)m.color.multiplyScalar(WHITE[k]);const prev=m.onBeforeCompile;
 m.onBeforeCompile=function(sh,r){if(prev)prev.call(this,sh,r);
  sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 lkW2;").replace("#include <project_vertex>",
   "#include <project_vertex>\n{vec4 w=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;\n#endif\nlkW2=(modelMatrix*w).xyz;}");
  sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 lkW2;\nfloat lkH2(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\nfloat lkN3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(lkH2(i),lkH2(i+vec3(1,0,0)),f.x),mix(lkH2(i+vec3(0,1,0)),lkH2(i+vec3(1,1,0)),f.x),f.y),mix(mix(lkH2(i+vec3(0,0,1)),lkH2(i+vec3(1,0,1)),f.x),mix(lkH2(i+vec3(0,1,1)),lkH2(i+vec3(1,1,1)),f.x),f.y),f.z);}")
   .replace("#include <map_fragment>","#include <map_fragment>\n{float a=lkN3(lkW2*.045),b=lkN3(lkW2*.32+3.7),c=lkN3(lkW2*vec3(.6,.11,.6)+9.1);\nfloat st=smoothstep(.55,.85,b*.65+c*.35)*.2;float bl=smoothstep(.6,.9,a)*.1;\ndiffuseColor.rgb*=(1.-st)*(1.+bl)*(.95+.1*a);}")};
 const k0=m.customProgramCacheKey?m.customProgramCacheKey():"";m.customProgramCacheKey=()=>k0+"lkWeather";m.needsUpdate=true}}
vivid();bias();roofFade();weather();{let k=0;const t=setInterval(()=>{/* 5. the cover tiles (imbrex) are thin half round ridges; from far away each is narrower than a pixel, so they sparkled
   as the camera moved (measured on a real GPU: 88 percent of the remaining shimmer came from roofs). They now fade out
   between 60 and 170 m, where the tiled roof texture underneath carries the pattern. ?air=roof0 turns it off. */
function roofFade(){if(Q==="roof0")return;for(const k of["imbrex","giltImbrex","bronzeImbrex"]){const m=K.MAT&&K.MAT[k];if(!m||m.userData.lkFade)continue;m.userData.lkFade=1;
 m.transparent=true;m.depthWrite=true;const prev=m.onBeforeCompile;m.onBeforeCompile=function(sh,r){if(prev)prev.call(this,sh,r);
  sh.fragmentShader=sh.fragmentShader.replace("#include <dithering_fragment>","#include <dithering_fragment>\ngl_FragColor.a*=1.-smoothstep(60.,170.,length(vViewPosition));")};
 const k0=m.customProgramCacheKey?m.customProgramCacheKey():"";m.customProgramCacheKey=()=>k0+"lkFade";m.needsUpdate=true}}
/* 6. weathering (user 2026-11-30: better materials). Stone, brick, plaster and tile were the same tone over a whole
   wall, so walls read as printed cards. Every textured city material now carries slow stains and lighter sun bleached
   patches in world space (a few metres and tens of metres across), and white stone is a touch less than paper white
   so it no longer burns out in the sun. ?air=weather0 turns it off. */
const WEATHER_SKIP={lawn:1,hedge:1,water:1,path:1,gold:1,bronze:1,bronzeS:1,giltTile:1,giltImbrex:1,giltDome:1,bronzeTile:1,bronzeImbrex:1};
const WHITE={marble:.9,marbleS:.9,travertine:.92,plaster:.92,stucco:.92,seat:.92,seatM:.92};
function weather(){if(Q==="weather0"||!K.MAT)return;for(const [k,m] of Object.entries(K.MAT)){if(!m||!m.isMaterial||m.userData.lkWeather||WEATHER_SKIP[k]||m.transparent||!m.map)continue;m.userData.lkWeather=1;
 if(WHITE[k]&&m.color)m.color.multiplyScalar(WHITE[k]);const prev=m.onBeforeCompile;
 m.onBeforeCompile=function(sh,r){if(prev)prev.call(this,sh,r);
  sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 lkW2;").replace("#include <project_vertex>",
   "#include <project_vertex>\n{vec4 w=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;\n#endif\nlkW2=(modelMatrix*w).xyz;}");
  sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 lkW2;\nfloat lkH2(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\nfloat lkN3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(lkH2(i),lkH2(i+vec3(1,0,0)),f.x),mix(lkH2(i+vec3(0,1,0)),lkH2(i+vec3(1,1,0)),f.x),f.y),mix(mix(lkH2(i+vec3(0,0,1)),lkH2(i+vec3(1,0,1)),f.x),mix(lkH2(i+vec3(0,1,1)),lkH2(i+vec3(1,1,1)),f.x),f.y),f.z);}")
   .replace("#include <map_fragment>","#include <map_fragment>\n{float a=lkN3(lkW2*.045),b=lkN3(lkW2*.32+3.7),c=lkN3(lkW2*vec3(.6,.11,.6)+9.1);\nfloat st=smoothstep(.55,.85,b*.65+c*.35)*.2;float bl=smoothstep(.6,.9,a)*.1;\ndiffuseColor.rgb*=(1.-st)*(1.+bl)*(.95+.1*a);}")};
 const k0=m.customProgramCacheKey?m.customProgramCacheKey():"";m.customProgramCacheKey=()=>k0+"lkWeather";m.needsUpdate=true}}
vivid();bias();roofFade();weather();if(++k>40)clearInterval(t)},3000)}if(!softGPU()){if(!scan()){let tries=0;const t=setInterval(()=>{if(scan()||++tries>20)clearInterval(t)},500)}}
/* 3. depth precision for the view from above (user 2026-11-30: from the crow's height faces blink while turning or moving).
   The near plane stayed at 30 cm, so at 300 m the depth buffer could not tell apart a roof from the wall top 2 cm
   under it and they took turns. The near plane now follows the height above ground and the distance to the player,
   so it never cuts the player or anything between, and the far city resolves 20 to 40 times finer. */
{const cam=K.camera,P0=()=>window.__cap&&window.__cap.P;const orig=renderer.render.bind(renderer);let last=-1;
 renderer.render=function(sc,c){if(c===cam&&sc===scene&&Q!=="near0"){const p=c.position;let agl=p.y;try{agl=p.y-K.heightAt(p.x,p.z)}catch(e){}
   const pl=P0();const dp=pl?Math.hypot(p.x-pl.x,(p.y-(pl.y||0)),p.z-pl.z):5;
   let n=Math.max(.3,Math.min(agl*.08,dp*.45,25));if(Math.abs(n-last)>last*.04){last=n;c.near=n;c.updateProjectionMatrix()}}
  return orig(sc,c)}}
window.__air={on:true};
}
})();
