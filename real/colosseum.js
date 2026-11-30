/* Capitolino World · real/colosseum.js
 * The Flavian Amphitheatre rebuilt after the archaeological record, as it stood under Hadrian (AD 117 to 138).
 * Loaded after landmarks.js: it wraps window.RomeExtra and replaces B.amphi, so real.js and landmarks.js stay as they are.
 *
 * Records used (Platner and Ashby 1929; Lugli; Carcopino; Rea; Beste's survey of the hypogeum):
 *   outer ellipse 188 x 156 m, height 48.5 m; 80 bays; arches I to LXXVI numbered, the 4 on the axes unnumbered;
 *   storeys 10.5 / 11.85 / 11.6 m and an attic of 14.55 m; Tuscan, Ionic, Corinthian half columns, Corinthian pilasters
 *   on the attic, windows in alternate bays, three consoles a bay for the masts of the velarium;
 *   the platea of travertine 17.5 m wide with cippi; arena 86 x 54 m; podium about 4 m with a bronze balustrade and
 *   room for chairs; the second wall 5.8 m and the third 4.5 m inside the outer one; two ambulatories on each floor;
 *   the cavea in maeniana: podium, primum (about 14 rows), secundum imum and summum (about 16 rows),
 *   a wall 5 m high with doors and windows, and the summum in ligneis under a Corinthian colonnade;
 *   the imperial box on the north end of the minor axis, the box of the city prefect opposite;
 *   the hypogeum of Domitian about 6 m deep: a central passage and parallel corridors, curved corridors along the
 *   ellipse, 28 lifts on the outer rim, the arena floor of planks covered with sand.
 * Estimated (marked on the card): row heights and widths, the number and places of stairs and vomitoria,
 *   the plan of the corridors under the arena, the canopy of the imperial box, the roof of the top colonnade.
 *
 * Geometry is drawn in elliptic coordinates: u = metres out from the arena edge (podium face), f = bay number 0..80
 * (bay i is centred on f = i; f = 0 is the east end of the long axis, f = 20 south, 40 west, 60 north).
 * Bays have equal length along the outer wall, as the arches do. Everything walkable is real geometry: the game's
 * solid world (solid.js) is made from these very triangles.
 */
