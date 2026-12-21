// Canvas world: five hand-drawn skies, Margo, the wobbly tower and the crash physics.
const cv=document.getElementById('cv'),X=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W=0,H=0,DPR=1,gy=0,bgC=null,bgK='';
const V={scene:0,stack:[],stage:0,bend:.05,bv:0,bt:.05,splat:0,z:1,shake:0,bits:[],fall:null,tense:0,happy:0,blink:0,tags:0,t:0,topY:0};
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const PAL=[['#ff9a76','#ffd59e','#ff7f8e','#f4b860'],['#3cc6e8','#c9f5ee','#5cc48d','#6f7fa3'],['#ff8a3c','#ffd76b','#d8683a','#d99a3e'],['#5a2a86','#ff7f8a','#3a1c5c','#4d4468'],['#140b33','#5a2b8a','#2a1552','#b9b2d6']];
function size(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;bgK=''}
function paintBg(s){ // static backdrop, cached
  const c=document.createElement('canvas');c.width=W*DPR;c.height=H*DPR;g=c.getContext('2d');g.scale(DPR,DPR);
  const q=rnd(s*77+5),P=PAL[s],G=gy,gr=g.createLinearGradient(0,0,0,G);gr.addColorStop(0,P[0]);gr.addColorStop(1,P[1]);g.fillStyle=gr;g.fillRect(0,0,W,H);
  const n=Math.ceil(W/390)+1;
  if(s==0){for(let i=4;i--;)e(W*.5,G-70,90+i*42,90+i*42,`rgba(255,244,190,${i?.13:.95})`);
    for(let i=0;i<n*3;i++)e(i*150-20,G-20,120,60+q()*60,i%2?'#e8637f':'#ff7f8e');
    r(0,G-52,W,60,0,'#3fb6b8');for(let i=0;i<n*9;i++)r(q()*W,G-46+q()*36,20+q()*50,3,2,'#a5ece0');
    for(let i=0;i<n*2;i++){const x=i*330+34+q()*20,h=170+q()*60;L(`M${x} ${G}Q${x+16} ${G-h/2} ${x+6} ${G-h}`,13,'#7d3560');for(let k=0;k<7;k++){const a=-3.3+k*.6;L(`M${x+6} ${G-h}q${Math.cos(a)*34} ${Math.sin(a)*34-8} ${Math.cos(a)*66} ${Math.sin(a)*36+22}`,10,'#8f2f68')}}}
  if(s==1){for(let i=0;i<n*3;i++)e(i*170,G-60,130,80+q()*50,'#8fe0b0');
    const C=['#ff7f6b','#ffd05a','#7fa8ff','#ff9fc4','#5fd3b8'];for(let i=0;i*112<W;i++){const x=i*112+4,h=88+q()*50;D(`M${x} ${G}V${G-h}L${x+50} ${G-h-44}L${x+100} ${G-h}V${G}Z`,C[i%5]);D(`M${x-6} ${G-h+4}L${x+50} ${G-h-46}L${x+106} ${G-h+4}`,0);R(x+14,G-h+16,26,26,3,'#fff6c4');R(x+60,G-h+16,26,26,3,'#fff6c4');R(x+38,G-42,25,42,3,'#fff')}}
  if(s==2){e(W*.72,G-170,70,70,'#fff0b0');for(let i=0;i<n*2;i++)d(`M${i*280-60} ${G}l30 -${70+q()*60}h110l50 130Z`,'#e87a45');
    for(let i=0;i<n*2;i++){const x=i*300+30+q()*30,h=110+q()*50;L(`M${x} ${G}Q${x+8} ${G-h/2} ${x} ${G-h}M${x+4} ${G-h*.6}L${x+34} ${G-h}M${x+3} ${G-h*.6}L${x-32} ${G-h+4}`,9,'#7a2f28');e(x,G-h-6,70,17,'#a8432c');e(x+22,G-h-20,46,14,'#c4552f');}
    for(let i=0;i<n*22;i++){const x=q()*W;L(`M${x} ${G+4}l${q()*12-6} -${12+q()*18}`,3,'#b8652a')}}
  if(s==3){for(let i=0;i<60*n;i++)e(q()*W,q()*G*.45,1.2,1.2,'#ffd9e8');e(W*.2,G*.34,34,34,'#ffe3c2');
    for(let l=0;l<2;l++)for(let x=-10;x<W;){const w=44+q()*46,h=(l?90:180)+q()*(l?110:160);r(x,G-h,w,h,3,l?'#3a1c5c':'#8c3f86');if(q()>.6)r(x+w/2-2,G-h-24,4,24,0,l?'#3a1c5c':'#8c3f86');for(let a=x+8;a<x+w-9;a+=13)for(let b=G-h+10;b<G-12;b+=17)if(q()>.45)r(a,b,6,8,1,l?'#ffd45e':'#ffa27e');x+=w+3}}
  if(s==4){for(let i=0;i<170*n;i++){const z=q()*1.8+.4;e(q()*W,q()*G,z,z,['#fff','#ffd9f0','#bfe6ff'][i%3])}
    const x=W*.8,y=G*.42;e(x,y,46,46,'#ff8f6b');e(x-12,y-13,20,14,'#ffb48a',.4);L(`M${x-74} ${y+22}Q${x} ${y+40} ${x+74} ${y-24}`,8,'#ffe08a');
    e(W*.14,G*.56,30,30,'#3fbce0');e(W*.14-8,G*.56-6,13,8,'#58d08a');e(W*.14+10,G*.56+10,10,6,'#58d08a')}
  g.fillStyle=P[3];g.fillRect(0,G-2,W,H);g.fillStyle=INK;g.fillRect(0,G-3,W,4);
  if(s==4)for(let i=0;i<n*7;i++)e(q()*W,G+16+q()*30,10+q()*20,5,'#9087b8');
  if(s==1||s==3)for(let x=10;x<W;x+=70)r(x,G+22,36,6,2,'#fff8');
  bgC=c}
