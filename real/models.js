/* Capitolino World · real/models.js
 * Landmarks finished in Blender. For each building listed below the builder runs as before, but what it lays is kept
 * apart from the city's merged buckets: those meshes stay the solid world (walls, floors and stairs exactly as built)
 * and are drawn until the Blender model has arrived. The model is the same geometry, welded, with faces that lay
 * twice in one plane removed and every face turned to the side it is seen from, and a light map baked in Blender (Cycles) on a second uv: the sky and the light bounced off sunlit stone,
 * floors and the ground, with every corner, vault and corridor shading itself. The sun itself stays live, so its
 * shadows stay sharp and move with people; the scene's flat ambient and sky light are taken out on these surfaces.
 * Loaded after roads.js: it wraps window.RomeExtra like the other Rome files. ?models=0 turns it off for comparison.
 *   glb : model in metres, origin at the building's cx,cz on sea level, y up (three's x and z)
 *   lm  : baked indirect light, sRGB, value = irradiance / lmScale, read through uv2 (TEXCOORD_1)
 *   far : optional lighter model shown beyond farD metres
 *   sig : the number of pieces the builder laid when the model was made (see bring)
 * Stone, brick, plaster, marble, wood and sand on these models are photo scans from Poly Haven (CC0): colour, normal
 * and roughness, at their real size in metres (assets/look/ph_*.webp, 1024 px, roughness 512 px).
 */
