// Animation style tests. Reuses the game's objects and Margo; every style has its own movement and drawing.
{
const VW=360,VH=400,GY=346,pick=(t,i)=>T[t].items[i];
const SETS=[[[1,6],[2,1],[4,1],[0,3],[1,10]],[[0,5],[1,4],[1,8],[2,9],[3,2]],[[3,0],[3,4],[1,5],[3,5],[3,9]],[[1,1],[2,9],[1,10],[2,2],[3,1]],[[2,12],[1,5],[3,6],[2,7],[4,3]],[[2,6],[1,4],[4,5],[3,5],[4,11]]];
const off=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const cache=new Map();
function tint(src,col){const c=off(src.width,src.height),q=c.getContext('2d');q.drawImage(src,0,0);q.globalCompositeOperation='source-in';q.fillStyle=col;q.fillRect(0,0,c.width,c.height);return c}
function cutout(q,src,x,y,w,h,r){const m=tint(src,'#fffaf0');q.save();q.shadowColor='#0006';q.shadowBlur=5;q.shadowOffsetX=5;q.shadowOffsetY=6;for(let i=0;i<8;i++){q.drawImage(m,x+Math.cos(i*.785)*r,y+Math.sin(i*.785)*r,w,h);q.shadowColor='transparent'}q.restore();q.drawImage(src,x,y,w,h)}
function sprite(it,fx){const k=it.n+fx;if(cache.has(k))return cache.get(k);const old=g,a=off(320,300);g=a.getContext('2d');g.translate(160,260);g.scale(2,2);it.f();let c=a;if(fx=='paper'){c=off(320,300);cutout(c.getContext('2d'),a,0,0,320,300,7)}if(fx=='shadow')c=tint(a,'#1a0716');g=old;cache.set(k,c);return c}
const put=(it,fx)=>fx?g.drawImage(sprite(it,fx),-80,-130,160,150):it.f();
const NT=[0,.2,.42,.66,.88,1];
class Sim{
  constructor(i,o){this.o=o;this.set=SETS[i].map(a=>pick(...a));this.reset();this.bend=0}
  reset(){this.st=[];this.fall=null;this.dead=0;this.bv=0;this.bend=Math.min(this.bend||0,.3);this.w=.7;this.bits=[];this.tense=0;this.shake=0}
  drop(){if(this.fall||this.dead||this.tense||this.st.length>4)return;this.fall={it:this.set[this.st.length],y:-430,v:0}}
  step(dt,t){const o=this.o;
    if(!this.dead){this.bv+=((NT[this.st.length]-this.bend)*o.k-this.bv*o.c)*dt;this.bend+=this.bv*dt}
    this.shake*=Math.pow(.02,dt);let y=0;this.st.forEach(s=>{s.y=y;y+=s.it.h*o.s;s.q=(s.q||0)+(s.qv||0)*dt;s.qv=(s.qv||0)+(-(s.q)*320-(s.qv||0)*o.jc)*dt});this.top=y;
    if(!this.dead&&!this.fall&&!this.tense){this.w-=dt;if(this.w<0){this.w=1.15;this.drop()}}
    if(this.fall){const f=this.fall;f.v+=2300*dt;f.y+=f.v*dt;if(f.y>=this.base-y){this.fall=null;this.st.push({it:f.it,q:0,qv:7});this.st.forEach(s=>s.qv+=o.jump);this.bv+=o.hit;this.shake=5;this.w=1.15;if(this.st.length==5)this.tense=1.1}}
    if(this.tense){this.tense-=dt;if(this.tense<=0){this.tense=0;this.dead=.001;this.shake=18;this.st.forEach((s,i)=>{s.x=s.px||0;s.yy=s.py||-80;s.vx=(i%2?1:-1)*(50+i*26);s.vy=-150-i*60;s.a=0;s.va=(i%2?1:-1)*(2+i)});for(let i=0;i<22;i++)this.bits.push({x:0,y:this.o.water?-10:-50,vx:Math.sin(i*7.1)*240,vy:-120-i*17,l:1.6,i})}}
    if(this.dead){this.dead+=dt;this.st.forEach(s=>{if(o.water&&s.yy>0){s.vy+=(-s.yy*30-s.vy*2.2+(this.dead>1.6?260:0))*dt;s.vx*=.97;s.va*=.96}else s.vy+=1300*dt;s.x+=s.vx*dt;s.yy+=s.vy*dt;s.a+=s.va*dt;if(!o.water&&s.yy>0){s.yy=0;s.vy*=-.4;s.vx*=.7;s.va*=.5}});if(this.dead>3){this.reset()}}
    this.bits.forEach(b=>{b.l-=dt;b.vy+=600*dt;b.x+=b.vx*dt;b.y+=b.vy*dt});this.bits=this.bits.filter(b=>b.l>0)}
  get stage(){const n=this.st.length;return n<2?0:n<4?1:2}
  draw(t,fx,cx=0){const o=this.o;this.st.forEach((s,i)=>{g.save();if(this.dead){g.translate(s.x,s.yy);g.translate(0,-s.it.h*.4);g.rotate(s.a);g.translate(0,s.it.h*.4)}else{const w=Math.sin(t*(2+this.stage*1.6)-i*.4)*o.amp*(.4+this.st.length*.3+(this.tense?1.4:0));s.px=cx+w*(i+1);s.py=this.base-s.y;g.translate(s.px,s.py);g.rotate(w*.012*(i+1))}const q=this.dead?0:Math.max(-.45,Math.min(.45,s.q));g.scale(o.s*(1+q),o.s*(1-q));put(s.it,fx);g.restore()});
    if(this.fall){g.save();g.translate(cx,this.fall.y);const v=o.jump?Math.min(.35,this.fall.v/3600):0;g.scale(o.s*(1-v),o.s*(1+v));put(this.fall.it,fx);g.restore()}}
}
function grad(a,b,h=GY){const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,0,VW,VH)}
function setV(s,t){Object.assign(V,{t,stage:s.dead?2:s.stage,bend:Math.max(-.15,Math.min(1.1,s.bend*.85)),splat:s.dead?1:0,tense:s.tense?1:0,happy:0,blink:(t%3)<.12?0:1})}
const origin=(s,k)=>{const fit=Math.min(k,(GY-26)/Math.max(320,(-s.base||150)+s.top+70));s.z=(s.z||k)+(fit-(s.z||k))*.12;g.translate(VW/2-14,GY);g.scale(s.z,s.z)};
const feather=(s,f)=>s.bits.forEach(b=>{g.save();g.translate(b.x,Math.min(b.y,0));g.rotate(b.l*5+b.i);g.globalAlpha=Math.min(1,b.l*2);f(b);g.restore()});
const O=[
{n:'1. Rubber cartoon',d:'Same Margo, but everything squashes, stretches and jiggles like jelly. The bounciest and silliest one.',o:{k:210,c:4.2,s:.86,amp:2,jump:4,hit:5.5,jc:5},
 r(s,t){grad('#ffcf3f','#ff9c45');for(let i=0;i<16;i++){g.save();g.translate(VW/2,GY-90);g.rotate(i*.3927+t*.1);d('M0 0L-34 -420H34Z','#ffe27a');g.restore()}g.fillStyle='#e8573f';g.fillRect(0,GY-2,VW,99);L(`M0 ${GY-2}H${VW}`);
  origin(s,.95);setV(s,t);const q=Math.max(-.3,Math.min(.38,s.bv*.055));V.bend=Math.max(-.35,Math.min(1.15,s.bend*.85));s.base=(-legH()-48)*(1-q);g.globalAlpha=.25;e(0,3,60+s.bend*30,8,INK);g.globalAlpha=1;g.save();g.scale(1+q,1-q);margo();g.restore();s.draw(t);feather(s,b=>E(0,0,12,5,b.i%2?'#ff5d8f':'#ff8fb3'))}},
{n:'2. Paper puppet',d:'Everything is cut from paper with white edges and shadows. It moves in jerky stop-motion steps, like a handmade film.',fps:9,o:{k:90,c:8,s:.84,amp:2.6,jump:0,hit:2.5,jc:20},
 r(s,t){g.fillStyle='#8ed3c7';g.fillRect(0,0,VW,VH);const j=Math.floor(t*9)%3;const paper=(p,c)=>{g.save();g.shadowColor='#0005';g.shadowBlur=6;g.shadowOffsetY=4;d(p,c);g.restore()};
  paper('M250 70a42 42 0 1 0 84 0a42 42 0 1 0 -84 0Z','#ffe08a');paper(`M0 ${250+j}L50 210L110 262L180 200L260 256L320 214L360 240V400H0Z`,'#5fae9b');paper(`M0 300Q90 270 180 296T360 286V400H0Z`,'#3f8d7d');paper(`M0 ${GY-4}L120 ${GY-8}L240 ${GY-2}L360 ${GY-7}V400H0Z`,'#f3a65a');
  origin(s,.95);setV(s,t);s.base=-legH()-50;const a=off(640,620),old=g;g=a.getContext('2d');g.translate(270,560);g.scale(2,2);g.rotate(Math.sin(t*3)*.025);margo();g=old;cutout(g,a,-135,-280,320,310,3.4);s.draw(t,'paper');feather(s,b=>{g.shadowColor='#0004';g.shadowOffsetY=3;r(-8,-5,16,10,0,['#ff5d8f','#fffaf0','#ffd23f'][b.i%3])})}},
{n:'3. Pixel arcade',d:'Chunky retro pixels, hard shakes and flashing warnings, like an old arcade machine.',fps:15,px:3,o:{k:260,c:14,s:.9,amp:1.6,jump:0,hit:4,jc:20},
 r(s,t){const al=(s.stage==2||s.tense)&&!s.dead&&Math.floor(t*6)%2;g.fillStyle=al?'#7a1238':'#1b1447';g.fillRect(0,0,VW,VH);for(let i=0;i<34;i++){g.fillStyle=i%3?'#6f5bd0':'#fff';g.fillRect((i*71)%VW,(i*47+Math.floor(t*(i%3+1)*9))%300,4,4)}
  for(let i=0;i<8;i++){g.fillStyle='#33248a';const h=60+(i*53)%90;g.fillRect(i*46,GY-h,42,h);g.fillStyle='#ffd23f';for(let k=0;k<3;k++)g.fillRect(i*46+9+(k%2)*15,GY-h+12+k*17,6,6)}
  g.fillStyle='#18b8a9';g.fillRect(0,GY,VW,99);g.fillStyle='#0b7f75';for(let i=0;i<10;i++)g.fillRect(i*42+(i%2)*6,GY+12,22,6);
  for(let i=0;i<10;i++){g.fillStyle=i<s.bend*10?(i>7?'#ff4040':i>4?'#ffd23f':'#43d17a'):'#3a2f6b';g.fillRect(18,GY-24-i*24,15,18)}
  g.save();origin(s,.98);setV(s,t);s.base=-legH()-50;margo();s.draw(t);feather(s,b=>{g.rotate(-b.l*5-b.i);g.fillStyle=['#ff5d8f','#ffd23f','#fff'][b.i%3];g.fillRect(-6,-6,12,12)});g.restore();if(s.dead&&s.dead<.12){g.fillStyle='#fff';g.fillRect(0,0,VW,VH)}}},
{n:'4. Sinking boat',d:'No flamingo legs: a little captain loads a boat. You watch the water creep up the side, and one item too many sinks it.',o:{k:42,c:3.4,s:.8,amp:1.3,jump:0,hit:1.2,jc:20,water:1},
 r(s,t){grad('#6fd6f2','#fff1c4',270);e(290,74,34,34,'#fff6cf');cloud(80+Math.sin(t*.3)*20,80,1,.9);cloud(250-Math.sin(t*.2)*16,140,.7,.8);
  const wv=(y,a,sp,c)=>{let p=`M0 ${VH}V${y}`;for(let x=0;x<=VW;x+=12)p+=`L${x} ${y+Math.sin(x*.035+t*sp)*a}`;d(p+`V${VH}Z`,c)};
  wv(272,5,1.4,'#2f9fc9');g.save();const wl=292;g.translate(VW/2,wl);const fit=Math.min(.95,(wl-30)/(75+s.top+90));s.z=(s.z||.95)+(fit-(s.z||.95))*.12;g.scale(s.z,s.z);
  const sink=s.dead?Math.min(190,s.dead*s.dead*90):0,dep=s.bend*56+sink,bob=Math.sin(t*2)*2.4;s.base=-46+dep+bob;
  g.save();g.translate(0,dep+bob);g.rotate(s.dead?Math.min(.5,s.dead*.4):Math.sin(t*1.6)*(.02+s.bend*.035));
  // captain duck
  E(96,-74,17,16,'#ffd23f');D('M110 -78L130 -72L110 -65Z','#ff8a3c');const f=s.stage==2;E(100,-79,f?6:4,f?7:4.6,'#fff');e(101,-79,2.4,2.8,INK);D('M78 -84Q80 -102 97 -102Q112 -102 113 -84Z','#fff');R(76,-88,42,7,3,'#33589e');E(92,-48,23,18,'#ffd23f');
  D('M-122 -62Q-60 -42 0 -44Q70 -44 122 -66Q116 -8 76 16H-76Q-114 -6 -122 -62Z','#e8483f');D('M-116 -30Q0 -10 117 -36L122 -66Q70 -44 0 -44Q-60 -42 -122 -62Z','#fff');for(const x of[-60,0,60])E(x,-4,8,8,'#ffe08a');g.restore();
  s.draw(t);g.restore();g.globalAlpha=.86;wv(294,6,2,'#1d83b8');g.globalAlpha=1;wv(338,6,-1.3,'#14679b');if(s.dead)for(let i=0;i<12;i++){const y=(s.dead*70+i*53)%96;e(108+(i*61)%146,392-y,3+i%3*2,3+i%3*2,'#bdeeff')}
  feather({bits:s.bits.map(b=>({...b,x:b.x+180,y:b.y+295}))},()=>0);s.bits.forEach(b=>{if(b.y<0)e(VW/2+b.x*.8,wl+b.y*.6,5,7,'#d9f6ff')})}},
{n:'5. Strongman frog',d:'A new hero, facing you. His cheeks puff, his eyes bulge and he turns from green to red as he strains.',o:{k:170,c:7,s:.84,amp:1.7,jump:2,hit:3.6,jc:9},
 r(s,t){g.fillStyle='#7a1f3d';g.fillRect(0,0,VW,VH);for(let i=0;i<9;i+=2){g.fillStyle='#93284c';g.fillRect(i*40,0,40,VH)}g.globalAlpha=.3;d(`M130 0H230L330 ${GY}H30Z`,'#ffe9a0');g.globalAlpha=1;g.fillStyle='#d98f3f';g.fillRect(0,GY-2,VW,99);L(`M0 ${GY-2}H${VW}`);
  g.save();const b=Math.max(-.15,Math.min(1.05,s.bend)),sh=(s.stage==2||s.tense)&&!s.dead?Math.sin(t*50)*(s.tense?3:1.6):0,H=s.dead?46:104-b*42,w=s.dead?104:58+b*20;s.base=-H-(s.dead?10:58-b*20);
  const fit=Math.min(1.05,(GY-26)/Math.max(300,-s.base+s.top+70));s.z=(s.z||1)+(fit-(s.z||1))*.12;g.translate(VW/2,GY+10);g.scale(s.z,s.z);g.globalAlpha=.25;e(0,2,w+26,9,INK);g.globalAlpha=1;
  const m2=b<.5?0:1,col=`rgb(${(m2?[[240,200,60],[238,74,62]]:[[92,196,84],[240,200,60]]).reduce((A,B)=>A.map((v,i)=>Math.round(v+(B[i]-v)*Math.max(0,Math.min(1,b*2-m2)))))})`,py=s.base;
  g.translate(sh,0);E(-w*.8,-9,30,11,col);E(w*.8,-9,30,11,col);
  if(!s.dead){const ar=`M${-w+8} ${-H*.55}Q${-w-34} ${-H*.7} -62 ${py+10}M${w-8} ${-H*.55}Q${w+34} ${-H*.7} 62 ${py+10}`;L(ar,20);L(ar,12,col)}
  D(`M${-w} -8Q${-w-8} ${-H} 0 ${-H}Q${w+8} ${-H} ${w} -8Q0 8 ${-w} -8Z`,col);
  if(!s.dead){d(`M${-w+13} -9Q0 ${-H*.5} ${w-13} -9Q0 1 ${-w+13} -9Z`,'#fff0c0');R(-w+2,-24,w*2-4,13,4,'#6b3c16');R(-14,-28,28,20,5,'#ffc42e');const er=15+b*6;for(const x of[-25,25]){E(x,-H+3,er+4,er+3,col);E(x,-H+1,er,er,'#fff');e(x+(s.stage==2?0:Math.sin(t*1.3)*4),-H-(s.stage?4:1),s.stage==2?3:6,s.stage==2?3.6:7,INK)}
   if(s.stage){E(-w*.62,-H*.55,12+b*9,10+b*7,col);E(w*.62,-H*.55,12+b*9,10+b*7,col);L(`M-13 ${-H*.56}q6.5 -7 13 0t13 0`,5)}else L(`M-20 ${-H*.62}Q0 ${-H*.42} 20 ${-H*.62}`,5);
   L(`M-9 ${-H*.7}Q-26 ${-H*.76} -30 ${-H*.66}M9 ${-H*.7}Q26 ${-H*.76} 30 ${-H*.66}`,7,'#4a2414');R(-92,py,184,11,5,'#d8dbe6')}
  else{for(const x of[-32,32])L(`M${x-8} -24l16 14m0 -14l-16 14`,5);for(let i=0;i<4;i++){const a=t*4+i*1.57;D(`M0 -9L3 -3L9 -2L4 2L6 9L0 5L-6 9L-4 2L-9 -2L-3 -3Z`.replace(/([ML])(-?\d+) (-?\d+)/g,(m,c,x,y)=>c+(+x+Math.cos(a)*62).toFixed(1)+' '+(+y-52+Math.sin(a)*12).toFixed(1)),'#ffd23f')}}
  s.draw(t);g.restore()}},
{n:'6. Shadow theatre',d:'Black puppet shapes on a glowing screen. The calmest and most stylish one, and very different from other phone games.',o:{k:60,c:5,s:.86,amp:2.3,jump:0,hit:2,jc:20},
 r(s,t){const fl=1+Math.sin(t*9)*.012+Math.sin(t*5.3)*.012,q=g.createRadialGradient(180,190,20,180,200,290*fl);q.addColorStop(0,'#fff0b8');q.addColorStop(.45,'#ffb04a');q.addColorStop(1,'#a8321f');g.fillStyle=q;g.fillRect(0,0,VW,VH);
  d(`M0 ${GY-30}Q70 ${GY-90} 150 ${GY-34}T360 ${GY-60}V400H0Z`,'#c9562c');const k='#1a0716';g.fillStyle=k;g.fillRect(0,GY,VW,99);L(`M40 ${GY}V230M40 270L70 238M40 256L16 226`,7,k);e(40,214,38,20,k);L(`M324 ${GY}V260`,6,k);e(324,250,28,16,k);
  g.save();origin(s,.95);setV(s,t);s.base=-legH()-50;const a=off(640,620),old=g;g=a.getContext('2d');g.translate(270,560);g.scale(2,2);margo();g=old;if(!s.dead)L(`M0 -${legH()+20}L-30 60M94 ${-legH()-110}L150 60`,2.5,k);g.drawImage(tint(a,k),-135,-280,320,310);if(!s.dead)e(100+Math.sin(t*1.7)*2,-legH()-126+s.bend*22,4,4,'#ffd98a');s.draw(t,'shadow');feather(s,b=>e(0,0,12,4,k));g.restore();
  for(const x of[0,1]){g.save();if(x){g.translate(VW,0);g.scale(-1,1)}d(`M0 0H64Q50 120 20 190Q34 300 22 400H0Z`,'#5e0f1f');L('M18 0Q22 110 8 190M40 0Q38 100 14 180',3,'#3f0815');g.restore()}d('M0 0H360V20Q330 44 300 22Q270 44 240 22Q210 44 180 22Q150 44 120 22Q90 44 60 22Q30 44 0 20Z','#7a1428')}}
];
const views=O.map((op,i)=>{const b=document.createElement('section');b.innerHTML=`<canvas class="v" width="720" height="800" tabindex="0" role="button" aria-label="${op.n}: drop the next object"></canvas><h2>${op.n}</h2><p>${op.d}</p>`;document.getElementById('m').append(b);const c=b.firstChild,v={op,c,q:c.getContext('2d'),s:new Sim(i,op.o),on:0,acc:0,low:op.px?off(VW/op.px,VH/op.px|0):null};v.s.base=-180;c.onclick=()=>v.s.drop();c.onkeydown=x=>{if(x.key==' '||x.key=='Enter'){x.preventDefault();v.s.drop()}};return v});
const io=new IntersectionObserver(l=>l.forEach(x=>{views.find(v=>v.c==x.target).on=x.isIntersecting}));views.forEach(v=>io.observe(v.c));
let last=0;function loop(n){requestAnimationFrame(loop);const dt=Math.min(.033,(n-last)/1000);last=n;for(const v of views){if(!v.on)continue;v.t=(v.t||0)+dt;v.s.step(dt,v.t);v.acc+=dt;if(v.op.fps&&v.acc<1/v.op.fps)continue;v.acc=0;
  const q=v.low?v.low.getContext('2d'):v.q,k=v.low?1/v.op.px:2;g=q;q.setTransform(k,0,0,k,0,0);const z=calm?0:v.s.shake;q.save();q.translate((Math.random()-.5)*z,(Math.random()-.5)*z);v.op.r(v.s,v.t);q.restore();g=v.q;if(v.low){v.q.setTransform(1,0,0,1,0,0);v.q.imageSmoothingEnabled=false;v.q.drawImage(v.low,0,0,720,800)}}}
requestAnimationFrame(loop);window.SV=views;
}
