const $=i=>document.getElementById(i),ui=$('ui');
const KEY='margo.v1';
let S={snd:1,u:'',top:0}; // older saves also hold best, streak, run: left alone
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(x){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(x){}};
/* units */
const UN={g:1,kg:1000,t:1e6,oz:28.3495,lb:453.592,tons:907185},NAME={t:'tonnes',tons:'US tons'};if(!'g kg oz lb'.split(' ').includes(S.u))S.u=UN[S.fu]?S.fu:S.imp?'oz':'g';
// S.u is the choice for small things; heavier rounds use the same system with a bigger unit
const metric=()=>S.u=='g'||S.u=='kg',units=()=>G.i<1?['g','kg','oz','lb']:G.i<3?['kg','lb']:['t','tons'],unit=()=>{const l=units();return l.length>2?S.u:l[metric()?0:1]};
const setUnit=k=>{if(k in{g:1,oz:1}||G&&G.i<1)S.u=k;else if((k=='kg'||k=='t')!=metric())S.u=metric()?'oz':'g';save()};
const fmt=w=>{const u=unit(),v=w/UN[u];return v.toLocaleString('en',{maximumFractionDigits:u=='g'?0:v<10?2:v<100?1:0})+'\u00a0'+(NAME[u]||u)};
/* sound: everything is synthesised */
let AC,master,mt=0,mi=0;
function wake(){if(!AC){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;AC=new A();master=AC.createGain();master.connect(AC.destination);master.gain.value=S.snd?.5:0;mt=AC.currentTime+.1}if(AC.state=='suspended')AC.resume()}
addEventListener('pointerdown',wake);addEventListener('keydown',wake);
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():AC.resume()});
function tone(f,l=.15,ty='triangle',v=.3,to=0,at=0){if(!AC)return;const t=Math.max(AC.currentTime,at),o=AC.createOscillator(),a=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+l);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(a).connect(master);o.start(t);o.stop(t+l)}
function noise(l=.3,v=.4,f=900){if(!AC)return;const b=AC.createBuffer(1,AC.sampleRate*l,AC.sampleRate),q=b.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*(1-i/q.length)**2;const s=AC.createBufferSource(),k=AC.createBiquadFilter(),a=AC.createGain();s.buffer=b;k.type='lowpass';k.frequency.value=f;a.gain.value=v;s.connect(k).connect(a).connect(master);s.start()}
const squawk=()=>{tone(620,.09,'sawtooth',.09,880);setTimeout(()=>tone(760,.16,'sawtooth',.09,420),80)};
const BASS=[0,7,4,7,5,9,7,4],MEL=[12,-1,16,-1,19,16,-1,14,-1,17,-1,21,19,-1,16,-1];
setInterval(()=>{if(!AC||AC.state!='running')return;if(mt<AC.currentTime-1)mt=AC.currentTime+.05;const root=[196,220,174.6,164.8,146.8][V.scene],sp=V.tense?.115:[.2,.18,.155][V.stage];
  while(mt<AC.currentTime+.25){const n=x=>root*2**(x/12);if(!V.splat){if(mi%2==0)tone(n(BASS[mi/2%8])/2,.2,'triangle',.13,0,mt);const m=MEL[mi%16];if(m>=0&&!V.tense)tone(n(m),.16,'sine',.055,0,mt);if(V.tense)tone(n(mi%2?1:0)/2,.09,'square',.035,0,mt)}mi=(mi+1)%16;mt+=sp}},80);
