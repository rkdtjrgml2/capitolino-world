/* Reads the game's own Rome data and writes tools/map/state.json for the 2D progress map.
   Run from the repo root:  node tools/map/dump.js   (needs playwright)
   It opens real.html in a headless browser, keeps the builder kit that real.js hands to landmarks.js,
   and saves every building that the game placed, the streets, the Sacra Via and the terrain heights. */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'../..');
/* serves the repo files to the headless page directly, so no local web server is needed */
async function serveRepo(page,root){const path=require('path'),fs=require('fs');const T={html:'text/html',js:'text/javascript',json:'application/json',png:'image/png',jpg:'image/jpeg',glb:'model/gltf-binary',css:'text/css',bin:'application/octet-stream',ogg:'audio/ogg',mp3:'audio/mpeg',webp:'image/webp',svg:'image/svg+xml'};
 await page.route('http://repo.local/**',async r=>{const u=new URL(r.request().url());const f=path.join(root,decodeURIComponent(u.pathname));
  if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});
  r.fulfill({status:200,contentType:T[path.extname(f).slice(1)]||'application/octet-stream',body:fs.readFileSync(f)})})}

(async()=>{
 const br=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await br.newPage({viewport:{width:640,height:480}});const err={};
 p.on('console',m=>{const t=m.text();const k=/^\[real\] (\S+) /.exec(t);if(k&&/Error/.test(t))err[k[1]]=t.split('\n')[0].slice(0,160)});
 await p.addInitScript(()=>{let f;Object.defineProperty(window,'RomeExtra',{configurable:true,get(){return f},set(v){f=function(K){window.__K=K;return v(K)}}})});
 await serveRepo(p,ROOT);
 await p.goto(`http://repo.local/real.html`,{timeout:180000});
 await p.waitForFunction(()=>window.__K&&window.__K.COLMESH&&window.__K.COLMESH.length>0,null,{timeout:300000});
 await p.waitForTimeout(3000);
 const S=await p.evaluate(()=>{const K=window.__K,T=K.T;
  const keep=["id","ko","la","type","cx","cz","ang","L","W","D","R","OR","cert","note","precinct"];
  const bs=K.Z.buildings.filter(b=>b.type!=="viae").map(b=>{const o={};for(const k of keep)if(b[k]!=null)o[k]=b[k];if(o.note)o.note=String(o.note).slice(0,220);return o});
  /* terrain every 20 m (after landmarks.js corrected the river) */
  const st=2,nx=Math.floor((T.nx-1)/st)+1,nz=Math.floor((T.nz-1)/st)+1,h=[];
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)h.push(T.h[j*st*T.nx+i*st]);
  return {buildings:bs,terrain:{x0:T.x0,z0:T.z0,step:T.step*st,nx,nz,unit:"dm",h}}});
 const src=fs.readFileSync(path.join(ROOT,'real/landmarks.js'),'utf8');
 const m=/const VIAE=\s*\n(\[.*\]);?\s*\n/.exec(src);S.viae=m?JSON.parse(m[1]).map(v=>({la:v.la,ko:v.ko,cert:v.cert,w:2*(v.cw+v.sw),pts:v.pts})):[];
 const rs=fs.readFileSync(path.join(ROOT,'real/real.js'),'utf8');const sm=/const SACRA=(\[\[.*?\]\]);/.exec(rs);S.sacra=sm?JSON.parse(sm[1]):[];
 /* the fourteen Augustan regions, estimated lines from index.html (REGIO lines, REGL labels) */
 const ix=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');const rg=/const REGIO=ROME\?([\s\S]*?):\[\];/.exec(ix),rl=/const REGL=ROME\?([\s\S]*?):\[\];/.exec(ix);S.regio=rg?JSON.parse(rg[1]):[];S.regl=rl?JSON.parse(rl[1]):[];
 for(const b of S.buildings)if(err[b.id])b.err=err[b.id];S.errors=err;
 S.made=new Date().toISOString();
 fs.writeFileSync(path.join(__dirname,'state.json'),JSON.stringify(S));
 console.log('buildings',S.buildings.length,'errors',Object.keys(err).length,'viae',S.viae.length);await br.close()})();
