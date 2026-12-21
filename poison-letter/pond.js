// The 3D pond: Gulp the frog, letter blocks on a floating log, water, moon. Everything is built from simple shapes.
const X=THREE,cv=document.getElementById('cv'),panel=document.getElementById('panel'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const V3=(x=0,y=0,z=0)=>new X.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,R=(a=1,b=0)=>b+Math.random()*(a-b);
const mats={},mat=(c,o={})=>mats[c+JSON.stringify(o)]||(mats[c+JSON.stringify(o)]=new X.MeshStandardMaterial({color:c,roughness:.75,flatShading:true,...o}));
let W=0,H=0,RD,S,cam,DPR=1.5,cap=2;
const put=(p,g,m,x=0,y=0,z=0,sx=1,sy=sx,sz=sx)=>{const o=new X.Mesh(g,typeof m=='string'?mat(m):m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const ball=(r,d=1)=>new X.IcosahedronGeometry(r,d),cyl=(a,b,h,n=8)=>new X.CylinderGeometry(a,b,h,n);
// a damped spring: s.v heads for s.to
const spring=(v=0,k=160,d=9)=>({v,to:v,s:0,k,d,step(t){this.s+=((this.to-this.v)*this.k-this.s*this.d)*t;this.v+=this.s*t}});
const P={t:0,blocks:[],free:[],bits:[],rings:[],shake:0,mode:'idle',logY:spring(0,60,3.2),logR:spring(0,50,3),swell:spring(0,120,8),lid:spring(0,420,33),sq:spring(0,260,11),hx:spring(0,60,10),hy:spring(0,60,10),tongue:null,pois:0,poisTo:0,fly:null,dizzy:0,happy:0,blink:2};
let F,body,lid,eyes=[],tong,tip,log,moon,crown,skin,glows=[],rock;
const FY=30;
function frog(){F=new X.Group();S.add(F);skin=new X.MeshStandardMaterial({color:'#93dc2f',roughness:.62,flatShading:true});const dark=mat('#4f9a1e'),bel=mat('#e6f7a0');
  body=new X.Group();F.add(body);
  put(body,new X.SphereGeometry(60,16,7,0,6.283,1.571,1.571),skin,0,52,0,1.08,.86,1);const b=put(body,ball(46,2),bel,0,30,24,.98,.78,.84);b.castShadow=false;
  put(body,cyl(63.5,63.5,3.4,20),'#2d5a12',0,52,0);put(body,cyl(57,57,4,18),'#8f2440',0,52.4,0);
  const hinge=new X.Group();hinge.position.set(0,53,-58);body.add(hinge);lid=new X.Group();hinge.add(lid);const top=new X.Group();lid.add(top);top.position.z=14;const roof=put(top,cyl(56,56,3,18),'#b23a55',0,1,44);roof.castShadow=false;put(top,new X.SphereGeometry(60,16,7,0,6.283,0,1.571),skin,0,1,44,1.08,.62,1);
  for(const [x,y,z,r] of[[-22,33,14,9],[10,37,6,6],[38,24,14,7]])put(top,ball(r,1),dark,x,y,z+14,1,.35,1);
  for(const s of[-1,1]){const g=new X.Group();g.position.set(s*31,36,68);top.add(g);put(g,ball(20,2),skin,0,-3,-4);put(g,ball(16.5,2),mat('#fffbe8',{roughness:.3}),0,3,4);const pu=new X.Group();g.add(pu);pu.position.set(0,3,4);const pp=put(pu,ball(8.6,2),mat('#0c2229',{roughness:.2}),0,0,11.5,1,1.15,.6);put(pu,ball(2.6,1),new X.MeshBasicMaterial({color:'#fff'}),-3,4,17);
    const up=put(g,new X.SphereGeometry(18,12,6,0,6.283,0,1.571),skin,0,3,3);const cross=new X.Group();cross.visible=false;cross.position.set(0,3,20);for(const a of[-1,1]){const q=put(cross,new X.BoxGeometry(22,5,4),'#0c2229');q.rotation.z=a*.785}g.add(cross);eyes.push({g,pu,up,cross,pp})}
  for(const s of[-1,1])put(top,ball(2.6,0),'#2d5a12',s*8,17,101);
  crown=new X.Group();crown.position.set(0,43,34);top.add(crown);const gold=mat('#ffc83a',{roughness:.35,metalness:.25});put(crown,cyl(20,18,12,10),gold,0,2,0);for(let i=0;i<5;i++){const a=i*1.2566+.31,x=Math.sin(a)*17,z=Math.cos(a)*17;put(crown,new X.ConeGeometry(7,17,4),gold,x,15,z);put(crown,ball(3.4,1),'#ff6b57',x,25,z)}
  for(const s of[-1,1]){put(F,ball(27,1),skin,s*57,18,-10,.9,1,1.25);const l=put(F,cyl(9,8,36,7),skin,s*40,15,40);l.rotation.z=s*.22;for(const k of[-1,0,1]){const t=put(F,ball(7,1),dark,s*45+k*9,-1,54+(k?0:5),1,.55,1.5);t.rotation.y=k*.4;put(F,ball(7,1),dark,s*70+k*9,-1,24,1,.5,1.5)}}
  tong=put(S,cyl(5,6.5,1,7).translate(0,.5,0),'#ff7d92');tip=put(S,ball(11,1),'#ff7d92');tong.visible=tip.visible=false;F.position.set(0,FY,0)}
const pad=(x,z,r,c)=>{const g=new X.CylinderGeometry(r,r*.94,3.5,14,1,false,.3,5.7),m=put(S,g,c,x,1,z);m.rotation.y=R(6);m.userData.bob=R(6);return m};
let bobs=[];
function world(){S.background=(()=>{const c=document.createElement('canvas');c.width=4;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#06222f');g.addColorStop(.42,'#0f5a68');g.addColorStop(.62,'#2fa08f');x.fillStyle=g;x.fillRect(0,0,4,256);const t=new X.CanvasTexture(c);t.colorSpace=X.SRGBColorSpace;return t})();S.fog=new X.Fog('#1d7a78',900,2300);
  const w=put(S,new X.CircleGeometry(2600,40).rotateX(-1.5708),mat('#0f6672',{roughness:.35,metalness:.1}));w.castShadow=false;
  moon=put(S,ball(74,3),new X.MeshBasicMaterial({color:'#fff1c4',fog:false}),95,205,-1100);const halo=put(S,ball(108,3),new X.MeshBasicMaterial({color:'#fff1c4',transparent:true,opacity:.12,fog:false}),95,205,-1101);halo.castShadow=halo.receiveShadow=moon.castShadow=moon.receiveShadow=false;
  for(let i=0;i<13;i++){const x=(i-6)*170+R(50,-50),h=i==6||i==7?R(130,90):R(330,150);put(S,new X.ConeGeometry(R(190,120),h,6),i%2?'#0f4f57':'#0b424c',x,h/2-14,-820+R(90,-90)).castShadow=false}
  rock=put(S,cyl(98,122,34,9),'#5a7f86',0,11,-4);put(S,cyl(90,97,5,9),'#6fae4a',0,29,-4);
  for(const [x,z,r,c] of[[-190,60,52,'#4fae4d'],[205,20,62,'#3f9a55'],[-150,-190,58,'#3f9a55'],[170,-210,44,'#4fae4d'],[-265,-80,40,'#5fbb4a'],[120,190,34,'#5fbb4a'],[-100,205,40,'#3f9a55'],[300,-120,46,'#4fae4d']])bobs.push(pad(x,z,r,c));
  for(const [x,z] of[[-190,60],[170,-210]]){for(let i=0;i<7;i++){const q=put(S,ball(13,0),i%2?'#ff9fb8':'#ffc2d0',x+Math.cos(i*.9)*11,14,z+Math.sin(i*.9)*11,.6,1.3,.6);q.rotation.set(Math.sin(i*.9)*.6,0,-Math.cos(i*.9)*.6)}put(S,ball(6,1),'#ffc83a',x,19,z)}
  for(let i=0;i<20;i++){const s=i%2?1:-1,x=s*R(420,215),z=R(-90,-330),h=R(170,80),a=put(S,cyl(2.4,3.6,h,5),'#3f8a3a',x,h/2,z);a.rotation.z=R(.1,-.1);if(i%3)put(S,cyl(7,7,32,7),'#7a4526',x-a.rotation.z*h/2,h,z);else put(S,new X.ConeGeometry(8,h,4),'#54a842',x+12,h/2,z+8)}
  for(const [x,z,s] of[[-86,-46,1],[-66,-66,.65],[92,-40,.8]]){put(S,cyl(6*s,8*s,38*s,7),'#fff3d4',x,30+19*s,z);const m=put(S,new X.SphereGeometry(24*s,10,5,0,6.283,0,1.571),new X.MeshStandardMaterial({color:'#ff8a5c',emissive:'#ff5c3a',emissiveIntensity:.5,flatShading:true}),x,30+36*s,z);glows.push(m)}
  const n=46,p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=R(420,-420);p[i*3+1]=R(330,30);p[i*3+2]=R(120,-420)}const g=new X.BufferGeometry();g.setAttribute('position',new X.BufferAttribute(p,3));P.ff=new X.Points(g,new X.PointsMaterial({color:'#e9ff8a',size:6,transparent:true,opacity:.9,depthWrite:false}));S.add(P.ff);
  log=new X.Group();log.position.set(0,0,128);S.add(log);const l=put(log,cyl(20,20,372,9),'#8a5a35',0,2,0);l.rotation.z=1.5708;for(const s of[-1,1]){const e=put(log,cyl(16,16,3,9),'#e2b06f',s*186,2,0);e.rotation.z=1.5708}put(log,new X.BoxGeometry(350,4,30),'#a06b40',0,20.5,0)}
/* letter blocks */
let bg;const face=new Map();
function letterMat(ch,kind){const k=ch+kind;if(face.has(k))return face.get(k);const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.font='400 104px "Bagel Fat One",Onest,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=kind=='n'?'#12404c':'#fff';x.fillText(ch.toUpperCase(),64,70);const t=new X.CanvasTexture(c);t.colorSpace=X.SRGBColorSpace;t.anisotropy=4;const m=new X.MeshBasicMaterial({map:t,transparent:true});face.set(k,m);return m}
const BM={n:()=>mat('#fff0cc'),p:()=>P.pm||(P.pm=new X.MeshStandardMaterial({color:'#a34dff',emissive:'#7a1fe0',emissiveIntensity:.55,flatShading:true,roughness:.5}))};
function block(ch,kind){if(!bg){const s=new X.Shape(),h=.42,r=.1;s.moveTo(-h+r,-h);s.lineTo(h-r,-h);s.quadraticCurveTo(h,-h,h,-h+r);s.lineTo(h,h-r);s.quadraticCurveTo(h,h,h-r,h);s.lineTo(-h+r,h);s.quadraticCurveTo(-h,h,-h,h-r);s.lineTo(-h,-h+r);s.quadraticCurveTo(-h,-h,-h+r,-h);bg=new X.ExtrudeGeometry(s,{depth:.7,bevelSize:.07,bevelThickness:.07,bevelSegments:2,curveSegments:3}).translate(0,.49,-.35)}
  const g=new X.Group();put(g,bg,BM[kind]());const f=put(g,new X.PlaneGeometry(.86,.86),letterMat(ch,kind),0,.49,.43);f.castShadow=f.receiveShadow=false;return g}
const bsize=n=>Math.min(47,344/Math.max(n,1)-1.5);
function addBlock(ch,purple){const m=block(ch,purple?'p':'n');S.add(m);const b={m,ch,p:purple,y:250,vy:-260,x:null,r:R(.7,-.7),vr:R(3,-3),land:0,sc:bsize(P.blocks.length+1)};P.blocks.push(b);P.look=b;b.x=slot(P.blocks.length-1);P.sq.s+=1.2;return b}
const slot=i=>(i-(P.blocks.length-1)/2)*(bsize(P.blocks.length)+1.5);
function toss(b,v){b.v=v;b.w=V3(R(8,-8),R(6,-6),R(9,-9));b.wet=0;b.life=4.5;P.free.push(b)}
function dropLast(){const b=P.blocks.pop();if(b)toss(b,V3(R(70,-70),190,170))}
function clearBlocks(){P.blocks.forEach(b=>toss(b,V3(R(140,-140),R(240,130),R(200,90))));P.blocks=[]}
function wipe(){[...P.blocks,...P.free].forEach(b=>S.remove(b.m));P.bits.forEach(b=>S.remove(b.m));P.blocks=[];P.free=[];P.bits=[]}
function shakeBlocks(){P.blocks.forEach((b,i)=>b.vr=(i%2?1:-1)*9);P.no=.6}
const bitG=()=>P.bg||(P.bg=new X.TetrahedronGeometry(8));
function burst(at,n,cs,up=260,wide=200){for(let i=0;i<n;i++){const m=put(S,bitG(),cs[i%cs.length],at.x,at.y,at.z,R(1.2,.5));m.castShadow=false;P.bits.push({m,v:V3(R(wide,-wide),R(up,up*.3),R(wide,-wide*.5)),w:R(9,-9),l:R(1.9,1)})}}
function ring(x,z,r=20){const m=put(S,new X.RingGeometry(.86,1,22).rotateX(-1.5708),new X.MeshBasicMaterial({color:'#c9fff0',transparent:true,opacity:.6,depthWrite:false}),x,1.4,z,r);m.castShadow=m.receiveShadow=false;P.rings.push({m,l:1,r})}
const splash=(x,z,k=1)=>{for(let i=0;i<3;i++)setTimeout(()=>ring(x,z,14*k+i*6),i*130);burst(V3(x,6,z),6*k|0,['#8fe6e0','#c9fff0','#4fc0bd'],150+k*45,60+k*22)};
/* Gulp's actions */
const mouth=()=>{const p=V3(0,54,46);return F.localToWorld(p)};
function tongueTo(b,ms){return new Promise(ok=>{P.tongue={b,t:0,ms:ms/1000,ok};P.lid.to=.5;P.look=b})}
function blowUp(eaten){P.fly={t:0,eaten:eaten.slice(),n:0};P.mode='fly'}
function resetFrog(){P.mode='idle';P.fly=null;P.poisTo=P.pois=0;P.dizzy=0;P.happy=0;P.swell.to=0;P.lid.to=0;P.look=null;P.tongue=null;if(F){F.position.set(0,FY,0);F.rotation.set(0,0,0);F.visible=true}}
function boot(){RD=new X.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});RD.shadowMap.enabled=true;RD.shadowMap.type=X.PCFSoftShadowMap;RD.toneMapping=X.ACESFilmicToneMapping;RD.toneMappingExposure=1.25;S=new X.Scene();cam=new X.PerspectiveCamera(28,1,20,4000);
  S.add(new X.HemisphereLight('#c9f5ff','#1d6a60',1.75));const k=new X.DirectionalLight('#fff0c9',3);k.position.set(-230,520,420);k.castShadow=true;k.shadow.mapSize.set(1024,1024);Object.assign(k.shadow.camera,{left:-330,right:330,top:330,bottom:-330,near:50,far:1300});k.shadow.normalBias=2;k.shadow.bias=-.001;S.add(k);const r=new X.DirectionalLight('#5ee6d0',1.3);r.position.set(260,160,-300);S.add(r);world();frog();size()}
function size(){W=innerWidth;H=innerHeight;if(!RD)return;DPR=Math.min(devicePixelRatio||1,cap);RD.setPixelRatio(DPR);RD.setSize(W,H,false)}
let last=0,slowT=0,slowN=0;
function frame(now){requestAnimationFrame(frame);if(document.hidden)return;const raw=(now-(last||now))/1000;last=now;slowT+=raw;if(++slowN==90){if(slowT/90>.026&&DPR>1.1){cap=Math.max(1,DPR-.4);size()}slowT=slowN=0}draw(Math.min(.034,raw))}
const purple=new X.Color('#a04be8'),green=new X.Color('#93dc2f');
function draw(dt){P.t+=dt;const t=P.t;for(let i=0;i<2;i++)for(const s of[P.logY,P.logR,P.swell,P.lid,P.sq,P.hx,P.hy])s.step(dt/2);
  // log and blocks
  const ly=P.logY.v+Math.sin(t*1.5)*1.6,lr=P.logR.v+Math.sin(t*1.1)*.012;log.position.y=ly;log.rotation.z=lr;
  P.blocks.forEach((b,i)=>{if(b.held)return;const x=slot(i),sz=bsize(P.blocks.length);b.sc+=(sz-b.sc)*Math.min(1,dt*14);b.x+=(x-b.x)*Math.min(1,dt*14);const g=22.5+ly+b.x*lr;b.vy-=1500*dt;b.y+=b.vy*dt;b.vr+=(-b.r*190-b.vr*9)*dt;b.r+=b.vr*dt;if(b.y<g){b.y=g;if(b.vy<-90){if(!b.land){b.land=1;P.logY.s-=46;P.logR.s-=b.x*.0022;if(window.onLand)onLand(b);P.blocks.forEach((o,j)=>{if(o!=b&&o.land&&Math.abs(j-i)<3){o.vy=70/(Math.abs(j-i));o.vr+=R(2,-2)}})}b.vy*=-.3}else b.vy=0}b.m.position.set(b.x,b.y,128);b.m.rotation.set(0,0,b.r+lr);b.m.scale.setScalar(b.sc)});
  // loose blocks fly, splash and float
  P.free=P.free.filter(b=>{b.life-=dt;const p=b.m.position;if(!b.wet){b.v.y-=720*dt;p.addScaledVector(b.v,dt);b.m.rotation.x+=b.w.x*dt;b.m.rotation.y+=b.w.y*dt;b.m.rotation.z+=b.w.z*dt;if(p.y<2&&b.v.y<0){const d=Math.hypot(p.x,p.z+4);if(d<112){p.y=2;p.x*=1.3;p.z=p.z*1.3+20}b.wet=1;b.by=t;splash(p.x,p.z,.8);if(window.onSplash)onSplash()}}else{p.y=-b.sc*.3+Math.sin(t*2+b.by)*2.5;b.m.rotation.x*=.96;b.m.rotation.z*=.97;p.x+=b.v.x*.05*dt}if(b.life<1)p.y-=(1-b.life)*40;if(b.life<0){S.remove(b.m);return false}return true});
  P.bits=P.bits.filter(b=>{b.l-=dt;b.v.y-=560*dt;b.m.position.addScaledVector(b.v,dt);b.m.rotation.x+=b.w*dt;b.m.rotation.y+=b.w*dt;if(b.m.position.y<0||b.l<0){S.remove(b.m);return false}return true});
  P.rings=P.rings.filter(q=>{q.l-=dt*.9;q.r+=dt*70;q.m.scale.set(q.r,1,q.r);q.m.material.opacity=q.l*.5;if(q.l<=0){S.remove(q.m);q.m.geometry.dispose();q.m.material.dispose();return false}return true});if(Math.random()<dt*.5)ring(R(330,-330),R(210,-300),8);
  bobs.forEach(m=>m.position.y=1+Math.sin(t*1.3+m.userData.bob)*1.2);glows.forEach((m,i)=>m.material.emissiveIntensity=.55+Math.sin(t*1.7+i)*.2);P.ff.position.set(Math.sin(t*.3)*18,Math.sin(t*.7)*10,0);P.ff.material.opacity=.6+Math.sin(t*2.3)*.3;if(P.pm)P.pm.emissiveIntensity=.5+Math.sin(t*4)*.25;
  // Gulp
  P.pois+=(P.poisTo-P.pois)*Math.min(1,dt*6);skin.color.copy(green).lerp(purple,P.pois);const sw=P.swell.v,br=Math.sin(t*2.1)*.012,tr=P.mode=='sick'?Math.sin(t*58)*.022:0;const q=P.sq.v*.05;body.scale.set((1+sw*.5+br-q*.6)*(1+tr),1+sw*.36-br+q,1+sw*.42+br-q*.6);
  if(P.happy>0){P.happy-=dt;F.position.y=FY+Math.abs(Math.sin(P.happy*7))*20*(calm?.2:1)}else if(P.mode!='fly')F.position.y=mix(F.position.y,FY,.3);
  let lx=Math.sin(t*.6)*.18,lyk=.05;if(P.look&&P.look.m&&P.look.m.parent){const p=P.look.m.position;lx=clamp(p.x/190,-.75,.75);lyk=clamp((p.y-70)/190,-.35,.7)}P.hx.to=lx;P.hy.to=lyk;P.no=Math.max(0,(P.no||0)-dt);if(P.mode!='fly')F.rotation.y=P.hx.v*.32+(P.no?Math.sin(t*26)*.22:0);
  lid.rotation.x=-Math.max(0,P.lid.v+(P.mode=='sick'?.03+Math.sin(t*40)*.03:0));crown.position.y=43+Math.max(0,P.happy>0?Math.abs(Math.sin(P.happy*7))*16:0)+Math.max(0,P.lid.v)*2;
  P.blink-=dt;if(P.blink<-.13)P.blink=R(4.5,1.6);const shut=P.blink<0?1:0,wide=P.mode=='sick'||P.mode=='stare'||P.mode=='fly';eyes.forEach((e,i)=>{e.pu.rotation.set(-P.hy.v*.75,P.hx.v*.85,0);e.up.rotation.x=shut&&!wide?1.35:wide?-1.1:P.happy>0?1.05:-.62;e.g.scale.setScalar(wide?1.16+Math.sin(t*30+i)*.03:1);const dz=P.dizzy>0;e.cross.visible=dz;e.pu.visible=!dz;e.pp.scale.set(...(P.mode=='stare'?[.62,.75,.6]:[1,1.15,.6]))});
  // tongue
  const T=P.tongue;if(T){T.t+=dt;const k=clamp(T.t/T.ms),m=mouth(),b=T.b.m.position,out=k<.4,u=out?k/.4:1-(k-.4)/.6;if(out)T.to=V3(b.x,b.y+T.b.sc*.5,b.z+T.b.sc*.3);else if(!T.got){T.got=1;T.b.held=1;if(window.onCatch)onCatch()}const e=m.clone().lerp(T.to,u*u*(3-2*u));tong.visible=tip.visible=true;const d=e.clone().sub(m),L=d.length();tong.position.copy(m);tong.scale.set(1,Math.max(1,L),1);tong.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize());tip.position.copy(e);
    if(T.got){b.set(e.x,e.y-T.b.sc*.5,e.z);T.b.m.scale.setScalar(T.b.sc*mix(.55,1,u));T.b.m.rotation.z+=dt*7}
    if(k>=1){tong.visible=tip.visible=false;S.remove(T.b.m);P.lid.to=0;P.sq.s+=9;P.tongue=null;T.ok()}}
  // the balloon flight after poison
  const L=P.fly;if(L){L.t+=dt;const k=L.t/(calm?.9:1.9);if(k<1){const a=L.t*8.5;F.position.set(Math.sin(a)*(60+80*k),FY+60+Math.sin(L.t*5)*46+110*Math.sin(k*3.1),-30+Math.cos(a)*60);F.rotation.set(Math.sin(a*1.3)*.9,a*.7,-a*1.05);P.swell.v=P.swell.to=mix(1.25,-.12,k);P.lid.to=.75;P.shake=calm?0:5;const n=Math.floor(k*1.25*L.eaten.length);while(L.n<n&&L.n<L.eaten.length){const b=L.eaten[L.n++];S.add(b.m);b.held=0;b.m.scale.setScalar(b.sc);b.m.position.copy(F.position).add(V3(0,50,20));toss(b,V3(R(230,-230),R(330,150),R(230,60)))}if(Math.random()<dt*26)burst(F.position.clone().add(V3(0,40,0)),2,['#c78bff','#a34dff','#e3c4ff'],60,80)}
    else if(!L.down){L.down=1;P.swell.to=0;P.lid.to=0;splash(0,-4,3);P.shake=calm?0:9;F.rotation.set(0,0,0);F.position.set(0,FY-150,0);P.mode='idle';P.dizzy=3;P.poisTo=.35;if(window.onDown)onDown()}
    else if(P.dizzy>0){F.position.y=mix(F.position.y,FY,Math.min(1,dt*7));P.fly=F.position.y>FY-1?null:L}}
  if(P.dizzy>0){P.dizzy-=dt;if(P.mode=='idle')F.rotation.z=Math.sin(t*5)*.09*clamp(P.dizzy);if(P.dizzy<=0)P.poisTo=0}
  // camera: fit frog and log between the question and the panel
  P.shake*=Math.pow(.03,dt);const y1=Math.max(220,H-panel.offsetHeight+18),y0=P.menu?Math.min(H*.27,235):104,av=Math.max(120,y1-y0),need=P.menu?250:236,wide2=P.menu?378:396,tan=Math.tan(cam.fov*Math.PI/360),dist=Math.max(need*H/av/(2*tan),wide2/(W/H)/(2*tan)),kk=Math.min(1,dt*5);P.cd=P.cd?P.cd+(dist-P.cd)*kk:dist;P.close=(P.close||0)+((P.mode=='stare'||P.mode=='sick'?1:0)-(P.close||0))*Math.min(1,dt*4);const D=P.cd*(1-.05*P.close),az=(P.menu?Math.sin(t*.3)*.3:Math.sin(t*.35)*.05)*(calm?.3:1),j=()=>R(1,-1)*P.shake,cy=84;
  S.fog.near=D+260;S.fog.far=D+1900;cam.aspect=W/H;cam.setViewOffset(W,H,0,H/2-(y0+y1)/2,W,H);cam.position.set(Math.sin(az)*D+j(),cy+D*.17+j(),40+Math.cos(az)*D);cam.lookAt(0,cy,40);cam.updateMatrixWorld();RD.render(S,cam)}
const screen=p=>{const q=p.clone().project(cam);return[(q.x+1)/2*W,(1-q.y)/2*H]};