function sndIcon(){$('snd').innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>'+(S.snd?'<path d="M16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11"/>':'<path d="M17 9l5 6m0-6l-5 6"/>')+'</svg>';$('snd').setAttribute('aria-label',S.snd?'Turn sound off':'Turn sound on')}
$('snd').onclick=()=>{S.snd=S.snd?0:1;save();sndIcon();if(master)master.gain.value=S.snd?.5:0};sndIcon();
/* speech bubble */
let sayT=0;function say(m,ms=1500){$('say').textContent=m;$('say').classList.add('on');clearTimeout(sayT);sayT=setTimeout(()=>$('say').classList.remove('on'),ms)}
function placeSay(){const b=$('say'),w=b.offsetWidth/2+8;b.style.left=Math.max(w,Math.min(W-w,V.headX||0))+'px';b.style.top=Math.max(140,V.headY||0)+'px'}
const pick=a=>a[Math.random()*a.length|0];
const Q=[['Easy!'],['Ooh. Bit wobbly.','I felt that one.','My knee just clicked.','Fine. Totally fine.'],['MY KNEE.','No more. Maybe one.','I can see through time.','Don’t. Even. Breathe.']];
/* THE RULES: 5 rounds. Tap to add things, then type what they weigh all together.
   Each thing adds 100 to the prize and a little time, but your guess must be closer. Tuned by simulation so 4 to 6 pays best and 7 or 8 is a gamble. */
const ROUNDS=5,MAXF=8,TOL=n=>Math.max(.08,.55-.06*n),SECS=n=>12+2*n,BULL=.03;

const points=(n,err)=>err>TOL(n)?0:err<=BULL?100*n:Math.round(100*n*(1-.5*err/TOL(n)));
const later=(ms,f)=>{const k=tok;setTimeout(()=>k==tok&&f(),ms)};
let G=null,tok=0,lastT=0;
const total=()=>G.on.reduce((a,o)=>a+o.w,0);
function start(){wake();G={i:0,res:[],used:new Set()};round()}
function round(){tok++;resetScene(G.i);G.on=[];G.txt='';G.left=0;G.st='add';G.said=0;V.live=new Pile();V.acc=0;$('logo').hidden=true;$('home').hidden=$('sign').hidden=false;$('tags').innerHTML='';$('say').classList.remove('on');pad();hud();say(G.i?pick(['Heavier stuff now. Tap!','Bigger things! Tap!']):'Tap up here to add things!',4000);squawk()}
function hud(){const n=G.on.length;$('sName').textContent=n?`${n} thing${n>1?'s':''}, for ${n*100} points`:WCLASS[G.i][0];$('sLim').textContent=G.st=='add'?(n?Math.ceil(G.left)+'s':'Tap!'):'Time!';$('sign').classList.toggle('hot',G.st=='add'&&n>0&&G.left<=5);
  $('pips').innerHTML=[...Array(ROUNDS)].map((_,i)=>`<i class="${G.res[i]?G.res[i].p?(G.res[i].bull?'g':'y'):'r':i==G.i?'n':''}"></i>`).join('')}
/* number pad, always open so tapping food and typing never fight over the screen */
const seg=(cb)=>{const d=document.createElement('div');d.className='seg';d.setAttribute('role','group');d.setAttribute('aria-label','Units');(G?units().map(k=>[k,NAME[k]||k]):[['g','g, kg, tonnes'],['oz','oz, lb, tons']]).forEach(([k,t])=>{const b=document.createElement('button'),on=G?k==unit():(k=='g')==metric();b.textContent=t;b.className=on?'on':'';b.setAttribute('aria-pressed',on);b.onclick=()=>{setUnit(k);[...d.children].forEach(c=>{c.classList.toggle('on',c==b);c.setAttribute('aria-pressed',c==b)});cb&&cb()};d.append(b)});return d};
function pad(){ui.innerHTML='<p id="nm"></p><div class="gs"><output id="nu"></output></div><div id="pad"></div><button class="btn go" id="ok">Lock in</button>';$('nu').after(seg(show));
  ['7','8','9','⌫','4','5','6','.','1','2','3','0'].forEach(k=>{const b=document.createElement('button');b.textContent=k;b.dataset.k=k;if(k=='⌫')b.setAttribute('aria-label','Delete');b.onpointerdown=ev=>{ev.preventDefault();key(k)};b.onclick=ev=>{if(!ev.detail)key(k)};$('pad').append(b)});$('ok').onclick=()=>lock(0);names();show()}
function names(){const n=G.on.length;$('nm').innerHTML=n?G.on.map(o=>`<span>${o.n}</span>`).join(''):'<em>Tap the sky to drop something on Margo. More things: more points, more time, but your guess must be closer.</em>'}
const val=()=>parseFloat(G.txt)*UN[unit()]||0;
function show(){const n=G.on.length;$('nu').innerHTML=G.txt?`<b>${G.txt}</b> ${NAME[unit()]||unit()}`:`<i>All together?</i>`;$('ok').disabled=!n||!val();$('ok').textContent=n?`Lock in (within ${Math.round(TOL(n)*100)}%)`:'Lock in'}
function key(k){if(!G||G.st!='add')return;if(k=='⌫')G.txt=G.txt.slice(0,-1);else if(k=='.'){if(!G.txt.includes('.'))G.txt=(G.txt||'0')+'.'}else if(G.txt.replace('.','').length<5)G.txt=(G.txt=='0'?'':G.txt)+k;tone(480+G.txt.length*50,.05,'sine',.16);show()}
/* add a thing: in the first two rounds about half are food */
function addFood(x){if(!G||G.st!='add')return;const now=performance.now(),n=G.on.length;if(now-(G.tap||0)<170)return;if(n>=MAXF){say('No more! I’m full!');tone(160,.2,'sawtooth',.1);return}G.tap=now;
  const P=POOLS[G.i];let o;do o=pick(G.i<1&&Math.random()<.5||G.i==1&&Math.random()<.2?P.food:P.things);while(G.used.has(o.n));G.used.add(o.n);G.on.push(o);const q=V.live.add(o,o.w/WCLASS[G.i][2],Math.max(-60,Math.min(60,x)));q.c={it:o,m:mk(o),l:V.live.local(q)};V.cargo.push(q.c);
  if(!n){G.left=SECS(1);lastT=now}else G.left+=SECS(n+1)-SECS(n);$('say').classList.remove('on');tone(420+n*45,.1,'sine',.25,760+n*60);const m=n+1;V.stage=m<4?0:m<7?1:2;V.bt=.06+.09*m;names();show();hud();if(m==4||m==7)later(500,()=>say(pick(Q[V.stage])))}
function stepPile(){const P=V.live;for(const o of P.step()){const p=Math.min(1,o.it.w/WCLASS[G.i][2]*1.1);o.c.sq=.22;V.bv+=1+p*5;V.shake=calm?0:1+p*5;tone(200-p*120,.2+p*.25,'sine',.6,50);noise(.1+p*.2,.2+p*.35,400+p*500);if(navigator.vibrate)try{navigator.vibrate(10+p*30)}catch(x){}}V.ang=P.ang;P.o.forEach(o=>o.c.l=P.local(o))}
/* clock: real time, stops while the game is hidden */
setInterval(()=>{const now=performance.now(),d=Math.min(.5,(now-lastT)/1000);lastT=now;if(!G||G.st!='add'||!G.on.length||document.hidden)return;const a=Math.ceil(G.left);G.left-=d;const b=Math.ceil(G.left);if(G.left<=0){G.left=0;lock(1);return}if(a!=b){hud();if(b<=5){tone(b%2?880:740,.08,'square',.1);V.tense=b<=3?1:0;V.stage=2}}},100);
function lock(late){if(!G||G.st!='add'||!G.on.length||(!late&&!val()))return;G.st='show';V.tense=0;const n=G.on.length,g=val(),t=total(),err=g?Math.abs(g-t)/t:9,p=points(n,err);G.res[G.i]={p,n,g,t,err,bull:g&&err<=BULL,big:G.on.slice().sort((a,b)=>b.w-a.w)[0]};hud();$('sLim').textContent=late?'Time!':'Locked';
  ui.innerHTML=`<div class="tl"><div><small>You said</small><b>${g?fmt(g):'nothing'}</b></div><div><small>Really</small><b id="rt">0</b></div></div><div id="ls"></div>`;$('ls').style.minHeight=Math.ceil(n/2)*25+'px';
  let run=0;const L=V.cargo.slice(),step=Math.max(200,Math.min(420,2200/n));L.forEach((o,i)=>later(350+i*step,()=>{run+=o.it.w;o.sq=.2;const e1=document.createElement('span');e1.textContent=fmt(o.it.w);e1.o=o;if(n>5)$('tags').innerHTML='';$('tags').append(e1);$('rt').textContent=fmt(run);const r=document.createElement('p');r.innerHTML=`<span>${o.it.n}</span><b>${fmt(o.it.w)}</b>`;$('ls').append(r);tone(300*2**(run/t),.14,'triangle',.32)}));
  V.stage=2;later(750+n*step,()=>result(G.res[G.i]))}
function result(r){const off=Math.round(r.err*100),d=document.createElement('div');V.stage=0;
  if(r.p){V.happy=1;V.bt=0;V.hop=.7;confetti(r.bull?90:36);[0,4,7,12].slice(0,r.bull?4:3).forEach((x,i)=>setTimeout(()=>tone(392*2**(x/12),.25,'triangle',.35),i*95));say(r.bull?'Spot on!':pick(['Nailed it!','Delivered!','Not bad at all.']),2200)}
  else{V.live=0;crash();V.stage=2;noise(.7,1,1400);tone(300,.8,'sawtooth',.16,40);setTimeout(squawk,260);$('tags').innerHTML='';if(navigator.vibrate)try{navigator.vibrate([60,40,120])}catch(x){}later(900,()=>say(pick(['Tell my mum.','Ow. Everything.','I live here now.']),2200))}
  const need=Math.round(TOL(r.n)*100);d.innerHTML=`<div class="sc"><span class="big">+${r.p}</span><b>${r.p?r.bull?'Spot on!':`${off}% off`:r.g?'Splat!':'Too slow!'}</b></div><p>${r.p?r.bull?`Full points for ${r.n} thing${r.n>1?'s':''}.`:`You needed to be within ${need}%.`:r.g?`${off>300?'Way':off+'%'} too ${r.g>r.t?'high':'low'}. You needed to be within ${need}%.`:'You ran out of time without a guess.'}</p><button class="btn" id="nx">${G.i>=ROUNDS-1?'See my score':'Next round'}</button>`;ui.append(d);$('nx').onclick=()=>{tone(500,.1,'sine',.25,900);if(++G.i>=ROUNDS)final();else round()}}
const RANK=[[2200,'Human Scales'],[1600,'Master Weigher'],[1100,'Sharp Eye'],[700,'Good Guesser'],[300,'Beginner'],[0,'Flamingo Flattener']];
// a tidy tower for the menu and score screens
const tower=l=>{let y=PAL.y-5;return[l,{ang:0,items:l.map((it,i)=>{const s=[i,i%2?5:-5,y,0];y+=hullOf(it).top;return s})}]},find=n=>[...POOLS.flatMap(p=>p.things),...FOODS].find(o=>o.n==n);
function final(){tok++;const R=G.res,tot=R.reduce((a,r)=>a+r.p,0),rk=RANK.find(a=>tot>=a[0])[1],nb=tot>(S.top||0);if(nb){S.top=tot;save()}resetScene(0,...tower(R.map(r=>r.big).reverse().slice(0,4)));V.happy=1;V.hop=.7;if(tot>=700)confetti(80);$('sign').hidden=true;$('home').hidden=false;$('tags').innerHTML='';$('say').classList.remove('on');[0,4,7,12,16].forEach((n,i)=>setTimeout(()=>tone(330*2**(n/12),.3,'triangle',.3),i*110));
  ui.innerHTML=`<div class="sc"><span class="big">${tot.toLocaleString('en')}</span><b>${rk}<br>${nb?'New best!':'Best: '+(S.top||0).toLocaleString('en')}</b></div>${R.map((r,i)=>`<div class="rs"><span>${WCLASS[i][0]}</span><span>${r.n} thing${r.n>1?'s':''}</span><em>${r.g?r.bull?'spot on':Math.min(999,Math.round(r.err*100))+'% off':'too slow'}</em><b class="${r.p?'':'bad'}">+${r.p}</b></div>`).join('')}<div class="row"><button class="btn b2" id="share">Share</button><button class="btn" id="again">Play again</button></div>`;$('again').onclick=start;
  $('share').onclick=async()=>{const s=`Cargo Margo: ${tot} points, ${rk}\n${R.map(r=>(r.bull?'🎯':r.p?'🟩':'💥')+r.n).join(' ')}`;try{if(navigator.share){await navigator.share({text:s});return}}catch(x){if(x.name=='AbortError')return}try{await navigator.clipboard.writeText(s);$('share').textContent='Copied!'}catch(x){if(!$('tx')){const a=document.createElement('textarea');a.id='tx';a.readOnly=true;a.setAttribute('aria-label','Your score to copy');a.value=s;ui.append(a);a.focus();a.select()}}}}
function menu(){tok++;G=null;resetScene(0,...tower(['Bicycle','Giant panda','Fluffy cloud','Donut'].map(find)));V.menu=1;V.stage=1;V.bt=.3;$('logo').hidden=false;$('sign').hidden=$('home').hidden=true;$('tags').innerHTML='';$('say').classList.remove('on');
  ui.innerHTML=`<ol class="how"><li>Tap to drop things on Margo.</li><li>Type what it weighs, all together.</li><li>More things: more points, harder guess.</li></ol><p class="lab">Guess in</p><button class="btn" id="pl">Play</button>${S.top?`<p class="meta">Best: ${S.top.toLocaleString('en')}</p>`:''}`;$('pl').before(seg());$('pl').onclick=start}
window.tagsAt=()=>{for(const e1 of $('tags').children){const o=e1.o;if(!o.m.parent)continue;const h=hullOf(o.it).top/2,q=rot(o.l[0],o.l[1],V.ang),c=rot(0,h,o.l[2]+V.ang),p=toPx(V3(bird.hip.x+q[0]+c[0],bird.h+28-q[1]-c[1],30));e1.style.transform=`translate(-50%,-50%) translate(${p[0]}px,${p[1]}px)`}};
$('home').onclick=menu;
cv.addEventListener('pointerdown',ev=>{if(G)addFood(worldX(ev.clientX,ev.clientY))});
addEventListener('keydown',ev=>{if(!G||G.st!='add'||ev.ctrlKey||ev.metaKey||ev.altKey)return;const k=ev.key;if(/^[0-9.]$/.test(k))key(k);else if(k==',')key('.');else if(k=='Backspace')key('⌫');else if(k==' '&&ev.target.tagName!='BUTTON'){ev.preventDefault();addFood(Math.random()*100-50)}else if(k=='Enter'&&ev.target.tagName!='BUTTON'){ev.preventDefault();lock(0)}});
addEventListener('resize',size);
try{boot3();menu();requestAnimationFrame(frame)}catch(x){console.error(x);ui.innerHTML='<h2>This phone can’t show 3D right now</h2><p>Try closing other tabs, then open the game again.</p>'}
