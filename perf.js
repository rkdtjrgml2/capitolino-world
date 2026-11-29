/* Capitolino World · perf.js
 * Speed for every browser, with no setting to change.
 *
 * 1. Tiles: the game draws its trees, grass, bushes, flowers, reeds, rocks and logs as one instanced mesh per
 *    kind spread over the whole map, so the graphics card (or the CPU, when a browser has graphics acceleration
 *    off) shades every one of them each frame, plus again for shadows. Here each big instanced mesh is split
 *    into square tiles with their own bounds, so tiles behind the camera or outside the shadow box are skipped.
 *    The original mesh stays as the source of truth: the game and nature.js keep calling setMatrixAt and
 *    setColorAt on it (felling, regrowth, near detail swap) and every call is forwarded to the tile copy.
 *    The original only moves to a layer the camera does not draw, so collision and lookups still see it.
 *
 * 2. Light mode: when the browser draws with the CPU (window.__gpu.soft from index.html), the view distance is
 *    shortened (fog closes in sooner) so far tiles drop out, and the sky dome shrinks to stay inside it.
 */
(function(){
"use strict";
const H=window.__gfxHooks;if(!H||!window.THREE)return;
const scene=H.scene,camera=H.camera,R=H.renderer;
const TILE=160,HIDE_LAYER=31,MIN=200;
const T0=performance.now();
const M=new THREE.Matrix4(),V=new THREE.Vector3(),C=new THREE.Color();

function radiusOf(g){if(!g.boundingSphere)g.computeBoundingSphere();const s=g.boundingSphere;return s.center.length()+s.radius}
function scaleOf(e){return Math.sqrt(Math.max(e[0]*e[0]+e[1]*e[1]+e[2]*e[2],e[4]*e[4]+e[5]*e[5]+e[6]*e[6],e[8]*e[8]+e[9]*e[9]+e[10]*e[10]))}

function split(im){
 const n=im.count;if(n<MIN)return 0;
 const g=im.geometry,r0=radiusOf(g),a=im.instanceMatrix.array,col=im.instanceColor;
 /* group instance indices by tile of their position */
 const groups=new Map();
 for(let i=0;i<n;i++){const x=a[i*16+12],z=a[i*16+14];const k=Math.floor(x/TILE)+","+Math.floor(z/TILE);let L=groups.get(k);if(!L)groups.set(k,L=[]);L.push(i)}
 if(groups.size<2)return 0;
 const holder=new THREE.Group();holder.name="tiles:"+(g.type||"mesh");holder.userData.tilesOf=im;
 const where=new Int32Array(n*2);const tiles=[];
 for(const L of groups.values()){
  /* own geometry object (shared buffers) so each tile carries its own bounds */
  const tg=new THREE.BufferGeometry();if(g.index)tg.setIndex(g.index);for(const k in g.attributes)tg.setAttribute(k,g.attributes[k]);
  for(const gr of g.groups)tg.addGroup(gr.start,gr.count,gr.materialIndex);
  const t=new THREE.InstancedMesh(tg,im.material,L.length);t.userData.tileOf=im;
  t.castShadow=im.castShadow;t.receiveShadow=im.receiveShadow;t.renderOrder=im.renderOrder;
  if(im.customDepthMaterial)t.customDepthMaterial=im.customDepthMaterial;if(im.customDistanceMaterial)t.customDistanceMaterial=im.customDistanceMaterial;
  let minX=1e9,minY=1e9,minZ=1e9,maxX=-1e9,maxY=-1e9,maxZ=-1e9,rs=0;
  L.forEach((i,j)=>{M.fromArray(a,i*16);t.setMatrixAt(j,M);if(col){col.array&&C.fromArray(col.array,i*3);t.setColorAt(j,C)}
   const e=M.elements;const x=e[12],y=e[13],z=e[14];if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;if(z<minZ)minZ=z;if(z>maxZ)maxZ=z;rs=Math.max(rs,scaleOf(e));
   where[i*2]=tiles.length;where[i*2+1]=j});
  const c=new THREE.Vector3((minX+maxX)/2,(minY+maxY)/2,(minZ+maxZ)/2);
  tg.boundingSphere=new THREE.Sphere(c,Math.hypot(maxX-minX,maxY-minY,maxZ-minZ)/2+r0*Math.max(rs,1)+1);
  tg.boundingBox=null;t.frustumCulled=true;t.instanceMatrix.needsUpdate=true;if(t.instanceColor)t.instanceColor.needsUpdate=true;
  holder.add(t);tiles.push(t)}
 /* forward later edits on the source to its tile; a matrix that leaves the bounds grows them */
 const setM=im.setMatrixAt,setC=im.setColorAt;
 im.setMatrixAt=function(i,m){setM.call(this,i,m);if(i<n){const t=tiles[where[i*2]];t.setMatrixAt(where[i*2+1],m);t.instanceMatrix.needsUpdate=true;
  const e=m.elements;if(e[0]||e[5]||e[10]){const s=t.geometry.boundingSphere;V.set(e[12],e[13],e[14]);const d=V.distanceTo(s.center)+r0*Math.max(scaleOf(e),1);if(d>s.radius)s.radius=d}}};
 im.setColorAt=function(i,c){setC.call(this,i,c);if(i<n){const t=tiles[where[i*2]];t.setColorAt(where[i*2+1],c);if(t.instanceColor)t.instanceColor.needsUpdate=true}};
 im.layers.set(HIDE_LAYER);im.userData.tiled=tiles;
 scene.add(holder);return tiles.length}

let made=0,count=0;
for(const o of scene.children.slice()){if(o.isInstancedMesh&&!o.userData.tileOf){const k=split(o);if(k){made+=k;count++}}}
window.__perf={tiles:made,meshes:count};

/* 3. Animated characters: gfx.js draws skinned meshes with frustumCulled off (packed bounds are not reliable),
   so every animal and citizen on the map was drawn each frame. Here each one is tested as a 6 m sphere at its
   world position against the camera view (and the view distance); outside, it moves to the hidden layer for
   that frame. Game logic only reads visible, which stays as the game set it. */
const skins=[];let skinAt=0;const FR=new THREE.Frustum(),PM=new THREE.Matrix4(),SP=new THREE.Sphere(new THREE.Vector3(),6);
function cullSkins(cam){const now=performance.now();
 if(now-skinAt>1000){skinAt=now;skins.length=0;scene.traverse(o=>{if(o.isSkinnedMesh&&!o.frustumCulled)skins.push(o)})}
 PM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);FR.setFromProjectionMatrix(PM);
 const far=Math.min(cam.far,scene.fog?scene.fog.far+30:cam.far);
 for(const o of skins){const e=o.matrixWorld.elements;SP.center.set(e[12],e[13],e[14]);
  const show=SP.center.distanceTo(cam.position)<far&&FR.intersectsSphere(SP);if(show){if(o.layers.mask!==1)o.layers.set(0)}else if(o.layers.mask===1)o.layers.set(HIDE_LAYER)}}
{const prev=R.render.bind(R);R.render=function(sc,cam){if(sc===scene&&cam===camera){cam.updateMatrixWorld();cullSkins(cam)}return prev(sc,cam)}}

/* light mode for CPU drawn browsers */
const soft=!!(window.__gpu&&window.__gpu.soft);
if(soft){const FAR=300;const sky=scene.userData.sky;
 const prev=R.render.bind(R);
 R.render=function(sc,cam){
  if(sc===scene&&cam===camera){if(camera.far!==FAR){camera.far=FAR;camera.updateProjectionMatrix()}
   const f=scene.fog;if(f&&(f.far>FAR-20||f.near>FAR*.4)){f.near=FAR*.35;f.far=FAR-20}
   const R0=(sky&&sky.geometry.parameters&&sky.geometry.parameters.radius)||1600;if(sky&&sky.scale.x!==FAR*.9/R0)sky.scale.setScalar(FAR*.9/R0)}
  return prev(sc,cam)}}
console.log("[perf] tiles",made,"from",count,"meshes",soft?"light mode":"",Math.round(performance.now()-T0)+"ms");
})();
