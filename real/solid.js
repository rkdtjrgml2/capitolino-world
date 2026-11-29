/* Capitolino World · real/solid.js
 * The solid world of real scale Rome, made from the very triangles that are drawn.
 *
 * Every building mesh (walls, floors, stair treads, roofs, columns, statues) is indexed by 8 m tiles. When a body
 * comes near a tile, that tile is rasterised once into 12.5 cm cells:
 *   surfaces: the heights of every face that is not steep (floors, treads, roof slopes, the tops of walls)
 *   walls:    the height ranges of every steep face (wall faces, risers, column shafts)
 * Standing uses the highest surface within a step of the feet, so feet rest exactly on what is seen.
 * A body is blocked by a wall range or a surface between its step height and its head.
 * Only the shells are solid, so movement is done in short sub steps (index.html) and never jumps over a wall.
 * Tiles are built on demand and the least recently built are dropped, so memory stays small on phones.
 */
(function(){
"use strict";
const TILE=8,CELL=.125,N=TILE/CELL,INV=1/CELL,STEEP=.22,MAXT=600;

function RomeSolid(meshes,opt){opt=opt||{};const STEP=opt.step||.45,HEAD=opt.head||1.7,RAD=opt.rad||.3;
 /* world space triangles of every source, without copying the merged buildings (their matrix is the identity) */
 const SRC=[];const M=new THREE.Matrix4(),MI=new THREE.Matrix4(),v=new THREE.Vector3();
 function bake(geo,m){const g=geo.index?geo.toNonIndexed():geo;const a=g.attributes.position;const out=new Float32Array(a.count*3);
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);out[i*3]=v.x;out[i*3+1]=v.y;out[i*3+2]=v.z}return out}
 for(const m of meshes){m.updateMatrixWorld(true);
  if(m.isInstancedMesh){const parts=[];for(let i=0;i<m.count;i++){m.getMatrixAt(i,MI);M.multiplyMatrices(m.matrixWorld,MI);parts.push(bake(m.geometry,M))}
   let n=0;for(const p of parts)n+=p.length;const out=new Float32Array(n);n=0;for(const p of parts){out.set(p,n);n+=p.length}SRC.push(out);continue}
  const g=m.geometry,a=g.attributes.position;
  if(!g.index&&m.matrixWorld.equals(MI.identity())&&a.itemSize===3&&!a.isInterleavedBufferAttribute)SRC.push(a.array);else SRC.push(bake(g,m.matrixWorld))}
 /* tile index: tile key -> list of [source, triangle] packed in one number */
 const idx=new Map();const tk=(i,j)=>(i+4096)*8192+(j+4096);let ntri=0;
 SRC.forEach((P,s)=>{for(let t=0;t<P.length;t+=9){ntri++;
  const x0=Math.min(P[t],P[t+3],P[t+6]),x1=Math.max(P[t],P[t+3],P[t+6]),z0=Math.min(P[t+2],P[t+5],P[t+8]),z1=Math.max(P[t+2],P[t+5],P[t+8]);
  for(let i=Math.floor(x0/TILE);i<=Math.floor(x1/TILE);i++)for(let j=Math.floor(z0/TILE);j<=Math.floor(z1/TILE);j++){const k=tk(i,j);let L=idx.get(k);if(!L)idx.set(k,L=[]);L.push(s*4194304+t/9)}}});
 const tiles=new Map();let built=0;
 function buildTile(ti,tj){const L=idx.get(tk(ti,tj));if(!L)return null;
  const ox=ti*TILE,oz=tj*TILE;const S=[],W=[];for(let c=0;c<N*N;c++){S.push(null);W.push(null)}
  const addS=(c,h)=>{(S[c]||(S[c]=[])).push(h)};
  const addW=(c,y)=>{let R=W[c];if(!R){W[c]=[y,y];return}for(let i=0;i<R.length;i+=2)if(y>=R[i]-.12&&y<=R[i+1]+.12){if(y<R[i])R[i]=y;if(y>R[i+1])R[i+1]=y;return}R.push(y,y)};
  for(const id of L){const s=Math.floor(id/4194304),t=(id-s*4194304)*9,P=SRC[s];
   const ax=P[t],ay=P[t+1],az=P[t+2],ux=P[t+3]-ax,uy=P[t+4]-ay,uz=P[t+5]-az,vx=P[t+6]-ax,vy=P[t+7]-ay,vz=P[t+8]-az;
   const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,nl=Math.hypot(nx,ny,nz);if(nl<1e-9)continue;
   if(Math.abs(ny)/nl<STEEP){/* steep face: sample it every 8 cm, keep the samples that fall in this tile */
    const L1=Math.hypot(ux,uy,uz),L2=Math.hypot(vx,vy,vz),nu=Math.min(900,Math.ceil(L1/.08)),nv=Math.min(900,Math.ceil(L2/.08));
    for(let p=0;p<=nu;p++){const w1=p/nu,qm=nv-Math.floor(p*nv/nu);for(let q=0;q<=qm;q++){const w2=nv?q/nv:0;
     const x=ax+w1*ux+w2*vx-ox,z=az+w1*uz+w2*vz-oz;if(x<0||z<0||x>=TILE||z>=TILE)continue;addW(Math.floor(z*INV)*N+Math.floor(x*INV),ay+w1*uy+w2*vy)}}
    continue}
   const d=ux*vz-vx*uz;if(Math.abs(d)<1e-9)continue;
   const x0=Math.min(ax,ax+ux,ax+vx)-ox,x1=Math.max(ax,ax+ux,ax+vx)-ox,z0=Math.min(az,az+uz,az+vz)-oz,z1=Math.max(az,az+uz,az+vz)-oz;
   const i0=Math.max(0,Math.floor(x0*INV)),i1=Math.min(N-1,Math.floor(x1*INV)),j0=Math.max(0,Math.floor(z0*INV)),j1=Math.min(N-1,Math.floor(z1*INV));let hit=0;
   for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const px=ox+(i+.5)*CELL-ax,pz=oz+(j+.5)*CELL-az;
    const w1=(px*vz-vx*pz)/d,w2=(ux*pz-px*uz)/d;
    if(w1>=-1e-4&&w2>=-1e-4&&w1+w2<=1.0001){hit++;addS(j*N+i,ay+w1*uy+w2*vy)}}
   if(!hit)for(const [x,y,z] of [[ax,ay,az],[ax+ux,ay+uy,az+uz],[ax+vx,ay+vy,az+vz]]){const i=Math.floor((x-ox)*INV),j=Math.floor((z-oz)*INV);if(i>=0&&j>=0&&i<N&&j<N)addS(j*N+i,y)}}
  /* pack: per cell, surfaces then wall ranges */
  const oS=new Uint32Array(N*N+1),oW=new Uint32Array(N*N+1);let ns=0,nw=0;
  for(let c=0;c<N*N;c++){oS[c]=ns;oW[c]=nw;if(S[c])ns+=S[c].length;if(W[c])nw+=W[c].length}oS[N*N]=ns;oW[N*N]=nw;
  const fs=new Float32Array(ns),fw=new Float32Array(nw);
  for(let c=0;c<N*N;c++){if(S[c])fs.set(S[c],oS[c]);if(W[c]){const R=W[c];for(let i=0;i<R.length;i+=2)if(R[i+1]-R[i]<.05)R[i+1]=R[i]+.05;fw.set(R,oW[c])}}
  built++;return {oS,oW,fs,fw}}
 const NONE={};
 function tileAt(x,z){const ti=Math.floor(x/TILE),tj=Math.floor(z/TILE),k=tk(ti,tj);let T=tiles.get(k);
  if(T===undefined){T=buildTile(ti,tj)||NONE;tiles.set(k,T);if(tiles.size>MAXT){const f=tiles.keys().next().value;tiles.delete(f)}}
  return T===NONE?null:{T,c:Math.floor((z-tj*TILE)*INV)*N+Math.floor((x-ti*TILE)*INV)}}
 /* highest surface at x,z within a step above the feet, or the ground */
 function support(x,z,foot,ground,step){const q=tileAt(x,z);let best=ground;if(!q)return best;const {T,c}=q,lim=foot+(step==null?STEP:step);
  for(let k=T.oS[c];k<T.oS[c+1];k++){const h=T.fs[k];if(h>best&&h<=lim)best=h}
  for(let k=T.oW[c];k<T.oW[c+1];k+=2){const h=T.fw[k+1];if(h>best&&h<=lim&&T.fw[k]<foot+.05&&h-T.fw[k]<.5)best=h}/* a low wall face's top edge (kerb, plinth) */
  return best}
 function solidIn(x,z,lo,hi){const q=tileAt(x,z);if(!q)return false;const {T,c}=q;
  for(let k=T.oS[c];k<T.oS[c+1];k++){const h=T.fs[k];if(h>lo&&h<hi)return true}
  for(let k=T.oW[c];k<T.oW[c+1];k+=2)if(T.fw[k+1]>lo&&T.fw[k]<hi)return true;return false}
 /* every cell under the body's disc, not just a ring: only the shells of things are solid, so a ring could straddle a wall */
 const DISC=new Map();function disc(r){let d=DISC.get(r);if(d)return d;d=[];const k=Math.ceil(r/CELL);for(let i=-k;i<=k;i++)for(let j=-k;j<=k;j++)if((i*i+j*j)*CELL*CELL<=r*r+1e-9)d.push([i*CELL,j*CELL]);DISC.set(r,d);return d}
 /* the body is measured from where it would stand at x,z: on a staircase the next riser ahead is then a step, not a wall */
 function blocked(x,z,foot,r,step){r=r==null?RAD:r;const st=step==null?STEP:step;const base=Math.max(foot,support(x,z,foot,-1e9,st));
  const lo=base+st,hi=base+HEAD;for(const [a,b] of disc(r))if(solidIn(x+a,z+b,lo,hi))return true;return false}
 function solidAt(x,z,y){return solidIn(x,z,y-.08,y+.08)}
 /* everything in one cell, for tests */
 function cellInfo(x,z){const q=tileAt(x,z);if(!q)return null;const {T,c}=q;return {s:Array.from(T.fs.subarray(T.oS[c],T.oS[c+1])),w:Array.from(T.fw.subarray(T.oW[c],T.oW[c+1]))}}
 return {support,blocked,solidAt,solidIn,cellInfo,STEP,HEAD,RAD,get tiles(){return tiles.size},get built(){return built},tris:ntri,tileIndex:idx.size}}
window.RomeSolid=RomeSolid;
})();
