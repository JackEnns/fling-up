// The block itself: painted street, parked cars, shopfronts, neon and the blackout.
import * as T from './three.js';
import { Builder, G, toon, outline, uTime } from './rig.js';
import { floorMat, setSky } from './mat.js';
import { drawBox, speaker, hydrant, Many } from './street.js';
import { HALF } from './map.js';
const R=(()=>{ let s=7; return ()=>(s=(s*16807)%2147483647)/2147483647; })(), pick=a=>a[R()*a.length|0];
const INK='#1d1426', BX=(w,h,d,r=.06)=>r>=.12?G.box(w,h,d,r):G.slab(w,h,d); // only chunky shapes get rounded corners

// Each place has its own light and sky. sun and hemi: colour then strength.
export const LOOK={
  block:{ sun:['#ffd59a',3.1], hemi:['#ffdcec','#8a5aa8',1.4], rim:'#ffd9b0', exp:1.04, wet:.35, sky:{ top:'#7a4f9e', mid:'#f07a72', low:'#ffcf8a', ground:'#6a4a72', sun:'#fff2d0', e:.85 } },
  market:{ sun:['#b9b4ff',2.3], hemi:['#a99cff','#8a4a92',1.95], rim:'#ff9fd8', exp:1.12, wet:.8, sky:{ top:'#1c1846', mid:'#54308a', low:'#d0508c', ground:'#3a2a66', sun:'#fff2d0', e:1.1 } },
  roof:{ sun:['#fff0cf',3.3], hemi:['#e4f4ff','#9aa0d0',1.15], rim:'#ffffff', exp:.98, wet:.15, sky:{ top:'#2f86e0', mid:'#8fd0f8', low:'#ffe8c8', ground:'#8f9cc0', sun:'#fff2d0', e:.9 } },
};
// snow and lights from December 15 to January 5 (?snow in the address previews it)
export const winter=(d=new Date())=>d.getMonth()===11&&d.getDate()>=15||d.getMonth()===0&&d.getDate()<=5||/[?&]snow\b/.test(globalThis.location?.search||'');
const SNOW='#f3f8ff', FINE=1.5; // floors are painted at 2048 and stored 1.5 times sharper
// soft drifts along the edges and in patches, clear of the middle so the floor still reads
function drifts(t){ const c=t.image, k=c.width/64, o=document.createElement('canvas'); o.width=o.height=c.width; const x=o.getContext('2d'); x.fillStyle=SNOW; // drawn solid first, then laid down once, so overlaps stay even
  for(let i=0;i<74;i++){ const far=i<60, a=R()*6.283, r=far?19+R()*11:11+R()*5, px=(32+Math.sin(a)*r*(far?1.15:1))*k, pz=(32+Math.cos(a)*r*(far?1.15:1))*k, z=far?.75+R()*.75:.4+R()*.3; x.beginPath(); x.ellipse(px,pz,z*1.1*k,z*.75*k,0,0,7); x.fill(); for(let j=0;j<7;j++){ const b=j*.9+R()*.4, d=z*(.55+R()*.5); x.beginPath(); x.arc(px+Math.cos(b)*d*1.35*k,pz+Math.sin(b)*d*.8*k,z*(.55+R()*.35)*k,0,7); x.fill(); } }
  const g=c.getContext('2d'); g.save(); g.setTransform(1,0,0,1,0,0); g.shadowColor='rgba(60,50,110,.55)'; g.shadowOffsetY=5*FINE; g.globalAlpha=.93; g.drawImage(o,0,0); g.shadowColor='transparent'; const h=document.createElement('canvas'); h.width=h.height=o.width; const y=h.getContext('2d'); y.drawImage(o,0,0); y.globalCompositeOperation='source-in'; y.fillStyle='#b9c8ea'; y.fillRect(0,0,h.width,h.height); y.globalCompositeOperation='source-atop'; y.shadowColor=SNOW; y.shadowBlur=16*FINE; y.drawImage(o,0,-9*FINE); g.globalAlpha=1; g.drawImage(h,0,0); g.restore(); t.needsUpdate=true; return t; }
function paint(draw){ const S=2048, W=64, k=S/W, c=document.createElement('canvas'); c.width=c.height=S*FINE; const x=c.getContext('2d'); x.scale(FINE,FINE); const m=v=>(v+W/2)*k; draw(x,m,k,S); const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; t.anisotropy=8; return t; }
const spray=(x,m,k,s,px,pz,a,f,z)=>{ x.save(); x.translate(m(px),m(pz)); x.rotate(a); x.font=`${z*k}px Bungee, sans-serif`; x.textAlign='center'; x.lineJoin='round'; x.lineWidth=.28*k; x.strokeStyle=INK; x.strokeText(s,0,0); x.fillStyle=f; x.fillText(s,0,0); x.restore(); };
function marketGround(){ return paint((x,m,k,S)=>{
  x.fillStyle='#544a86'; x.fillRect(0,0,S,S); // offset paving stones
  for(let j=0;j<64;j++) for(let i=-1;i<32;i++){ x.fillStyle=pick(['#5a508e','#524884','#5f5596','#4d437c']); x.beginPath(); x.roundRect((i*2+(j%2))*k+2,j*k+2,2*k-4,k-4,6); x.fill(); }
  // carpet lanes leading in from the four sides
  for(let r=0;r<4;r++){ x.save(); x.translate(S/2,S/2); x.rotate(r*Math.PI/2); x.fillStyle='#a32c5e'; x.fillRect(-1.7*k,6*k,3.4*k,16*k); x.fillStyle='#ffc53d'; x.fillRect(-1.7*k,6*k,.18*k,16*k); x.fillRect(1.52*k,6*k,.18*k,16*k); for(let i=0;i<7;i++){ x.save(); x.translate(0,(7.6+i*2.1)*k); x.rotate(.785); x.fillStyle=i%2?'#ff7aa8':'#ffc53d'; x.fillRect(-.36*k,-.36*k,.72*k,.72*k); x.restore(); } x.restore(); }
  // the round stage in the middle
  x.save(); x.translate(S/2,S/2); const disc=(r,c)=>{ x.fillStyle=c; x.beginPath(); x.arc(0,0,r*k,0,7); x.fill(); }; disc(7.2,'#2c2158'); disc(6.9,'#c43468'); disc(5.4,'#2f8f9f');
  for(let i=0;i<12;i++){ x.save(); x.rotate(i*Math.PI/6); x.fillStyle=i%2?'#ffc53d':'#ff8a5a'; x.beginPath(); x.ellipse(0,-6.15*k,.34*k,.6*k,0,0,7); x.fill(); x.fillStyle=i%2?'#3fb3bf':'#277c8c'; x.beginPath(); x.moveTo(0,0); x.arc(0,0,5.3*k,-1.83,-1.31); x.fill(); x.restore(); }
  disc(2.7,'#2c2158'); disc(2.4,'#ffc53d'); x.strokeStyle='#fff1df'; x.lineWidth=.12*k; for(const r of [6.9,5.4]){ x.beginPath(); x.arc(0,0,r*k,0,7); x.stroke(); } x.fillStyle=INK; x.scale(3.2*k/24,3.2*k/24); x.translate(-12,-12); x.fill(new Path2D('M14 1 4 14h6l-2 9L20 9h-7z')); x.restore();
  // wet patches catching the neon
  for(let i=0;i<34;i++){ const a=R()*6.3, r=9+R()*13, px=m(Math.sin(a)*r), pz=m(Math.cos(a)*r), q=(1+R()*1.6)*k, g=x.createRadialGradient(px,pz,0,px,pz,q), c=pick(['255,95,143','95,244,255','255,217,15','176,107,255']); g.addColorStop(0,`rgba(${c},.34)`); g.addColorStop(1,`rgba(${c},0)`); x.fillStyle=g; x.fillRect(px-q,pz-q,q*2,q*2); }
  spray(x,m,k,'EAT',-14,-13.6,-.4,'#5ff4ff',1.8); spray(x,m,k,'LATE',13.8,-14.4,.35,'#ff8fb3',1.7); spray(x,m,k,'OPEN',-14,14.4,.3,'#8dff9e',1.7); spray(x,m,k,'2 AM',14.6,14.2,-.3,'#ffd90f',1.7); }); }