(function(){
"use strict";
const prev=window.RomeExtra;
window.RomeExtra=function(K){let X={};if(prev)try{X=prev(K)||{}}catch(e){console.warn("[colosseum] landmarks",e)}
 try{install(K)}catch(e){console.warn("[colosseum]",e)}return X};

function install(K){
const THREE=K.THREE,MAT=K.MAT,TAU=Math.PI*2,V3=THREE.Vector3,M4=THREE.Matrix4;
const rnd=s=>()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};
const DS=THREE.DoubleSide;

/* ---------- materials: world uv, 1 uv per metre ---------- */
function ct(w,h,m,draw){return K.canvasTex(w,h,draw,[1/m[0],1/m[1]])}
function lin(t){t.encoding=THREE.LinearEncoding;return t}
/* travertine ashlar: courses of 0.66 m, blocks 1.3 to 2.2 m, horizontal pores; texture 4 m */
function travDraw(bump){return (x,w,h)=>{const R=rnd(11);x.fillStyle=bump?"#808080":"#d5c7a8";x.fillRect(0,0,w,h);
 const ch=h/6;for(let r=0;r<6;r++){const y=r*ch;let xx=-R()*w*.3;while(xx<w){const bl=(1.3+R()*.9)*w/4;
   if(!bump){const v=R();x.fillStyle=v<.5?`rgba(120,98,66,${R()*.09})`:`rgba(255,250,236,${R()*.1})`;x.fillRect(xx,y,bl,ch)}
   x.fillStyle=bump?"#303030":"rgba(84,66,44,.32)";x.fillRect(xx,y,2,ch);xx+=bl}
  x.fillStyle=bump?"#303030":"rgba(84,66,44,.38)";x.fillRect(0,y,w,2)}
 if(!bump)for(let i=0;i<16000;i++){const v=R();x.fillStyle=v<.5?`rgba(90,72,48,${.03+R()*.05})`:`rgba(255,248,230,${.03+R()*.05})`;x.fillRect(R()*w,R()*h,1+R()*3,1+R()*2)}
 for(let i=0;i<1300;i++){const l=2+R()*11;x.fillStyle=bump?`rgba(25,25,25,${.5+R()*.4})`:`rgba(108,90,62,${.22+R()*.3})`;x.fillRect(R()*w,R()*h,l,1+R()*1.6)}}}
const tTrav=ct(512,512,[4,4],travDraw(false)),bTrav=lin(ct(512,512,[4,4],travDraw(true)));
/* tufa (lapis Gabinus): grey brown blocks 0.6 x 1.2 m; texture 2.4 m */
function tufaDraw(bump){return (x,w,h)=>{const R=rnd(23);x.fillStyle=bump?"#808080":"#a39a86";x.fillRect(0,0,w,h);
 if(!bump)for(let i=0;i<9000;i++){const v=R();x.fillStyle=v<.5?`rgba(60,52,40,${.05+R()*.08})`:`rgba(230,222,205,${.04+R()*.06})`;x.fillRect(R()*w,R()*h,1+R()*3,1+R()*3)}
 for(let i=0;i<500;i++){x.fillStyle=bump?"rgba(30,30,30,.5)":"rgba(50,44,34,.35)";x.beginPath();x.arc(R()*w,R()*h,.6+R()*2,0,7);x.fill()}
 const ch=h/4;for(let r=0;r<4;r++){const y=r*ch;x.fillStyle=bump?"#2e2e2e":"rgba(70,60,45,.45)";x.fillRect(0,y,w,2);const off=r%2?w/4:0;for(let k=0;k<2;k++)x.fillRect(off+k*w/2,y,2,ch)}}}
const tTufa=ct(256,256,[2.4,2.4],tufaDraw(false)),bTufa=lin(ct(256,256,[2.4,2.4],tufaDraw(true)));
/* opus testaceum: thin red bricks in grey white mortar, a course of bipedales every 1.2 m; texture 1.2 m */
function brickDraw(bump){return (x,w,h)=>{const R=rnd(31);x.fillStyle=bump?"#5a5a5a":"#cbbfa6";x.fillRect(0,0,w,h);const n=18,ch=h/n;
 for(let r=0;r<n;r++){const big=r===0;const y=r*ch+ch*.22,bh=ch*(big?.78:.62);let xx=-R()*30;while(xx<w){const bl=big?w*.5:18+R()*26;
   if(bump)x.fillStyle=`rgb(${150+R()*30|0},${150+R()*30|0},${150+R()*30|0})`;else{const t=R();x.fillStyle=`rgb(${150+t*50|0},${70+t*30|0},${44+t*20|0})`}
   x.fillRect(xx+1,y,bl-2,bh);xx+=bl}}
 if(!bump)for(let i=0;i<3000;i++){x.fillStyle=`rgba(0,0,0,${R()*.08})`;x.fillRect(R()*w,R()*h,2,2)}}}
const tBrick=ct(256,256,[1.2,1.2],brickDraw(false)),bBrick=lin(ct(256,256,[1.2,1.2],brickDraw(true)));
/* stucco of the corridors: warm white, mottled, faint stains; texture 3 m */
const tStucco=ct(256,256,[3,3],(x,w,h)=>{const R=rnd(41);x.fillStyle="#e4dac4";x.fillRect(0,0,w,h);
 for(let i=0;i<60;i++){const g=x.createRadialGradient(0,0,1,0,0,30+R()*60);const c=R()<.5?"150,130,100":"255,250,240";g.addColorStop(0,`rgba(${c},${.05+R()*.06})`);g.addColorStop(1,`rgba(${c},0)`);
  x.save();x.translate(R()*w,R()*h);x.fillStyle=g;x.fillRect(-90,-90,180,180);x.restore()}
 for(let i=0;i<5000;i++){x.fillStyle=`rgba(90,75,55,${R()*.06})`;x.fillRect(R()*w,R()*h,1,1+R()*3)}});
/* marble seats and revetment: Luna marble slabs 1.2 m, joints, soft veins; texture 2.4 m */
function marbDraw(bump){return (x,w,h)=>{const R=rnd(53);x.fillStyle=bump?"#808080":"#ece6da";x.fillRect(0,0,w,h);
 if(!bump){for(let i=0;i<7000;i++){x.fillStyle=`rgba(${R()<.5?"150,140,128":"255,255,250"},${R()*.06})`;x.fillRect(R()*w,R()*h,1+R()*2,1+R()*2)}
  for(let i=0;i<14;i++){x.strokeStyle=`rgba(120,116,110,${.06+R()*.1})`;x.lineWidth=.6+R()*1.6;x.beginPath();let px=R()*w,py=R()*h;x.moveTo(px,py);for(let k=0;k<5;k++){px+=(R()-.3)*60;py+=(R()-.5)*40;x.lineTo(px,py)}x.stroke()}}
 x.fillStyle=bump?"#383838":"rgba(110,100,86,.28)";for(let k=0;k<2;k++){x.fillRect(0,k*h/2,w,1.5);x.fillRect(k*w/2+(k?0:w/4),0,1.5,h)}}}
const tMarb=ct(256,256,[2.4,2.4],marbDraw(false)),bMarb=lin(ct(256,256,[2.4,2.4],marbDraw(true)));
/* weathered planks 0.25 m wide; texture 2 m */
const tWood=ct(256,256,[2,2],(x,w,h)=>{const R=rnd(61);x.fillStyle="#7a6146";x.fillRect(0,0,w,h);const n=8;
 for(let k=0;k<n;k++){const y=k*h/n;const t=R();x.fillStyle=`rgb(${105+t*40|0},${82+t*30|0},${58+t*22|0})`;x.fillRect(0,y+1,w,h/n-2);
  for(let i=0;i<40;i++){x.strokeStyle=`rgba(50,35,22,${.1+R()*.2})`;x.lineWidth=.8;x.beginPath();const yy=y+R()*h/n;x.moveTo(0,yy);x.bezierCurveTo(w*.3,yy+(R()-.5)*4,w*.6,yy+(R()-.5)*4,w,yy);x.stroke()}
  x.fillStyle="rgba(30,20,12,.6)";x.fillRect(0,y,w,1.5);const jx=R()*w;x.fillRect(jx,y,1.5,h/n)}});
/* bronze lattice of the podium balustrade: transparent holes; texture 0.5 m */
const tGrille=(()=>{const t=ct(128,128,[.5,.5],(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle="#6b4c2c";x.lineWidth=7;
 for(let k=-1;k<=2;k++){x.beginPath();x.moveTo(k*w/2,0);x.lineTo(k*w/2+w,h);x.stroke();x.beginPath();x.moveTo(k*w/2+w,0);x.lineTo(k*w/2,h);x.stroke()}
 x.lineWidth=10;x.strokeRect(0,0,w,h)});return t})();
const tGran=ct(128,128,[1,1],(x,w,h)=>{const R=rnd(71);x.fillStyle="#8d8a86";x.fillRect(0,0,w,h);for(let i=0;i<4000;i++){const v=R();x.fillStyle=v<.4?"rgba(30,28,28,.6)":v<.7?"rgba(220,215,210,.5)":"rgba(150,110,100,.4)";x.fillRect(R()*w,R()*h,1+R()*2,1+R()*2)}});
const tPorph=ct(128,128,[1,1],(x,w,h)=>{const R=rnd(73);x.fillStyle="#5e1f22";x.fillRect(0,0,w,h);for(let i=0;i<3000;i++){x.fillStyle=R()<.7?"rgba(220,190,180,.5)":"rgba(20,5,5,.5)";x.fillRect(R()*w,R()*h,1,1)}});
function std(o){return new THREE.MeshStandardMaterial(Object.assign({side:DS},o))}
MAT.cTrav=std({map:tTrav,bumpMap:bTrav,bumpScale:.035,roughness:.86});
MAT.cTufa=std({map:tTufa,bumpMap:bTufa,bumpScale:.03,roughness:.95});
MAT.cBrick=std({map:tBrick,bumpMap:bBrick,bumpScale:.025,roughness:.92});
MAT.cStucco=std({map:tStucco,roughness:.93});
MAT.cMarb=std({map:tMarb,bumpMap:bMarb,bumpScale:.015,roughness:.42,envMapIntensity:.5});
MAT.cWood=std({map:tWood,roughness:.9});
/* the fronts of the seat rows a shade darker than the seats, so the rows read as steps from any side */
MAT.cMarbR=std({map:tMarb,bumpMap:bMarb,bumpScale:.015,roughness:.5,color:0xc9c0b0});
MAT.cWoodR=std({map:tWood,roughness:.95,color:0xa89580});
/* the velarium: linen in long panels sewn edge to edge, unbleached with a dyed band at the seams (estimated) */
MAT.cVel=new THREE.MeshStandardMaterial({side:DS,roughness:1,map:K.canvasTex(64,256,(x,w,h)=>{const R=rnd(71);x.fillStyle="#e9dfc6";x.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){x.fillStyle=`rgba(120,100,70,${R()*.07})`;x.fillRect(R()*w,R()*h,1,1+R()*6)}
 x.fillStyle="rgba(168,72,48,.85)";x.fillRect(0,0,5,h);x.fillRect(w-5,0,5,h);x.fillStyle="rgba(120,96,64,.35)";for(let y=0;y<h;y+=32)x.fillRect(0,y,w,1)},[1,1])});
MAT.cRope=new THREE.MeshStandardMaterial({side:DS,color:0x8a7550,roughness:1});
MAT.cGrille=std({map:tGrille,alphaTest:.5,color:0xc49a62,metalness:.65,roughness:.45});
MAT.cBronze=std({color:0x7a5a34,metalness:.7,roughness:.4});
MAT.cGran=std({map:tGran,roughness:.5,envMapIntensity:.5});
MAT.cPorph=std({map:tPorph,roughness:.35,envMapIntensity:.6});
MAT.cGold=std({color:0xe8c060,metalness:.85,roughness:.3});
MAT.cSandD=new THREE.MeshStandardMaterial({color:0xa58d66,roughness:1});

/* ---------- elliptic coordinates ---------- */
const AI=43,CI=27,UO=51;/* arena semi axes (inside the podium) and the depth of the building to the outer face */
const per=u=>{const a=AI+u,b=CI+u;return Math.PI*(3*(a+b)-Math.sqrt((3*a+b)*(a+3*b)))};
const NT=4000,cum=new Float64Array(NT+1);{let p0=[AI+UO,0];for(let i=1;i<=NT;i++){const t=i/NT*TAU,p=[(AI+UO)*Math.cos(t),(CI+UO)*Math.sin(t)];cum[i]=cum[i-1]+Math.hypot(p[0]-p0[0],p[1]-p0[1]);p0=p}}
const TOT=cum[NT];
const THC=new Map();
function th(f){let v=THC.get(f);if(v!==undefined)return v;let g=f/80;g-=Math.floor(g);const s=g*TOT;let lo=0,hi=NT;while(hi-lo>1){const m=(lo+hi)>>1;if(cum[m]<=s)lo=m;else hi=m}
 v=(lo+(s-cum[lo])/((cum[hi]-cum[lo])||1))/NT*TAU;if(THC.size<200000)THC.set(f,v);return v}
function Q(u,f,y){const t=th(f);return [(AI+u)*Math.cos(t),y,(CI+u)*Math.sin(t)]}
function bayLen(u,f){const a=Q(u,f-.5,0),b=Q(u,f+.5,0);return Math.hypot(a[0]-b[0],a[2]-b[2])}
function nseg(u,fa,fb,step){return Math.max(1,Math.ceil(Math.abs(fb-fa)*per(Math.max(u,-20))/80/(step||3)))}
function uOf(x,z){let lo=-26.99,hi=600;for(let i=0;i<40;i++){const m=(lo+hi)/2;((x/(AI+m))**2+(z/(CI+m))**2>1)?lo=m:hi=m}return (lo+hi)/2}

/* ---------- emitters: triangles collected per material, one geometry each ---------- */
const G={};
function q4(m,a,b,c,d){const A=G[m]||(G[m]=[]);A.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],a[0],a[1],a[2],c[0],c[1],c[2],d[0],d[1],d[2])}
/* a polyline profile [[u,y],...] swept round the ellipse from bay fa to fb */
function strip(m,prof,fa,fb,n,mr){if(fb-fa<1e-6)return;if(!n){let um=-20;for(const p of prof)um=Math.max(um,p[0]);n=nseg(um,fa,fb)}
 const fs=[];for(let i=0;i<=n;i++)fs.push(fa+(fb-fa)*i/n);
 for(let j=0;j+1<prof.length;j++){const [u0,y0]=prof[j],[u1,y1]=prof[j+1];if(Math.abs(u0-u1)<1e-6&&Math.abs(y0-y1)<1e-6)continue;
  const mm_=mr&&Math.abs(u0-u1)<1e-6?mr:m;for(let i=0;i<n;i++)q4(mm_,Q(u0,fs[i],y0),Q(u1,fs[i],y1),Q(u1,fs[i+1],y1),Q(u0,fs[i+1],y0))}}