(function(){
"use strict";
const LIST={
 colosseum:{sig:3442,glb:"assets/rome/colosseum.glb?v=20261203a",lm:"assets/rome/colosseum_lm.jpg?v=20261203a",lmScale:1.25,lmSmall:"assets/rome/colosseum_lm_s.jpg?v=20261203a",far:"assets/rome/colosseum_far.glb?v=20261203a",farD:420},
 circus_max:{sig:14346,glb:"assets/rome/circus.glb?v=20261203a",lm:"assets/rome/circus_lm.jpg?v=20261203a",lmScale:1.25,lmSmall:"assets/rome/circus_lm_s.jpg?v=20261203a",far:"assets/rome/circus_far.glb?v=20261203a",farD:450},
 /* the Senate house, modelled in Blender from the records (not exported from the builder): frame says it is drawn in
    the building's own frame, x along the axis with the front at +x, y up from the lowest ground under it */
 curia:{sig:413,frame:true,glb:"assets/rome/curia.glb?v=20261203a",lm:"assets/rome/curia_lm.jpg?v=20261203a",lmScale:1.25,lmSmall:"assets/rome/curia_lm_s.jpg?v=20261203a"},
 /* the Forum Romanum: one model and one light map for the buildings round the square, so they shade one another */
 forum:{ids:["tabularium","saturni","vespasiani","concordiae","consentes","carcer","rostra","aemilia","iulia","castoris","divi_iulii","vestae","regia","severi","atrium_vestae","umbilicus","milliarium","lapis_niger","lacus_curtius","lacus_iuturnae"],
  sig:8430,cx:118.0,cz:-63.1,glb:"assets/rome/forum.glb?v=20261203a",lm:"assets/rome/forum_lm.jpg?v=20261203a",lmScale:1.25,lmSmall:"assets/rome/forum_lm_s.jpg?v=20261203a",far:"assets/rome/forum_far.glb?v=20261203a",farD:380},
 /* the rest of the historic city, in groups that are baked together so neighbours shade one another */
 palatine:{ids:["dom_tiberiana","dom_flavia","dom_augustana","hippodromus","apollinis","magna_mater"],sig:12476,cx:228.8,cz:328.5,glb:"assets/rome/palatine.glb?v=20261203a",lm:"assets/rome/palatine_lm.jpg?v=20261203a",lmScale:1.25,lmSmall:"assets/rome/palatine_lm_s.jpg?v=20261203a",far:"assets/rome/palatine_far.glb?v=20261203a",farD:380},
 fora:{ids:["forum_traiani","mercatus_traiani","fori_caesaris","fori_augusti","fori_nervae","pacis"],sig:9111,cx:215.7,cz:-248.9,glb:"assets/rome/fora.glb?v=20261203a",lm:"assets/rome/fora_lm.jpg?v=20261203a",lmScale:1.25,lmSmall:"assets/rome/fora_lm_s.jpg?v=20261203a",far:"assets/rome/fora_far.glb?v=20261203a",farD:380},
 venus:{ids:["veneris_romae","titi"],sig:3178,cx:456.5,cz:112.3,glb:"assets/rome/venus.glb?v=20261203a",lm:"assets/rome/venus_lm.jpg?v=20261203a",lmScale:1.25,lmSmall:"assets/rome/venus_lm_s.jpg?v=20261203a",far:"assets/rome/venus_far.glb?v=20261203a",farD:380},
 campus:{ids:["pantheon","thermae_agrippae","saepta_iulia","iseum_campense","aedes_A","aedes_B","aedes_C","aedes_D","area_sacra"],sig:5381,cx:-529.2,cz:-515.4,glb:"assets/rome/campus.glb?v=20261203a",lm:"assets/rome/campus_lm.jpg?v=20261203a",lmScale:1.25,lmSmall:"assets/rome/campus_lm_s.jpg?v=20261203a",far:"assets/rome/campus_far.glb?v=20261203a",farD:380},
 theatres:{ids:["theatrum_pompeii","porticus_octaviae","theatrum_marcelli","apollo_sosianus","circus_flaminius","aedes_portuni","aedes_herculis_victoris"],sig:9684,cx:-416.0,cz:-1.6,glb:"assets/rome/theatres.glb?v=20261203a",lm:"assets/rome/theatres_lm.jpg?v=20261203a",lmScale:1.25,lmSmall:"assets/rome/theatres_lm_s.jpg?v=20261203a",far:"assets/rome/theatres_far.glb?v=20261203a",farD:380},
 stadium:{ids:["stadium_domitiani","odeum_domitiani"],sig:4249,cx:-855.6,cz:-694.5,glb:"assets/rome/stadium.glb?v=20261203a",lm:"assets/rome/stadium_lm.jpg?v=20261203a",lmScale:1.25,lmSmall:"assets/rome/stadium_lm_s.jpg?v=20261203a",far:"assets/rome/stadium_far.glb?v=20261203a",farD:380},
 capitol:{ids:["iovis","moneta"],sig:1765,cx:-81.0,cz:-150.5,glb:"assets/rome/capitol.glb?v=20261203a",lm:"assets/rome/capitol_lm.jpg?v=20261203a",lmScale:1.25,lmSmall:"assets/rome/capitol_lm_s.jpg?v=20261203a",far:"assets/rome/capitol_far.glb?v=20261203a",farD:380},
 caracalla:{ids:["thermae_antoninianae"],sig:2750,cx:732.0,cz:1430.0,glb:"assets/rome/caracalla.glb?v=20261203a",lm:"assets/rome/caracalla_lm.jpg?v=20261203a",lmScale:1.25,lmSmall:"assets/rome/caracalla_lm_s.jpg?v=20261203a",far:"assets/rome/caracalla_far.glb?v=20261203a",farD:380},
 baths:{ids:["thermae_traiani","thermae_titi"],sig:1641,cx:886.0,cz:-43.5,glb:"assets/rome/baths.glb?v=20261203a",lm:"assets/rome/baths_lm.jpg?v=20261203a",lmScale:1.25,lmSmall:"assets/rome/baths_lm_s.jpg?v=20261203a",far:"assets/rome/baths_far.glb?v=20261203a",farD:380},
 hadrian:{ids:["mausoleum_hadriani","pons_aelius"],sig:569,cx:-1424.4,cz:-1187.5,glb:"assets/rome/hadrian.glb?v=20261203a",lm:"assets/rome/hadrian_lm.jpg?v=20261203a",lmScale:1.25,lmSmall:"assets/rome/hadrian_lm_s.jpg?v=20261203a",far:"assets/rome/hadrian_far.glb?v=20261203a",farD:380},
 claudium:{ids:["claudianum","claudianum_aedes"],sig:1282,cx:785.2,cz:482.9,glb:"assets/rome/claudium.glb?v=20261203a",lm:"assets/rome/claudium_lm.jpg?v=20261203a",lmScale:1.25,lmSmall:"assets/rome/claudium_lm_s.jpg?v=20261203a",far:"assets/rome/claudium_far.glb?v=20261203a",farD:380}
};
/* building id -> its entry; an entry without ids is one building of that id */
const BY={};for(const k in LIST){const L=LIST[k];L.key=k;L.drawn=[];L.pieces=0;for(const id of L.ids||[k])BY[id]=L}
const prev=window.RomeExtra;
window.RomeExtra=function(K){let X={};if(prev)try{X=prev(K)||{}}catch(e){console.warn("[models] previous",e)}
 try{install(K)}catch(e){console.warn("[models]",e)}return X};

function install(K){
 const THREE=K.THREE;if(!THREE.GLTFLoader||!THREE.BufferGeometryUtils)return;
 if(new URLSearchParams(location.search).get("models")==="0")return;
 const loader=new THREE.GLTFLoader();if(window.MeshoptDecoder)loader.setMeshoptDecoder(window.MeshoptDecoder);
 /* the models are Draco compressed (Blender's exporter); the decoder comes from the three r128 examples and Google's CDN */
 const DRACO_JS="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/DRACOLoader.js",DRACO_LIB="https://www.gstatic.com/draco/versioned/decoders/1.4.1/";
 let dracoP=null;const draco=()=>dracoP||(dracoP=new Promise((ok,no)=>{const set=()=>{const d=new THREE.DRACOLoader();d.setDecoderPath(DRACO_LIB);loader.setDRACOLoader(d);ok()};
  if(THREE.DRACOLoader)return set();const s=document.createElement("script");s.src=DRACO_JS;s.onload=set;s.onerror=no;document.head.appendChild(s)}));
 const load=u=>draco().then(()=>new Promise((ok,no)=>loader.load(u,ok,undefined,no)));
 const touch=matchMedia("(pointer:coarse)").matches;
 const texL=new THREE.TextureLoader();
 const types=new Set();for(const b of K.Z.buildings)if(BY[b.id])types.add(b.type&&K.B[b.type]?b.type:"box");
 for(const t of types){const f=K.B[t];if(!f)continue;
  K.B[t]=function(b){const L=BY[b.id];if(!L)return f.apply(this,arguments);
   const n0={};for(const k in K.BUCKET)n0[k]=K.BUCKET[k].length;
   const r=f.apply(this,arguments);
   const own=[];for(const k in K.BUCKET){const a=n0[k]||0;if(K.BUCKET[k].length>a){const l=K.BUCKET[k].splice(a);L.pieces+=l.length;own.push([k,l])}}
   /* the solid world and the stand in: one mesh per material, exactly what the builder laid */
   const drawn=L.drawn;for(const [k,list] of own){const g=THREE.BufferGeometryUtils.mergeBufferGeometries(list,false);g.computeBoundingSphere();
    const m=new THREE.Mesh(g,K.MAT[k]);m.castShadow=m.receiveShadow=true;m.userData.model=b.id;K.scene.add(m);K.COLMESH.push(m);drawn.push(m)}
   if(!L.started){L.started=true;bring(L.ids?{id:L.key,cx:L.cx,cz:L.cz}:b,L,drawn)}return r}}

 /* indirect light comes only from the light map: ambient, hemisphere and the sky environment's diffuse part are zeroed,
    and the sky reflection is dimmed where the map says the sky is hidden */
 function patch(sh){sh.fragmentShader=sh.fragmentShader.replace("#include <lights_fragment_maps>",
  ["#if defined( RE_IndirectDiffuse ) && defined( STANDARD )"," irradiance=vec3(0.);","#endif","#include <lights_fragment_maps>",
   "#if defined( RE_IndirectDiffuse ) && defined( STANDARD ) && defined( USE_LIGHTMAP )"," iblIrradiance=vec3(0.);",
   " radiance*=clamp(dot(lightMapIrradiance,vec3(.3,.5,.2))*.55,0.,1.);","#endif"].join("\n"))}
 const LOOK={trav:3,tufa:2,brick:2,stucco:2,marble:1.5,planks:2,sand:1.8,granite:1.9};
 const USE={seat:"trav",travertine:"trav",marble:"marble",tufa:"tufa",brick:"brick",plaster:"stucco",wood:"planks",cTrav:"trav",colNum:null,cTufa:"tufa",cBrick:"brick",cStucco:"stucco",cMarb:"marble",cMarbR:"marble",marbleS:"marble",cWood:"planks",cWoodR:"planks",sand:"sand",cGran:"granite"};
 const TINT={cMarbR:0xd8d0c2,cWoodR:0xc8b8a0};
 const TX={};const maxA=Math.min(8,K.renderer.capabilities.getMaxAnisotropy());
 function look(n){if(TX[n])return TX[n];const m=LOOK[n],one=(s,srgb)=>{const t=texL.load("assets/look/ph_"+n+"_"+s+".webp");t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/m,1/m);t.anisotropy=maxA;if(srgb)t.encoding=THREE.sRGBEncoding;return t};
  return TX[n]={d:one("d",true),n:one("n"),r:one("r")}}
 function scan(m,name){const n=USE[name];if(!n)return;const T=look(n);m.map=T.d;m.normalMap=T.n;m.normalScale=new THREE.Vector2(.8,.8);m.roughnessMap=T.r;m.roughness=1;
  m.bumpMap=null;m.userData.bump=null;m.color.setHex(TINT[name]||0xffffff)}
 function dress(root,lm,b,L){const seen=new Map();
  root.traverse(o=>{if(!o.isMesh)return;const name=(o.material&&o.material.name||"").replace(/\.\d+$/,"");const base=K.MAT[name];
   if(base){let m=seen.get(name);if(!m){m=base.clone();scan(m,name);const prevOBC=base.onBeforeCompile;
     if(lm&&o.geometry.attributes.uv2&&!base.transparent){m.lightMap=lm;m.lightMapIntensity=L.lmScale||1;
      m.onBeforeCompile=function(sh,r){if(prevOBC)prevOBC.call(this,sh,r);patch(sh)};m.customProgramCacheKey=()=>"lm|"+(base.customProgramCacheKey?base.customProgramCacheKey():"")}
     else m.onBeforeCompile=prevOBC;
     seen.set(name,m)}o.material=m}
   o.castShadow=o.receiveShadow=true;o.userData.model=b.id})}

 /* a model is fetched only when the camera comes within NEAR metres of it, so a phone loads what is around it, not
    the whole city; until then the builder's own meshes are drawn */
 const NEAR=new URLSearchParams(location.search).get("models")==="all"?1e9:900,WAIT=[];let ticking=0;
 function tick(){if(ticking)return;ticking=1;const run=()=>{const c=K.camera.position;
   for(let i=WAIT.length-1;i>=0;i--){const w=WAIT[i],x=w.L.cx!=null?w.L.cx:w.b.cx,z=w.L.cz!=null?w.L.cz:w.b.cz;
    if(Math.hypot(c.x-x,c.z-z)<NEAR){WAIT.splice(i,1);fetchModel(w.b,w.L,w.drawn)}}
   if(WAIT.length)setTimeout(run,1000);else ticking=0};setTimeout(run,0)}
 function bring(b,L,drawn){WAIT.push({b,L,drawn});tick()}
 function fetchModel(b,L,drawn){
  const lmU=touch&&L.lmSmall?L.lmSmall:L.lm;
  const lmP=lmU?new Promise(ok=>texL.load(lmU,t=>{t.flipY=false;t.encoding=THREE.sRGBEncoding;ok(t)},undefined,()=>ok(null))):Promise.resolve(null);
  const lod=new THREE.LOD();if(L.frame){const [lo]=K.groundUnder(b,b.L,b.W);lod.applyMatrix4(K.frame(b.cx,b.cz,b.ang,lo))}else lod.position.set(b.cx,0,b.cz);lod.autoUpdate=true;let shown=false;
  /* sig: how many pieces the builder laid when the model was made. If a builder has changed since, the model is out of
     date: keep drawing what the builder lays, so a fix to a building is never hidden under an old model */
  const show=(root,lm,d)=>{if(L.sig&&L.pieces!==L.sig){if(!L.warned){L.warned=1;console.warn("[models]",L.key,"builder changed ("+L.pieces+" pieces, model made from "+L.sig+"): drawn by the builder until the model is remade")}return}
   dress(root,lm,b,L);lod.addLevel(root,d);if(!shown){shown=true;K.scene.add(lod);for(const m of drawn)m.visible=false;console.log("[models]",b.id,"in place")}};
  /* the light far model first (it stands in at every distance until the full one arrives), then the full one */
  const farP=L.far?Promise.all([load(L.far),lmP]).then(([g,lm])=>show(g.scene,lm,L.farD)).catch(e=>console.warn("[models] far",b.id,e)):Promise.resolve();
  farP.then(()=>Promise.all([load(L.glb),lmP])).then(([g,lm])=>show(g.scene,lm,0)).catch(e=>console.warn("[models]",b.id,"near model failed",e))}
}
})();
