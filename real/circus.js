/* Circus Maximus: stairways (scalaria) through the seats.
 * Loaded after materials.js: it wraps window.RomeExtra and then B.circus from landmarks.js, which it calls unchanged,
 * and adds half height steps up the rows of seats every 24 m along both straight sides, as on the marble plan and
 * on the reliefs of the circus: the seats were reached by narrow stairs between wedges of rows.
 * The step sizes follow the seating profile in landmarks.js (podium 3.2 m, 34 rows of 0.62 x 0.78 m, walkways
 * after rows 12 and 24); keep the two in step if that profile changes.
 */
(function(){
const prev=window.RomeExtra;
window.RomeExtra=function(K){let X={};if(prev)try{X=prev(K)||{}}catch(e){console.warn("[circus] previous",e)}
 try{install(K)}catch(e){console.warn("[circus]",e)}return X};
function install(K){
 const orig=K.B&&K.B.circus;if(!orig)return;
 K.B.circus=function(b){const r=orig.apply(this,arguments);try{stairs(K,b)}catch(e){console.warn("[circus] stairs",e)}return r};
}
function stairs(K,b){
 const L=b.L,W=b.W,aw=b.arenaW;const y0=K.heightAt(b.cx,b.cz);const F=K.frame(b.cx,b.cz,b.ang,y0);
 const pod=3.2,steps=34,rise=.62,run=.78;
 /* the treads: row k rises at u[k] to y[k]; the tread before it (or the podium walk / a walkway) is at y[k]-rise */
 const rows=[];{let u=1.6,y=pod;for(let k=0;k<steps;k++){if(k===12||k===24)u+=1.6;y+=rise;rows.push([u,y]);u+=run}}
 const R0=W/2,xc=L/2-R0,x0=-L/2+14,sL=xc-x0;const n=Math.floor(sL/24);
 for(let i=1;i<n;i++){const x=x0+i*sL/n;
  for(const sd of[-1,1])for(const [u,y] of rows){/* a half step on the outer half of the tread below, 1.3 m wide */
   const lo=y-rise,u0=u-run/2;K.box(F,"marble",x,lo,sd*(aw/2+u0+run/4),1.3,rise/2,run/2)}}
}
})();