function capQ(m,f,u0,u1,y0,y1){q4(m,Q(u0,f,y0),Q(u1,f,y0),Q(u1,f,y1),Q(u0,f,y1))}
/* a block between u0..u1, bays fa..fb, heights y0..y1 */
function prism(m,u0,u1,fa,fb,y0,y1,o){o=o||{};if(fb-fa<1e-6||y1-y0<1e-4||u1-u0<1e-4)return;
 strip(m,o.bottom?[[u0,y0],[u0,y1],[u1,y1],[u1,y0],[u0,y0]]:[[u0,y0],[u0,y1],[u1,y1],[u1,y0]],fa,fb,o.n||nseg(u1,fa,fb));
 if(!o.noCaps){capQ(m,fa,u0,u1,y0,y1);capQ(m,fb,u0,u1,y0,y1)}}
/* a wall along the ray of bay line f, thickness t metres, between heights bot(u) and top(u) sampled at us */
function radWall(m,f,t,us,bot,top){const um=(us[0]+us[us.length-1])/2,df=t/bayLen(um,f)/2,fa=f-df,fb=f+df;
 for(let k=0;k+1<us.length;k++){const ua=us[k],ub=us[k+1],ba=bot(ua),bb=bot(ub),ta=top(ua),tb=top(ub);if(ta-ba<.01&&tb-bb<.01)continue;
  for(const ff of[fa,fb])q4(m,Q(ua,ff,ba),Q(ub,ff,bb),Q(ub,ff,tb),Q(ua,ff,ta));q4(m,Q(ua,fa,ta),Q(ub,fa,tb),Q(ub,fb,tb),Q(ua,fb,ta))}
 for(const u of[us[0],us[us.length-1]])if(top(u)-bot(u)>.01)q4(m,Q(u,fa,bot(u)),Q(u,fb,bot(u)),Q(u,fb,top(u)),Q(u,fa,top(u)))}
const range=(a,b,s)=>{const o=[];const n=Math.max(1,Math.ceil((b-a)/s));for(let i=0;i<=n;i++)o.push(a+(b-a)*i/n);return o};
/* a curved wall with openings: ops [{f,w,yb,yt,arch}] (w in metres); arches are cut in slices */
function panel(m,u0,u1,fa,fb,y0,y1,ops){const um=(u0+u1)/2;const cuts=[];
 for(const op of ops||[]){const hw=op.w/2/bayLen(um,op.f);const S=op.arch?8:1;
  for(let s=0;s<S;s++){const a=op.f-hw+2*hw*s/S,b=op.f-hw+2*hw*(s+1)/S;const xc=((s+.5)/S*2-1)*op.w/2;let top=op.yt;
   if(op.arch){const R=op.w/2;top=op.yt-R+Math.sqrt(Math.max(0,R*R-xc*xc))}cuts.push([a,b,op.yb,Math.min(top,y1)])}}
 cuts.sort((p,q)=>p[0]-q[0]);let f=fa;
 for(const [a,b,yb,yt] of cuts){if(a>f+1e-6)prism(m,u0,u1,f,a,y0,y1);if(yb>y0+1e-3)prism(m,u0,u1,a,b,y0,yb,{n:1});if(yt<y1-1e-3)prism(m,u0,u1,a,b,yt,y1,{n:1,bottom:true});f=b}
 if(fb>f+1e-6)prism(m,u0,u1,f,fb,y0,y1)}
/* height of a profile at u (its non vertical segment over u) */
function hAt(prof,u){for(let j=0;j+1<prof.length;j++){const [a,ya]=prof[j],[b,yb]=prof[j+1];if(Math.abs(b-a)<1e-6)continue;const lo=Math.min(a,b),hi=Math.max(a,b);if(u>=lo-1e-9&&u<=hi+1e-9)return ya+(yb-ya)*(u-a)/(b-a)}return null}
/* vertical faces at bay line f closing the gap between two profiles (side of a stair cut into the seats) */
function capBetween(m,f,pa,pb){const us=new Set();for(const p of pa.concat(pb))us.add(+p[0].toFixed(4));const L=[...us].sort((a,b)=>a-b);
 for(let k=0;k+1<L.length;k++){const a=L[k],b=L[k+1];if(b-a<1e-4)continue;const mid=(a+b)/2;const ya=hAt(pa,mid),yb=hAt(pb,mid);if(ya==null||yb==null||Math.abs(ya-yb)<.005)continue;
  const lo=Math.min(ya,yb),hi=Math.max(ya,yb);q4(m,Q(a,f,lo),Q(b,f,lo),Q(b,f,hi),Q(a,f,hi))}}
/* rows of seats: riser then tread, n rows of rise r and depth t from (u0,yb) */
function rows(u0,yb,r,t,n){const p=[];for(let k=0;k<n;k++){p.push([u0+k*t,yb+k*r],[u0+k*t,yb+(k+1)*r])}p.push([u0+n*t,yb+n*r]);return p}
/* a staircase from the low end (ua,ya) to the high end (ub,yb), risers no higher than mr */
function stairP(ua,ya,ub,yb,mr){const n=Math.max(1,Math.ceil((yb-ya)/mr-1e-6)),du=(ub-ua)/n,dy=(yb-ya)/n;const p=[[ua,ya]];for(let k=0;k<n;k++){p.push([ua+k*du,ya+(k+1)*dy],[ua+(k+1)*du,ya+(k+1)*dy])}return p}
/* a frame on the ellipse at (u,f): x along the ring, y up, z outward */
function frameAt(u,f){const p=Q(u,f,0),a=Q(u,f-.01,0),b=Q(u,f+.01,0);let n=new V3(b[2]-a[2],0,-(b[0]-a[0])).normalize();if(n.x*p[0]+n.z*p[2]<0)n.negate();
 const t=new V3(n.z,0,-n.x);return new M4().makeBasis(t,new V3(0,1,0),n).setPosition(p[0],0,p[2])}
