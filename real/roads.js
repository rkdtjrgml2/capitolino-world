/* Street surfaces drawn again so they run on without breaks.
 * Loaded after forum.js: it wraps window.RomeExtra and, once the ground and the pavement are laid (it runs just after
 * them, through the trees step), replaces the Sacra Via ribbon of real.js. That ribbon was a strip per straight piece,
 * so at every bend the outer edge opened in a wedge and the inner edge overlapped, and it lay only 7 cm over the ground
 * on a 2.5 m grid, so the Forum paving poked through its edges in a saw tooth. Here the line is a smooth curve through
 * the same points, sampled every metre with mitred cross sections, a little wider than the basalt tint of the ground
 * and a little higher above it.
 */
(function(){
const prev=window.RomeExtra;
window.RomeExtra=function(K){let X={};if(prev)try{X=prev(K)||{}}catch(e){console.warn("[roads] previous",e)}
 try{const t0=X.trees;X.trees=function(){const r=t0?t0.apply(this,arguments):undefined;try{sacra(K)}catch(e){console.warn("[roads] sacra",e)}try{slabs(K)}catch(e){console.warn("[roads] slabs",e)}return r}}catch(e){console.warn("[roads]",e)}
 return X};
/* The travertine paving of the Forum and the Capitoline platforms lies on its own 2.5 m grid only 4 cm over the ground,
 * which has its own grid and the cuts and pads of the buildings, so wherever the ground rises between two paving
 * vertices it came through as arrow shaped holes of grass. Each paving vertex now sits 6 cm over the highest ground
 * within half a cell of it. */
function slabs(K){const THREE=K.THREE,hA=K.heightAt;let n=0;
 for(const m of K.scene.children){if(!m.isMesh||!m.userData.pave||!m.material||m.material.side===THREE.DoubleSide)continue;
  const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);let h=-1e9;
   for(const dx of[-1.25,0,1.25])for(const dz of[-1.25,0,1.25])h=Math.max(h,hA(x+dx,z+dz));p.setY(i,Math.max(p.getY(i),h+.06))}
  p.needsUpdate=true;m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere();m.geometry.computeBoundingBox&&m.geometry.computeBoundingBox();n++}
 window.__slabs=n}
function sacra(K){const THREE=K.THREE,scene=K.scene,hA=K.heightAt;
 /* find the old ribbon: the double sided basalt strip that real.js marks as pavement */
 const old=scene.children.filter(m=>m.isMesh&&m.userData.pave&&m.material&&m.material.side===THREE.DoubleSide&&m.material.map);
 const api=window.__real||{};const S=(window.__realSACRA)||(K.SACRA)||null;
 const P=S||[[25,-80],[95,-45],[180,-55],[245,-35],[300,10],[360,70],[413,125],[470,140],[540,152],[600,156]];
 if(!old.length){console.warn("[roads] no sacra ribbon found");return}
 const mat=old[0].material;
 for(const m of old){scene.remove(m);const i=K.COLMESH.indexOf(m);if(i>=0)K.COLMESH.splice(i,1);m.geometry.dispose()}
 const curve=new THREE.CatmullRomCurve3(P.map(([x,z])=>new THREE.Vector3(x,0,z)),false,"centripetal");
 const N=Math.ceil(curve.getLength()/1.0),HW=4.2,NC=8;
 const pos=[],uv=[],idx=[];
 for(let i=0;i<=N;i++){const u=i/N,p=curve.getPointAt(u),t=curve.getTangentAt(u);const nx=-t.z,nz=t.x,l=Math.hypot(nx,nz)||1;
  for(let k=0;k<=NC;k++){const o=-HW+2*HW*k/NC,x=p.x+nx/l*o,z=p.z+nz/l*o;
   /* the highest of the ground here and a little round it, so the paving's coarser grid never shows through */
   let h=hA(x,z);for(const [dx,dz] of[[1.25,0],[-1.25,0],[0,1.25],[0,-1.25]])h=Math.max(h,hA(x+dx,z+dz));
   pos.push(x,h+.12,z);uv.push(x,z)}
  if(i<N)for(let k=0;k<NC;k++){const a=i*(NC+1)+k,b=a+NC+1;idx.push(a,b,a+1,a+1,b,b+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 /* make the faces look up */
 const n=g.attributes.normal;let down=0;for(let i=0;i<n.count;i++)if(n.getY(i)<0)down++;if(down>n.count/2){for(let i=0;i<idx.length;i+=3){const t=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=t}g.setIndex(idx);g.computeVertexNormals()}
 const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.userData.pave=1;scene.add(m);K.COLMESH.push(m);
 window.__sacraNew={N,len:curve.getLength()}}
})();