function roofGround(){ return paint((x,m,k,S)=>{
  x.fillStyle='#93a5c4'; x.fillRect(0,0,S,S); for(let j=0;j<16;j++) for(let i=0;i<16;i++){ x.fillStyle=pick(['#97a9c8','#8fa1c0','#9baccb','#8a9cbd']); x.fillRect(i*4*k+3,j*4*k+3,4*k-6,4*k-6); }
  for(let i=0;i<3600;i++){ x.fillStyle=R()<.5?'rgba(40,50,90,.1)':'rgba(255,255,255,.12)'; x.fillRect(R()*S,R()*S,2+R()*4,2+R()*4); }
  for(let i=0;i<16;i++){ x.fillStyle='rgba(58,66,110,.16)'; x.beginPath(); x.roundRect(m(-20+R()*36),m(-20+R()*36),(1.5+R()*3.5)*k,(1+R()*2.5)*k,14); x.fill(); }
  // landing pad
  x.save(); x.translate(S/2,S/2); x.fillStyle='#4a5590'; x.beginPath(); for(let i=0;i<8;i++){ const a=i*Math.PI/4+Math.PI/8; x.lineTo(Math.sin(a)*8.6*k,Math.cos(a)*8.6*k); } x.closePath(); x.fill(); x.strokeStyle='#ffd90f'; x.lineWidth=.3*k; x.stroke(); x.fillStyle='#ff6f61'; x.beginPath(); x.arc(0,0,5.9*k,0,7); x.fill(); x.strokeStyle='#fff6e8'; x.lineWidth=.34*k; x.beginPath(); x.arc(0,0,5.9*k,0,7); x.stroke(); x.fillStyle='#fff6e8'; x.beginPath(); x.arc(0,0,3.3*k,0,7); x.fill(); x.fillStyle='#4a5590'; x.scale(4.6*k/24,4.6*k/24); x.translate(-12,-12); x.fill(new Path2D('M14 1 4 14h6l-2 9L20 9h-7z')); x.restore();
  for(let r=0;r<4;r++){ x.save(); x.translate(S/2,S/2); x.rotate(r*Math.PI/2); x.fillStyle='#ffd90f'; for(let i=0;i<6;i++){ x.save(); x.translate(0,(10+i*1.8)*k); x.beginPath(); x.moveTo(-.7*k,0); x.lineTo(0,-.6*k); x.lineTo(.7*k,0); x.lineTo(.7*k,.4*k); x.lineTo(0,-.2*k); x.lineTo(-.7*k,.4*k); x.fill(); x.restore(); } for(let i=-22;i<22;i++){ x.fillStyle=i%2?'#ffd90f':'#33395f'; x.beginPath(); x.moveTo(i*k,21*k); x.lineTo((i+1)*k,21*k); x.lineTo((i+.5)*k,21.7*k); x.lineTo((i-.5)*k,21.7*k); x.fill(); } x.restore(); }
  spray(x,m,k,'SKY HIGH',-13.4,-8.6,-.3,'#ff5f8f',1.5); spray(x,m,k,'NO LIMIT',13.4,-9.4,.3,'#5ff4ff',1.4); spray(x,m,k,'LOOK UP',-13.4,9.4,.3,'#ffd90f',1.5); spray(x,m,k,'WINDY',13.8,8.6,-.3,'#8dff9e',1.6); }); }
