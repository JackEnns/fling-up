// The block itself: painted street, parked cars, shopfronts, neon and the blackout.
import * as T from './three.js';
import { Builder, G, toon, outline, uTime } from './rig.js';
import { HALF } from './map.js';
const R=(()=>{ let s=7; return ()=>(s=(s*16807)%2147483647)/2147483647; })(), pick=a=>a[R()*a.length|0];
const INK='#1d1426', BX=(w,h,d,r=.06)=>r>=.12?G.box(w,h,d,r):G.slab(w,h,d); // only chunky shapes get rounded corners

// Each place has its own light and sky. sun and hemi: colour then strength.
export const LOOK={
  block:{ sun:['#ffd9a0',2.7], hemi:['#ffdcec','#7a4f9a',1.75], rim:'#ffd9b0' },
  market:{ sun:['#b9b4ff',2.1], hemi:['#a99cff','#7a3f7e',1.9], rim:'#ff9fd8' },
  roof:{ sun:['#fff0cf',2.9], hemi:['#e4f4ff','#8a8fc0',1.6], rim:'#ffffff' },
};
// snow and lights from December 15 to January 5 (?snow in the address previews it)
export const winter=(d=new Date())=>d.getMonth()===11&&d.getDate()>=15||d.getMonth()===0&&d.getDate()<=5||/[?&]snow\b/.test(globalThis.location?.search||'');
const SNOW='#f3f8ff';
// soft drifts along the edges and in patches, clear of the middle so the floor still reads
function drifts(t){ const c=t.image, k=c.width/64, o=document.createElement('canvas'); o.width=o.height=c.width; const x=o.getContext('2d'); x.fillStyle=SNOW; // drawn solid first, then laid down once, so overlaps stay even
  for(let i=0;i<74;i++){ const far=i<60, a=R()*6.283, r=far?19+R()*11:11+R()*5, px=(32+Math.sin(a)*r*(far?1.15:1))*k, pz=(32+Math.cos(a)*r*(far?1.15:1))*k, z=far?.75+R()*.75:.4+R()*.3; for(let j=0;j<7;j++){ const b=j*.9+R()*.4, d=z*(.55+R()*.5); x.beginPath(); x.arc(px+Math.cos(b)*d*1.35*k,pz+Math.sin(b)*d*.8*k,z*(.55+R()*.35)*k,0,7); x.fill(); } }
  const g=c.getContext('2d'); g.save(); g.shadowColor='rgba(60,50,110,.55)'; g.shadowOffsetY=5; g.globalAlpha=.93; g.drawImage(o,0,0); g.restore(); t.needsUpdate=true; return t; }
function paint(draw){ const S=2048, W=64, k=S/W, c=document.createElement('canvas'); c.width=c.height=S; const x=c.getContext('2d'), m=v=>(v+W/2)*k; draw(x,m,k,S); const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; t.anisotropy=4; return t; }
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
  const S=2048, W=64, k=S/W, c=document.createElement('canvas'); c.width=c.height=S; const x=c.getContext('2d'); x.fillStyle='#6f5a78'; x.fillRect(0,0,S,S);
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
  const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; t.anisotropy=4; return t;
}
function neon(txt,bg,fg,w,h){ const c=document.createElement('canvas'); c.width=512; c.height=512*h/w; const x=c.getContext('2d'); x.fillStyle=INK; x.beginPath(); x.roundRect(0,0,c.width,c.height,28); x.fill(); x.fillStyle=bg; x.beginPath(); x.roundRect(12,12,c.width-24,c.height-24,20); x.fill(); x.font=`400 100px Bungee, sans-serif`; const s=Math.min((c.width-60)/x.measureText(txt).width,(c.height-36)/100); x.font=`${100*s}px Bungee, sans-serif`; x.textAlign='center'; x.textBaseline='middle'; x.fillStyle=fg; x.fillText(txt,c.width/2,c.height/2+4); const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true})); }