const T4=(x,y,z)=>new M4().makeTranslation(x,y,z);
const S4=(x,y,z)=>new M4().makeScale(x,y,z);
function mm(...a){const r=new M4();for(const m of a)r.multiply(m);return r}
const UB=new THREE.BoxGeometry(1,1,1).translate(0,.5,0);
function lbox(Fw,mat,x,y,z,sx,sy,sz){K.put(UB,mat,mm(Fw,T4(x,y,z),S4(sx,sy,sz)))}
function lathe(pts,seg,ph0,phl){return new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg,ph0||0,phl||TAU)}
/* half lathes facing local +z (engaged columns) */
const HL=(pts,seg)=>lathe(pts,seg||10,-Math.PI/2,Math.PI);
const HSHAFT=(()=>{const g=new THREE.CylinderGeometry(1,1.04,1,12,1,true,-Math.PI/2,Math.PI);g.translate(0,.5,0);return g})();
const SHAFT=(()=>{const g=new THREE.CylinderGeometry(1,1.06,1,14,1,true);g.translate(0,.5,0);return g})();
const TUSB=HL([[0,0],[1.35,0],[1.35,.18],[1.25,.3],[1.08,.42],[1,.5]]),TUSC=HL([[1,0],[1.08,.1],[1.12,.22],[1.3,.34],[1.3,.5],[0,.5]]);
const ATTB=HL([[0,0],[1.4,0],[1.4,.2],[1.3,.3],[1.15,.42],[1.18,.5],[1.06,.6],[1,.66]]);
const CORC=HL([[1,0],[1.05,.45],[1.15,1.0],[1.35,1.45],[1.5,1.6],[1.5,1.8],[0,1.8]],12);
const IONC=(()=>{const g=HL([[1,0],[1.08,.1],[1.12,.25],[0,.25]]);return g})();
const VOL=new THREE.CylinderGeometry(.32,.32,.9,10).rotateX(Math.PI/2);
const FCAP=lathe([[1,0],[1.05,.45],[1.15,1.0],[1.35,1.45],[1.5,1.6],[1.5,1.8],[0,1.8]],14);
const FBASE=lathe([[0,0],[1.4,0],[1.4,.2],[1.3,.3],[1.15,.42],[1.18,.5],[1.06,.6],[1,.66]],14);
/* a draped standing figure, 1 m tall (scaled per use) */
const FIGB=lathe([[0,0],[.17,0],[.17,.05],[.15,.12],[.14,.45],[.12,.6],[.15,.7],[.14,.78],[.08,.82],[.05,.85],[0,.86]],10);
const FIGH=new THREE.SphereGeometry(.07,8,6).translate(0,.92,0);

