/* Capitolino World · real/urban.js
 * Where the city is (user 2026-12-01): in Hadrian's Rome the ground between the buildings of the dense city was
 * paving, basalt streets and beaten earth lanes, not lawn. Green meadow and wild flowers belong to the edge of town,
 * the river banks, gardens and hill slopes outside.
 * This file works out, once at start, how built up each 10 m square of the map is, from the very meshes that are drawn
 * (every building, floor, step and street), blurred so the edge of town is soft. Other files read it:
 *   window.__urban.at(x,z)  0 open country ... 1 dense city
 *   window.__urban.tex      the same as a texture for shaders, with window.__urban.box = [x0, z0, 1/width, 1/depth]
 * real/flora.js grows nothing where the city is; real/air.js paves the ground there.
 */
(function(){
"use strict";
function start(){const R=window.__real,THREE=window.THREE;
 if(!R||!THREE||!R.T||!R.T.nx||!R.COLMESH||!R.heightAt){setTimeout(start,500);return}
 setTimeout(()=>{try{build(R,THREE)}catch(e){console.warn("[urban]",e)}},400)}
setTimeout(start,800);

function build(R,THREE){const T=R.T,S=10;const PAL=window.ROME_PALETTE||{};
 const x0=T.x0,z0=T.z0,W=Math.ceil((T.nx-1)*T.step/S)+1,D=Math.ceil((T.nz-1)*T.step/S)+1;
 const occ=new Float32Array(W*D);const v=new THREE.Vector3();
 const mark=(x,y,z)=>{const i=Math.floor((x-x0)/S),j=Math.floor((z-z0)/S);if(i<0||j<0||i>=W||j>=D)return;
  const g=R.heightAt(x,z);if(y<g-2||y>g+45)return;occ[j*W+i]=1};
 for(const m of R.COLMESH){if(!m||!m.geometry||m.isInstancedMesh||m.userData.treeCol)continue;const p=m.geometry.attributes.position;if(!p)continue;
  m.updateMatrixWorld(true);const id=m.matrixWorld.equals(new THREE.Matrix4());const st=p.count>60000?3:1;
  for(let k=0;k<p.count;k+=st){v.fromBufferAttribute(p,k);if(!id)v.applyMatrix4(m.matrixWorld);mark(v.x,v.y,v.z)}
  /* long faces (a plaza slab, a street) have few corners: also mark their middles */
  const ix=m.geometry.index;const n=ix?ix.count:p.count;if(n<200000)for(let t=0;t+2<n;t+=3){const a=ix?ix.getX(t):t,b=ix?ix.getX(t+1):t+1,c=ix?ix.getX(t+2):t+2;
   const ax=p.getX(a),az=p.getZ(a),bx=p.getX(b),bz=p.getZ(b),cx=p.getX(c),cz=p.getZ(c);const L=Math.max(Math.abs(ax-bx),Math.abs(az-bz),Math.abs(ax-cx),Math.abs(az-cz));
   if(L<S*1.5)continue;const nn=Math.min(40,Math.ceil(L/S));for(let u=0;u<=nn;u++)for(let w=0;w<=nn-u;w++){const s1=u/nn,s2=w/nn,s0=1-s1-s2;
    v.set(ax*s0+bx*s1+cx*s2,p.getY(a)*s0+p.getY(b)*s1+p.getY(c)*s2,az*s0+bz*s1+cz*s2);if(!id)v.applyMatrix4(m.matrixWorld);mark(v.x,v.y,v.z)}}}
 /* built up share in a 70 m neighbourhood, then a soft edge */
 const blur=(a,r)=>{const b=new Float32Array(W*D),c=new Float32Array(W*D);
  for(let j=0;j<D;j++){let s=0;for(let i=-r;i<W+r;i++){if(i+r<W&&i+r>=0)s+=a[j*W+i+r];if(i-r-1>=0&&i-r-1<W)s-=a[j*W+i-r-1];if(i>=0&&i<W)b[j*W+i]=s/(2*r+1)}}
  for(let i=0;i<W;i++){let s=0;for(let j=-r;j<D+r;j++){if(j+r<D&&j+r>=0)s+=b[(j+r)*W+i];if(j-r-1>=0&&j-r-1<D)s-=b[(j-r-1)*W+i];if(j>=0&&j<D)c[j*W+i]=s/(2*r+1)}}return c};
 const d=blur(blur(occ,3),3);
 /* the town as a whole: a wide neighbourhood that is built up enough counts as city even where no building stands yet
    (empty quarters are paved now and built on later), while lone roads and aqueducts running out into the country do not */
 const dw=blur(blur(occ,10),10);const wlo=PAL.townFrom!=null?PAL.townFrom:.03,whi=PAL.townFull!=null?PAL.townFull:.065;const lo=PAL.cityFrom!=null?PAL.cityFrom:.12,hi=PAL.cityFull!=null?PAL.cityFull:.3;
 const out=new Float32Array(W*D),px=new Uint8Array(W*D*4);
 for(let q=0;q<W*D;q++){let t=Math.min(1,Math.max(0,(d[q]-lo)/(hi-lo)));t=t*t*(3-2*t);let tw=Math.min(1,Math.max(0,(dw[q]-wlo)/(whi-wlo)));tw=tw*tw*(3-2*tw);t=Math.max(t,tw);if(occ[q])t=Math.max(t,.9);out[q]=t;px[q*4]=px[q*4+1]=px[q*4+2]=t*255|0;px[q*4+3]=255}
 /* open ground walled in by the town on every side is town too (an empty quarter waiting for its buildings) */
 {const seen=new Uint8Array(W*D),st=[];const push=q=>{if(!seen[q]&&out[q]<.5){seen[q]=1;st.push(q)}};
  for(let i=0;i<W;i++){push(i);push((D-1)*W+i)}for(let j=0;j<D;j++){push(j*W);push(j*W+W-1)}
  while(st.length){const q=st.pop(),i=q%W,j=(q-i)/W;if(i>0)push(q-1);if(i<W-1)push(q+1);if(j>0)push(q-W);if(j<D-1)push(q+W)}
  for(let q=0;q<W*D;q++)if(!seen[q]&&out[q]<1){out[q]=1;px[q*4]=px[q*4+1]=px[q*4+2]=255}}
 const tex=new THREE.DataTexture(px,W,D,THREE.RGBAFormat);tex.magFilter=tex.minFilter=THREE.LinearFilter;tex.needsUpdate=true;
 function at(x,z){const fx=(x-x0)/S-.5,fz=(z-z0)/S-.5;const i=Math.floor(fx),j=Math.floor(fz);const ux=fx-i,uz=fz-j;
  const g=(a,b)=>(a<0||b<0||a>=W||b>=D)?0:out[b*W+a];
  return (g(i,j)*(1-ux)+g(i+1,j)*ux)*(1-uz)+(g(i,j+1)*(1-ux)+g(i+1,j+1)*ux)*uz}
 window.__urban={at,tex,box:[x0,z0,1/(W*S),1/(D*S)],W,D,S,data:out};
 (window.__urbanWait||[]).forEach(f=>{try{f(window.__urban)}catch(e){}});window.__urbanWait=[]}
})();