export class City {
  constructor(scene,map){
    const K=this.kind=map.kind, L=this.look=LOOK[K]; this.scene=scene; const g=new T.Group(); this.g=g; scene.add(g);
    const tex={block:ground,market:marketGround,roof:roofGround}[K](), cold=this.cold=winter(), gm=new T.MeshToonMaterial({map:tex}), fw=K==='roof'?46.4:64, fg=new T.PlaneGeometry(fw,fw), fu=fg.attributes.uv; for(let i=0;i<fu.count;i++) fu.setXY(i,.5+(fu.getX(i)-.5)*fw/64,.5+(fu.getY(i)-.5)*fw/64); const fl=new T.Mesh(fg,gm); fl.rotation.x=-Math.PI/2; fl.receiveShadow=true; g.add(fl); this.floor=fl;
    if(cold) drifts(tex);
    const pb=new Builder(); let b=pb, ox=0,oz=0,ry=0; const a=(geo,c,x,y,z,o={})=>{ const cs=Math.cos(ry), sn=Math.sin(ry); b.add(geo,c,ox+x*cs+z*sn,y,oz-x*sn+z*cs,{...o,wy:ry},-1); };
    const cars=['#ff5f8f','#2fb6c9','#ffc53d','#f4efe6'], cont=['#d8452e','#2a7fd1','#e39a1f','#3a9d6a'];
    for(const o of map.boxes){ ox=o.x; oz=o.z; ry=o.ry;
      if(o.k==='car'){ const c=cars[o.n]; a(BX(4.3,.62,2.05,.22),c,0,.62,0); a(BX(2.3,.62,1.75,.24),c,-.15,1.15,0); a(BX(2.34,.36,1.5,.1),'#25344f',-.15,1.18,0,{o:0}); a(BX(1.9,.36,1.8,.1),'#25344f',-.15,1.18,0,{o:0}); a(BX(1.9,.1,1.4,.05),c,-.15,1.46,0,{o:0}); for(const [x,z] of [[1.35,.95],[1.35,-.95],[-1.35,.95],[-1.35,-.95]]){ a(G.cyl(.42,.42,.3,16),INK,x,.42,z,{rx:1.5708}); a(G.cyl(.22,.22,.34,10),'#e9dccb',x,.42,z,{rx:1.5708,o:0}); } for(const z of [.65,-.65]){ a(BX(.1,.2,.4,.04),'#fff3c4',2.13,.7,z,{g:1,o:.4}); a(BX(.1,.2,.4,.04),'#ff4a3a',-2.13,.7,z,{g:.9,o:.4}); } a(BX(4.32,.1,.5,.04),'#ffffff',0,.88,0,{o:0}); }
      if(o.k==='container'){ const c=cont[o.n]; a(BX(6.2,2.4,2.5,.06),c,0,1.25,0); for(let i=-5;i<=5;i++) a(BX(.2,2.1,2.58,.03),c,i*.53,1.25,0,{o:0}); for(const x of [-3,3]) a(BX(.22,2.5,2.62,.03),INK,x,1.25,0,{o:0}); a(BX(6.3,.14,2.6,.03),'#f6e4d0',0,2.44,0,{o:.4}); a(BX(5.7,.06,2.2,.03),c,0,2.52,0,{o:0}); }
      if(o.k==='dumpster'){ a(BX(2.4,.95,1.4,.08),'#2f8f6b',0,.62,0); for(let i=-2;i<=2;i++) a(BX(.12,.75,1.48,.03),'#26775a',i*.5,.6,0,{o:0}); a(BX(2.5,.14,1.5,.05),INK,0,1.12,0); a(G.sph(.36),'#3a3148',-.55,1.25,.1,{sy:.8}); a(G.sph(.3),'#4a3f5c',.1,1.24,-.15,{sy:.8}); a(BX(.5,.4,.4,.03),'#c98a55',.7,1.3,.1,{ry:.4}); }
      if(o.k==='barrier'){ a(BX(2.4,.5,.6,.1),'#f4ead9',0,.25,0); a(BX(2.4,.55,.36,.1),'#f4ead9',0,.68,0); for(let i=-2;i<=2;i++) a(BX(.24,.34,.4,.03),'#ff6a3d',i*.48,.7,0,{rz:.45,o:0}); }
      if(o.k==='stall'){ const c=['#ff5f8f','#2fb6c9','#ffc53d','#8a5cff'][o.n]; a(BX(4.3,.95,1.7,.06),'#a8603c',0,.5,0); a(BX(4.4,.12,1.9,.04),'#e8b06a',0,1.02,0); a(BX(4.2,.5,.08,.03),c,0,.55,.88,{o:.3}); for(const x of [-2,2]) for(const z of [-.8,.8]) a(G.cyl(.06,.06,2.3,6),INK,x,1.25,z,{o:0});
        for(let i=0;i<8;i++) a(BX(.56,.1,2.5,.03),i%2?'#fff6e8':c,-1.96+i*.56,2.5,0,{rx:.12,o:.4}); for(let i=0;i<7;i++) a(G.sph(.2),pick(['#ff8a3d','#ff4d6d','#8fc441','#ffd90f']),-1.6+i*.53,1.18,.25+(i%2)*.3,{o:.5}); for(const x of [-1.5,0,1.5]){ a(G.sph(.24),'#ff7a3d',x,2.05,1.05,{sy:1.2,g:1,o:.5}); a(G.sph(.24),'#ff7a3d',x,2.05,-1.05,{sy:1.2,g:1,o:.5}); } }
      if(o.k==='truck'){ const c=['#2fa39a','#ff6a3d','#8a5cff','#ff5f8f'][o.n]; a(BX(4.2,1.95,2.3,.18),c,.6,1.35,0); a(BX(1.5,1.45,2.2,.22),c,-2,1.1,0); a(BX(.2,.6,1.8,.05),'#25344f',-2.7,1.4,0,{o:.3}); a(BX(5.6,.3,2.34,.06),'#fff6e8',0,.62,0,{o:0}); for(const s of [1,-1]){ a(BX(2.6,.85,.08,.04),'#ffe08a',.8,1.6,s*1.16,{g:1,o:.3}); a(BX(2.9,.1,.7,.03),'#fff6e8',.8,2.15,s*1.45,{rx:s*.3,o:.4}); } a(G.cyl(.25,.25,.4,8),'#cfc3cf',1.6,2.5,.4); a(G.sph(.5),'#ffd90f',-.4,2.75,0,{g:.6}); for(const [x,z] of [[1.7,1],[1.7,-1],[-1.8,1],[-1.8,-1]]) a(G.cyl(.42,.42,.3,14),INK,x,.42,z,{rx:1.5708}); }
      if(o.k==='table'){ a(G.cyl(.85,.8,.14,14),'#ff8a5a',0,.86,0); a(G.cyl(.14,.3,.8,8),INK,0,.42,0,{o:0}); a(G.cyl(.3,.2,.2,10),'#fff6e8',.2,1.02,.1,{o:.4}); a(G.cyl(.24,.24,.04,10),'#ffb84a',.2,1.13,.1,{o:0,g:.3}); a(G.sph(.12),'#8dff9e',-.35,1.02,-.2,{o:.4}); }
      if(o.k==='lamp'){ a(G.cyl(.4,.46,.3,10),INK,0,.15,0); a(G.cyl(.09,.11,3.3,8),'#7a2f4a',0,1.7,0); a(BX(1.7,.12,.12,.04),'#7a2f4a',0,3.2,0,{o:.4}); for(const s of [1,-1]){ a(G.sph(.42),s>0?'#ff6a4a':'#ffc53d',s*.7,2.65,0,{sy:1.25,g:1}); a(G.cyl(.18,.18,.1,8),INK,s*.7,3.12,0,{o:0}); a(G.cyl(.16,.16,.1,8),INK,s*.7,2.16,0,{o:0}); } }
      if(o.k==='scooter'){ const c=['#5ff4ff','#ff5f8f','#ffd90f','#8dff9e'][o.n]; for(const z of [.75,-.75]) a(G.cyl(.32,.32,.18,12),INK,0,.32,z,{rz:1.5708}); a(BX(.42,.22,1.1,.1),c,0,.42,0); a(BX(.5,.5,.75,.16),c,0,.72,-.55); a(BX(.42,.14,.8,.06),INK,0,1.02,-.5,{o:.3}); a(BX(.46,.8,.16,.07),c,0,.8,.6,{rx:-.2}); a(BX(.8,.08,.08,.03),INK,0,1.2,.5,{o:0}); a(G.sph(.13),'#fff3c4',0,1.02,.72,{g:1,o:.4}); }
      if(o.k==='tank'){ for(const x of [-1.3,1.3]) for(const z of [-1.3,1.3]) a(BX(.24,1.3,.24,.04),INK,x,.65,z,{o:0}); a(BX(3.4,.2,3.4,.05),'#5f6a9c',0,1.2,0); a(G.cyl(1.62,1.62,2.3,16),['#d98a4f','#c9743f','#e39a5a','#cf8048'][o.n],0,2.4,0); for(const y of [1.7,2.4,3.1]) a(G.cyl(1.66,1.66,.1,16),'#6f4a3a',0,y,0,{o:0}); a(G.cone(1.85,1,14),['#ff6f61','#4a9fe0','#ffc53d','#5fc48f'][o.n],0,4.05,0); a(BX(3.2,.9,.1,.03),'#dfe6f5',0,.6,1.45,{o:.3}); a(BX(3.2,.9,.1,.03),'#dfe6f5',0,.6,-1.45,{o:.3}); }
      if(o.k==='vent'){ const w=o.w*2; a(BX(w,1.2,w,.1),'#dfe6f5',0,.68,0); a(BX(w+.1,.14,w+.1,.04),'#b7c2dd',0,1.3,0,{o:.4}); a(G.cyl(w*.38,w*.38,.12,16),INK,0,1.38,0,{o:0}); for(let i=0;i<4;i++) a(BX(w*.62,.05,.24,.02),'#8fa1c8',0,1.45,0,{ry:i*.785,o:0}); for(const s of [1,-1]) for(let i=0;i<4;i++){ a(BX(w*.76,.09,.06,.02),'#8fa1c8',0,.35+i*.22,s*w/2,{o:0}); a(BX(.06,.09,w*.76,.02),'#8fa1c8',s*w/2,.35+i*.22,0,{o:0}); } }
      if(o.k==='skylight'){ a(BX(4.6,.5,2.4,.05),'#f4ead9',0,.25,0); for(const s of [1,-1]) a(BX(4.3,.1,1.4,.03),'#8fe4ff',0,.78,s*.55,{rx:s*.5,g:.55}); for(let i=-2;i<=2;i++) for(const s of [1,-1]) a(BX(.1,.12,1.42,.02),'#fff6e8',i*1.05,.81,s*.55,{rx:s*.5,o:0}); a(BX(4.4,.12,.14,.03),'#fff6e8',0,1.1,0,{o:.4}); }
      if(o.k==='pipe'){ a(G.cyl(.4,.4,4.4,12),'#ff8a5a',0,.52,0,{rz:1.5708}); for(const x of [-2.1,-.7,.7,2.1]) a(G.cyl(.46,.46,.2,12),'#c9603f',x,.52,0,{rz:1.5708,o:.4}); for(const x of [-1.4,1.4]) a(BX(.3,.4,.7,.04),INK,x,.15,0,{o:0}); a(G.cyl(.26,.26,.08,10),'#ffd90f',0,1.02,0,{o:.4}); }
      if(o.k==='planter'){ a(BX(2.6,.6,.9,.08),'#b8674a',0,.3,0); for(let i=0;i<5;i++){ a(G.sph(.36),i%2?'#4fb06a':'#6fcf7f',-1+i*.5,.78,(i%2)*.16-.08); a(G.sph(.1),pick(['#ff5f8f','#ffd90f','#ffffff']),-1+i*.5+.1,1.1,.12,{o:.4}); } }
      if(o.k==='vend'){ const c=['#ff5f8f','#2fb6c9','#ff8a3d','#8a5cff'][o.n]; a(BX(1.2,2.1,1.5,.1),c,0,1.05,0); for(const q of [-1,1]){ a(BX(.06,1.2,1.1,.04),'#fff6d8',q*.6,1.3,0,{g:1,o:.3}); for(let i=0;i<3;i++) for(let j=0;j<3;j++) a(BX(.05,.24,.2,.04),pick(['#ff5f8f','#5ff4ff','#ffd90f','#8dff9e']),q*.64,.95+i*.36,-.34+j*.34,{g:.7,o:0}); a(BX(.06,.22,.9,.04),INK,q*.6,.4,0,{o:0}); } }
    }
    if(cold) for(const o of map.boxes){ ox=o.x; oz=o.z; ry=o.ry; const q={car:[2.2,1.65,1.56,-.15],container:[6.2,2.5,2.62],dumpster:[2.4,1.4,1.26],barrier:[2.3,.34,1.02],vend:[1.24,1.54,2.18],stall:[4.4,2.4,2.64],truck:[4.1,2.2,2.4,.6],vent:[o.w*1.5,o.w*1.5,1.52],pipe:[4,.5,.98],planter:[2.4,.7,1.18]}[o.k]; if(q){ a(BX(q[0],.2,q[1]),SNOW,q[3]||0,q[2],0,{o:.5}); if(q[1]>1) a(G.sph(.42),SNOW,(q[3]||0)+q[0]*.24,q[2]+.08,-q[1]*.12,{sx:1.7,sy:.5,sz:1.2,o:0}); } }
    b=new Builder();
    // shopfronts on the far side, houses at the sides, a low wall nearest the camera
    ry=0; const wall=K==='market'?['#5a3f9a','#8a3f7a','#35599a','#6a3a8f','#a0446a','#2f6f8f','#4a4aa8']:['#d9604c','#e88f5a','#7a5aa8','#3f8f98','#c94f6d','#efb45c','#5872c4'];
    const building=(cx,cz,w,h,d,face,i)=>{ ox=cx; oz=cz; ry=face; const c=wall[i%wall.length]; a(BX(w,h,d,.08),c,0,h/2,0); a(BX(w+.3,.4,d+.3,.08),'#f6e4d0',0,h,0,{o:.7}); a(BX(w+.1,.35,d+.1,.05),INK,0,.18,0,{o:0});
      const n=Math.floor(w/2); for(let y=4;y<h-1;y+=2.2) for(let j=0;j<n;j++){ const X=(j-(n-1)/2)*(w/n); const lit=R()<.6; a(BX(1.2,1.4,.1,.05),'#f6e4d0',X,y,d/2+.02,{o:.3}); a(BX(.96,1.16,.12,.04),lit?'#ffd98a':'#3a4a78',X,y,d/2+.04,{g:lit?1:.1,o:0}); a(BX(1.35,.14,.3,.04),'#f6e4d0',X,y-.76,d/2+.1,{o:.3}); }
      a(BX(w-1,1.9,.1,.06),'#ffe2a3',0,1.35,d/2+.03,{g:.85,o:.4}); for(let j=-1;j<=1;j++) a(BX(.1,1.9,.14,.02),INK,j*(w-1)/3,1.35,d/2+.05,{o:0}); a(BX(1,1.9,.16,.05),pick(['#2fa39a','#5a2f7a','#c4281c']),w/2-1.4,1.15,d/2+.06,{o:.3});
      const st=Math.round((w-.4)/.8), ac=pick(['#ff5f8f','#2fb6c9','#ff6a3d','#3a9d6a']); for(let j=0;j<st;j++) a(BX((w-.4)/st,.12,1.3,.03),j%2?'#fff6e8':ac,-(w-.4)/2+(j+.5)*(w-.4)/st,2.65,d/2+.6,{rx:.35,o:.3});
      if(R()<.7){ a(G.cyl(.7,.8,1.1,12),'#a0674a',w*.22,h+1.1,-.4); a(G.cone(.9,.6,12),'#7c4a35',w*.22,h+1.95,-.4); } else a(BX(1.3,.8,1.1,.08),'#cfc3cf',-w*.2,h+.6,0); };
    if(K==='roof'){ // the edge of the roof, then the city far below
      ox=oz=0; for(const s of [1,-1]){ a(BX(47.4,1.1,.9,.08),'#dfe6f5',0,.35,s*23.1); a(BX(.9,1.1,47.4,.08),'#dfe6f5',s*23.1,.35,0); a(BX(47.7,.18,1.2,.05),'#ff6f61',0,.95,s*23.1,{o:.5}); a(BX(1.2,.18,47.7,.05),'#ff6f61',s*23.1,.95,0,{o:.5}); a(BX(47,20,.3,.02),'#7c6fb0',0,-10,s*23.4,{o:0}); a(BX(.3,20,47,.02),'#6d62a3',s*23.4,-10,0,{o:0}); }
      const tower=(cx,cz,w,top,i)=>{ ox=cx; oz=cz; const c=['#ff9a7a','#ffc27a','#8fb8f0','#c79bea','#7fd0c4','#f59ab5'][i%6], h=16; a(BX(w,h,w,.1),c,0,top-h/2,0); a(BX(w+.4,.5,w+.4,.08),'#fff6e8',0,top,0,{o:.6}); const n=Math.max(2,w/2.2|0); for(let y=0;y<4;y++) for(let j=0;j<n;j++){ const X=(j-(n-1)/2)*w/n; a(BX(.9,1.1,.1,.03),R()<.35?'#fff3b8':'#5f7fc0',X,top-1.6-y*2,w/2+.02,{g:.35,o:0}); } a(BX(w*.3,.9,w*.25,.06),'#dfe6f5',w*.2,top+.6,0); if(i%3===0){ a(G.cyl(.7,.7,1.2,10),'#c9743f',-w*.22,top+.8,.3); a(G.cone(.85,.6,10),'#ff6f61',-w*.22,top+1.65,.3); } };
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
    const add=(B,cast)=>{ const geo=B.merge(), m=new T.Mesh(geo,this.mat=toon(L.rim,.12)), l=new T.Mesh(geo.line,outline(.035)); m.castShadow=cast; m.receiveShadow=true; g.add(m,l); }; add(pb,true); add(b,false); // only things inside the arena cast shadows
    const signs=K==='roof'?[]:K==='market'?[['DUMPLINGS','#c4281c','#ffd90f',5.6,1.4],['LUCKY','#ffc53d','#c4281c',4.6,1.4],['MELON','#2fa39a','#fff6e8',4.6,1.4],['KARAOKE','#5a2f9e','#ff8fb3',5.4,1.4],['SKEWERS','#ff6a3d','#fff6e8',5.2,1.3],['TEA','#1f1830','#8dff9e',3.6,1.3],['PRIZES','#ff5f8f','#fff6e8',5,1.3]]:[['NOODLES','#ff5f8f','#fff6e8',5.4,1.4],['ARCADE','#5a2f9e','#5ff4ff',5,1.4],['BOBA','#ffc53d',INK,4,1.4],['24 HR','#1f1830','#ff8a3d',3.6,1.3],['KICKS','#2fa39a','#fff6e8',4.6,1.4],['RECORDS','#c4281c','#ffd90f',5.4,1.3],['LAUNDRY','#2a7fd1','#fff6e8',5.4,1.3]];
    let SX=-27.2; for(const s of signs){ const p=neon(...s); p.position.set(SX,3.5,-23.2); g.add(p); SX+=7.75; }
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
    const cb=new Builder(); cb.add(BX(1.15,1.05,1.15,.06),'#c98a4b',0,.55,0,{},-1); for(const s of [1,-1]){ cb.add(BX(1.22,.16,1.22,.03),'#e8b06a',0,.55+s*.44,0,{o:.4},-1); cb.add(BX(.16,1.0,1.21,.02),'#e8b06a',s*.5,.55,0,{o:0},-1); } cb.add(G.sph(.2),'#5ff4ff',0,1.12,0,{sy:.3,g:1,o:.3},-1);
    const hb=new Builder(); hb.add(G.cyl(.26,.3,.75,12),'#e8392b',0,.4,0,{},-1).add(G.sph(.28),'#e8392b',0,.8,0,{sy:.8},-1).add(G.cyl(.36,.36,.1,12),'#ffd66b',0,.08,0,{},-1).add(G.cyl(.36,.36,.08,12),'#ffd66b',0,.68,0,{o:.4},-1).add(G.cyl(.12,.12,.8,8),'#ffd66b',0,.5,0,{rz:1.5708},-1).add(BX(.12,.14,.12,.02),'#ffd66b',0,1.05,0,{},-1);
    const cg=cb.merge(), hg=hb.merge(), tm=toon(L.rim,.12), om=outline(.03);
    this.props=map.props.map(p=>{ const o=new T.Group(), q=p.k==='crate'?cg:hg, m1=new T.Mesh(q,tm); m1.castShadow=true; o.add(m1,new T.Mesh(q.line,om)); o.position.set(p.x,0,p.z); if(p.k==='crate') o.rotation.y=R()*.6; g.add(o); return o; });
    // stone walls that fighters raise
    const wb=new Builder(); for(let i=0;i<5;i++) wb.add(G.rock(.55),i%2?'#8d8172':'#a39680',Math.sin(i*1.26)*.5,.4+(i%3)*.3,Math.cos(i*1.26)*.5,{ry:i,k:1-i*.06},-1); wb.add(G.rock(.6),'#97897a',0,1.1,0,{},-1).add(G.gem(.2),'#c6ff5a',.35,1.35,.45,{g:1,o:.4},-1); this.wallGeo=wb.merge(); this.tm=tm; this.om=om;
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
  dispose(){ this.g.traverse(o=>{ if(o.geometry){ o.geometry.line?.dispose(); o.geometry.dispose(); } if(o.material){ o.material.map?.dispose(); o.material.dispose(); } }); this.wallGeo.line.dispose(); this.wallGeo.dispose(); this.tm.dispose(); this.om.dispose(); this.g.removeFromParent(); }
  ring(g){ const on=g&&g.r<33; this.bo.visible=this.bw.visible=!!on; if(on){ this.bo.material.uniforms.c.value.set(g.x,g.z); this.bo.material.uniforms.r.value=g.r; this.bw.position.set(g.x,1.3,g.z); this.bw.scale.set(g.r+.01,2.6,g.r+.01); } }
}