function ground(){
  const S=2048, W=64, k=S/W, c=document.createElement('canvas'); c.width=c.height=S*FINE; const x=c.getContext('2d'); x.scale(FINE,FINE); x.fillStyle='#6f5a78'; x.fillRect(0,0,S,S);
  const m=v=>(v+W/2)*k, rect=(a,b,w,h,f)=>{ x.fillStyle=f; x.fillRect(m(a),m(b),w*k,h*k); };
  // sidewalks around the edge
  rect(-32,-32,64,64,'#a88c9b'); x.strokeStyle='#947a8b'; x.lineWidth=3; for(let i=-32;i<32;i+=2){ x.beginPath(); x.moveTo(m(i),0); x.lineTo(m(i),S); x.moveTo(0,m(i)); x.lineTo(S,m(i)); x.stroke(); }
  x.fillStyle='#d9bfae'; x.beginPath(); x.roundRect(m(-19.4),m(-19.4),38.8*k,38.8*k,50); x.fill(); x.fillStyle='#6d5877'; x.beginPath(); x.roundRect(m(-19),m(-19),38*k,38*k,46); x.fill();
  // asphalt speckle and patches
  for(let i=0;i<5200;i++){ x.fillStyle=R()<.5?'rgba(40,24,52,.13)':'rgba(255,225,215,.09)'; x.fillRect(R()*S,R()*S,2+R()*4,2+R()*4); }
  for(let i=0;i<13;i++){ x.fillStyle='rgba(45,28,60,.14)'; x.beginPath(); x.roundRect(m(-17+R()*31),m(-17+R()*31),(1.5+R()*3)*k,(1+R()*3)*k,8); x.fill(); }
  // crosswalks and lane lines on the four roads
  for(let r=0;r<4;r++){ x.save(); x.translate(S/2,S/2); x.rotate(r*Math.PI/2); x.fillStyle='#f6e4d0'; x.globalAlpha=.85; for(let i=-4;i<4;i++) x.fillRect((i+.2)*k*.95,15.6*k,.55*k,2.8*k); x.globalAlpha=.75; x.fillStyle='#ffc53d'; for(let i=0;i<3;i++) x.fillRect(-.12*k,(9.3+i*2)*k,.24*k,1.2*k); x.restore(); }
  // the court
  x.save(); x.translate(S/2,S/2); x.fillStyle='#e2674a'; x.beginPath(); x.roundRect(-8.2*k,-8.2*k,16.4*k,16.4*k,40); x.fill(); x.fillStyle='#2fa39a'; x.beginPath(); x.arc(0,0,6.4*k,0,7); x.fill(); x.fillStyle='#ffc53d'; x.beginPath(); x.arc(0,0,2.5*k,0,7); x.fill();
  x.strokeStyle='#fff1df'; x.lineWidth=.16*k; x.beginPath(); x.roundRect(-7.8*k,-7.8*k,15.6*k,15.6*k,30); x.stroke(); x.beginPath(); x.arc(0,0,6.4*k,0,7); x.stroke(); x.beginPath(); x.arc(0,0,2.5*k,0,7); x.stroke(); x.beginPath(); x.moveTo(-7.8*k,0); x.lineTo(-2.5*k,0); x.moveTo(2.5*k,0); x.lineTo(7.8*k,0); x.stroke();
  x.fillStyle=INK; x.scale(3.4*k/24,3.4*k/24); x.translate(-12,-12); x.fill(new Path2D('M14 1 4 14h6l-2 9L20 9h-7z')); x.restore();
  // spray paint
  const tag=(s,px,pz,a,f,z)=>{ x.save(); x.translate(m(px),m(pz)); x.rotate(a); x.font=`${z*k}px Bungee, sans-serif`; x.textAlign='center'; x.lineJoin='round'; x.lineWidth=.28*k; x.strokeStyle=INK; x.strokeText(s,0,0); x.fillStyle=f; x.fillText(s,0,0); x.restore(); };
  tag('SURGE',-12.6,-11.8,-.5,'#ff5f8f',1.7); tag('RUN IT',12.4,-12.4,.42,'#5ff4ff',1.5); tag('NO SLEEP',-12.6,12.4,.4,'#ffd90f',1.25); tag('BLOCK 6',12.6,12,-.35,'#8dff9e',1.3);
  for(let i=0;i<26;i++){ const px=m(-17+R()*34),pz=m(-17+R()*34); x.fillStyle=pick(['#ff5f8f','#5ff4ff','#ffd90f','#8dff9e','#ff8a3d']); x.globalAlpha=.55; for(let j=0;j<9;j++){ x.beginPath(); x.arc(px+(R()-.5)*50,pz+(R()-.5)*50,1+R()*7,0,7); x.fill(); } x.globalAlpha=1; }
  // manholes
  for(const [a,b] of [[-4,11],[11.2,-6],[-15,-2],[3,-15.5]]){ x.fillStyle='#4b3a57'; x.beginPath(); x.arc(m(a),m(b),.8*k,0,7); x.fill(); x.strokeStyle='#8a7593'; x.lineWidth=5; x.beginPath(); x.arc(m(a),m(b),.62*k,0,7); x.stroke(); x.beginPath(); x.moveTo(m(a-.5),m(b)); x.lineTo(m(a+.5),m(b)); x.moveTo(m(a),m(b-.5)); x.lineTo(m(a),m(b+.5)); x.stroke(); }
  const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; t.anisotropy=8; return t;
}
function neon(txt,bg,fg,w,h){ const c=document.createElement('canvas'); const N=512, M=512*h/w; c.width=N*FINE; c.height=M*FINE; const x=c.getContext('2d'); x.scale(FINE,FINE); x.fillStyle=INK; x.beginPath(); x.roundRect(0,0,N,M,28); x.fill(); x.fillStyle=bg; x.beginPath(); x.roundRect(12,12,N-24,M-24,20); x.fill(); x.font=`400 100px Bungee, sans-serif`; const s=Math.min((N-60)/x.measureText(txt).width,(M-36)/100); x.font=`${100*s}px Bungee, sans-serif`; x.textAlign='center'; x.textBaseline='middle'; x.fillStyle=fg; x.fillText(txt,N/2,M/2+4); const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true})); }

// a barrier is drawn lying along the side that really blocks you
const facing=o=>o.k==='barrier'&&(o.w>o.d)!==(Math.abs(Math.sin(o.ry))<.5)?o.ry+Math.PI/2:o.ry;

