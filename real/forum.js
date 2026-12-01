/* Forum Romanum buildings drawn again from the surveys, one by one.
 * Loaded after circus.js: it wraps window.RomeExtra and replaces builders for single buildings by id, calling the
 * builder it replaces for every other building of the same type.
 *
 * Basilica Iulia (Augustan rebuilding, standing in Hadrian's time): 101 x 49 m on a podium with steps; a central nave
 * of about 82 x 18 m surrounded on all four sides by a double aisle, two rows of piers; two storeys of arcades with
 * engaged Tuscan half columns on the outside, galleries over the aisles reached by stairs, the nave rising above
 * them with a clerestory (Platner and Ashby; Giuliani and Verduchi; the marble plan). Heights of the storeys, the
 * stairs and the roof are estimates.
 */
(function(){
const prev=window.RomeExtra;
window.RomeExtra=function(K){let X={};if(prev)try{X=prev(K)||{}}catch(e){console.warn("[forum] previous",e)}
 try{install(K)}catch(e){console.warn("[forum]",e)}return X};

function install(K){
 const THREE=K.THREE,B=K.B;
 const T4=(x,y,z)=>new THREE.Matrix4().makeTranslation(x,y,z),RY=a=>new THREE.Matrix4().makeRotationY(a);
 const mm=(...a)=>{const m=new THREE.Matrix4();for(const x of a)m.multiply(x);return m};
 /* one bay of an arcade: a pier wall of width bw and height H with an arched opening ow wide springing at sp; depth d */
 const BAYG={};function bayGeo(bw,H,ow,sp,d){const k=[bw,H,ow,sp,d].map(v=>v.toFixed(2)).join();if(BAYG[k])return BAYG[k];
  const s=new THREE.Shape();s.moveTo(-bw/2,0);s.lineTo(-ow/2,0);s.lineTo(-ow/2,sp);s.absarc(0,sp,ow/2,Math.PI,0,true);s.lineTo(ow/2,0);s.lineTo(bw/2,0);s.lineTo(bw/2,H);s.lineTo(-bw/2,H);s.lineTo(-bw/2,0);
  const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:10});g.translate(0,0,-d/2);return BAYG[k]=g}
 const CYL=new THREE.CylinderGeometry(1,1,1,14);
 const AMPH=new THREE.LatheGeometry([[0,0],[.06,.05],[.16,.3],[.2,.55],[.17,.75],[.07,.88],[.06,1.02],[.08,1.05],[0,1.05]].map(([r,y])=>new THREE.Vector2(r,y)),10);
 /* an arcade along local x of the side frame Fs, from -len/2 to len/2, nb bays, starting at height y */
 function arcade(Fs,len,y,H,nb,d,o){o=o||{};const bw=len/nb,ow=o.ow||bw-1.7,sp=o.sp||Math.min(H*.6,H-ow/2-.9);const g=bayGeo(bw,H,ow,sp,d);
  for(let i=0;i<nb;i++){const x=-len/2+(i+.5)*bw;K.put(g,o.mat||"travertine",mm(Fs,T4(x,y,0)));
   if(o.parapet)K.box(Fs,o.pmat||"marble",x,y,0,ow+.02,o.parapet,d*.6);
   if(o.sill)K.box(Fs,o.mat||"travertine",x,y,0,ow+.02,o.sill,d)}
  if(o.cols){const r=o.cols,ch=H-.9;for(let i=0;i<=nb;i++){const x=-len/2+i*bw;if(o.ends===false&&(i===0||i===nb))continue;
    K.put(CYL,"marbleS",mm(Fs,T4(x,y+.35+ch/2,d/2),new THREE.Matrix4().makeScale(r,ch-.7,r)));
    K.box(Fs,"marbleS",x,y,d/2,r*2.6,.35,r*1.6+.2);K.box(Fs,"marbleS",x,y+ch-.35,d/2,r*2.6,.35,r*1.6+.2)}
   /* entablature over the storey */
   K.box(Fs,"marble",0,y+H-.9,d/2+.05,len+.6,.9,.5)}}
 const sideF=(F,x,z,ry)=>mm(F,T4(x,0,z),RY(ry));
 /* the four sides of a rectangle (half sizes a along x, c along z) as [frame, length] with local z pointing out */
 const ring=(F,a,c,cut)=>[[sideF(F,0,c,0),2*a+(cut||0)],[sideF(F,0,-c,Math.PI),2*a+(cut||0)],[sideF(F,a,0,Math.PI/2),2*c-(cut||0)],[sideF(F,-a,0,-Math.PI/2),2*c-(cut||0)]];
 const nbOf=(len,w)=>Math.max(1,Math.round(len/w));

 const origBas=B.basilica;
 B.basilica=function(b){if(b.id!=="iulia")return origBas.apply(this,arguments);
  const [lo]=K.groundUnder(b,b.L,b.W);const L=b.L,W=b.W;
  /* the podium stands above the Forum paving on the Sacra Via side, as the surviving steps do (user 2026-12-01:
     the floor lay 15 cm under the paving outside, so the building looked sunk and its steps were buried) */
  const ca=Math.cos(b.ang*Math.PI/180),sa=Math.sin(b.ang*Math.PI/180),gAt=(u,v)=>K.heightAt(b.cx+u*ca-v*sa,b.cz+u*sa+v*ca);
  let fy=-1e9;for(let u=-L/2;u<=L/2;u+=4)fy=Math.max(fy,gAt(u,-(W/2+3.5)));const base=Math.max(lo,fy+.12),F=K.frame(b.cx,b.cz,b.ang,base);
  const sideLow=(sd,ax)=>{let m=1e9;if(ax==="z")for(let u=-L/2;u<=L/2;u+=4)m=Math.min(m,gAt(u,sd*(W/2+1.5)));else for(let v=-W/2;v<=W/2;v+=4)m=Math.min(m,gAt(sd*(L/2+1.5),v));return Math.min(m,base)-base};
  window.__iuliaF=F;const pod=1.4,fh=7.6,d=1.7,y1=pod,y2=pod+fh,y3=pod+2*fh,slab=.4;
  const nA=41,nC=9;/* nave half sizes: 82 x 18 */const mA=44.9,mC=15.9;/* the middle row of piers */const oA=L/2-d,oC=W/2-d;/* inner face of the outer wall */
  /* podium and steps all round (seven on the Forum side, four elsewhere) */
  const bot=lo-base-1;K.box(F,"marble",0,bot,0,L,pod-bot,W);
  /* steps all round, as many as the ground on each side needs at about 30 cm a step (seven or more on the Forum side) */
  for(const sd of[-1,1]){const g=sideLow(sd,"z"),drop=pod-g,n=Math.max(sd<0?7:4,Math.ceil(drop/.32)),st=drop/n;
   for(let k=0;k<n;k++){const r=(n-k)*.42;K.box(F,"marble",0,g-1,sd*(W/2+r/2),L+2*r,st*(k+1)+1,r)}}
  for(const sd of[-1,1]){const g=sideLow(sd,"x"),drop=pod-g,n=Math.max(4,Math.ceil(drop/.32)),st=drop/n;
   for(let k=0;k<n;k++){const r=(n-k)*.42;K.box(F,"marble",sd*(L/2+r/2),g-1,0,r,st*(k+1)+1,W)}}
  /* gaming boards scratched into the steps and the aisle floor: circles and grids, as on the surviving pavement */
  for(let i=0;i<9;i++){const x=-40+i*10+(i%3)*1.3;K.box(F,"dark",x,pod+.001,-(W/2-d-.9),.9,.006,.9);K.box(F,"marble",x,pod+.002,-(W/2-d-.9),.78,.006,.78)}
  /* outer arcades: two storeys with Tuscan half columns, an attic above */
  for(const [Fs,len] of ring(F,L/2-d/2,W/2-d/2,d)){const nb=nbOf(len,5.6);
   arcade(Fs,len,y1,fh,nb,d,{cols:.42});arcade(Fs,len,y2,fh,nb,d,{cols:.38,parapet:1.5});
   K.box(Fs,"marble",0,y3,0,len+.6,1.6,d+.2);K.box(Fs,"red",0,y3+.4,d/2+.11,len+.6,.5,.04)}
  /* interior: the middle row of piers and the row round the nave, two storeys; the nave row's upper storey opens
     to the nave over a parapet (the galleries), with the clerestory above */
  for(const [Fs,len] of ring(F,mA,mC,1.2)){const nb=nbOf(len,5.6);arcade(Fs,len,y1,fh,nb,1.2,{});arcade(Fs,len,y2+slab,fh-slab,nb,1.2,{})}
  for(const [Fs,len] of ring(F,nA,nC,1.2)){const nb=nbOf(len,5.6);arcade(Fs,len,y1,fh,nb,1.2,{});arcade(Fs,len,y2+slab,fh-slab,nb,1.2,{parapet:1.1});
   arcade(Fs,len,y3+slab,5.6,nb,1.2,{mat:"plaster",ow:2.2,sp:2.8,sill:1.6})}
  /* floors: the nave in coloured marble, the aisles in white; the gallery floor over the aisles with a stair hole at each end */
  K.box(F,"sectile",0,pod,0,2*nA,.05,2*nC);
  const SX=oA-.9,SW=1.6,SR=(y2+slab-pod)/.3|0,SL=SR*.4;/* stair: along z against each short end wall */
  const galZ0=-nC+.5,galZ1=galZ0+SL;
  function gal(y,t){/* the ring between the nave row and the outer wall, minus the stair wells at the two ends */
   for(const sd of[-1,1])K.box(F,"travertine",0,y,sd*(nC+(oC-nC)/2),2*oA,t,oC-nC);
   for(const sd of[-1,1]){K.box(F,"travertine",sd*(nA+(SX-SW/2-nA)/2),y,0,SX-SW/2-nA,t,2*nC);
    const z0=sd>0?galZ0:-galZ1,z1=sd>0?galZ1:-galZ0;/* a hole over the stair, the rest of the strip solid */
    if(z0>-nC)K.box(F,"travertine",sd*SX,y,(-nC+z0)/2,SW,t,z0+nC);if(z1<nC)K.box(F,"travertine",sd*SX,y,(z1+nC)/2,SW,t,nC-z1);
    K.box(F,"travertine",sd*(SX+SW/2+(oA-SX-SW/2)/2),y,0,oA-SX-SW/2,t,2*nC)}}
  gal(y2,slab);
  /* stairs up to the galleries, one at each short end, side by side blocks so every tread is a floor */
  for(const sd of[-1,1]){for(let k=0;k<SR;k++){const hk=(k+1)*.3,z=(sd>0?galZ0:-galZ0)+sd*(k*.4+.2);K.box(F,"travertine",sd*SX,pod,z,SW,Math.min(hk,y2+slab-pod),.4)}}
  /* roofs: a terrace over the galleries, tiled; the nave under a gable */
  for(const sd of[-1,1]){K.box(F,"travertine",0,y3,sd*(nC+(oC-nC)/2),2*oA,slab,oC-nC);K.box(F,"tile",0,y3+slab,sd*(nC+(oC-nC)/2),2*oA,.12,oC-nC);
   K.box(F,"travertine",sd*(nA+(oA-nA)/2),y3,0,oA-nA,slab,2*nC);K.box(F,"tile",sd*(nA+(oA-nA)/2),y3+slab,0,oA-nA,.12,2*nC)}
  const yN=y3+slab+5.6;K.box(F,"plaster",0,yN,0,2*nA+1.2,.6,2*nC+1.2);K.gable(F,"tile",0,yN+.6,0,2*nA+1.6,2*nC+1.6,4.2,"plaster");
  b.note=(b.note?b.note+". ":"")+"기록대로 지은 것은 101 x 49 m 와 기단, 가운데 신랑(약 82 x 18 m)을 네 면에서 두 줄 기둥 회랑이 둘러싼 배치, 바깥 두 층 아치와 토스카나식 반기둥, 계단의 놀이판 자국. 층 높이, 2층 회랑으로 오르는 계단 자리, 지붕은 추정";
 };


 /* Basilica Aemilia (the Augustan rebuilding after the fire of 14 BC, standing in Hadrian's time): toward the Forum a
    two storeyed arcade with Tuscan half columns (the Porticus of Gaius and Lucius), behind it a row of single room
    shops (tabernae) with passages through to the hall; the hall itself a nave with one aisle on the Forum side and two
    on the north, columns of coloured marble (africano) below and a lighter order above carrying galleries, a floor of
    coloured marble, windows in the outer walls (Platner and Ashby; Freyberger and Ertel; Lipps). Kept within the
    100 x 30 m footprint of the map, so the depths of portico, shops and aisles, the heights, the stairs and the shop
    fittings are estimates. Local +z faces the Forum. */
 B.basilica=(function(prevB){return function(b){if(b.id!=="aemilia")return prevB.apply(this,arguments);
  const [lo]=K.groundUnder(b,b.L,b.W);const L=b.L,W=b.W,F=K.frame(b.cx,b.cz,b.ang,lo);window.__aemF=F;
  const box=(m,x,y,z,sx,sy,sz)=>K.box(F,m,x,y,z,sx,sy,sz);
  const zb=(m,x0,x1,y,h,z0,z1)=>{if(x1-x0<.01||z1-z0<.01||h<.01)return;box(m,(x0+x1)/2,y,(z0+z1)/2,x1-x0,h,z1-z0)};
  if(!K.MAT.afric){const t=K.canvasTex(256,256,(x,w,h)=>{const R=K.rnd(211);x.fillStyle="#2a2320";x.fillRect(0,0,w,h);
    for(let i=0;i<420;i++){const r=2+R()*11,v=R();x.fillStyle=v<.5?`rgba(120,50,45,${.3+R()*.4})`:v<.68?`rgba(95,90,95,${.3+R()*.3})`:v<.8?`rgba(200,175,165,${.25+R()*.35})`:`rgba(12,10,10,.55)`;
     x.beginPath();x.ellipse(R()*w,R()*h,r,r*(.5+R()*.5),R()*3,0,7);x.fill()}
    for(let i=0;i<10;i++){x.strokeStyle=`rgba(215,200,190,${.12+R()*.15})`;x.lineWidth=.6+R();x.beginPath();x.moveTo(R()*w,R()*h);x.lineTo(R()*w,R()*h);x.stroke()}},[.8,.8]);
   K.MAT.afric=new THREE.MeshStandardMaterial({map:t,roughness:.3,envMapIntensity:.6})}
  const pod=1.2,fh=7.2,y2=pod+fh,y3=pod+2*fh,d=1.4;
  const zF=W/2,zP=zF-4.5,zT=5.0,zH=4.4,zB=-W/2+1.4;/* front, portico back (shop fronts), shop backs, hall face, back wall inner face */
  const xA=L/2-1.2;/* inner face of the end walls */
  const r1=-.6+1.6,rN=-8.2,rO=-11.0;/* column rows: south aisle / nave, nave / north aisle, between the north aisles */
  const cH1=9.5,yE1=pod+cH1,yG=pod+10.9,cH2=5.7,yR=pod+17.4;
  /* podium and steps toward the Forum */
  box("marble",0,-1,0,L,pod+1,W);for(let k=0;k<4;k++){const r=(4-k)*.42;box("marble",0,-1,zF+r/2,L+.4,pod*(k+1)/4+1,r)}
  /* the portico of Gaius and Lucius: two storeys of arches with Tuscan half columns, an attic, closed ends with an arch */
  const nb=15,bw=L/nb;
  {const Fs=sideF(F,0,zF-d/2,0);arcade(Fs,L,pod,fh,nb,d,{cols:.45});arcade(Fs,L,y2,fh,nb,d,{cols:.4,parapet:1.3});
   K.box(Fs,"marble",0,y3,0,L+.6,1.4,d+.2);K.box(Fs,"red",0,y3+.4,d/2+.11,L+.6,.45,.04)}
  for(const sd of[-1,1]){const Fs=sideF(F,sd*(L/2-.6),(zP+zF-d)/2,sd*Math.PI/2);arcade(Fs,zF-d-zP,pod,fh,1,1.2,{ow:2.4});arcade(Fs,zF-d-zP,y2,fh,1,1.2,{ow:2.4})}
  /* upper floor of the portico and the shops, the roof over both */
  zb("travertine",-L/2+1.2,L/2-1.2,y2,.4,zT,zF-d);zb("travertine",-L/2,L/2,y3,.4,zH,zF-d);zb("tile",-L/2,L/2,y3+.4,.12,zH,zF);
  /* the shops: partitions in brick on the line of the piers, a wall with a wide doorway toward the portico, the
     back wall with a doorway in the three passage bays through to the hall; counters and storage jars inside */
  const pas=new Set([2,7,12]);
  for(let i=0;i<=nb;i++){const x=-L/2+i*bw;zb("brick",x-.3,x+.3,pod,fh,zT,zP)}
  for(let i=0;i<nb;i++){const x0=-L/2+i*bw,x1=x0+bw,xc=(x0+x1)/2;
   zb("brick",x0+.3,x1-.3,pod+4.2,fh-4.2,zP-.5,zP);/* over the shop door */
   const pw=pas.has(i)?3.4:0;zb("brick",x0+.3,xc-pw/2,pod,fh,zH,zT);zb("brick",xc+pw/2,x1-.3,pod,fh,zH,zT);if(pw)zb("brick",xc-pw/2,xc+pw/2,pod+5.2,fh-5.2,zH,zT);
   if(pas.has(i)){zb("marble",xc-pw/2-.25,xc-pw/2,pod,5.4,zH-.08,zT+.08);zb("marble",xc+pw/2,xc+pw/2+.25,pod,5.4,zH-.08,zT+.08);continue}
   zb("travertine",x0+.6,x1-.6,pod,1.0,zP-1.6,zP-1.0);zb("marble",x0+.5,x1-.5,pod+1.0,.08,zP-1.7,zP-.9);/* the counter */
   for(let k=0;k<3;k++){const ax=x0+1.1+k*.75+(i%2)*.4;K.put(AMPH,"tile",mm(F,T4(ax,pod,zT+.6)))}
   zb("wood",x0+.5,x1-.5,pod+2.14,.12,zT+.05,zT+.55);for(const bx of[x0+.8,x1-.8])zb("wood",bx-.05,bx+.05,pod+1.8,.34,zT+.05,zT+.15);for(let k=0;k<4;k++)K.put(AMPH,"tile",mm(F,T4(x0+1+k*1.1,pod+2.26,zT+.28),new THREE.Matrix4().makeScale(.45,.45,.45)))}
  /* the hall: end walls and the back wall, solid below and with arched windows at the level of the galleries;
     over the shops' roof the south wall of the hall rises with windows too */
  for(const sd of[-1,1])zb("travertine",sd>0?xA:-L/2,sd>0?L/2:-xA,pod,yR-pod,-W/2,zH);
  zb("travertine",-L/2,L/2,pod,yG-pod,-W/2,zB);
  {const Fs=sideF(F,0,(zB-W/2)/2,Math.PI);arcade(Fs,L,yG,yR-yG,nbOf(L,5),1.4,{mat:"travertine",ow:2.0,sp:yR-yG-2.4,sill:1.4})}
  {const Fs=sideF(F,0,(zH+zT)/2,0);arcade(Fs,L,y3+.52,yR-y3-.52,nbOf(L,5),zT-zH,{mat:"travertine",ow:1.8,sp:Math.max(.6,yR-y3-.52-2.2),sill:.5})}
  for(const sd of[-1,1]){const Fs=sideF(F,sd*(xA+.6),(zB+zH)/2,sd*Math.PI/2);arcade(Fs,zH-zB,yG,yR-yG,3,1.2,{mat:"travertine",ow:2.0,sp:yR-yG-2.4,sill:1.4})}
  /* the hall face of the shops' back wall lined with marble, broken at the passages */
  {let xs=-xA;for(const i of[...pas].sort((a,b)=>a-b)){const xc=-L/2+(i+.5)*bw;zb("marble",xs,xc-1.95,pod,yG-.4-pod,zH-.06,zH);xs=xc+1.95}zb("marble",xs,xA,pod,yG-.4-pod,zH-.06,zH)}
  /* floor of coloured marble */
  box("sectile",0,pod,(zB+zH)/2,2*xA,.05,zH-zB);
  /* columns: africano shafts below with white bases and capitals, white marble above on the two nave rows */
  const nI=Math.round(2*xA/4.3),ci=2*xA/nI;
  const col=(x,y,z,h,r,mat)=>{K.put(CYL,mat,mm(F,T4(x,y+.45+(h-1.1)/2,z),new THREE.Matrix4().makeScale(r,h-1.1,r)));box("marbleS",x,y,z,r*2.7,.45,r*2.7);box("marbleS",x,y+h-.65,z,r*2.9,.65,r*2.9)};
  for(const z of[r1,rN,rO]){for(let i=1;i<nI;i++)col(-xA+i*ci,pod,z,cH1,.42,"afric");box("marbleS",0,yE1,z,2*xA,yG-.4-yE1,.95)}
  for(const z of[r1,rN]){for(let i=1;i<nI;i++)col(-xA+i*ci,yG,z,cH2,.3,"marble");box("marbleS",0,yG+cH2,z,2*xA,yR-yG-cH2,.8);
   box("marble",0,yG,z,2*xA,1.0,.3)}/* the gallery parapet between the upper columns */
  /* gallery floors over the aisles; a stair at each end in the outer north aisle, under a hole in the gallery */
  const SR=Math.ceil((yG-pod)/.3),SH=(yG-pod)/SR,SL=SR*.4,sz0=zB+.15,sz1=rO-.5,sw=sz1-sz0;
  zb("travertine",-xA,xA,yG-.4,.4,r1-.45,zH);zb("travertine",-xA,xA,yG-.4,.4,rO-.48,rN+.45);
  zb("travertine",-xA+SL,xA-SL,yG-.4,.4,zB,rO-.48);
  for(const sd of[-1,1])for(let k=0;k<SR;k++){const x=sd*(xA-.2-k*.4);box("travertine",x,pod,(sz0+sz1)/2,.4,(k+1)*SH,sw)}
  /* roofs: terraces over the galleries, the nave under a gable */
  zb("travertine",-xA,xA,yR,.4,zB,rN+.4);zb("tile",-L/2,L/2,yR+.4,.12,-W/2,rN+.4);
  zb("travertine",-xA,xA,yR,.4,r1-.4,zH);zb("tile",-L/2,L/2,yR+.4,.12,r1-.4,zT);
  box("plaster",0,yR,(r1+rN)/2,2*xA+1.2,.6,r1-rN+1.2);K.gable(F,"tile",0,yR+.6,(r1+rN)/2,2*xA+1.6,r1-rN+1.6,3.2,"plaster");
  b.note=(b.note?b.note+". ":"")+"포로 쪽 두 층 아치 주랑(가이우스와 루키우스 주랑), 뒤로 가게 열다섯 칸과 홀로 통하는 통로 세 곳. 홀은 아프리카노 대리석 기둥의 신랑, 포로 쪽 통로 하나와 북쪽 통로 둘, 위층 회랑. 지도 크기 100 x 30 m 안에 맞추느라 깊이와 높이, 계단, 가게 안 물건은 추정";
 }})(B.basilica);
 /* Temple of Saturn (the rebuilding of L. Munatius Plancus, 42 BC, standing in Hadrian's time): a podium about 40 x 22.5 m
    and 9 m high, faced with stone over concrete; a hexastyle prostyle porch three columns deep (six across the front,
    two more on each flank, as the eight that still stand show the corner), Ionic columns about 11 m high; the cella
    reaching to the back of the podium. The state treasury (aerarium) lay in the podium: here a vaulted strongroom in
    its front part, entered by a door in the flank toward the Vicus Iugarius, with chests, a counting table and racks of
    tablets; the room's size and fittings are estimates. The dedication on the front frieze follows the inscription of
    Plancus (CIL VI 1316); its place on the frieze is an estimate. */
 const origTem=B.temple;
 let satMat=null;
 B.temple=function(b){if(b.id!=="saturni")return origTem.apply(this,arguments);
  const L=b.L,W=b.W,pod=b.pod,C=b.cols,fr=b.front||1;const [lo]=K.groundUnder(b,L,W);const y0=b.base!=null?b.base:lo;
  const F=K.frame(b.cx,b.cz,b.ang,y0);const box=(m,x,y,z,sx,sy,sz)=>K.box(F,m,x,y,z,sx,sy,sz);
  const X=d=>fr*(L/2-d);/* x of a point d metres back from the front face */
  const slab=(m,d0,d1,y,h,z0,z1)=>{if(d1-d0<.01||z1-z0<.01||h<.01)return;box(m,X((d0+d1)/2),y,(z0+z1)/2,d1-d0,h,z1-z0)};
  const deep=y0-lo+.5,f0=.3;
  /* foundation and the low plinth lip all round (low enough to step over at the treasury door) */
  box("marble",0,-deep,0,L+1,deep+f0,W+1);K.addSurf(F,0,0,L+1,W+1,y0+f0);
  /* the strongroom in the front of the podium, on the -z flank */
  const t=1.4,rd0=2,rd1=10,rz0=-W/2+t,rz1=rz0+5.5,rh=3.9,dd=6,dw=1.6,dh=2.6;
  slab("marble",0,rd0,f0,pod-f0,-W/2,W/2);slab("marble",rd1,L,f0,pod-f0,-W/2,W/2);
  slab("marble",rd0,rd1,f0,pod-f0,rz1,W/2);slab("marble",rd0,rd1,f0+rh,pod-f0-rh,rz0,rz1);
  slab("marble",rd0,dd-dw/2,f0,pod-f0,-W/2,rz0);slab("marble",dd+dw/2,rd1,f0,pod-f0,-W/2,rz0);slab("marble",dd-dw/2,dd+dw/2,f0+dh,pod-f0-dh,-W/2,rz0);
  K.addSurf(F,0,0,L,W,y0+pod);
  /* the podium's base mouldings as bands, broken by the door, and its crown moulding */
  const band=(y,h,o)=>{box("marbleS",0,y,W/2+o/2,L+2*o,h,o);box("marbleS",X(0)+fr*o/2,y,0,o,h,W);box("marbleS",X(L)-fr*o/2,y,0,o,h,W);
   slab("marbleS",-o,dd-dw/2-.2,y,h,-W/2-o,-W/2);slab("marbleS",dd+dw/2+.2,L+o,y,h,-W/2-o,-W/2)};
  band(f0,.35,.22);band(f0+.35,.2,.12);band(f0+.55,.12,.06);
  K.molding(F,"marbleS",0,pod-1,0,L,W,K.PROF.podCrown(1));
  /* the door: travertine frame, a lintel, and a bronze grille door standing open */
  for(const s of[-1,1])box("travertine",X(dd+s*(dw/2+.2)),f0,-W/2-.06,.4,dh+.1,.14);box("travertine",X(dd),f0+dh,-W/2-.06,dw+.8,.45,.14);
  for(const s of[-1,1]){const lf=new THREE.BoxGeometry(.08,dh-.1,dw/2);lf.translate(0,(dh-.1)/2,-dw/4);K.put(lf,"bronze",mm(F,T4(X(dd+s*dw/2),f0,-W/2-.1)))}
  /* inside: lined with tufa, a barrel vault, a travertine floor */
  const iL=rd1-rd0,iW=rz1-rz0;slab("travertine",rd0,rd1,f0,.04,rz0,rz1);
  slab("tufa",rd0,rd0+.05,f0,rh,rz0,rz1);slab("tufa",rd1-.05,rd1,f0,rh,rz0,rz1);slab("tufa",rd0,rd1,f0,rh,rz1-.05,rz1);
  slab("tufa",rd0,dd-dw/2,f0,rh,rz0,rz0+.05);slab("tufa",dd+dw/2,rd1,f0,rh,rz0,rz0+.05);
  {const vr=iW/2,vg=new THREE.CylinderGeometry(vr,vr,iL-.1,16,1,true,0,Math.PI);vg.rotateZ(Math.PI/2);vg.scale(1,.32,-1);
   K.put(vg,"tufa",mm(F,T4(X((rd0+rd1)/2),f0+rh-vr*.32,(rz0+rz1)/2)))}
  /* chests of coin (arcae) bound in bronze along the inner wall, a counting table with scales, racks of tablets */
  const chest=(d,z,ry)=>{const g=new THREE.BoxGeometry(1.3,.75,.8);g.translate(0,.375,0);K.put(g,"wood",mm(F,T4(X(d),f0+.04,z),RY(ry)));
   for(const k of[-.45,0,.45]){const bg=new THREE.BoxGeometry(.07,.78,.84);bg.translate(k,.39,0);K.put(bg,"bronze",mm(F,T4(X(d),f0+.04,z),RY(ry)))}
   const lid=new THREE.BoxGeometry(1.34,.08,.84);lid.translate(0,.79,0);K.put(lid,"bronze",mm(F,T4(X(d),f0+.04,z),RY(ry)))};
  for(let i=0;i<5;i++)chest(rd0+1+i*1.55,rz1-.6,0);chest(rd1-.8,rz0+1.8,Math.PI/2);chest(rd1-.8,rz0+2.9,Math.PI/2);
  {const td=dd,tz=(rz0+rz1)/2-.2;slab("wood",td-1,td+1,f0+.8,.08,tz-.5,tz+.5);for(const a of[-.85,.85])for(const c of[-.4,.4])slab("wood",td+a-.05,td+a+.05,f0+.04,.76,tz+c-.05,tz+c+.05);
   slab("bronze",td-.03,td+.03,f0+.88,.6,tz-.02,tz+.02);slab("bronze",td-.03,td+.03,f0+1.45,.04,tz-.35,tz+.35);
   for(const c of[-.32,.32])K.put(new THREE.CylinderGeometry(.12,.08,.04,10),"bronze",mm(F,T4(X(td),f0+1.1,tz+c)));
   for(let i=0;i<6;i++)K.put(new THREE.CylinderGeometry(.06,.06,.03+.02*(i%3),8),"gold",mm(F,T4(X(td-.6+i*.12),f0+.88,tz+.25)))}
  for(let k=0;k<3;k++){slab("wood",rd0+.05,rd0+.4,f0+.9+k*.8,.05,rz0+.6,rz1-.6);for(let j=0;j<6;j++)slab("bronze",rd0+.1,rd0+.14,f0+.95+k*.8,.5,rz0+.9+j*.65,rz0+1.35+j*.65)}
  /* front stairs from the ground up to the porch, one block per step */
  {const stepRun=Math.max(4,pod*1.35),sw=W*.8,n=Math.max(2,Math.round(pod/.32));const gf=K.heightAt(...K.rot(b,X(0)+fr*stepRun,0));const yb=Math.min(gf,y0)-y0;
   for(let k=0;k<n;k++){const h=yb+(pod-yb)*(k+1)/n,r0=stepRun*(1-k/n),r1=stepRun*(1-(k+1)/n);box("marble",X(0)+fr*(r0+r1)/2,yb-1,0,r0-r1,h-yb+1,sw)}
   K.addSurf(F,X(0)+fr*stepRun/2,0,stepRun,sw,null,{u0:X(0)+fr*stepRun,u1:X(0),y0:y0+yb,y1:y0+pod,e:fr,n})}
  /* the porch: six Ionic columns across the front and two more down each flank */
  const top=pod,ch=C.h,r=ch/20,ent=ch*.24,inset=r*1.6+.3,Wc=W-2*inset,sp=Wc/5;
  for(let i=0;i<6;i++)K.column(F,X(inset),top,-Wc/2+i*sp,ch,C.order);
  for(let k=1;k<=2;k++)for(const s of[-1,1])K.column(F,X(inset+k*sp),top,s*Wc/2,ch,C.order);
  /* the cella from behind the porch to the back of the podium, with its statue inside */
  const cd0=inset+2*sp+1.2,cd1=L-.4,cw=W-2*inset;K.cellaInside(b,F,y0,top,ch,X((cd0+cd1)/2),cd1-cd0,cw,fr);
  /* entablature, the dedication on the front frieze, the roof */
  const eL=L-2*inset+r*2.2,eW=W-2*inset+r*2.2;
  box("marbleS",0,top+ch,0,eL,ent*.38,eW);K.molding(F,"marbleS",0,top+ch,0,eL,eW,K.PROF.archi(ent*.38));
  box("marbleS",0,top+ch+ent*.38,0,eL,ent*.3,eW);
  box("marbleS",0,top+ch+ent*.68,0,eL,ent*.32,eW);K.dentils(F,"marbleS",0,top+ch+ent*.7,0,eL,eW,ent*.07);K.molding(F,"marbleS",0,top+ch+ent*.68,0,eL,eW,K.PROF.cornice(ent*.32));
  if(!satMat){const tx=K.canvasTex(2048,96,(x,w,h)=>{x.fillStyle="#e8e2d6";x.fillRect(0,0,w,h);x.fillStyle="#7a1d14";x.font="bold 66px serif";x.textAlign="center";x.textBaseline="middle";
     x.fillText("L · PLANCVS · L · F · COS · IMP · ITER · DE · MANIBIEIS",w/2,h/2+3)},[1,1]);
   satMat=K.MAT.satInscr=new THREE.MeshStandardMaterial({map:tx,roughness:.4})}
  {const pg=new THREE.PlaneGeometry(eW*.92,ent*.3*.86);K.put(pg,"satInscr",mm(F,T4(fr*(eL/2+.02),top+ch+ent*.38+ent*.15,0),RY(fr*Math.PI/2)),true)}
  K.gable(F,"tile",0,top+ch+ent,0,eL+1.2,eW+1.2,eW*.2,"marble");
  K.gable(F,"blue",fr*(eL/2+.65),top+ch+ent+.25,0,.1,eW*.86,eW*.2*.86,"blue");
  b.note=(b.note?b.note+". ":"")+"앞 기둥 여섯과 옆 기둥 둘씩의 현관. 기단 옆 문으로 국고 방에 들어갈 수 있음. 앞 프리즈 글귀는 플랑쿠스 재건 비문(CIL VI 1316). 국고 방 크기와 안의 궤짝, 글귀 위치는 추정"};

 /* shared upper works of a temple on a podium drawn here: columns, the cella with its statue, entablature, roof.
    X(d) is the x of a point d metres back from the front face; cols are [d,z] pairs; e0 is d of the front row */
 function templeTop(b,F,y0,X,fr,o){const {top,ch,order,cols,e0,e1,eW,cella}=o,r=ch/20,ent=ch*.24;
  for(const [d,z] of cols)K.column(F,X(d),top,z,ch,order);
  K.cellaInside(b,F,y0,top,ch,X((cella.d0+cella.d1)/2),cella.d1-cella.d0,cella.cw,fr);
  const eL=e1-e0+r*2.2,eWW=eW+r*2.2,ex=X((e0+e1)/2);
  K.box(F,"marbleS",ex,top+ch,0,eL,ent*.38,eWW);K.molding(F,"marbleS",ex,top+ch,0,eL,eWW,K.PROF.archi(ent*.38));
  K.box(F,"marbleS",ex,top+ch+ent*.38,0,eL,ent*.3,eWW);
  K.box(F,"marbleS",ex,top+ch+ent*.68,0,eL,ent*.32,eWW);K.dentils(F,"marbleS",ex,top+ch+ent*.7,0,eL,eWW,ent*.07);K.molding(F,"marbleS",ex,top+ch+ent*.68,0,eL,eWW,K.PROF.cornice(ent*.32));
  if(o.inscr){const key="inscr_"+b.id;if(!K.MAT[key]){const tx=K.canvasTex(2048,96,(x,w,h)=>{x.fillStyle="#e8e2d6";x.fillRect(0,0,w,h);x.fillStyle="#7a1d14";let fs=66;x.font=`bold ${fs}px serif`;while(x.measureText(o.inscr).width>w-40&&fs>20){fs-=2;x.font=`bold ${fs}px serif`}
     x.textAlign="center";x.textBaseline="middle";x.fillText(o.inscr,w/2,h/2+3)},[1,1]);K.MAT[key]=new THREE.MeshStandardMaterial({map:tx,roughness:.4})}
   K.put(new THREE.PlaneGeometry(eWW*.9,ent*.3*.86),key,mm(F,T4(X(e0)+fr*(r*1.1+.02),top+ch+ent*.38+ent*.15,0),RY(fr*Math.PI/2)),true)}
  K.gable(F,"tile",ex,top+ch+ent,0,eL+1.2,eWW+1.2,eWW*.2,"marble");
  K.gable(F,"blue",X(e0)+fr*(r*1.1+.65),top+ch+ent+.25,0,.1,eWW*.86,eWW*.2*.86,"blue")}
 /* a flight of steps rising along local x (dir +1 toward larger d) or along z, one block per step from the ground */
 function flight(F,X,fr,axis,a0,c,wd,yb,y1,dir,mat){const n=Math.max(1,Math.round((y1-yb)/.3)),sh=(y1-yb)/n;
  for(let k=0;k<n;k++){const a=a0+dir*(k*.4+.2);if(axis==="d")K.box(F,mat||"marble",X(a),yb-1,c,.4,1+sh*(k+1),wd);else K.box(F,mat||"marble",X(c),yb-1,a,wd,1+sh*(k+1),.4)}return n*.4}
 /* a small room in a podium flank: walls are left to the caller, here the fittings of a money changer or the office
    of weights and measures: a counter, scales, a row of bronze weights */
 function deskRoom(F,X,d,z,sd,f0){K.box(F,"wood",X(d),f0,z-sd*.4,1.8,.9,.6);K.box(F,"bronze",X(d)-.4,f0+.9,z-sd*.4,.04,.55,.04);K.box(F,"bronze",X(d)-.4,f0+1.42,z-sd*.4,.6,.03,.04);
  for(const c of[-.28,.28])K.put(new THREE.CylinderGeometry(.09,.06,.03,10),"bronze",mm(F,T4(X(d)-.4+c,f0+1.18,z-sd*.4)));
  for(let i=0;i<5;i++){const s=.05+i*.025;K.put(new THREE.CylinderGeometry(s,s*1.1,s*1.2,10),"bronze",mm(F,T4(X(d)+.2+i*.14,f0+.9,z-sd*.4)))}}

 /* Temple of Castor and Pollux (the Tiberian rebuilding, AD 6): podium about 50 x 30 m and 7 m high; at the front a
    speakers' platform (tribunal) half way up, reached by two side stairs, with a narrow central flight from it to
    the porch; Corinthian peripteros of 8 by 11 columns 12.5 m high; in the flanks of the podium small rooms between
    the column footings, where money changers sat and the office of weights and measures was kept (Nielsen and Poulsen's
    excavations; Platner and Ashby). Tribunal height, the stair layout and the fittings of the rooms are estimates. */
 const origTem2=B.temple;
 B.temple=function(b){if(b.id!=="castoris"&&b.id!=="divi_iulii")return origTem2.apply(this,arguments);
  const L=b.L,W=b.W,pod=b.pod,C=b.cols,fr=b.front||1;const [lo]=K.groundUnder(b,L,W);const y0=lo;
  const F=K.frame(b.cx,b.cz,b.ang,y0);const X=d=>fr*(L/2-d);
  const slab=(m,d0,d1,y,h,z0,z1)=>{if(d1-d0<.01||z1-z0<.01||h<.01)return;K.box(F,m,X((d0+d1)/2),y,(z0+z1)/2,d1-d0,h,z1-z0)};
  const gf=Math.max(0,K.heightAt(...K.rot(b,X(-1),0))-y0);/* the paving in front stands above the lowest ground */
  const ch=C.h,r=ch/20,inset=r*1.6+.3;
  if(b.id==="castoris"){
   const dT=8,yT=gf+3.6,f0=.3;
   slab("marble",-1,L+.5,-1,1+f0,-W/2-.5,W/2+.5);
   /* the tribunal block and its parapet; the central flight to the porch */
   slab("marble",0,dT,f0,yT-f0,-W/2,W/2);K.molding(F,"marbleS",X(dT/2),yT-.6,0,dT,W,K.PROF.podCrown(.6));
   slab("marble",0,.35,yT,1.05,-(W/2-7.6),W/2-7.6);
   const cw0=10;flight(F,X,fr,"d",dT-(pod-yT)/.3*.4,0,cw0,yT,pod,1);
   /* side stairs on the front face, rising toward the middle */
   for(const s of[-1,1]){const g=Math.max(0,K.heightAt(...K.rot(b,X(-1.3),s*(W/2-.3)))-y0);flight(F,X,fr,"z",s*(W/2-.1),-1.3,2.6,g,yT,-s)}
   /* the main podium with the flank rooms: 9 a side, 3 m wide and 3 m deep, 2.9 m high, a door each */
   const n=9,rw=3,rd=3,rh=2.9,t=.6,d0=dT+3,step=(L-1.5-d0)/n;const zc=W/2-t-rd;
   slab("marble",dT,L,f0,pod-f0,-zc,zc);slab("marble",dT,d0,f0,pod-f0,-W/2,-zc);slab("marble",dT,d0,f0,pod-f0,zc,W/2);slab("marble",L-1.5,L,f0,pod-f0,-W/2,-zc);slab("marble",L-1.5,L,f0,pod-f0,zc,W/2);
   for(const s of[-1,1]){const za=s>0?zc:-W/2,zb=s>0?W/2:-zc;
    for(let i=0;i<n;i++){const a=d0+i*step,m=a+step/2,ra=m-rw/2,rb=m+rw/2;const fl=Math.max(f0,K.heightAt(...K.rot(b,X(m),s*(W/2+.6)))-y0+.05);
     slab("marble",ra,rb,f0,fl-f0,za,zb);
     slab("marble",a,ra,f0,pod-f0,za,zb);slab("marble",rb,a+step,f0,pod-f0,za,zb);/* the piers between rooms */
     slab("marble",ra,rb,fl+rh,pod-fl-rh,za,zb);/* over the room */
     const z0=s>0?W/2-t:-W/2,z1=z0+t;slab("marble",ra,m-.7,fl,rh,z0,z1);slab("marble",m+.7,rb,fl,rh,z0,z1);slab("marble",m-.7,m+.7,fl+2.2,rh-2.2,z0,z1);
     slab("tufa",ra,rb,fl,rh,s>0?zc:-zc-.05,s>0?zc+.05:-zc);slab("travertine",ra,rb,fl,.03,s>0?zc:-W/2+t,s>0?W/2-t:-zc);
     const jz0=s>0?W/2-.1:-W/2-.04,jz1=jz0+.14;slab("travertine",m-.95,m-.7,fl,2.5,jz0,jz1);slab("travertine",m+.7,m+.95,fl,2.5,jz0,jz1);slab("travertine",m-1.05,m+1.05,fl+2.2,.3,jz0,jz1);
     if(i%3!==1)deskRoom(F,X,m,s*(zc+.7),-s,fl)}}
   K.molding(F,"marbleS",X((dT+L)/2),pod-.9,0,L-dT,W,K.PROF.podCrown(.9));
   /* peripteros 8 x 11 */
   const Wc=W-2*inset,sp=Wc/7,Lc=L-dT-2*inset,sl=Lc/10,cols=[];const ea=dT+inset;
   for(let i=0;i<8;i++){cols.push([ea,-Wc/2+i*sp]);cols.push([ea+Lc,-Wc/2+i*sp])}for(let j=1;j<10;j++){cols.push([ea+j*sl,-Wc/2]);cols.push([ea+j*sl,Wc/2])}
   for(let i=1;i<7;i++)cols.push([ea+sl,-Wc/2+i*sp]);/* a second row in the porch */
   templeTop(b,F,y0,X,fr,{top:pod,ch,order:C.order,cols,e0:ea,e1:ea+Lc,eW:Wc,cella:{d0:ea+2*sl+.8,d1:ea+Lc-sl*.9,cw:Wc-2*sp*1.1},
    inscr:"TI · CAESAR · AVGVSTVS · ET · DRVSVS · GERMANICVS · AEDEM · CASTORIS · ET · POLLVCIS · RESTITVERVNT"});
   b.note=(b.note?b.note+". ":"")+"앞 연설대(트리부날)와 양옆 계단, 연설대에서 현관으로 오르는 가운데 계단. 기단 옆면 작은 방 열여덟 칸(환전상과 도량형 사무소). 연설대 높이와 계단 배치, 방 안 물건, 프리즈 글귀는 추정";
   return}
  /* Temple of Divus Iulius (29 BC) on the spot where Caesar's body was burned: in front the speakers' platform
     (Rostra ad Divi Iulii) adorned with the bronze rams of the ships taken at Actium, a semicircular niche cut into its
     front holding the round altar, the platform reached by stairs at its sides; behind, the temple on its podium.
     The niche and the altar survive; the column order, the heights and the stairs are estimates. */
  {const dT=7,yT=gf+3.4,f0=.3,nr=3.4;
   slab("marble",-1,L+.5,-1,1+f0,-W/2-.5,W/2+.5);
   /* the platform: plan with the niche cut out, extruded upward */
   {const P=[[0,-W/2],[0,-nr]];for(let i=1;i<20;i++){const t=-Math.PI/2+Math.PI*i/20;P.push([nr*Math.cos(t),nr*Math.sin(t)])}P.push([0,nr],[0,W/2],[dT,W/2],[dT,-W/2]);
    const sh=new THREE.Shape(P.map(([d,z])=>new THREE.Vector2(-fr*d,-z)));/* rotateX(-90deg) sends shape (x,y) to (x, up, -y) */
    const g=new THREE.ExtrudeGeometry(sh,{depth:yT-f0,bevelEnabled:false});g.rotateX(-Math.PI/2);K.put(g,"marble",mm(F,T4(X(0),f0,0)))}
   K.molding(F,"marbleS",X(dT/2),yT-.5,0,dT,W,K.PROF.podCrown(.5));
   /* the round altar in the niche, and the parapet on the platform */
   K.put(new THREE.CylinderGeometry(1.0,1.1,1.2,24),"marble",mm(F,T4(X(1.4),gf+.6,0)));K.put(new THREE.CylinderGeometry(1.08,1.08,.18,24),"marbleS",mm(F,T4(X(1.4),gf+1.29,0)));
   for(const s of[-1,1])slab("marble",0,.35,yT,1.05,s>0?nr+.2:-W/2+2.8,s>0?W/2-2.8:-nr-.2);
   /* bronze rams on the front face either side of the niche, two rows */
   for(const s of[-1,1])for(const [row,k0] of[[.42,0],[.72,.5]])for(let k=0;k<3;k++){const z=s*(nr+1.6+(k+k0)*((W/2-nr-3.2)/3));if(Math.abs(z)>W/2-1)continue;
    const y=gf+(yT-gf)*row;const g1=new THREE.ConeGeometry(.32,1.6,8);g1.rotateZ(Math.PI/2);K.put(g1,"bronze",mm(F,T4(X(0)+fr*.75,y,z),RY(fr>0?Math.PI:0)));
    for(const dy of[-.28,0,.28])K.box(F,"bronze",X(0)+fr*.25,y+dy-.05,z,.5,.1,.7);K.box(F,"bronze",X(0)+fr*.1,y-.45,z,.2,.9,.9)}
   /* stairs at the sides of the platform, rising back toward the temple, then the flight to the porch */
   for(const s of[-1,1]){const g=Math.max(0,K.heightAt(...K.rot(b,X(.2),s*(W/2+1.4)))-y0);const run=flight(F,X,fr,"d",0,s*(W/2+1.4),2.6,g,yT,1);slab("marble",run,dT,g-1,yT-g+1,s>0?W/2:-W/2-2.8,s>0?W/2+2.8:-W/2)}
   const yP=gf+pod;flight(F,X,fr,"d",dT,0,W*.6,yT,yP,1);const dP=dT+Math.round((yP-yT)/.3)*.4;
   slab("marble",dP,L,f0,yP-f0,-W/2,W/2);slab("marble",dT,dP,f0,yT-f0,-W/2,-W*.3);slab("marble",dT,dP,f0,yT-f0,W*.3,W/2);
   K.molding(F,"marbleS",X((dP+L)/2),yP-.7,0,L-dP,W,K.PROF.podCrown(.7));
   const Wc=W-2*inset,sp=Wc/5,ea=dP+inset,e1=L-inset,cols=[];
   for(let i=0;i<6;i++)cols.push([ea,-Wc/2+i*sp]);for(const s of[-1,1])cols.push([ea+sp,s*Wc/2]);
   templeTop(b,F,y0,X,fr,{top:yP,ch,order:C.order,cols,e0:ea,e1,eW:Wc,cella:{d0:ea+sp+1.2,d1:L-.4,cw:W-2*inset},inscr:"DIVO · IVLIO"});
   b.note=(b.note?b.note+". ":"")+"앞 연단(로스트라 아드 디비 율리이) 가운데 반원 감실과 둥근 제단(카이사르를 화장한 자리, 남아 있음), 앞면의 청동 뱃머리(악티움 해전 전리품), 연단 양옆 계단. 기둥 양식과 높이, 계단은 추정"}};
 /* Curia Iulia: inside, the three broad steps for the senators' chairs stay as drawn; added here the aediculae of the
    long walls (three a side, small columns on consoles with pediments, as in the surviving hall), the gilded Victory
    on her base at the far end (Augustus set her up; the statue is lost, her form an estimate) and a coffered ceiling */
 const origCur=B.curia;
 if(origCur)B.curia=function(b){const r=origCur.apply(this,arguments);try{
  const [lo]=K.groundUnder(b,b.L,b.W);const L=b.L,W=b.W,h=b.h,fr=b.front||1;const F=K.frame(b.cx,b.cz,b.ang,lo);
  const zi=W/2-1.6,yc=h*.82;
  for(const sd of[-1,1])for(const x of[-L/4,0,L/4]){const z=sd*(zi-.05);
   K.box(F,"marbleS",x,6.2,z-sd*.25,2.6,.35,.5);/* the console shelf */
   for(const dx of[-1,1]){K.box(F,"marbleS",x+dx*1.05,6.55,z-sd*.25,.32,.25,.32);K.put(CYL,"marble",mm(F,T4(x+dx*1.05,6.8+1.4,z-sd*.25),new THREE.Matrix4().makeScale(.13,2.8,.13)));K.box(F,"marbleS",x+dx*1.05,9.6,z-sd*.25,.34,.3,.34)}
   K.box(F,"dark",x,6.55,z-sd*.03,1.5,3.2,.06);/* the niche */
   K.box(F,"marbleS",x,9.9,z-sd*.25,2.8,.35,.55);K.gable(F,"marbleS",x,10.25,z-sd*.25,2.9,.01+.55,.6)}
  /* Victory on a globe, wings spread, holding a wreath; gilt bronze, about life size and a half */
  {const xv=-fr*(L/2-3.2),y=2.6;K.put(new THREE.SphereGeometry(.45,14,10),"gold",mm(F,T4(xv,y+.45,0)));
   {const pts=[[0,0],[.3,0],[.38,.45],[.33,1.0],[.22,1.28],[.27,1.55],[.13,1.76],[0,1.79]].map(([r,yy])=>new THREE.Vector2(r,yy*1.15));
    K.put(new THREE.LatheGeometry(pts,14),"gold",mm(F,T4(xv,y+.85,0)));}
   K.put(new THREE.SphereGeometry(.16,10,8),"gold",mm(F,T4(xv,y+.85+2.2,0)));
   for(const sd of[-1,1]){K.put(new THREE.BoxGeometry(.05,1.5,.55),"gold",mm(F,T4(xv-fr*.22,y+.85+1.9,sd*.5),new THREE.Matrix4().makeRotationX(sd*.7)))}
   K.put(new THREE.CylinderGeometry(.05,.05,.8,6),"gold",mm(F,T4(xv+fr*.15,y+.85+2.15,.22),new THREE.Matrix4().makeRotationX(-.5)));
   K.put(new THREE.TorusGeometry(.18,.03,6,14),"gold",mm(F,T4(xv+fr*.15,y+.85+2.6,.42)))}
  /* coffered ceiling: a grid of beams under a dark blue field */
  K.box(F,"coffer",0,yc-.25,0,L-3.2,.2,W-3.2);
  for(let i=0;i<=12;i++){const x=-(L-3.2)/2+i*(L-3.2)/12;K.box(F,"marbleS",x,yc-.55,0,.25,.3,W-3.2)}
  for(let j=0;j<=8;j++){const z=-(W-3.2)/2+j*(W-3.2)/8;K.box(F,"marbleS",0,yc-.55,z,L-3.2,.3,.25)}
  b.note=(b.note?b.note+". ":"")+"안쪽 양옆 벽감 세 개씩, 끝의 금빛 승리의 여신상, 격자 천장. 신상 모습과 천장 무늬는 추정";
 }catch(e){console.warn("[forum] curia",e)}return r};
}
})();