function cloud(x,y,s,a){g.globalAlpha=a;e(x,y,40*s,15*s,'#fff');e(x-14*s,y-10*s,18*s,16*s,'#fff');e(x+12*s,y-14*s,22*s,19*s,'#fff');g.globalAlpha=1}
function legH(){return V.splat?22:134-V.bend*72}
function margo(){ // feet at 0,0
  const t=V.t,s=V.stage,h=legH(),k=V.bend*56,sp=V.splat,tr=(s==2&&!sp&&!calm)?Math.sin(t*48)*1.6*(1+V.tense):0;
  const bx=tr,by=-h-28;
  // standing leg
  const leg=sp?'M-4 -14L-54 -6L-88 -18':`M0 -2L${-k+tr} ${-h/2}L${bx} ${-h}`;
  L(leg,13);L(leg,6,'#ff86a8');if(!sp){E(-k+tr,-h/2,7,7,s==2?'#ff3a4a':'#ff86a8');L('M-13 -2H15M0 -2L10 -8',8);L('M-12 -2H14',3.5,'#ff86a8')}
  // tucked leg
  const w=Math.sin(t*3)*3;if(!sp){L(`M12 ${-h-6}L34 ${-h+26+w}L6 ${-h+34+w}`,11);L(`M12 ${-h-6}L34 ${-h+26+w}L6 ${-h+34+w}`,5,'#ff86a8')}
  g.save();g.translate(bx,by);
  // tail
  D('M-44 -6L-82 -22L-70 -4L-86 6L-66 10L-74 24L-38 16Z','#e63f78');
  // neck and head
  const sag=V.bend*26+(sp?46:0),hx=96+Math.sin(t*1.7)*2,hy=-96+sag+Math.sin(t*2.3)*2;
  const nk=`M36 -4C86 6 ${98-sag*.2} -26 74 -46C52 -64 ${58} ${hy-14} ${hx-8} ${hy}`;
  L(nk,25);
  E(0,0,52,30,'#ff5d8f');
  L(nk,17,s==2?'#ff4d76':'#ff6f9c');e(30,-4,17,14,'#ff5d8f');
  D('M-48 2Q-34 -26 6 -18Q28 -12 24 4Q8 28 -26 20Q-24 14 -36 16Q-34 8 -48 2Z','#ff8fb3');L('M-28 6Q-10 14 6 4M-20 -4Q-4 4 12 -4',3.4,'#e63f78');
  // head
  D(`M${hx+12} ${hy-8}Q${hx+42} ${hy-4} ${hx+36} ${hy+24}Q${hx+24} ${hy+22} ${hx+10} ${hy+12}Z`,'#fff2e2');D(`M${hx+34} ${hy+4}Q${hx+42} ${hy+16} ${hx+36} ${hy+24}Q${hx+28} ${hy+24} ${hx+24} ${hy+18}Z`,INK);
  if(s&&!V.happy)L(`M${hx+13} ${hy+7}L${hx+26} ${hy+9}`,3);
  E(hx,hy,20,18,s==2?'#ff4d76':'#ff6f9c');
  const ey=hy-4,big=s==2?10:s?8.5:7.5;
  if(sp){L(`M${hx-7} ${ey-6}l11 11m0 -11l-11 11`,4)}
  else if(V.happy){L(`M${hx-6} ${ey+2}q6 -9 12 0`,4)}
  else if(V.blink<.12&&s<2){L(`M${hx-5} ${ey}h11`,4)}
  else{E(hx+1,ey,big,big+1,'#fff');e(hx+(s?-1:3),ey+(s==2?-4:0),s==2?2.6:4,s==2?3:4.6,INK);if(s)L(`M${hx-9} ${ey-9}L${hx+8} ${ey-15}`,3.5)}
  // courier cap
  g.save();g.translate(hx-2,hy-15);g.rotate(-.12);D('M-19 0Q-18 -20 0 -20Q18 -20 19 0Z','#18b8a9');R(-20,-4,46,7,3,'#0b7f75');E(0,-10,5,5,'#ffd23f');g.restore();
  if(s&&!sp&&!V.happy)for(let i=0;i<s*2;i++){const p=(t*1.3+i*.27)%1;g.globalAlpha=1-p;e(hx-24-p*20*(i%2?1:.4),hy-14-p*16+p*p*44,3.4,5,'#8ce9ff');g.globalAlpha=1}
  g.restore()}