export class City {
  constructor(scene,map){
    const K=this.kind=map.kind, L=this.look=LOOK[K]; this.scene=scene; const g=new T.Group(); this.g=g; scene.add(g); setSky(L.sky);
    const tex={block:ground,market:marketGround,roof:roofGround}[K](), cold=this.cold=winter(), gm=floorMat(tex,cold?0:L.wet), fw=K==='roof'?46.4:64, fg=new T.PlaneGeometry(fw,fw), fu=fg.attributes.uv; for(let i=0;i<fu.count;i++) fu.setXY(i,.5+(fu.getX(i)-.5)*fw/64,.5+(fu.getY(i)-.5)*fw/64); const fl=new T.Mesh(fg,gm); fl.rotation.x=-Math.PI/2; fl.receiveShadow=true; g.add(fl); this.floor=fl;
    if(cold) drifts(tex);
    { const x=tex.image.getContext('2d'), k=tex.image.width/64; x.save(); x.setTransform(1,0,0,1,0,0); x.shadowColor='rgba(30,16,50,.62)'; x.shadowBlur=.55*k; x.fillStyle='rgba(30,16,50,.5)'; for(const o of map.boxes) if(!/table|lamp|scooter/.test(o.k)) x.fillRect((32+o.x-o.w*.93)*k,(32+o.z-o.d*.93)*k,o.w*1.86*k,o.d*1.86*k); else { x.beginPath(); x.ellipse((32+o.x)*k,(32+o.z)*k,o.w*.6*k,o.d*.6*k,0,0,7); x.fill(); } for(const o of map.props){ x.beginPath(); x.arc((32+o.x)*k,(32+o.z)*k,o.r*.8*k,0,7); x.fill(); } x.restore(); }
    const pb=new Builder(); let b=pb, ox=0,oz=0,ry=0; const a=(geo,c,x,y,z,o={})=>{ const cs=Math.cos(ry), sn=Math.sin(ry); b.add(geo,c,ox+x*cs+z*sn,y,oz-x*sn+z*cs,{m:c===SNOW?'snow':c===INK?'rubber':'plastic',...o,wy:ry},-1); };
    const many=new Many(); for(const o of map.boxes){ ox=o.x; oz=o.z; ry=facing(o); drawBox(o,a); }
    if(cold) for(const o of map.boxes){ ox=o.x; oz=o.z; ry=facing(o); const q={car:[1.5,1.4,1.66,-.25],container:[6.2,2.5,2.62],dumpster:[1.15,1.3,1.27,.62],barrier:[1.3,.3,.98],vend:[1.2,1.5,2.16],stall:[4.3,1.7,2.62],truck:[1.4,1.8,2.4,2.1],pipe:[1.6,.4,.93,1.3],planter:null}[o.k]; if(q){ a(G.soft(q[0],.24,q[1],5,0,20,8,2.4),SNOW,q[3]||0,q[2],0,{o:.4}); } }
    b=new Builder();
    // shopfronts on the far side, houses at the sides, a low wall nearest the camera
    ry=0; const wall=K==='market'?['#5a3f9a','#8a3f7a','#35599a','#6a3a8f','#a0446a','#2f6f8f','#4a4aa8']:['#d9604c','#e88f5a','#7a5aa8','#3f8f98','#c94f6d','#efb45c','#5872c4'];
    // one window, one lit or dark pane, one ledge block...: made once, then copied hundreds of times
    const at=(x,z)=>{ const c=Math.cos(ry), n=Math.sin(ry); return [ox+x*c+z*n,oz-x*n+z*c]; }, copy=(k,f,x,y,z,o={})=>{ const [X,Z]=at(x,z); many.put(k+ry.toFixed(1),f,X,y,Z,{...o,ry:ry+(o.ry||0)}); };
    const FR='#f6e4d0', frame=A=>{ for(const s of [1,-1]){ A(G.slab(.13,1.5,.2,.03),FR,s*.55,0,.06,{m:'plaster'}); } A(G.slab(1.42,.2,.26,.04),FR,0,.8,.09,{m:'plaster'}); A(G.slab(1.46,.13,.36,.03),FR,0,-.78,.12,{m:'plaster'}); A(G.slab(.06,1.36,.09,.015),'#5a4a62',0,0,.05); A(G.slab(1,.06,.1,.015),'#5a4a62',0,.08,.05); },
      pane=A=>A(G.slab(1.02,1.4,.05,.01),'#ffffff',0,0,.01,{m:'glass'}), glow=A=>{ A(G.slab(1.02,1.4,.05,.01),'#ffffff',0,0,.01,{g:.9}); }, drape=A=>{ for(const s of [1,-1]) A(G.soft(.24,1.3,.04,3,0,8,5),'#ffffff',s*.38,.02,.045,{m:'cloth',g:.35}); },
      block=A=>A(G.slab(.24,.26,.3,.03),FR,0,0,0,{m:'plaster'}), box=A=>{ A(G.slab(1.3,.26,.3,.03),'#9a5a3e',0,0,0,{m:'wood'}); for(let i=0;i<7;i++){ A(G.sph(.13),i%2?'#4fb06a':'#6fcf7f',-.51+i*.17,.17,.03*(i%2),{m:'leaf'}); if(i%2) A(G.sph(.07),['#ff5f8f','#ffd90f','#ffffff'][i>>1],-.51+i*.17,.28,.1); } },
      ac=A=>{ A(G.slab(.9,.62,.5,.05),'#dfe0ea',0,0,.2,{m:'steel'}); for(let i=0;i<5;i++) A(G.slab(.74,.05,.04,.01),'#9ea6bb',0,-.2+i*.1,.46,{rx:.4}); }, quoin=A=>A(G.slab(.5,.34,.16,.04),FR,0,0,0,{m:'plaster'});
    const building=(cx,cz,w,h,d,face,i)=>{ ox=cx; oz=cz; ry=face; const c=wall[i%wall.length], F=d/2; a(G.slab(w,h,d,.06),c,0,h/2,0,{m:i%3===1?'plaster':'brick'}); a(G.slab(w+.34,.2,d+.34,.05),FR,0,h+.12,0,{o:.7,m:'plaster'}); a(G.slab(w+.16,.22,d+.16,.05),FR,0,h-.12,0,{o:0,m:'plaster'}); a(G.slab(w+.1,.35,d+.1,.05),'#4a3a58',0,.18,0,{o:0,m:'stone'}); a(G.slab(w+.14,.2,d+.14,.05),FR,0,3.02,0,{o:0,m:'plaster'});
      for(let j=0,m=Math.floor(w/.5);j<m;j++) copy('block',block,(j-(m-1)/2)*(w/m),h-.36,F+.1); for(let y=3.5,j=0;y<h-.8;y+=.42,j++) for(const s of [1,-1]) copy('quoin',quoin,s*(w/2-(j%2?.22:.3)),y,F+.0,{sx:j%2?.8:1.1});
      const n=Math.floor(w/2); for(let y=4.75,k=0;y<h-1;y+=2.2,k++) for(let j=0;j<n;j++){ const X=(j-(n-1)/2)*(w/n), lit=R()<.55, z=F+.02; copy('frame',frame,X,y,z); copy(lit?'glow':'pane',lit?glow:pane,X,y,z,{c:lit?pick(['#ffd98a','#ffc878','#ffe6b0']):'#33426e'}); if(R()<.45) copy('drape',drape,X,y,z,{c:pick(['#ff9a8a','#fff6e8','#9ad0d8','#ffd98a'])}); const q=R(); if(q<.16&&k) copy('box',box,X,y-.62,F+.38); else if(q<.28&&!lit&&k) copy('ac',ac,X,y-.42,F+.1); }
      // the shop: lit window, frames, door, step and a striped cloth awning
      a(G.slab(w-1,1.9,.1,.04),'#ffe2a3',0,1.35,F+.03,{g:.8,o:.4}); for(let j=-2;j<=2;j++) a(G.slab(.1,1.95,.18,.03),'#4a3a58',j*(w-1)/4.05,1.35,F+.07,{o:0,m:'wood'}); for(const y of [.42,1.95,2.3]) a(G.slab(w-.9,.1,.2,.03),'#4a3a58',0,y,F+.07,{o:0,m:'wood'}); const D=pick(['#2fa39a','#5a2f7a','#c4281c']), dx=w/2-1.4; a(G.slab(1.06,2,.16,.04),D,dx,1.15,F+.1,{o:.3,m:'wood'}); a(G.slab(.7,.9,.18,.04),'#ffe9b8',dx,1.5,F+.11,{g:.7,o:0}); a(G.sph(.06),'#ffc53d',dx-.4,1.05,F+.24,{m:'gold',o:0}); a(G.slab(1.4,.14,.6,.04),'#8a7a90',dx,.09,F+.35,{o:.3,m:'stone'});
      for(let j=0;j<5;j++) a(j%2?G.cyl(.14,.11,.34,10):G.slab(.34,.26,.2,.03),pick(['#ff5f8f','#2fb6c9','#8a5cff','#3a9d6a','#ff8a3d']),-w/2+1+j*(w-3.4)/4.5,.66,F+.14,{o:0}); // goods in the window
      const st=Math.round((w-.4)/.55), sw=(w-.4)/st, ac2=pick(['#ff5f8f','#2fb6c9','#ff6a3d','#3a9d6a']); for(let j=0;j<st;j++){ const x=-(w-.4)/2+(j+.5)*sw, k=j%2?'#fff6e8':ac2; a(G.soft(.55,.1,1.35,5,0,8,4),k,x,2.68,F+.6,{rx:.35,o:.3,m:'cloth',sx:sw/.55}); a(G.cyl(.275,.275,.04,10),k,x,2.42,F+1.22,{rx:1.5708,o:0,m:'cloth',sx:sw/.55}); }
      a(G.cyl(.07,.07,h-.6,8),'#6a5a78',-w/2+.18,h/2,F+.1,{o:0,m:'metal'}); for(let y=1.4;y<h;y+=2.1) a(G.slab(.26,.08,.12,.02),'#6a5a78',-w/2+.18,y,F+.07,{o:0,m:'metal'});
      if(R()<.7){ const x=w*.22; for(const s of [1,-1]) a(G.cyl(.05,.05,.8,6),'#5a4a5c',x+s*.45,h+.4,-.2,{o:0}); a(G.cyl(.7,.8,1.2,18),'#a0674a',x,h+1.3,-.4,{m:'wood'}); for(const y of [.95,1.35,1.75]) a(G.tor(.77,.03),'#5a3a38',x,h+y,-.4,{rx:1.5708,o:0}); a(G.cone(.92,.62,14),'#7c4a35',x,h+2.2,-.4,{m:'roof'}); } else { a(G.slab(1.3,.8,1.1,.08),'#cfc3cf',-w*.2,h+.6,0,{m:'steel'}); a(G.cyl(.3,.3,.12,16),INK,-w*.2,h+1.04,0,{o:0}); }
      a(G.cyl(.025,.03,1.8,5),'#5a4a5c',-w*.32,h+1.1,.6,{o:0}); for(let j=0;j<3;j++) a(G.slab(.7-j*.16,.03,.03,.01),'#5a4a5c',-w*.32,h+1.3+j*.24,.6,{o:0}); };
    if(K==='roof'){ // the edge of the roof, then the city far below
      ox=oz=0; for(const s of [1,-1]){ a(BX(47.4,1.1,.9,.08),'#dfe6f5',0,.35,s*23.1); a(BX(.9,1.1,47.4,.08),'#dfe6f5',s*23.1,.35,0); a(BX(47.7,.18,1.2,.05),'#ff6f61',0,.95,s*23.1,{o:.5}); a(BX(1.2,.18,47.7,.05),'#ff6f61',s*23.1,.95,0,{o:.5}); a(BX(47,20,.3,.02),'#7c6fb0',0,-10,s*23.4,{o:0}); a(BX(.3,20,47,.02),'#6d62a3',s*23.4,-10,0,{o:0}); }
      const tower=(cx,cz,w,top,i)=>{ ox=cx; oz=cz; ry=0; const c=['#ff9a7a','#ffc27a','#8fb8f0','#c79bea','#7fd0c4','#f59ab5'][i%6], h=16; a(BX(w,h,w,.1),c,0,top-h/2,0,{m:i%2?'plaster':'brick'}); a(BX(w+.4,.3,w+.4,.08),'#fff6e8',0,top+.1,0,{o:.6,m:'plaster'}); a(BX(w+.16,.3,w+.16,.06),'#fff6e8',0,top-.25,0,{o:0,m:'plaster'}); const n=Math.max(2,w/2.2|0); for(let y=0;y<4;y++) for(let j=0;j<n;j++){ const X=(j-(n-1)/2)*w/n; copy('frame',frame,X,top-1.6-y*2,w/2+.02,{k:.8}); const lit=R()<.35; copy(lit?'glow':'pane',lit?glow:pane,X,top-1.6-y*2,w/2+.02,{k:.8,c:lit?'#ffe9a0':'#5f7fc0'}); } a(BX(w*.3,.9,w*.25,.06),'#dfe6f5',w*.2,top+.6,0); if(i%3===0){ a(G.cyl(.7,.7,1.2,16),'#c9743f',-w*.22,top+.8,.3,{m:'wood'}); a(G.cone(.85,.6,12),'#ff6f61',-w*.22,top+1.65,.3); } };
      for(let i=0;i<9;i++) tower(-38+i*9.4+(i%2),-31-(i%3)*3,7.6,[3,7,1.5,5,9,2.5,6,1,8][i],i); for(let i=0;i<8;i++) tower(-42+i*12,-43,9.6,[13,9,15,11,17,10,14,12][i],i+3); for(const s of [1,-1]) for(let i=0;i<5;i++) tower(s*(31.5+(i%2)*2),-18+i*10,8.2,-3.5-(i*2.3)%4,i+(s>0?1:4)); for(let i=0;i<6;i++) tower(-28+i*11,32.5,8.6,-6-(i%2)*2,i+2);
    } else {
    let X=-31; for(let i=0;i<8;i++){ const w=7+R()*1.6; building(X+w/2,-26.4,w-.25,7+R()*5,6,0,i); X+=w; }
    for(const s of [1,-1]) for(let i=0;i<5;i++) building(s*27.2,-18+i*9.2,8.9,5+R()*2.5,6,-s*Math.PI/2,i+(s>0?2:4)); }
    if(K==='market') for(let q=0;q<3;q++){ // lantern strings along three sides
      ry=0; ox=oz=0; const P=(u,y)=>q===0?[u,y,-22.3]:[q===1?22.4:-22.4,y,u]; for(let i=-2;i<=2;i++) a(G.cyl(.09,.12,5.2,6),'#7a2f4a',...P(i*10.8,2.6),{o:.4}); for(let i=0;i<44;i++){ const u=-21.6+i*43.2/43, w=((u+21.6)/10.8)%1, y=5-Math.sin(w*Math.PI)*.95; a(BX(q?.05:1.02,.05,q?1.02:.05,.01),INK,...P(u,y+.3),{o:0}); if(i%2) a(G.sph(.3),['#ff6a4a','#ffc53d','#ff5f8f','#5ff4ff'][(i>>1)%4],...P(u,y-.05),{sy:1.2,g:1,o:.4}); } }
    // kerbside fence
    ry=0; if(K!=='roof'){ for(let i=-11;i<=11;i++){ for(const s of [1,-1]){ ox=0;oz=0; a(G.cyl(.06,.06,1.3,6),INK,s*22.8,.65,i*2,{o:0}); if(s>0) a(G.cyl(.06,.06,1.3,6),INK,i*2,.65,22.8,{o:0}); a(G.cyl(.06,.06,1.3,6),INK,i*2,.65,-22.8,{o:0}); } }
    for(const y of [.55,1.15]){ ox=oz=0; for(const s of [1,-1]){ a(BX(.08,.1,45.6,.03),'#f6e4d0',s*22.8,y,0,{o:.4}); a(BX(45.6,.1,.08,.03),'#f6e4d0',0,y,s*22.8,{o:.4}); } } }
    if(cold){ ry=0; oz=0; const pine=(x,z,y0,k)=>{ ox=x; oz=z; a(G.cyl(.22,.28,.7,8),'#7a4a35',0,y0+.3*k,0,{k,o:.5}); for(let i=0;i<3;i++){ a(G.cone(1.35-i*.33,1.25,8),i%2?'#2f8f6b':'#26775a',0,y0+(1.15+i*.75)*k,0,{k}); a(G.cone(.8-i*.2,.4,8),SNOW,0,y0+(1.62+i*.75)*k,0,{k,o:0}); } for(let i=0;i<9;i++){ const t=i/9, w=(1.2-t*.85)*k; a(G.sph(.12),['#ff5f8f','#ffd90f','#5ff4ff'][i%3],Math.sin(i*2.4)*w,y0+(.8+t*2)*k,Math.cos(i*2.4)*w,{g:1,o:0}); } a(G.gem(.26),'#ffd90f',0,y0+3.55*k,0,{g:1,o:.4}); };
      if(K==='roof') for(const x of [-21,21]) pine(x,-23.1,1,.95); else for(const x of [-20,-12,-4,4,12,20]) pine(x,-22.95,0,.82); }
    const mat=toon(L.rim,.12), ink=outline(.02), add=(B,cast)=>{ const geo=B.merge(), m=new T.Mesh(geo,mat), l=new T.Mesh(geo.line,ink); l.castShadow=cast; m.receiveShadow=true; g.add(m,l); };
    { // small things lying about, each copied many times; low enough never to hide an attack marker
      const free=(x,z)=>!map.hitBox(x,z,.12)&&Math.hypot(x,z)>8.5, spot=(n,f)=>{ for(let i=0;i<n;i++){ const x=(R()*2-1)*21.6, z=(R()*2-1)*21.6; if(free(x,z)) f(x,z,i); } }, hug=(n,f)=>{ for(let i=0;i<n;i++){ const o=pick(map.boxes), s=R()<.5, e=R()<.5?1:-1, x=o.x+(s?e*(o.w+.06):(R()*2-1)*o.w), z=o.z+(s?(R()*2-1)*o.d:e*(o.d+.06)); if(Math.abs(x)<21.8&&Math.abs(z)<21.8) f(x,z,i); } };
      spot(170,(x,z)=>many.put('peb',A=>A(G.sph(.045),'#ffffff',0,.008,0,{m:'stone',sy:.6}),x,0,z,{ry:R()*6,k:.5+R()*.9,c:K==='roof'?'#8390b4':K==='market'?'#6a5f9a':'#7d6a86'}));
      spot(K==='roof'?16:46,(x,z)=>many.put('leaf',A=>{ A(G.soft(.16,.014,.09,2.2,0,8,4),'#ffffff',0,.012,0,{m:'leaf'}); A(G.cyl(.006,.006,.1,4),'#ffffff',.1,.012,0,{rz:1.5708}); },x,.004,z,{ry:R()*6,k:.8+R()*.6,c:pick(['#ff9a3d','#e8553a','#ffc53d','#c98a3c'])}));
      hug(26,(x,z)=>many.put('can',A=>{ A(G.cyl(.055,.055,.16,10),'#ffffff',0,.055,0,{rx:1.5708,m:'metal'}); A(G.cyl(.05,.05,.17,10),'#cfd6e4',0,.055,0,{rx:1.5708,m:'metal'}); },x,0,z,{ry:R()*6,c:pick(['#ff5f8f','#5ff4ff','#ffd90f','#8dff9e'])}));
      hug(K==='roof'?20:70,(x,z)=>many.put('tuft',A=>{ for(let i=0;i<5;i++) A(G.cone(.03,.2,6),'#ffffff',Math.sin(i*2.4)*.05,.08,Math.cos(i*2.4)*.05,{rx:Math.cos(i*2.4)*.5,rz:-Math.sin(i*2.4)*.5,m:'leaf',s:.25,sTop:1}); },x,0,z,{ry:R()*6,k:.7+R()*.8,c:pick(['#5fae62','#7fc46a','#4a9a5c'])}));
      spot(16,(x,z)=>many.put('paper',A=>A(G.slab(.26,.012,.19,.003),'#ffffff',0,.012,0,{m:'cloth'}),x,.002,z,{ry:R()*6,c:pick(['#fff6e8','#ffd98a','#bfe8f0'])}));
      if(K!=='roof') for(let i=0;i<=20;i++) for(const s of [1,-1]){ many.put('knob',A=>A(G.sph(.085),'#ffc53d',0,0,0,{m:'gold'}),s*22.8,1.33,(i-10)*2.2); many.put('knob',null,(i-10)*2.2,1.33,s*22.8); } } for(const q of pb.shade(.45).split(4,(x,z)=>(x>0?1:0)+(z>0?2:0))) add(q,true); for(const q of b.split(4,(x,z)=>Math.abs(x)>Math.abs(z)?(x>0?1:3):(z>0?2:0))) add(q,false); this.small=many.into(g,L.rim); // only things inside the arena cast shadows
    const signs=K==='roof'?[]:K==='market'?[['DUMPLINGS','#c4281c','#ffd90f',5.6,1.4],['LUCKY','#ffc53d','#c4281c',4.6,1.4],['MELON','#2fa39a','#fff6e8',4.6,1.4],['KARAOKE','#5a2f9e','#ff8fb3',5.4,1.4],['SKEWERS','#ff6a3d','#fff6e8',5.2,1.3],['TEA','#1f1830','#8dff9e',3.6,1.3],['PRIZES','#ff5f8f','#fff6e8',5,1.3]]:[['NOODLES','#ff5f8f','#fff6e8',5.4,1.4],['ARCADE','#5a2f9e','#5ff4ff',5,1.4],['BOBA','#ffc53d',INK,4,1.4],['24 HR','#1f1830','#ff8a3d',3.6,1.3],['KICKS','#2fa39a','#fff6e8',4.6,1.4],['RECORDS','#c4281c','#ffd90f',5.4,1.3],['LAUNDRY','#2a7fd1','#fff6e8',5.4,1.3]];
    let SX=-27.2; for(const s of signs){ const p=neon(...s); p.position.set(SX,3.62,-22.86); g.add(p); SX+=7.75; }
    if(K==='roof'){ const bb=[['STAY COOL','#2fa39a','#fff6e8',9,3,-14],['NOODLES','#ff5f8f','#fff6e8',8,2.8,1],['ARCADE','#5a2f9e','#5ff4ff',8,3,15]]; for(const [t,b1,f1,w,h,x] of bb){ const p=neon(t,b1,f1,w,h); p.position.set(x,4.6,-24.4); g.add(p); for(const s of [-.35,.35]){ const q=new T.Mesh(G.cyl(.12,.12,5,6),new T.MeshBasicMaterial({color:INK})); q.position.set(x+s*w,1.6,-24.6); g.add(q); } }
      const hz=new T.Mesh(new T.PlaneGeometry(260,260),new T.MeshBasicMaterial({color:'#a9d3ec'})); hz.rotation.x=-Math.PI/2; hz.position.y=-15; g.add(hz); }
    const sky=new T.Mesh(new T.SphereGeometry(120,24,12),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,defines:{SKY:{block:0,market:1,roof:2}[K]},uniforms:{uTime},vertexShader:'varying vec3 p; void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p; uniform float uTime; float h(float n){return fract(sin(n)*4375.5);} void main(){ float y=p.y; 
#if SKY==1
 vec3 n=mix(vec3(.42,.2,.52),vec3(.16,.13,.38),smoothstep(0.,.22,y)); n=mix(n,vec3(.07,.06,.2),smoothstep(.2,.6,y)); vec2 mo=p.xy-vec2(.2,.24); if(p.z<0.){ n=mix(n,vec3(.36,.28,.6),step(length(mo),.095)); n=mix(n,vec3(1.,.96,.8),step(length(mo),.07)); n=mix(n,vec3(.93,.84,.72),step(length(mo-vec2(.02,.015)),.014)+step(length(mo+vec2(.025,.01)),.01)); } vec2 sg=floor(vec2(atan(p.x,-p.z)*60.,y*70.)); if(h(sg.x+sg.y*57.)>.985&&y>.16) n+=vec3(.75)*(.6+.4*sin(uTime*2.+sg.x)); float an=atan(p.x,-p.z)*22.; float bn=.06+.1*h(floor(an)); if(y<bn) n=mix(vec3(.16,.1,.3),vec3(.22,.13,.36),h(floor(an)+3.)); if(y<bn-.012&&h(floor(an*4.)+floor(y*140.)*7.)>.55) n=mix(vec3(1.,.78,.4),vec3(1.,.45,.7),step(.8,h(floor(an*4.)*3.+floor(y*140.)))); gl_FragColor=vec4(n,1.);
#elif SKY==2
 vec3 d=mix(vec3(1.,.9,.78),vec3(.55,.83,.98),smoothstep(-.02,.2,y)); d=mix(d,vec3(.22,.55,.92),smoothstep(.15,.7,y)); vec2 su=p.xy-vec2(-.3,.34); if(p.z<0.) d=mix(d,vec3(1.,.98,.85),step(length(su),.06)); float u=atan(p.x,-p.z)*3.+uTime*.004; for(int i=0;i<3;i++){ float fi=float(i); float cx=u*(1.+fi*.35)+fi*1.7; float id=floor(cx); float fx=fract(cx)-.5; float hh=.09+.09*fi+.05*h(id+fi*9.); float r=.045+.03*h(id+3.); float cl=min(length(vec2(fx*.5,y-hh)),min(length(vec2(fx*.5-.05,y-hh+.012)),length(vec2(fx*.5+.055,y-hh+.015)))+.012); if(y>hh-.02&&cl<r&&h(id*7.+fi)>.25) d=mix(d,vec3(1.),.85); } gl_FragColor=vec4(d,1.);
#else
 vec3 c=mix(vec3(1.,.72,.38),vec3(.98,.4,.42),smoothstep(-.02,.16,y)); c=mix(c,vec3(.45,.24,.6),smoothstep(.14,.5,y)); vec2 s=p.xy-vec2(-.18,.13); if(p.z<0.) c=mix(c,vec3(1.,.93,.66),step(length(s),.085)); float cl=sin(p.x*9.+uTime*.03)+sin(p.x*21.+1.7)*.5; c=mix(c,vec3(1.,.82,.62),.7*step(abs(y-.2-.012*cl),.012+.008*cl)*step(p.z,0.)); float a=atan(p.x,-p.z)*22.; float b=.05+.075*h(floor(a)); if(y<b) c=mix(vec3(.62,.27,.45),vec3(.5,.22,.44),h(floor(a)+3.)); if(y<b-.015&&h(floor(a*4.)+floor(y*140.)*7.)>.78) c=vec3(1.,.8,.45); gl_FragColor=vec4(c,1.);
#endif
#include <colorspace_fragment>
 }`})); sky.renderOrder=-1; g.add(sky);
    // breakables
    // a street speaker: big cone and a small one on the front and back, carry handle on top
    const cb=speaker(), hb=hydrant();
    const cg=cb.shade(.4).merge(), hg=hb.shade(.4).merge(), tm=toon(L.rim,.12), om=outline(.02);
    this.props=map.props.map(p=>{ const o=new T.Group(), q=p.k==='crate'?cg:hg, m1=new T.Mesh(q,tm); const m2=new T.Mesh(q.line,om); m2.castShadow=true; o.add(m1,m2); o.position.set(p.x,0,p.z); if(p.k==='crate') o.rotation.y=R()*.6; g.add(o); return o; });
    // stone walls that fighters raise
    const wb=new Builder(); for(let i=0;i<5;i++) wb.add(G.rock(.55),i%2?'#8d8172':'#a39680',Math.sin(i*1.26)*.5,.4+(i%3)*.3,Math.cos(i*1.26)*.5,{ry:i,k:1-i*.06},-1); wb.add(G.rock(.6),'#97897a',0,1.1,0,{},-1).add(G.gem(.2),'#c6ff5a',.35,1.35,.45,{g:1,o:.4},-1); for(const q of wb.list) for(let i=0;i<q.n;i++) if(!q.g){ q.R[i*3]=.88; q.R[i*3+2]=3.9; } this.wallGeo=wb.shade(.4).merge(); this.tm=tm; this.om=om;
    // the blackout: darkness closing in
    this.bo=new T.Mesh(new T.PlaneGeometry(100,100),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime,c:{value:new T.Vector2()},r:{value:40}},vertexShader:'varying vec2 u; void main(){vec4 w=modelMatrix*vec4(position,1.);u=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:`varying vec2 u; uniform vec2 c; uniform float r,uTime; float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} void main(){ vec2 q=u-c; float d=length(q)-r+.18*sin(atan(q.y,q.x)*18.+uTime*3.); if(d<0.) discard; vec3 k=vec3(.12,.04,.24); float g=step(.93,h(floor(u*1.4)+floor(uTime*9.))); k=mix(k,vec3(.42,.16,.8),g*.6); k=mix(k,vec3(.93,.35,1.),step(d,.22)); k=mix(k,vec3(.42,.12,.72),step(d,.7)*step(.22,d)); gl_FragColor=vec4(k,mix(.72,.95,step(d,.22)));
#include <colorspace_fragment>
 }`})); this.bo.rotation.x=-Math.PI/2; this.bo.position.y=.06; this.bo.renderOrder=2; g.add(this.bo);
    this.bw=new T.Mesh(new T.CylinderGeometry(1,1,1,72,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uTime},vertexShader:'varying vec2 u; void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u; uniform float uTime; float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} void main(){ float n=h(vec2(floor(u.x*180.),floor(uTime*7.))); float t=.35+.65*h(vec2(floor(u.x*180.),3.)); if(u.y>t) discard; gl_FragColor=vec4(mix(vec3(.4,.12,.72),vec3(.95,.45,1.),step(.86,n)),(1.-u.y/t)*.62);
#include <colorspace_fragment>
 }`})); this.bw.renderOrder=4; g.add(this.bw);
  }
  // frees the old place before the next one is built
  dispose(){ this.g.traverse(o=>{ if(o.geometry){ o.geometry.line?.dispose(); o.geometry.dispose(); } if(o.isInstancedMesh) o.dispose(); if(o.material){ o.material.map?.dispose(); o.material.dispose(); } }); this.wallGeo.line.dispose(); this.wallGeo.dispose(); this.tm.dispose(); this.om.dispose(); this.g.removeFromParent(); }
  ring(g){ const on=g&&g.r<33; this.bo.visible=this.bw.visible=!!on; if(on){ this.bo.material.uniforms.c.value.set(g.x,g.z); this.bo.material.uniforms.r.value=g.r; this.bw.position.set(g.x,1.3,g.z); this.bw.scale.set(g.r+.01,2.6,g.r+.01); } }
}
