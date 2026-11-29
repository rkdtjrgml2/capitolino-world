/* Capitolino World · stream.js
 * Groundwork for the real scale city: a 100 m tile grid with distance based detail (LOD) and a
 * performance panel. It changes nothing on screen until something registers with it.
 *
 * window.__stream.add(key, x, z, levels)
 *   levels: [{d:150, obj:highDetail}, {d:600, obj:lowDetail}, {d:Infinity, obj:farShape}]
 *   Each level is shown while the camera is closer than its d (the first match wins); past the last d
 *   nothing is drawn. Objects must already be in the scene; this only toggles .visible.
 * window.__stream.remove(key)
 * window.__stream.scale  detail distance multiplier from the quality setting (high 1, mid .75, low .5)
 *
 * Panel: add ?perf=1 to the address or press F3. Shows frames per second, draw calls, triangles,
 * geometries, textures and how many tiles and entries are live.
 */
(function(){
"use strict";
const H=window.__gfxHooks;if(!H||!window.THREE)return;
const {camera,renderer}=H;
const TILE=100;
const tiles=new Map();const byKey=new Map();
const tk=(i,j)=>i+","+j;
function qScale(){let q="high";try{q=(JSON.parse(localStorage.getItem("cap3d.set")||"{}").quality)||"high"}catch(e){}
 return q==="low"?.5:q==="mid"?.75:1}
const S={TILE,scale:qScale(),tiles,
 add(key,x,z,levels){this.remove(key);const i=Math.floor(x/TILE),j=Math.floor(z/TILE),k=tk(i,j);
  const e={key,x,z,levels:levels.slice().sort((a,b)=>a.d-b.d),cur:-2,tile:k};
  let t=tiles.get(k);if(!t){t={i,j,items:[]};tiles.set(k,t)}t.items.push(e);byKey.set(key,e);e.cur=-2;return e},
 remove(key){const e=byKey.get(key);if(!e)return;byKey.delete(key);const t=tiles.get(e.tile);
  if(t){t.items=t.items.filter(o=>o!==e);if(!t.items.length)tiles.delete(e.tile)}},
 count(){return byKey.size}};
window.__stream=S;
addEventListener("storage",()=>{S.scale=qScale()});
/* pick a level per entry; only tiles near a level boundary would change, but the whole list is cheap
   at city scale (hundreds of entries) so it runs every 200 ms instead of every frame */
function show(e,idx){if(e.cur===idx)return;e.levels.forEach((l,n)=>{if(l.obj)l.obj.visible=n===idx});e.cur=idx}
function update(){const cx=camera.position.x,cz=camera.position.z,s=S.scale;
 for(const t of tiles.values())for(const e of t.items){const d=Math.hypot(e.x-cx,e.z-cz);let idx=-1;
  for(let n=0;n<e.levels.length;n++){if(d<e.levels[n].d*s){idx=n;break}}show(e,idx)}}
setInterval(()=>{if(byKey.size)update()},200);

/* ---------- performance panel ---------- */
let panel=null,on=/[?&]perf=1/.test(location.search),frames=0,last=performance.now(),fps=0;
function mk(){panel=document.createElement("div");panel.id="perfPanel";panel.setAttribute("translate","no");
 panel.style.cssText="position:fixed;left:8px;top:50%;transform:translateY(-50%);z-index:9998;padding:6px 9px;border-radius:5px;background:rgba(20,16,12,.82);color:#efe7d6;font:12px/1.45 monospace;pointer-events:none;white-space:pre";
 document.body.appendChild(panel)}
function tick(now){frames++;if(now-last>=500){fps=frames*1000/(now-last);frames=0;last=now;
  if(on){if(!panel)mk();const r=renderer.info.render,m=renderer.info.memory;
   panel.style.display="block";
   panel.textContent="FPS   "+fps.toFixed(0)+"\nDraw  "+r.calls+"\nTris  "+(r.triangles/1000).toFixed(0)+"k\nGeo   "+m.geometries+"\nTex   "+m.textures+"\nTiles "+tiles.size+" / "+byKey.size+"\nPos   "+camera.position.x.toFixed(0)+", "+camera.position.z.toFixed(0)}
  else if(panel)panel.style.display="none"}
 requestAnimationFrame(tick)}
requestAnimationFrame(tick);
addEventListener("keydown",e=>{if(e.key==="F3"){e.preventDefault();on=!on}});
S.fps=()=>fps;
})();