const IS=.86;
function frame(now){
  requestAnimationFrame(frame);if(!W||document.hidden)return;
  const dt=Math.min(.033,(now-(frame.l||now))/1000);frame.l=now;V.t+=dt;const t=V.t;
  const G=Math.max(210,H-(panel.offsetHeight||240)-34);gy+=(G-gy)*(gy?Math.min(1,dt*9):1);if(Math.abs(G-gy)<.6)gy=G;
  const key=V.scene+'|'+W+'|'+H+'|'+DPR;const settled=gy==G;
  if(bgK!=key+gy&&(settled||!bgC||bgK.split('#')[0]!=key)){paintBg(V.scene);bgC.gy=gy;bgK=key+gy;}
  // springs
  V.bv+=((V.bt-V.bend)*150-V.bv*9)*dt;V.bend+=V.bv*dt;V.bend=Math.max(-.12,Math.min(1.1,V.bend));
  V.blink-=dt;if(V.blink<0)V.blink=2+Math.random()*3;V.shake*=Math.pow(.02,dt);
  // stack layout
  let y=0;const N=V.stack.length;for(const o of V.stack){o.y=y;y+=o.it.h*IS}
  const top=134+60+Math.max(y,70)+(V.fall?80:40),avail=gy-(V.logo?Math.min(H*.3,250):112);
  const zt=Math.min(1.35,avail/top,W/255);V.z+=(zt-V.z)*Math.min(1,dt*5);
  g=X;g.setTransform(DPR,0,0,DPR,0,0);
  if(!calm&&V.shake>.3)g.translate((Math.random()-.5)*V.shake,(Math.random()-.5)*V.shake);
  g.drawImage(bgC,0,gy-bgC.gy,W,H);if(gy<bgC.gy){g.fillStyle=PAL[V.scene][3];g.fillRect(0,gy+H-bgC.gy-1,W,bgC.gy-gy+2)}else if(gy>bgC.gy){g.fillStyle=PAL[V.scene][0];g.fillRect(0,0,W,gy-bgC.gy+1)}
  if(V.scene<4)for(let i=0;i<4;i++)cloud((i*W/3+t*(6+i*3))%(W+160)-80,gy*(.16+i*.11),.7+i%2*.5,V.scene==3?.18:.6);
  else for(let i=0;i<9;i++){g.globalAlpha=.5+.5*Math.sin(t*2+i*2);e((i*97+40)%W,(i*61+30)%(gy*.8),2.6,2.6,'#fff');g.globalAlpha=1}
  g.save();g.translate(W/2-18*V.z,gy+8);g.scale(V.z,V.z);
  g.globalAlpha=.28;e(4,3,V.splat?86:56+V.bend*20,8,INK);g.globalAlpha=1;
  margo();
  const h=legH(),base=-h-52,amp=calm?.2:[.5,1.8,3.6][V.stage]*(1+V.tense*.9),f=[1.8,3.2,5.4][V.stage];
  V.stack.forEach((o,i)=>{
    if(o.free){o.vy+=1500*dt;o.x+=o.vx*dt;o.yy+=o.vy*dt;o.a+=o.va*dt;if(o.yy>0){o.yy=0;o.vy*=-.42;o.vx*=.7;o.va*=.5;if(Math.abs(o.vy)<60){o.vy=0;o.a*=.9}}
      g.save();g.translate(o.x,o.yy);g.translate(0,-o.it.h*.4);g.rotate(o.a);g.translate(0,o.it.h*.4);g.scale(IS,IS);o.it.f();g.restore();return}
    const s=Math.sin(t*f-i*.34)*amp;o.px=s*(i+1)*.95-6+(i%2?3:-3);o.py=base-o.y;o.sq=(o.sq||0)*Math.pow(.004,dt);
    g.save();g.translate(o.px,o.py);g.rotate(s*.011*(i+1)*.5);const b=1+(o.sq||0);g.scale(IS*b,IS/b);o.it.f();g.restore();
    if(o.tag){const c=Math.min(2,Math.max(1,.95/V.z));g.save();g.translate(-58,o.py-o.it.h*IS*.5);g.scale(c,c);g.font='800 15px Figtree,sans-serif';const w=g.measureText(o.tag).width+16;R(-w,-12,w,24,8,'#fff');g.fillStyle=INK;g.textBaseline='middle';g.fillText(o.tag,8-w,1);g.restore()}
  });
  if(V.fall){const F=V.fall;F.v+=2600*dt;F.y+=F.v*dt;const land=base-y;if(F.y>=land){V.fall=null;const o={it:F.it,sq:.32};V.stack.push(o);V.bv+=2.2+F.r*7;V.shake=3+F.r*14;for(let i=0;i<8;i++)puff(-6+(Math.random()-.5)*70,land,'#fff');F.cb()}
    else{g.save();g.translate(-6,F.y);g.rotate(Math.sin(t*9)*.08);g.scale(IS*.94,IS*1.08);F.it.f();g.restore()}}
  V.topY=gy+8+(base-(V.splat?0:y))*V.z;V.headX=W/2+78*V.z;V.headY=gy+8+(-h-28-96+V.bend*26-52)*V.z;
  for(const p of V.bits){p.l-=dt;p.vy+=p.g*dt;p.x+=(p.vx+(p.k?Math.sin(t*5+p.x*.05)*40:0))*dt;p.y+=p.vy*dt;p.a+=p.va*dt;if(p.y>0&&p.k){p.y=0;p.vx=p.vy=p.va=0}
    g.save();g.translate(p.x,p.y);g.rotate(p.a);g.globalAlpha=Math.min(1,p.l*2);if(p.k)E(0,0,11,4.5,p.c);else if(p.sq)r(-4,-3,9,6,1,p.c);else e(0,0,7*p.l+2,7*p.l+2,p.c);g.restore()}
  V.bits=V.bits.filter(p=>p.l>0);g.globalAlpha=1;g.restore();
  if(typeof placeSay=='function')placeSay()}