/* ---------- the amphitheatre ---------- */
K.B.amphi=function(b){
 const y0=K.heightAt(b.cx,b.cz)-.5;const F=K.frame(b.cx,b.cz,b.ang,y0);const T=K.T;
 window.__amphiQ=function(u,f,y){const q=Q(u,f,y||0);const v=new K.THREE.Vector3(q[0],q[1],q[2]).applyMatrix4(F);return [v.x,v.y,v.z]};window.__colY0=y0;{const Fi=F.clone().invert();window.__amphiUF=function(x,z){const v=new K.THREE.Vector3(x,0,z).applyMatrix4(Fi);let best=[0,0],bd=1e9;for(let f=0;f<80;f+=.02){const t=th(f),c=Math.cos(t),s2=Math.sin(t);const u=(v.x-AI*c)*c+(v.z-CI*s2)*s2;const d=Math.hypot(v.x-(AI+u)*c,v.z-(CI+u)*s2);if(d<bd){bd=d;best=[+u.toFixed(2),+f.toFixed(2)]}}return best}}
 /* the ground: dug out under the building (corridors, hypogeum and the gallery below are real floors now), level round it */
 {const a=b.ang*Math.PI/180,c=Math.cos(a),s=Math.sin(a);for(let j=0;j<T.nz;j++)for(let i=0;i<T.nx;i++){const x=T.x0+i*T.step,z=T.z0+j*T.step,dx=x-b.cx,dz=z-b.cz;
  const u=uOf(dx*c+dz*s,-dx*s+dz*c);const k=j*T.nx+i;if(u<45)T.h[k]=Math.round((y0-6.6)*10);else if(u<70)T.h[k]=Math.round(y0*10);else if(u<82){const w=(u-70)/12;T.h[k]=Math.round(y0*10*(1-w)+T.h[k]*w)}}}
 const FULL=[-.5,79.5];
 const isAx=i=>i%20===0,GATE=i=>i===0||i===40,BOX=i=>i===20||i===60;
 const VA=i=>(i%10===5)||BOX(i);/* podium vomitoria: stairs from the inner ambulatory */
 const VB=i=>i%5===2;/* vomitoria onto the first praecinctio: stairs from the ground floor */
 const VC=i=>i%5===4;/* vomitoria onto the second praecinctio: stairs from the first floor */
 const GAL=i=>i===1;/* the stair down to the hypogeum gallery */
 const PASS=i=>!VB(i)&&!GAL(i);/* level radial passages on the ground floor */

 /* ===== the cavea, zone by zone ===== */
 const ZA=[[0,4.0],[1.8,4.0],[1.8,4.35],[3.2,4.35],[3.2,4.7],[4.6,4.7]];
 const rB={u0:5.2,yb:6.3,r:.4,t:.75,n:14},rC={u0:17.9,yb:13.5,r:.45,t:.75,n:9},rD={u0:26.55,yb:19.0,r:(22.35-19)/6,t:.75,n:6},rE={u0:33.4,yb:27.35,r:.55,t:.9,n:12};
 const end=r=>[r.u0+r.n*r.t,r.yb+r.n*r.r];
 const ZB=[[4.6,4.7],[4.6,6.3],...rows(rB.u0,rB.yb,rB.r,rB.t,rB.n),[17.3,11.9]];
 const ZC=[[17.3,11.9],[17.3,13.5],...rows(rC.u0,rC.yb,rC.r,rC.t,rC.n),[26.05,17.55]];
 const ZD=[[26.05,17.55],[26.05,19.0],...rows(rD.u0,rD.yb,rD.r,rD.t,rD.n),[32.6,22.35]];
 const ZE=rows(rE.u0,rE.yb,rE.r,rE.t,rE.n);
 const SB=[...stairP(4.6,4.7,...end(rB),.28),[17.3,11.9]];
 const SC=[...stairP(17.3,11.9,...end(rC),.3),[26.05,17.55]];
 const SD=[...stairP(26.05,17.55,...end(rD),.3),[32.6,22.35]];
 const SE=stairP(33.4,27.35,...end(rE),.3);
 const ALLP=[ZA,ZB,ZC,ZD,ZE,[[44.2,33.95],[48.6,33.95]]];
 const profAt=u=>{for(const p of ALLP){const h=hAt(p,u);if(h!=null)return h}return 0};
 /* a vomitorium: the floor runs in at the walkway level, the rows above the door are cut away until they clear the lintel */
 function vom(r,uF,yd){const dt=yd+2.2;let k=0;while(r.yb+(k+1)*r.r<dt+.3)k++;const uK=r.u0+k*r.t;
  const bank=[[uK,dt],[uK,r.yb+(k+1)*r.r]];for(let j=k+1;j<r.n;j++)bank.push([r.u0+j*r.t,r.yb+j*r.r],[r.u0+j*r.t,r.yb+(j+1)*r.r]);bank.push(end(r));
  return {floor:[[uF,yd],[uK+.6,yd]],bank,uK,uT:uK+.6,yd}}
 const VBm=vom(rB,4.6,4.7),VCm=vom(rC,17.3,11.9),VDm=vom(rD,26.05,17.55);
 /* tails of the zone profiles after the rows (the walkways) */
 VBm.bank.push([17.3,11.9]);VCm.bank.push([26.05,17.55]);VDm.bank.push([32.6,22.35]);
 const scW=(u,f,w)=>w/bayLen(u,f);
 function zone(mat,stdP,spans,scP,sideMat){/* spans: [{a,b,kind,v}] sorted; the rest is plain rows */
  spans.sort((p,q)=>p.a-q.a);let f=spans.length?spans[0].a:FULL[0];const stop=f+80;
  const R_=mat+"R";
  for(const s of spans){if(s.a>f+1e-6)strip(mat,stdP,f,s.a,0,R_);
   if(s.kind==="sc"){strip(mat,scP,s.a,s.b,0,R_);capBetween(sideMat||mat,s.a,stdP,scP);capBetween(sideMat||mat,s.b,stdP,scP)}
   else if(s.kind==="vom"){strip(mat,s.v.floor,s.a,s.b);strip(mat,s.v.bank,s.a,s.b,0,R_)}
   f=s.b}
  if(stop>f+1e-6)strip(mat,stdP,f,stop,0,R_)}
 const scSpans=(list,u,w)=>list.map(c=>{const h=scW(u,c,w)/2;return {a:c-h,b:c+h,kind:"sc"}});
 const vomSpans=(pred,v)=>{const o=[];for(let i=0;i<80;i++)if(pred(i))o.push({a:i-.5,b:i+.5,kind:"vom",v});return o};
 const every=(start,step)=>{const o=[];for(let c=start;c<start+80-1e-6;c+=step)o.push(c);return o};
 /* podium terrace: three low steps for the chairs of the senators; the boxes on the minor axis replace it */
 {const sp=[];for(const c of[20,60])sp.push({a:c-1.1,b:c+1.1,kind:"box"});zone("cMarb",ZA,sp)}
 zone("cMarb",ZB,vomSpans(VA,VBm).concat(scSpans(every(3.5,5),11,1.5)),SB);
 zone("cMarb",ZC,vomSpans(VB,VCm).concat(scSpans(every(4.0,5),21,1.5)),SC);
 zone("cMarb",ZD,vomSpans(VC,VDm).concat(scSpans(every(1.0,5),29,1.5)),SD);
 zone("cWood",ZE,scSpans(every(0,2.5),38,1.5),SE,"cWood");
 /* parapet on the high wall in front of the wooden seats */
 prism("cMarb",32.6,32.9,FULL[0],FULL[1],27.35,28.25,{noCaps:true});
 /* cheek walls of the vomitoria: parapets beside the cut, then walls down the stairwell */
 const cheek=(i,r,v,uA,uB,bot)=>{for(const f of[i-.5,i+.5])radWall("cMarb",f,.5,range(uA,uB,.375),bot,u=>u<v.uK?profAt(u)+.9:profAt(u)-.02)};
 for(let i=0;i<80;i++){if(VA(i))cheek(i,rB,VBm,4.6,17.25,()=>0);if(VB(i))cheek(i,rC,VCm,17.3,21.6,()=>5.4);if(VC(i))cheek(i,rD,VDm,26.05,VDm.uK,u=>profAt(u)-.02)}

 /* ===== podium: marble face, foundation below the arena, balustrade ===== */
 {const ops=[];for(const c of[0,40])ops.push({f:c,w:3.6,yb:0,yt:3.6,arch:true});
  panel("cMarb",0,.6,FULL[0],FULL[1],0,4.0,ops);
  panel("cBrick",0,.6,FULL[0],FULL[1],-6.2,0,[{f:1,w:2.2,yb:-6.2,yt:-3.4,arch:true}]);
  /* base and crown mouldings toward the arena */
  strip("cMarb",[[0,0],[-.25,0],[-.25,.25],[-.12,.4],[0,.5]],FULL[0],FULL[1]);strip("cMarb",[[0,3.6],[-.08,3.7],[-.2,3.85],[-.25,4.0],[0,4.0]],FULL[0],FULL[1]);
  /* balustrade: marble plinth, bronze lattice, posts at the bay lines; open at the boxes */
  const bal=[[60+1.1,80+20-1.1],[20+1.1,60-1.1]];
  for(const [a,b2] of bal){prism("cMarb",0,.35,a,b2,4.0,4.3);strip("cGrille",[[.18,4.3],[.18,5.15]],a,b2);prism("cBronze",.1,.26,a,b2,5.15,5.25)}
  for(let i=0;i<80;i++){const f=i+.5;if(Math.abs(f-20)<1.2||Math.abs(f-60)<1.2)continue;const h=.3/bayLen(.2,f)/2;prism("cMarb",0,.35,f-h,f+h,4.3,5.3)}}
 /* the boxes: platforms out over the arena; the emperor's on the north with a canopy on porphyry columns and gilt Victories */
 for(const c of[20,60]){const a=c-1.1,b2=c+1.1;strip("cMarb",[[-1.6,4.7],[4.6,4.7]],a,b2);prism("cMarb",-1.6,-1.1,a,b2,0,5.7);
  strip("cMarb",[[-1.6,0],[-1.85,0],[-1.85,.3],[-1.6,.45]],a,b2);strip("cMarb",[[-1.6,5.4],[-1.75,5.55],[-1.75,5.7],[-1.1,5.7]],a,b2);
  for(const f of[a,b2])radWall("cMarb",f,.4,[-1.6,0,0,4.6],u=>u<0?0:4.7,u=>5.7);
  if(c===60){for(const [u,f] of[[-.8,a+.25],[-.8,c-.35],[-.8,c+.35],[-.8,b2-.25],[4.1,a+.25],[4.1,b2-.25]]){const Fp=mm(F,frameAt(u,f));
    K.put(FBASE,"cMarb",mm(Fp,T4(0,4.7,0),S4(.3,.3,.3)));K.put(SHAFT,"cPorph",mm(Fp,T4(0,4.9,0),S4(.26,4.6,.26)));K.put(FCAP,"cGold",mm(Fp,T4(0,9.5,0),S4(.28,.28,.28)))}
   prism("cMarb",-1.9,4.6,a-.05,b2+.05,10.0,10.6,{bottom:true});strip("cGold",[[-1.9,10.6],[-2.0,10.75],[-1.9,10.85]],a-.05,b2+.05);
   for(const f of[a+.15,b2-.15]){const Fp=mm(F,frameAt(-1.5,f));K.put(FIGB,"cGold",mm(Fp,T4(0,10.6,0),S4(1.9,1.9,1.9)));K.put(FIGH,"cGold",mm(Fp,T4(0,10.6,0),S4(1.9,1.9,1.9)));
    for(const sx of[-1,1])lbox(Fp,"cGold",sx*.32,12.0,-.2,.08,.9,.5)}}}

 /* ===== the inner ambulatory (ambIII), the radial zone and the stairs ===== */
 strip("cTrav",[[17.4,0],[21.6,0]],FULL[0],FULL[1]);prism("cStucco",17.4,21.6,FULL[0],FULL[1],5.0,5.4,{bottom:true,noCaps:true});
 {const inn=[],out=[];for(let i=0;i<80;i++){if(VA(i))inn.push({f:i,w:2.0,yb:0,yt:3.4,arch:true});if(GATE(i)){inn.push({f:i,w:3.6,yb:0,yt:4.6,arch:true});out.push({f:i,w:3.6,yb:0,yt:4.6,arch:true})}
   else if(PASS(i))out.push({f:i,w:2.2,yb:0,yt:3.6,arch:true})}
  panel("cBrick",17.4,18,FULL[0],FULL[1],0,5.0,inn);panel("cBrick",21,21.6,FULL[0],FULL[1],0,5.0,out)}
 /* radial walls under the cavea (tufa), from the inner ambulatory to the third ring */
 const topR=u=>u<32.6?profAt(u)-.02:21.45;
 for(let i=0;i<80;i++)radWall("cTufa",i+.5,.9,range(21.6,38.9,.75),()=>0,topR);
 /* level passages: floor, stucco ceiling */
 for(let i=0;i<80;i++)if(PASS(i)){strip("cTrav",[[21.6,0],[38.9,0]],i-.5,i+.5);prism("cStucco",21.6,38.9,i-.5,i+.5,5.0,5.4,{bottom:true,noCaps:true})}
 /* gates on the long axis: straight through to the arena under the podium */
 for(const c of[0,40]){strip("cTrav",[[0,0],[17.4,0]],c-.5,c+.5);prism("cStucco",.6,17.4,c-.5,c+.5,3.6,4.0,{bottom:true,noCaps:true});
  for(const f of[c-.5,c+.5])radWall("cTufa",f,.6,[.6,17.4],()=>0,()=>4.0)}
 /* stairs to the podium (and to the boxes): up from the inner ambulatory to the vomitoria in the podium wall */
 for(let i=0;i<80;i++)if(VA(i)){strip("cTrav",stairP(18,0,VBm.uT,4.7,.3),i-.5,i+.5)}
 /* stairs from the ground floor up to the first praecinctio */
 for(let i=0;i<80;i++)if(VB(i)){strip("cTrav",stairP(38.9,0,VCm.uT,11.9,.3),i-.5,i+.5)}
 /* stairs from the first floor up to the second praecinctio */
 for(let i=0;i<80;i++)if(VC(i)){strip("cTrav",stairP(38.9,10.5,VDm.uT,17.55,.3),i-.5,i+.5)}
 /* the gallery down to the hypogeum: a stair in bay 1, then a passage under the inner ambulatory and the podium */
 strip("cTrav",stairP(21.6,-6.2,38.9,0,.3),.5,1.5);strip("cTufa",[[0,-6.2],[21.6,-6.2]],.5,1.5);prism("cBrick",0,21.6,.5,1.5,-3.2,-2.8,{bottom:true,noCaps:true});
 prism("cBrick",21.0,21.6,.5,1.5,-2.8,0);prism("cStucco",21.6,38.9,.5,1.5,5.0,5.4,{bottom:true,noCaps:true});
 for(const f of[.5,1.5])radWall("cBrick",f,.6,range(.6,38.9,.75),()=>-6.2,u=>u<21.6?-2.8:0);

 /* ===== rings 3 and 2, the outer ambulatories, floors, vaults and the stairs between floors ===== */
 const holes=(start,u0,u1)=>{const o=[];for(let k=0;k<8;k++)o.push([start+10*k,start+10*k+2]);return o};
 const minus=(list)=>{/* the complement of hole ranges within FULL */const L=list.slice().sort((a,b)=>a[0]-b[0]);const o=[];let f=FULL[0];for(const [a,b2] of L){if(a>f)o.push([f,a]);f=Math.max(f,b2)}if(FULL[1]>f)o.push([f,FULL[1]]);return o};
 const H1=holes(7.5),H2=holes(10.5),H3=holes(13.5);
 /* ground floor */
 strip("cTrav",[[38.9,0],[51,0]],FULL[0],FULL[1]);
 {const o3=[];for(let i=0;i<80;i++)o3.push(GATE(i)?{f:i,w:3.6,yb:0,yt:5.2,arch:true}:{f:i,w:2.4,yb:0,yt:4.6,arch:true});panel("cTufa",38.9,39.7,FULL[0],FULL[1],0,9.6,o3)}
 const ring2=(y0_,y1_,yt)=>{const o=[];for(let i=0;i<80;i++)o.push({f:i,w:bayLen(44,i)-1.8,yb:y0_,yt,arch:true});panel("cTrav",43.2,44.8,FULL[0],FULL[1],y0_,y1_,o)};
 ring2(0,9.6,6.7);
 const vault=(u0,u1,ys,ranges)=>{const r=(u1-u0)/2,c=(u0+u1)/2;const p=[[u0,ys-3]];for(let k=0;k<=10;k++){const a=Math.PI*(1-k/10);p.push([c+r*Math.cos(a),ys+r*Math.sin(a)])}p.push([u1,ys-3]);
  for(const [a,b2] of ranges)strip("cStucco",p,a,b2)};
 vault(44.8,48.6,6.9,[FULL]);vault(39.7,43.2,7.0,minus(H1));
 for(const [a,b2] of minus(H1))prism("cTrav",38.9,48.6,a,b2,9.6,10.5,{noCaps:true});for(const [a,b2] of H1){prism("cTrav",38.9,39.7,a,b2,9.6,10.5);prism("cTrav",43.2,48.6,a,b2,9.6,10.5)}
 const circ=(mat,u0,u1,fa,fb,ya,yb)=>{const n=Math.ceil((yb-ya)/.3),df=(fb-fa)/n,dy=(yb-ya)/n;
  for(let k=0;k<n;k++){const a=fa+k*df,b2=a+df,y=ya+(k+1)*dy;strip(mat,[[u0,y],[u1,y]],a,b2,1);capQ(mat,a,u0,u1,y-dy,y)}
  prism(mat,u0,u1,fb,fb+.4/bayLen(u0,fb),ya,yb)};
 for(const [a,b2] of H1)circ("cTrav",39.7,43.2,a,b2,0,10.5);
 /* first floor */
 {const o3=[];for(let i=0;i<80;i++)if(VC(i))o3.push({f:i,w:2.2,yb:10.5,yt:13.6,arch:true});panel("cTufa",38.9,39.7,FULL[0],FULL[1],10.5,21.45,o3)}
 ring2(10.5,21.45,16.6);
 vault(44.8,48.6,17.6,[FULL]);vault(39.7,43.2,17.6,minus(H2));
 for(const [a,b2] of minus(H2))prism("cTrav",32.6,48.6,a,b2,21.45,22.35,{noCaps:true,bottom:true});for(const [a,b2] of H2){prism("cTrav",32.6,39.7,a,b2,21.45,22.35,{bottom:true});prism("cTrav",43.2,48.6,a,b2,21.45,22.35,{bottom:true})}
 for(const [a,b2] of H2)circ("cTrav",39.7,43.2,a,b2,10.5,22.35);
 /* second floor: the high wall with doors and windows, a corridor under the wooden seats */
 {const o=[];for(let i=0;i<80;i++)o.push(i%2===0?{f:i,w:1.6,yb:22.35,yt:24.95,arch:true}:{f:i,w:1.0,yb:23.6,yt:25.0});panel("cTrav",32.6,33.4,FULL[0],FULL[1],22.35,27.35,o)}
 {const o=[];for(let i=0;i<80;i++)o.push({f:i,w:bayLen(39.3,i)-1.6,yb:22.35,yt:26.2,arch:true});panel("cTufa",38.9,39.7,FULL[0],FULL[1],22.35,26.95,o)}
 ring2(22.35,33.05,29.6);
 prism("cStucco",33.4,43.2,FULL[0],FULL[1],26.95,27.35,{noCaps:true,bottom:true});
 for(const [a,b2] of minus(H3))prism("cTrav",43.2,48.6,a,b2,33.05,33.95,{noCaps:true,bottom:true});for(const [a,b2] of H3)prism("cTrav",43.2,44.8,a,b2,33.05,33.95,{bottom:true});
 for(const [a,b2] of H3)circ("cTrav",44.8,48.6,a,b2,22.35,33.95);
 /* the top colonnade: granite columns, Corinthian capitals, an entablature and a flat roof against the attic */
 for(let i=0;i<80;i++){const Fp=mm(F,frameAt(44.6,i+.5));K.put(FBASE,"cMarb",mm(Fp,T4(0,33.95,0),S4(.42,.42,.42)));
  K.put(SHAFT,"cGran",mm(Fp,T4(0,34.23,0),S4(.4,7.9,.4)));K.put(FCAP,"cMarb",mm(Fp,T4(0,42.13,0),S4(.42,.5,.42)))}
 prism("cMarb",44.15,45.05,FULL[0],FULL[1],43.05,44.25,{noCaps:true,bottom:true});prism("cTrav",44.15,48.6,FULL[0],FULL[1],44.25,44.75,{noCaps:true,bottom:true});
 strip("cMarb",[[44.15,44.25],[44.0,44.4],[43.9,44.6],[44.15,44.75]],FULL[0],FULL[1]);

 /* ===== the outer wall: three arcades and the attic ===== */
 const numOf=i=>{if(isAx(i))return 0;const k=(i-21+80)%80;return Math.floor(k/20)*19+(k%20)+1};
 const ST=[[0,10.5,0,7.05],[10.5,22.35,10.5,18.9],[22.35,33.95,22.35,30.85]];
 for(let i=0;i<80;i++){for(const [ya,yb,ob,ot] of ST)panel("cTrav",48.6,51,i-.5,i+.5,ya,yb,[{f:i,w:4.2,yb:ob,yt:ot,arch:true}]);
  panel("cTrav",48.6,51,i-.5,i+.5,33.95,47.4,i%2===0?[{f:i,w:1.6,yb:36.2,yt:38.6}]:[]);
  const h=4.2/bayLen(49.8,i)/2;prism("cTrav",50.2,50.8,i-h,i+h,10.5,11.6);prism("cTrav",50.2,50.8,i-h,i+h,22.35,23.45);
  const Fb=mm(F,frameAt(51,i));
  /* statues in the upper arches (the coins of Titus show them) */
  for(const y of[11.6,23.45]){K.put(FIGB,"marbleS",mm(Fb,T4(0,y,-.9),S4(2.6,2.6,2.6)));K.put(FIGH,"marbleS",mm(Fb,T4(0,y,-.9),S4(2.6,2.6,2.6)))}
  /* the number over the ground floor arch */
  const N=numOf(i);if(N&&MAT.colNum){const g=new THREE.PlaneGeometry(1.0,.5);const uv=g.attributes.uv;const idx=N-1,u0=(idx%10)/10,v0=1-(Math.floor(idx/10)+1)/8;
   for(let k=0;k<uv.count;k++)uv.setXY(k,u0+uv.getX(k)*.1,v0+uv.getY(k)/8);K.put(g,"colNum",mm(Fb,T4(0,7.6,.08)),true)}
  /* attic: three consoles and three masts of the velarium */
  const bl=bayLen(51,i);for(const sx of[-.3,0,.3]){lbox(Fb,"cTrav",sx*bl,44.5,.3,.5,.75,.7);K.put(SHAFT,"cWood",mm(Fb,T4(sx*bl,45.25,.45),S4(.17,11.5,.17)))}
  if(i%2===0)lbox(Fb,"dark",0,36.2,-1.0,1.5,2.4,.1)}
 /* engaged columns and pilasters on the piers */
 for(let i=0;i<80;i++){const Fp=mm(F,frameAt(51,i+.5));
  K.put(TUSB,"cTrav",mm(Fp,S4(.58,.58,.58)));K.put(HSHAFT,"cTrav",mm(Fp,T4(0,.29,0),S4(.55,7.32,.55)));K.put(TUSC,"cTrav",mm(Fp,T4(0,7.61,0),S4(.58,1.08,.58)));
  lbox(Fp,"cTrav",0,4.75,.08,2.4,.28,.16);
  lbox(Fp,"cTrav",0,10.5,.0,1.55,1.95,1.0);lbox(Fp,"cTrav",0,12.2,.0,1.75,.25,1.1);
  K.put(ATTB,"cTrav",mm(Fp,T4(0,12.45,0),S4(.5,.5,.5)));K.put(HSHAFT,"cTrav",mm(Fp,T4(0,12.78,0),S4(.5,6.97,.5)));K.put(IONC,"cTrav",mm(Fp,T4(0,19.75,0),S4(.52,1.6,.52)));
  lbox(Fp,"cTrav",0,20.0,.1,1.5,.25,.6);for(const sx of[-1,1])K.put(VOL,"cTrav",mm(Fp,T4(sx*.55,19.98,.3),S4(.8,.8,.6)));
  lbox(Fp,"cTrav",0,22.35,0,1.5,2.1,.95);lbox(Fp,"cTrav",0,24.2,0,1.7,.25,1.05);
  K.put(ATTB,"cTrav",mm(Fp,T4(0,24.45,0),S4(.48,.48,.48)));K.put(HSHAFT,"cTrav",mm(Fp,T4(0,24.77,0),S4(.48,5.6,.48)));K.put(CORC,"cTrav",mm(Fp,T4(0,30.37,0),S4(.5,.82,.5)));
  lbox(Fp,"cTrav",0,34.9,.1,.95,11.1,.2);lbox(Fp,"cTrav",0,45.9,.1,1.25,.6,.35);
  /* imposts of the arches */
  lbox(Fp,"cTrav",0,16.0,.06,2.6,.25,.12);lbox(Fp,"cTrav",0,27.95,.06,2.6,.25,.12)}
 /* entablatures, the attic plinth and the crowning cornice run round the whole building */
 const ent=(y,h)=>[[51,y],[51.12,y],[51.12,y+h*.3],[51.18,y+h*.32],[51.18,y+h*.68],[51.3,y+h*.74],[51.5,y+h*.86],[51.62,y+h],[51,y+h]];
 strip("cTrav",ent(8.15,2.35),FULL[0],FULL[1]);strip("cTrav",ent(20.25,2.1),FULL[0],FULL[1]);strip("cTrav",ent(31.85,2.1),FULL[0],FULL[1]);
 strip("cTrav",[[51,33.95],[51.28,33.95],[51.28,34.9],[51,34.9]],FULL[0],FULL[1]);
 strip("cTrav",[[51,47.4],[51.15,47.55],[51.2,47.85],[51.7,48.05],[51.95,48.3],[52.0,48.5],[48.6,48.5]],FULL[0],FULL[1]);
 /* the platea of travertine with its ring of cippi */
 strip("cTrav",[[51,.04],[68.5,.04]],FULL[0],FULL[1]);
 for(let i=0;i<80;i++){const Fc=mm(F,frameAt(67.6,i));lbox(Fc,"cTrav",0,0,0,.55,1.55,.55);lbox(Fc,"cTrav",0,1.55,0,.65,.12,.65)}

 /* ===== the arena and the hypogeum ===== */
 {const g=new THREE.CircleGeometry(1,72);g.rotateX(-Math.PI/2);K.put(g,"sand",mm(F,T4(0,0,0),S4(AI,1,CI)));
  const w=new THREE.CircleGeometry(1,72);w.rotateX(Math.PI/2);K.put(w,"cWood",mm(F,T4(0,-.25,0),S4(AI,1,CI)));
  const fl=new THREE.CircleGeometry(1,72);fl.rotateX(-Math.PI/2);K.put(fl,"cTufa",mm(F,T4(0,-6.2,0),S4(AI,1,CI)))}
 /* curved corridors along the ellipse, openings every five bays */
 const cOps=[];for(let i=0;i<80;i+=5)cOps.push({f:i,w:1.8,yb:-6.2,yt:-2.4,arch:true});
 panel("cBrick",-3.6,-3.0,FULL[0],FULL[1],-6.2,-.3,cOps);panel("cBrick",-7.2,-6.6,FULL[0],FULL[1],-6.2,-.3,cOps);
 /* the central passage and the straight corridors either side, with cross passages */
 {const a2=AI-7.2,c2=CI-7.2;for(const zc of[2.0,4.8,7.6,10.4,13.2,16.0])for(const sz of[-1,1]){const z=sz*zc,ze=zc+.4;if(ze>=c2)continue;const xm=a2*Math.sqrt(1-(ze/c2)**2)-.2;
   const cuts=[-24,-12,0,12,24].filter(x=>Math.abs(x)<xm-1);let x0=-xm;for(const xc of cuts.concat([xm+.8])){const x1=xc-.8;if(x1>x0+.2)K.box(F,"cBrick",(x0+x1)/2,-6.2,z,x1-x0,5.9,.8);x0=xc+.8}}}
 /* 28 lifts on the outer rim: wooden frames and cages; their trapdoors show as lines in the sand */
 for(let k=0;k<28;k++){const f=(k+.5)*80/28+.6;const Fl=mm(F,frameAt(-1.5,f));
  for(const sx of[-.55,.55])for(const sz of[-.55,.55])lbox(Fl,"cWood",sx,-6.2,sz,.16,5.85,.16);
  lbox(Fl,"cWood",0,-6.2,0,1.0,.12,1.0);for(const sx of[-.45,.45])lbox(Fl,"cWood",sx,-6.08,0,.06,1.3,.9);lbox(Fl,"cWood",0,-4.8,0,1.0,.1,1.0);
  const Fs=mm(F,frameAt(-1.5,f));for(const [x,z,sx,sz] of[[0,-.65,1.3,.06],[0,.65,1.3,.06],[-.65,0,.06,1.3],[.65,0,.06,1.3]])lbox(Fs,"cSandD",x,.005,z,sx,.015,sz)}

 /* ===== the velarium: linen awning over the cavea (Martial, Lucretius, Ammianus; the 240 masts on the attic) =====
    Ropes run from each mast top inward and down to a rope ring above the podium; the cloth hangs between them in
    panels that sag a little, and the arena stays open to the sky. How it was rigged is not recorded: the slope, the
    sag, the size of the opening and the anchor ropes to the cippi of the platea are estimates. */
 {const uO=51.45,yO=56.6,uI=3.0,yI=45.0,NR=12,NA=4,SAG=.9;
  const fM=[];for(let i=0;i<80;i++)for(const sx of[-.3,0,.3])fM.push(i+sx);
  const yAt=t=>yO+(yI-yO)*t-1.4*Math.sin(Math.PI*t);/* t 0 at the masts, 1 at the ring; the ropes hang a little */
  const pos=[],uv=[];
  for(let k=0;k<fM.length;k++){const fa=fM[k],fb=k+1<fM.length?fM[k+1]:fM[0]+80;
   const P=(i,j)=>{const t=i/NR,w=j/NA,u=uO+(uI-uO)*t,f=fa+(fb-fa)*w;return Q(u,f,yAt(t)-SAG*Math.sin(Math.PI*w)*Math.sin(Math.PI*Math.min(1,t*1.15)))};
   const UVp=(i,j)=>[j/NA,(uO-uI)*i/NR/8];
   for(let i=0;i<NR;i++)for(let j=0;j<NA;j++){const A=P(i,j),B=P(i+1,j),C=P(i+1,j+1),D=P(i,j+1);const a2=UVp(i,j),b2=UVp(i+1,j),c2=UVp(i+1,j+1),d2=UVp(i,j+1);
    pos.push(...A,...B,...C,...A,...C,...D);uv.push(...a2,...b2,...c2,...a2,...c2,...d2)}}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();K.put(g,"cVel",F,true);
  /* ropes: two crossed ribbons along each mast line, the ring rope, and an anchor rope from every third mast to a cippus */
  const rope=(pts,w)=>{for(let k=0;k+1<pts.length;k++){const p0=pts[k],p1=pts[k+1];
    q4("cRope",[p0[0],p0[1]-w,p0[2]],[p1[0],p1[1]-w,p1[2]],[p1[0],p1[1]+w,p1[2]],[p0[0],p0[1]+w,p0[2]]);
    const dx=p1[0]-p0[0],dz=p1[2]-p0[2],l=Math.hypot(dx,dz)||1,nx=-dz/l*w,nz=dx/l*w;
    q4("cRope",[p0[0]-nx,p0[1],p0[2]-nz],[p1[0]-nx,p1[1],p1[2]-nz],[p1[0]+nx,p1[1],p1[2]+nz],[p0[0]+nx,p0[1],p0[2]+nz])}};
  for(const f of fM){const L=[];for(let i=0;i<=NR;i++){const t=i/NR;L.push(Q(uO+(uI-uO)*t,f,yAt(t)+.04))}rope(L,.05)}
  {const L=[];for(let k=0;k<=240;k++)L.push(Q(uI,k/3,yI+.05));rope(L,.16)}
  for(let i=0;i<80;i++)rope([Q(51.45,i,56.6),Q(60,i,30),Q(67.6,i,1.7)],.04)}

 /* everything into the city's merged buckets */
 for(const m in G){const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(G[m],3));g.computeVertexNormals();K.put(g,m,F);delete G[m]}
 K.INSIDE.push({id:b.id,x:b.cx,z:b.cz,y:y0,r:AI+UO,amphi:1});
 b.note="기록대로 지은 것은 외벽 188×156 m와 높이 48.5 m, 아치 80개와 번호 I부터 LXXVI까지(축 위 네 문은 번호 없음), 아레나 86×54 m, 높이 약 4 m의 포디움과 청동 난간, 관람석 구획(포디움, 1구역 14단, 2구역 아래와 위, 5 m 벽 뒤 꼭대기 목조석과 열주), 북쪽 황제석과 남쪽 수도장관석, 깊이 약 6 m의 지하 히포게움과 승강기 28대. 추정으로 채운 것은 단 높이와 계단 수, 보미토리아 자리, 지하 통로 배치, 황제석 차양, 꼭대기 지붕, 천 차양(벨라리움)의 기울기와 가운데 열린 크기, 밧줄 묶는 법. 1번 아치 옆 통로 계단으로 지하에 내려갈 수 있음. 포디움 통로에서 좌석 사이 계단(스칼라리아)으로 맨 위 목조석과 열주 회랑까지 걸어 오를 수 있음";
 b.cert=Object.assign({},b.cert||{},{look:"rec"})};
}
})();
