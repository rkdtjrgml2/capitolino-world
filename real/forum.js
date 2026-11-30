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
  const [lo]=K.groundUnder(b,b.L,b.W);const L=b.L,W=b.W,F=K.frame(b.cx,b.cz,b.ang,lo);
  window.__iuliaF=F;const pod=1.4,fh=7.6,d=1.7,y1=pod,y2=pod+fh,y3=pod+2*fh,slab=.4;
  const nA=41,nC=9;/* nave half sizes: 82 x 18 */const mA=44.9,mC=15.9;/* the middle row of piers */const oA=L/2-d,oC=W/2-d;/* inner face of the outer wall */
  /* podium and steps all round (seven on the Forum side, four elsewhere) */
  K.box(F,"marble",0,-1,0,L,pod+1,W);
  for(const [sd,n] of[[-1,7],[1,4]]){const st=pod/n;for(let k=0;k<n;k++){const r=(n-k)*.42;K.box(F,"marble",0,-1,sd*(W/2+r/2),L+2*r,st*(k+1)+1,r)}}
  for(const sd of[-1,1])for(let k=0;k<4;k++){const r=(4-k)*.42,st=pod/4;K.box(F,"marble",sd*(L/2+r/2),-1,0,r,st*(k+1)+1,W)}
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