const puff=(x,y,c)=>V.bits.push({x,y,vx:(Math.random()-.5)*220,vy:-Math.random()*90,g:60,a:0,va:0,l:.6,c});
function feathers(){for(let i=0;i<26;i++)V.bits.push({x:(Math.random()-.5)*60,y:-60,vx:(Math.random()-.5)*460,vy:-180-Math.random()*420,g:420,a:Math.random()*6,va:(Math.random()-.5)*12,l:3.4,k:1,c:['#ff5d8f','#ff8fb3','#e63f78'][i%3]})}
function confetti(n){for(let i=0;i<n;i++)V.bits.push({x:(Math.random()-.5)*160,y:-200,vx:(Math.random()-.5)*520,vy:-200-Math.random()*460,g:640,a:0,va:(Math.random()-.5)*16,l:1.8,sq:1,c:['#ffd23f','#ff5d8f','#43d17a','#35c3ea','#fff'][i%5]})}
function crash(){const h=legH();V.stack.forEach((o,i)=>{o.free=1;o.x=o.px||0;o.yy=o.py??(-h-52-o.y);o.vx=(i%2?1:-1)*(60+Math.random()*170);o.vy=-160-Math.random()*330;o.a=0;o.va=(Math.random()-.5)*9});V.splat=1;V.shake=26;feathers();for(let i=0;i<14;i++)puff((Math.random()-.5)*160,-8,'#fff')}
function resetScene(s){Object.assign(V,{scene:s,stack:[],stage:0,bt:.05,splat:0,fall:null,tense:0,happy:0,bits:[],logo:0})}
function icon(c,it){g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.save();const k=c.width/118;g.translate(c.width/2,c.height-9*k);g.scale(k,k);it.f();g.restore();g=X}
