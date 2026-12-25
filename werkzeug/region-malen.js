// Malt das Bild der Weltkarte (welt/bilder/region.webp) aus den Teilen des Spiels. Start: node werkzeug/region.js. Städte und Routen müssen zu INSEL in welt/karte.js passen (1 Feld = 25 Punkte).
const Z=32,RW=60,RH=42;
const STAEDTE=[
 {n:'Dorf Lichtenau',x:11,y:33,h:['zuhause','heil','labor'],da:1},{n:'Goldhain',x:23,y:18,h:['muehle','heil','ball','strohhaus'],da:1},{n:'Perlhafen',x:36,y:25,h:['fischerhaus','heil','ball'],da:1,lt:1},
 {n:'Blütental',x:11,y:9,h:['strohhaus','heil','zuhause']},{n:'Winterquell',x:29,y:7,h:['S:zuhause','S:heilhaus','S:zuhause']},{n:'Glutstein',x:52,y:18,h:['zuhause','heil','ballwerkstatt']},{n:'Sonnenbucht',x:44,y:35,h:['fischerhaus','heil','ball']}];
const PUNKTE=[{n:'Waldtor',x:11,y:26,da:1},{n:'Kristallhöhle',x:44,y:7,da:1},{n:'Alte Mine',x:52,y:27},{n:'Blumenhain',x:18,y:9},{n:'Muschelinsel',x:27,y:37}];
const ROUTEN=[
 {r:1,p:[[11,33],[11,26]],da:1,l:[13.3,27.75]},{r:2,p:[[11,26],[11,18],[23,18]],da:1,l:[16.5,19.7]},{r:3,p:[[23,18],[36,18],[36,25]],da:1,l:[30,19.7]},{r:4,p:[[36,18],[44,18],[44,7]],da:1,l:[46.2,12.5]},
 {r:5,p:[[11,18],[11,9]],l:[8.8,14]},{r:6,p:[[11,9],[22,9],[22,7],[29,7]],l:[21.9,5.4]},{r:7,p:[[29,7],[44,7]],l:[36.5,5.2]},{r:8,p:[[44,18],[52,18]],l:[46.6,19.7]},{r:9,p:[[52,18],[52,30],[44,30],[44,35]],l:[48,28.4]},{r:10,p:[[44,35],[37,35],[37,37],[11,37],[11,33]],see:[2,3],l:[21.5,35.3]}];
