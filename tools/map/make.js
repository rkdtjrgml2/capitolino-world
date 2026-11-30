/* Builds the 2D progress map data and picture from the game's data.
   Run from the repo root after tools/map/dump.js:
     node tools/map/make.js            writes tools/map/rome_map_data.json
     node tools/map/make.js --png OUT  also renders the map page to a PNG 
   The page itself is tools/map/map.html; it reads rome_map_data.json from beside it. */
const fs=require('fs'),path=require('path');
const D=__dirname;
const S=JSON.parse(fs.readFileSync(path.join(D,'state.json'),'utf8'));
const P=JSON.parse(fs.readFileSync(path.join(D,'plan.json'),'utf8'));
/* buildings that stand in the game but belong to a later reign than Hadrian (kept on purpose, shown with a mark) */
const LATER={severi:"203년 셉티미우스 세베루스 개선문 (시대 뒤)",thermae_antoninianae:"212년 카라칼라 목욕장 (시대 뒤)"};
/* a building whose place, size and look are all guessed (filler houses from measured model plans) counts apart */
const guess=b=>b.cert&&b.cert.pos==="est"&&b.cert.size==="est"&&b.cert.look==="est";
const LINE={arcus:"aqua",murus:"wall"};
const built=S.buildings.map(b=>Object.assign({},b,LINE[b.type]?{status:"line",kind:LINE[b.type]}:{status:b.err?"error":guess(b)?"guess":"built",later:LATER[b.id]||null}));
const ids=new Set(built.map(b=>b.id));
const planned=P.planned.filter(p=>!ids.has(p.id)).map(p=>Object.assign({status:"planned"},p));
const out={made:S.made,era:"서기 117에서 138년 (하드리아누스)",terrain:S.terrain,viae:S.viae,sacra:S.sacra,regio:S.regio||[],regl:S.regl||[],buildings:built.concat(planned),zones:P.zones,labels:P.labels};
fs.writeFileSync(path.join(D,'rome_map_data.json'),JSON.stringify(out));
console.log('built',built.filter(b=>b.status==='built').length,'guess',built.filter(b=>b.status==='guess').length,'error',built.filter(b=>b.status==='error').length,'line',built.filter(b=>b.status==='line').length,'planned',planned.length);
const i=process.argv.indexOf('--png');
if(i>0){const OUT=process.argv[i+1]||path.join(D,'rome_map.png');
/* serves the repo files to the headless page directly, so no local web server is needed */
async function serveRepo(page,root){const path=require('path'),fs=require('fs');const T={html:'text/html',js:'text/javascript',json:'application/json',png:'image/png',jpg:'image/jpeg',glb:'model/gltf-binary',css:'text/css',bin:'application/octet-stream',ogg:'audio/ogg',mp3:'audio/mpeg',webp:'image/webp',svg:'image/svg+xml'};
 await page.route('http://repo.local/**',async r=>{const u=new URL(r.request().url());const f=path.join(root,decodeURIComponent(u.pathname));
  if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});
  r.fulfill({status:200,contentType:T[path.extname(f).slice(1)]||'application/octet-stream',body:fs.readFileSync(f)})})}

 (async()=>{const {chromium}=require('playwright');const br=await chromium.launch();
  const p=await br.newPage({viewport:{width:2000,height:1400},deviceScaleFactor:1.5});
  await serveRepo(p,path.resolve(D,'../..'));await p.goto(`http://repo.local/tools/map/map.html?print=1`);await p.waitForFunction(()=>window.__mapReady===true,null,{timeout:60000});await p.waitForTimeout(500);
  await p.screenshot({path:OUT,fullPage:true});console.log('png',OUT);await br.close()})()}
