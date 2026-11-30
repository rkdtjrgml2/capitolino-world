/* Circus Maximus: the seats of the two long sides with their stairways (scalaria) and entrances (vomitoria).
 * Loaded after materials.js: it wraps window.RomeExtra and then B.circus from landmarks.js, which it calls unchanged.
 * Afterwards it takes back the two straight seat blocks that call drew (the curved end stays) and draws them again
 * in pieces: every fourth arch of the ground floor arcade a stair of the seats, every eighth arch an entrance, a
 * passage straight in from the arch that climbs under the upper rows and comes out on the first walkway after row 12,
 * as the reliefs and the marble plan show the circus reached from its outer arcades.
 * The profile and the arcade follow landmarks.js (podium 3.2 m, 34 rows of 0.62 x 0.78 m, walkways of 1.6 m after rows
 * 12 and 24, ground arcade of bays about 6.4 m); keep the two in step if that file changes.
 */
(function(){
const prev=window.RomeExtra;
window.RomeExtra=function(K){let X={};if(prev)try{X=prev(K)||{}}catch(e){console.warn("[circus] previous",e)}
 try{install(K)}catch(e){console.warn("[circus]",e)}return X};
function install(K){
 const orig=K.B&&K.B.circus;if(!orig)return;
 K.B.circus=function(b){const list=K.BUCKET.seat=K.BUCKET.seat||[];const n0=list.length;const r=orig.apply(this,arguments);
  try{const added=list.length-n0;/* straight side -1, straight side +1, the curved end */
   if(added===3){const keep=list.splice(n0,3)[2];list.push(keep);seats(K,b,true)}else{console.warn("[circus] seat blocks",added);seats(K,b,false)}}catch(e){console.warn("[circus] seats",e)}
  return r};
}
function seats(K,b,rebuild){
 const THREE=K.THREE;const L=b.L,W=b.W,aw=b.arenaW;const y0=K.heightAt(b.cx,b.cz);const F=K.frame(b.cx,b.cz,b.ang,y0);
 const pod=3.2,steps=34,rise=.62,run=.78;
 /* the profile exactly as landmarks.js draws it; u = metres out from the arena edge */
 const prof=[[0,0],[0,pod],[1.6,pod]],rows=[];{let u=1.6,y=pod;for(let k=0;k<steps;k++){if(k===12||k===24)u+=1.6;y+=rise;prof.push([u,y]);rows.push([u,y]);u+=run;prof.push([u,y])}}
 const uO=prof[prof.length-1][0],yTop=prof[prof.length-1][1];
 const topAt=u=>{let h=0;for(const p of prof)if(p[0]<=u+1e-6)h=p[1];return h};
 /* the entrance: a stair from the ground at the outer face up to the first walkway (after row 12) */
 const uS=rows[12][0],yW=rows[11][1];const N=Math.ceil(yW/.3),sh=yW/N,sr=(uO-uS)/N;
 const ceil=u=>yW*(uO-u)/(uO-uS)+2.6;let uC=uS;while(uC<uO&&topAt(uC)<ceil(uC)+.4)uC+=.05;
 const lowP=prof.filter(p=>p[0]<=uS-1e-6).concat([[uS,yW]]);for(let j=1;j<=N;j++){const u=uS+j*sr;lowP.push([u,yW-(j-1)*sh],[u,yW-j*sh])}
 const roofP=[[uC,ceil(uC)],[uC,topAt(uC)]].concat(prof.filter(p=>p[0]>uC&&p[0]<=uO+1e-6)).concat([[uO,ceil(uO)]]);
 const fullP=prof.slice().concat([[uO,0]]);
 function shapeOf(pts){const s=new THREE.Shape();s.moveTo(pts[0][0],pts[0][1]);for(const p of pts.slice(1))s.lineTo(p[0],p[1]);s.lineTo(pts[0][0],pts[0][1]);return s}
 window.__circusDbg={F,aw,uS,uC,uO,yW};const SH={full:shapeOf(fullP),low:shapeOf(lowP),roof:shapeOf(roofP)};
 function block(kind,sd,xa,xb){if(xb-xa<.05)return;const g=new THREE.ExtrudeGeometry(SH[kind],{depth:xb-xa,bevelEnabled:false,curveSegments:1});g.translate(0,0,-(xb-xa)/2);
  const m=new THREE.Matrix4().set(0,0,-sd,0, 0,1,0,0, sd,0,0,0, 0,0,0,1);const t=new THREE.Matrix4().makeTranslation((xa+xb)/2,0,sd*aw/2);
  K.put(g,"seat",new THREE.Matrix4().multiplyMatrices(F,t).multiply(m))}
 /* the ground arcade: nb bays over the straight length, centred like arcadeRow in landmarks.js */
 const R0=W/2,xc=L/2-R0,x0=-L/2+14,sL=xc-x0,sx0=(x0+xc)/2;const nb=Math.max(1,Math.round(sL/6.4)),bay=sL/nb;
 const bayX=i=>sx0-sL/2+(i+.5)*bay;const VW=3.0;
 const isStair=i=>i%4===1&&i>2&&i<nb-3,isVom=i=>isStair(i)&&i%8===1;Object.assign(window.__circusDbg,{bayX,nb,isVom});
 for(const sd of[-1,1]){
  if(rebuild){let xa=x0;for(let i=0;i<nb;i++)if(isVom(i)){const c=bayX(i);block("full",sd,xa,c-VW/2);block("low",sd,c-VW/2,c+VW/2);block("roof",sd,c-VW/2,c+VW/2);xa=c+VW/2}block("full",sd,xa,xc)}
  /* half height steps on the outer half of each tread below, 1.3 m wide; in an entrance only where the rows run on */
  for(let i=0;i<nb;i++)if(isStair(i)){const x=bayX(i),vom=rebuild&&isVom(i);
   for(let k=0;k<steps;k++){const [u,y]=rows[k];const u0=u-run/2;if(vom&&u0>uS-.1&&u0<uC+.5)continue;K.box(F,"marble",x,y-rise,sd*(aw/2+u0+run/4),1.3,rise/2,run/2)}}}
}
})();