function maleRegion(){
 const zuf=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5;return s-Math.floor(s)},
 // Küste: Punkte im Uhrzeigersinn, dann geglättet und leicht ausgefranst
 K=[[4,12],[5,5],[12,3],[20,4.5],[27,2.5],[36,3],[44,2],[52,4],[56,9],[55,14],[57,20],[56,28],[57,34],[52,39],[44,39.5],[38,38.5],[36.5,34],[39,30],[35,28.8],[29,29],[27,25.5],[22,25],[17,27],[17,32],[18,36],[13,39],[6,38],[4,32],[6,26],[3.5,20]],
 roh=[];K.forEach((a,i)=>{const b=K[(i+1)%K.length],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.3);for(let k=0;k<n;k++){const t=k/n;roh.push([a[0]+(b[0]-a[0])*t+(zuf(i,k)-.5)*.9,a[1]+(b[1]-a[1])*t+(zuf(k+9,i)-.5)*.9])}});
 const land=new Path2D(),glatt=(l,P)=>{l.forEach((p,i)=>{const q=l[(i+1)%l.length],m=[(p[0]+q[0])/2,(p[1]+q[1])/2];i?P.quadraticCurveTo(...p,...m):P.moveTo(...m)});P.closePath()};
 const e=roh[0],f=roh[1];glatt([...roh],land);const insel=new Path2D();insel.ellipse(27,37,3.4,2.1,0,0,7);const alles=new Path2D(land);alles.addPath(insel);
 const schnee=new Path2D();glatt([[25,0],[25.5,5],[24.6,8],[27,10.5],[33,11.6],[39,11],[41,14],[45,15],[48,12.5],[51,9],[54,3],[50,0]],schnee);
 const glut=new Path2D();glatt([[49,14.5],[53,13.5],[58,16],[59,23],[56,25.5],[50,24.5],[48,21]],glut);
 const c=document.createElement('canvas');c.width=RW*Z;c.height=RH*Z;const g=c.getContext('2d');g.scale(Z,Z);g.lineJoin=g.lineCap='round';
 const kachel=(st,n)=>{const t=document.createElement('canvas');t.width=336;t.height=360;t.getContext('2d').drawImage(st.boden,n*336,0,336,360,0,0,336,360);const q=g.createPattern(t,'repeat');q.setTransform(new DOMMatrix().scale(1/60));return q};
 const wiese=kachel(STIL.gruen,0),sand=kachel(STIL.gruen,1),wasser=kachel(STIL.gruen,2),weiss=kachel(STIL.schnee,0),eis=kachel(STIL.schnee,1);
 // Meer
 g.fillStyle=wasser;g.fillRect(0,0,RW,RH);g.fillStyle='#0b6fc470';g.fillRect(0,0,RW,RH);
 for(const [w,f] of [[6,'#39b8ee30'],[4.2,'#5fd2f540'],[2.6,'#a8efff70'],[1.7,'#e9fdff']]){g.strokeStyle=f;g.lineWidth=w;g.stroke(alles)}
 g.strokeStyle=sand;g.lineWidth=1.25;g.stroke(alles);g.fillStyle=wiese;g.fill(alles);g.save();g.clip(alles);
 farbflecken(g,0,0,RW,RH,160,STIL.gruen.flecken,5,5);
 g.fillStyle=weiss;g.shadowColor='#fff';g.shadowBlur=38;g.fill(schnee);g.shadowBlur=0;
 g.save();g.filter='blur(20px)';g.globalAlpha=.6;g.fillStyle='#a5563a';g.fill(glut);g.restore();
 g.strokeStyle='#3f8a2c60';g.lineWidth=.35;g.stroke(alles);
 // Goldene Felder bei Goldhain, Blumen bei Blütental
 for(const [x,y,w,h] of [[17.5,12.4,4,2.6],[26,12.6,5,2.6],[25.6,20.6,4,2.6],[31.5,13.5,3,2.4]]){rund(g,x,y,w,h,.3);malt(g,'#f2c13c','#8a5a22',.12);g.strokeStyle='#d99a24';g.lineWidth=.12;for(let i=.4;i<h;i+=.4){g.beginPath();g.moveTo(x+.2,y+i);g.lineTo(x+w-.2,y+i);g.stroke()}}
 // Teich und Bach
 for(const [x,y,a,b] of [[16.2,22,2.6,1.3],[48.5,23.6,0,0],[33.4,9.4,1.9,.9]]) if(a){g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.strokeStyle='#e9c57e';g.lineWidth=.5;g.stroke();g.fillStyle=wasser;g.fill()}
 // Begehbare Wege unter den Routen, breiter Platz in den Städten
 const zug=(p)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q))};
 for(const [farbe,w] of [['#3f8a2c55',2.7],[sand,2.3]]){g.strokeStyle=farbe;g.lineWidth=w;for(const r of ROUTEN){zug(r.see?r.p.slice(0,3):r.p);g.stroke();if(r.see){zug([[17,37],[11,37],[11,33]]);g.stroke()}}g.fillStyle=farbe;for(const t of STAEDTE){rund(g,t.x-3.6-w/9,t.y-1.7-w/9,7.2+w/4.5,3+w/4.5,.8);g.fill()}}
 g.save();g.clip(schnee);g.strokeStyle=eis;g.lineWidth=2.3;for(const r of ROUTEN){zug(r.p);g.stroke()}g.fillStyle=eis;rund(g,25.4,5.3,7.2,3,.8);g.fill();g.restore();
 g.restore();
 // Bäume, Häuser und Steine von hinten nach vorne
 const im=(P,x,y)=>g.isPointInPath(P,x*Z,y*Z),abst=(x,y)=>{let d=99;for(const r of ROUTEN){const p=r.p;for(let i=1;i<p.length;i++){if(r.see&&i>1&&i<3)continue;const [a,b]=p[i-1],[u,v]=p[i],L=(u-a)**2+(v-b)**2,t=Math.max(0,Math.min(1,((x-a)*(u-a)+(y-b)*(v-b))/L));d=Math.min(d,Math.hypot(x-a-(u-a)*t,y-b-(v-b)*t))}}return d};
 const dinge=[],setz=(st,n,x,y,w,fl)=>{const t=maleTeil(st,n,w,60);dinge.push([y,()=>{ell(g,x,y-.08,w*.42,w*.13);g.fillStyle='#1d3f2650';g.fill();if(fl)g.filter=fl;g.drawImage(t.c,x-w/2,y-t.h,w,t.h);g.filter='none'}])};
 const belegt=[];
 for(const t of STAEDTE){const pl=[[-2.7,-1.25],[2.7,-1.25],[-3.5,4.1],[3.5,4.1]];t.h.forEach((h,i)=>{const [a,b]=pl[i],st=h.startsWith('S:')?STIL.schnee:h==='heil'||h==='ball'?CENTER_BLATT:STIL.gruen,n=h.replace('S:',''),nn=st===STIL.schnee&&n==='heilhaus'?null:n;
   if(nn)setz(st,n,t.x+a,t.y+b,3);else setz(CENTER_BLATT,'heilSchnee',t.x+a,t.y+b,3);belegt.push([t.x+a,t.y+b-1.3,2.6])});belegt.push([t.x,t.y+1.9,2.7])}
 setz(ORTE_BLATT,'leuchtturm',33.2,30.2,1.6);belegt.push([33.2,29,1.8]);setz(STIL.schnee,'hoehle',44,6.4,4.2);belegt.push([44,5,2.8]);setz(STIL.gruen,'tor',11,25.6,3.2);belegt.push([11,25,2]);
 setz(ORTE_BLATT,'boot',24,31.5,1.8);setz(ORTE_BLATT,'boot',31,33,1.8);setz(ORTE_BLATT,'stand',47.3,37.6,1.9);setz(STIL.gruen,'busch',25.3,36.7,1.6);setz(STIL.gruen,'baum',28.9,36.8,1.7);
 setz(STIL.gruen,'stein',54.6,26.6,2.2,'brightness(.8)');setz(STIL.gruen,'stein',54.4,28.6,1.8);
 for(const r of ROUTEN)belegt.push([...r.l,1.3]);for(const p of PUNKTE)belegt.push([p.x+(p.x<20?2.6:0),p.y+1.5,1.8]);
 for(const [x,y,w,h] of [[17.5,12.4,4,2.6],[26,12.6,5,2.6],[25.6,20.6,4,2.6],[31.5,13.5,3,2.4]])for(let i=0;i<=w;i+=1)belegt.push([x+i,y+h/2+.6,1.7]);belegt.push([15,22.4,1.9],[17.4,22.4,1.9],[33.4,10,2.3]);
 for(let y=2.5;y<41;y+=1)for(let x=2;x<58;x+=1.15){const X=x+(zuf(x,y)-.5)*.7+(y%2?.5:0),Y=y+(zuf(y,x)-.5)*.6;if(![[0,.3],[.9,0],[-.9,0],[0,-1]].every(([a,b])=>im(land,X+a,Y+b))||abst(X,Y-.4)<1.95||belegt.some(([a,b,r])=>Math.hypot(X-a,(Y-.6-b))<r))continue;
  const z=zuf(x*3.1,y*1.7),kalt=im(schnee,X,Y),heiss=im(glut,X,Y),wald=(X<22&&Y>13&&Y<27),nah=abst(X,Y)<3.1;
  if(kalt){if(z<.62)setz(STIL.schnee,z<.4?'tanne':'baum',X,Y,1.6);else if(z<.7)setz(STIL.schnee,'stein',X,Y,1.4)}
  else if(heiss){if(z<.42)setz(STIL.gruen,'stein',X,Y,1.3+z*1.6,'sepia(.7) saturate(1.7) hue-rotate(-28deg) brightness(.72)')}
  else if(wald){if(z<.86)setz(z<.4?ORTE_BLATT:STIL.gruen,z<.4?'eiche':z<.68?'tanne':'baum',X,Y,1.75)}
  else if(nah&&z<.38)setz(STIL.gruen,'gras',X,Y,1.3);
  else if(X<24&&Y<13){if(z<.3)setz(STIL.gruen,z<.15?'rose':'gelb',X,Y,1);else if(z<.55)setz(STIL.gruen,z<.45?'apfel':'busch',X,Y,1.5)}
  else if(z<.56)setz(z<.12?ORTE_BLATT:STIL.gruen,z<.12?'birke':z<.3?'baum':z<.42?'tanne':z<.48?'busch':'weiss',X,Y,z<.48?1.6:.9)}
 dinge.sort((a,b)=>a[0]-b[0]).forEach(d=>d[1]());
 for(const [x,y] of [[2,2],[57,1.5],[1.5,40],[58.5,40.5]])for(const [a,b,r] of [[-1.6,.3,1.5],[0,-.3,2],[1.7,.3,1.4]]){ell(g,x+a,y+b,r*1.2,r*.8);g.fillStyle='#ffffffd8';g.fill()}
 return c.toDataURL();
}
