const $=i=>document.getElementById(i),ui=$('ui');
const KEY='margo.v1';
let S={snd:1,imp:0,best:0,streak:0,last:'',day:'',run:null};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(x){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(x){}};
const dstr=(o=0)=>{const a=new Date();a.setDate(a.getDate()+o);return a.getFullYear()+'-'+String(a.getMonth()+1).padStart(2,'0')+'-'+String(a.getDate()).padStart(2,'0')};
const dayNo=s=>Math.round((Date.parse(s)-Date.parse('2026-12-21'))/864e5)+1;
/* weights */
const IMP={g:[.035274,'oz'],kg:[2.20462,'lb'],t:[1.10231,'tons']};
function fmt(w,u){let k=u;if(S.imp){w*=IMP[u][0];k=IMP[u][1];if(u=='g'&&w>=48){w/=16;k='lb'}}else if(u=='g'&&w>=1000){w/=1000;k='kg'}return (w<2?Math.round(w*100)/100:w<20?Math.round(w*10)/10:Math.round(w)).toLocaleString('en')+'\u00a0'+k}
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
const Q=[['Easy!','Is that all?','Pop it on.','I could do this all day.','Light as a feather.'],['Ooh. Bit wobbly.','I felt that one.','Is that… heavy?','My knee just clicked.','Fine. Totally fine.'],['MY KNEE.','No more. Maybe one.','I can see through time.','Please deliver me.','Don’t. Even. Breathe.']];
/* rounds: the same day gives everyone the same objects and limits */
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
function makeRound(seed,i){const q=rnd(hash(seed+'/'+i)),t=T[i],lim=Math.round(t.lo+q()*(t.hi-t.lo));let k;
  do{k=t.items.slice();for(let a=k.length;a-->1;){const b=q()*(a+1)|0;[k[a],k[b]]=[k[b],k[a]]}}while(!k.slice(0,3).some(o=>o.w<lim*.5));
  return{t,lim,deck:k}}
if(S.run&&S.run.v!=3){S.run=null;S.day=''}
let G=null,tok=0;window.G0=()=>G;
const later=(ms,f)=>{const k=tok;setTimeout(()=>k==tok&&f(),ms)};
const IT=()=>G.R.t.items,sum=()=>G.st.items.reduce((a,s)=>a+IT()[s[0]].w,0),stageOf=x=>x<.45?0:x<.8?1:2,BT=[.06,.4,.7];
const ratio=()=>sum()/G.R.lim;
function startRun(daily){tok++;wake();
  if(daily){const d=dstr();if(!S.run||S.day!=d){S.day=d;S.run={v:3,seed:d,i:0,st:null,pend:null,res:[],daily:1};save()}G={run:S.run}}
  else G={run:{v:3,seed:'free'+Math.random(),i:0,st:null,pend:null,res:[]}};
  G.run.res.length>=5?final():round()}
function round(){tok++;const run=G.run,R=makeRound(run.seed,run.i),fresh=!run.st;G.R=R;G.sim=null;G.hold=-1;G.weigh=0;
  if(fresh){const ix=R.deck.map(o=>R.t.items.indexOf(o));run.st={deck:ix.slice(3),shelf:ix.slice(0,3),items:[],ang:0,lost:0,known:-1,swap:0}}G.st=run.st;save();
  resetScene(run.i,R.t.items,G.st);$('logo').hidden=true;$('home').hidden=false;$('sign').hidden=false;$('say').classList.remove('on');$('tags').innerHTML='';V.stage=stageOf(Math.min(1,ratio()));V.bt=BT[V.stage];hud();shelf(true);G.busy=0;
  if(run.end){G.busy=1;panel.classList.add('lock');later(300,run.end=='d'?deliver:()=>bust(run.end));return}
  if(run.pend){const p=run.pend;go(p);return}
  if(fresh){say(run.i?pick(['Next delivery!','Bring it on.','Bigger? Fine.']):'Pick something. Load me up!',2600);squawk()}}
function hud(){const r=G.run;$('sName').textContent=G.R.t.name+': carry up to';$('sLim').textContent=fmt(G.R.lim,G.R.t.u);
  $('pips').innerHTML=[0,1,2,3,4].map(i=>`<i class="${r.res[i]?r.res[i].c:i==r.i?'n':''}"></i>`).join('')}
function shelf(all){const st=G.st;
  ui.innerHTML='<div id="shelf"></div><p id="tip" hidden></p><div class="row"><button class="btn b2" id="swap">New shelf</button><button class="btn b2" id="wt">Weigh one</button><button class="btn go" id="go">Deliver!</button></div>';
  st.shelf.forEach((k,i)=>{const it=k>=0?IT()[k]:null,b=document.createElement('button');b.className='card'+(it?'':' none')+((all===true||all===i)?' pop':'')+(G.weigh?' wm':'')+(G.hold==i?' held':'');
    if(it){b.append(thumb(it));const s=document.createElement('span');s.textContent=it.n;if(k==st.known)s.innerHTML+=`<b>${fmt(it.w,G.R.t.u)}</b>`;b.append(s);b.onpointerdown=ev=>{if(G.busy||G.weigh)return;ev.preventDefault();hold(i);G.drag=1};b.onclick=ev=>{if(G.weigh)weigh(i);else if(!ev.detail)hold(i)}}else{b.disabled=true;b.setAttribute('aria-label','Empty')}$('shelf').append(b)});
  $('swap').disabled=!!st.swap||!st.deck.length;if(st.swap)$('swap').textContent='Used';$('go').disabled=!st.items.length;$('wt').disabled=st.known>=0;$('wt').textContent=st.known>=0?'Used':G.weigh?'Cancel':'Weigh one';
  $('wt').onclick=()=>{if(G.busy||st.known>=0)return;unhold();G.weigh=G.weigh?0:1;if(G.weigh)say('Which one shall we weigh?',2200);tone(440,.1);shelf()};
  $('swap').onclick=()=>{if(G.busy||st.swap)return;unhold();G.weigh=0;st.deck.push(...st.shelf.filter(k=>k>=0));st.shelf=[0,1,2].map(()=>st.deck.length?st.deck.shift():-1);st.swap=1;save();tone(300,.2,'triangle',.2,700);shelf(true)};
  $('go').onclick=()=>{if(G.busy||!st.items.length)return;unhold();G.busy=1;G.run.end='d';save();deliver()}}
function weigh(i){if(G.busy||G.st.known>=0)return;G.weigh=0;const k=G.st.known=G.st.shelf[i];save();tone(660,.1);setTimeout(()=>tone(990,.2),90);say(`${IT()[k].n}: ${fmt(IT()[k].w,G.R.t.u)}`,2600);shelf(i)}
/* aiming: pick a card, slide left or right, let go over the scene to drop */
function unhold(){if(V.aim){root.remove(V.aim.m);V.aim=null}G.hold=-1;document.querySelectorAll('.card.held').forEach(c=>c.classList.remove('held'))}
function hold(i){if(G.busy)return;const x=V.aim?V.aim.x:0;unhold();const it=IT()[G.st.shelf[i]];G.hold=i;V.aim={m:mk(it),x,it};document.querySelectorAll('.card')[i].classList.add('held');tone(520,.09,'sine',.25,820);if(!S.taught)say('Slide to aim. Let go to drop!',3200)}
const setAim=x=>{if(V.aim)V.aim.x=Math.round(Math.max(-66,Math.min(66,x)))};
const over=ev=>ev.clientY<panel.getBoundingClientRect().top;
addEventListener('pointermove',ev=>{if(G&&G.drag&&V.aim)setAim(worldX(ev.clientX,Math.min(ev.clientY,H*.5)))});
cv.addEventListener('pointerdown',ev=>{if(G&&V.aim&&!G.busy){G.drag=1;setAim(worldX(ev.clientX,ev.clientY))}});
addEventListener('pointerup',ev=>{if(!G||!G.drag)return;G.drag=0;if(V.aim&&over(ev))drop()});
addEventListener('pointercancel',()=>{if(G)G.drag=0});
addEventListener('keydown',ev=>{if(!G||!V.aim||G.busy)return;if(ev.key=='ArrowLeft'||ev.key=='ArrowRight'){setAim(V.aim.x+(ev.key=='ArrowLeft'?-6:6));ev.preventDefault()}else if(ev.key=='ArrowDown'){ev.preventDefault();drop()}});
function drop(){if(G.busy||!V.aim)return;const p={s:G.hold,i:G.st.shelf[G.hold],x:V.aim.x};unhold();S.taught=1;G.run.pend=p;save();go(p)}
function go(p){G.busy=1;panel.classList.add('lock');$('say').classList.remove('on');const it=IT()[p.i];G.was=ratio();G.p=p;G.sim=new Sim(G.st,IT(),G.R.lim,p);V.acc=0;const o={it,m:mk(it),l:[0,0,0]};G.sim.neu.c=o;G.sim.o.forEach((q,i)=>{if(q!=G.sim.neu)q.c=V.cargo[i]});V.cargo.push(o);sync()}
function sync(){const s=G.sim;V.ang=s.ang;s.o.forEach(q=>q.c.l=s.local(q))}
function stepSim(){const s=G.sim,h0=s.hit,l0=s.lost.length;s.step();
  if(s.hit&&!h0){const it=s.neu.it,p=Math.min(1,it.w/G.R.lim);s.neu.c.sq=.22;V.bv+=2+p*6;V.shake=calm?0:2+p*7;tone(190-p*120,.22+p*.3,'sine',.7,50);noise(.12+p*.3,.25+p*.4,400+p*500);if(navigator.vibrate)try{navigator.vibrate(12+p*40)}catch(x){}}
  for(const q of s.lost.slice(l0)){V.cargo=V.cargo.filter(c=>c!=q.c);setFree(q.c,q.vel[0]*.5+Math.sign(q.b.position.x)*50,Math.max(-200,q.vel[1]*.4),60);tone(700,.4,'sine',.25,180);later(420,()=>{noise(.35,.6,1700);say(pick(['Oops!','Butterfingers.','That was expensive.','Don’t look down.']),1500)})}
  sync();if(s.done)settled()}
function settled(){const s=G.sim,st=G.st,run=G.run;G.sim=null;
  if(s.tip){run.end='tip';run.pend=null;G.last=IT()[G.p.i];run.last=G.p.i;save();return bust('tip')}
  Object.assign(st,s.snap());st.lost+=s.lost.length;if(!G.food)st.shelf[G.p.s]=st.deck.length?st.deck.shift():-1;run.pend=null;const now=ratio(),ov=now>1+1e-9,risky=G.was>.62||now>.8;if(ov){run.end='over';run.last=G.p.i}save();
  // the held breath: safe and doomed loads look the same until it ends
  if(risky){V.tense=1;V.stage=2;V.bt=.84;tone(110,1.2,'sawtooth',.05,170);say('…',1200)}
  later(risky?1250:160,()=>{V.tense=0;if(ov)return bust('over');V.stage=stageOf(now);V.bt=BT[V.stage];if(risky){tone(392,.12);setTimeout(()=>tone(587,.2),90)}else tone(500,.08,'sine',.2);if(Math.random()<.35)squawk();
    if(!s.lost.length)say(Math.abs(st.ang)>.24?pick(['I’m tipping!','Other side! Other side!','Lopsided. Very lopsided.']):pick(Q[V.stage]));panel.classList.remove('lock');if(G.food)return foodSettled();shelf(G.p.s);G.busy=0})}
function finish(o){const r=G.run;if(!r.res[r.i])r.res[r.i]=o;save();hud()}
function bust(why){panel.classList.remove('lock');const dir=why=='tip'?Math.sign(V.ang)||1:0,st=G.st,it=IT()[G.run.last??0],u=G.R.t.u;crash(dir);V.stage=2;noise(.7,1,1400);tone(300,.8,'sawtooth',.16,40);setTimeout(squawk,260);if(navigator.vibrate)try{navigator.vibrate([60,40,120])}catch(x){}
  if(G.food){later(1500,()=>foodEnd(why));return}
  finish({p:0,pts:0,c:'r',k:it.n});const tot=sum(),was=Math.floor((tot-it.w)/G.R.lim*100);
  later(1500,()=>{say(pick(['Tell my mum.','I warned you.','Ow. Everything.','I live here now.']),2600);
  ui.innerHTML=`<div class="sc"><span class="big">${why=='tip'?'Tipped!':'Splat!'}</span><b>0 points</b></div><div class="bar"><i class="bad" style="width:100%"></i></div>${why=='tip'?`<p><b>${it.n}</b> (${fmt(it.w,u)}) pulled her too far to one side. Put heavy things near the middle, or balance both sides.</p>`:`<p>Over by <b>${fmt(tot-G.R.lim,u)}</b>. The last one: <b>${it.n}</b>, ${fmt(it.w,u)}.</p><p>${was>0?`You were sitting on ${was}% before that.`:'That one was never going to work.'}</p>`}${fact(it)}`;next()})}
const fact=it=>it&&it.x?`<p class="fact">${it.x}</p>`:'';
function next(){const l=G.run.i>=4,b=document.createElement('div');b.className='row';b.innerHTML=`<button class="btn" id="nx">${l?'See my score':'Next delivery'}</button>`;ui.append(b);
  $('nx').onclick=()=>{const r=G.run;tok++;tone(500,.1,'sine',.25,900);r.st=null;r.end=r.pend=null;r.i++;save();r.i>4?final():round()}}
window.tagsAt=()=>{const c=$('tags').children;for(const e1 of c){const o=e1.o;if(!o||!o.m.parent)continue;const h=hullOf(o.it).top/2,q=rot(o.l[0],o.l[1],V.ang),p=toPx(V3(bird.hip.x+q[0],bird.h+28-q[1]-h,30));e1.style.transform=`translate(-50%,-50%) translate(${p[0]}px,${p[1]}px)`}};
function deliver(){panel.classList.remove('lock');V.stage=Math.min(V.stage,1);V.bt=.2;const R=G.R,u=R.t.u,st=G.st,S1=sum(),pct=Math.floor(S1/R.lim*100+1e-9);
  ui.innerHTML='<div class="sc"><span class="big" id="pc">0%</span><b id="pt">Weighing…</b></div><div class="bar"><i id="fi"></i></div><p id="ln">&nbsp;</p>';
  let run=0;const L1=V.cargo.slice(),step=Math.max(230,Math.min(480,2400/L1.length));
  L1.forEach((o,i)=>later(250+i*step,()=>{run+=o.it.w;const e1=document.createElement('span');e1.textContent=fmt(o.it.w,u);e1.o=o;$('tags').append(e1);o.sq=.2;const p=run/R.lim;$('fi').style.cssText=`width:${p*100}%;transition:width .2s`;$('pc').textContent=Math.floor(p*100+1e-9)+'%';$('ln').textContent=`${o.it.n}: ${fmt(o.it.w,u)}`;tone(300*2**(p*1.3),.16,'triangle',.35)}));
  later(550+L1.length*step,()=>{
    const bonus=pct>=97?50:pct>=90?25:0,lev=Math.abs(st.ang)<.05?10:0,pts=Math.max(0,pct+bonus+lev-st.lost*10),left=R.lim-S1;
    finish({p:pct,pts,c:pct>=80?'g':'y',k:L1.map(o=>o.it).sort((a,b)=>b.w-a.w)[0].n});V.happy=1;V.stage=0;V.bt=0;V.hop=.7;
    const v=pct>=97?'Feather-perfect!':pct>=90?'Brilliant load':pct>=80?'Solid delivery':pct>=60?'Bit cautious':'She barely noticed';
    [0,4,7,12].slice(0,pct>=90?4:pct>=70?3:2).forEach((n,i)=>setTimeout(()=>tone(392*2**(n/12),.25,'triangle',.35),i*95));if(pct>=80)confetti(pct>=90?70:30);
    const sh=st.shelf.filter(k=>k>=0).map(k=>IT()[k]).sort((a,b)=>b.w-a.w),fit=sh.find(o=>o.w<=left+1e-9),shy=sh.at(-1),fp=fit?Math.floor((S1+fit.w)/R.lim*100+1e-9):0;
    const reg=fit&&fp>pct?`<b>${fit.n}</b> (${fmt(fit.w,u)}) would still have fit: ${fp}%.`:shy&&!fit?`Good call. Even <b>${shy.n}</b> (${fmt(shy.w,u)}) would have flattened her.`:'';
    $('pt').innerHTML=`${v}<br>${pts} points`;const ex=[bonus&&`+${bonus} close to the limit`,lev&&'+10 perfectly level',st.lost&&`−${st.lost*10} dropped cargo`].filter(Boolean).join(', ');$('ln').innerHTML=`${ex?`<b>${ex}.</b> `:''}${reg}`;
    const f=L1.map(o=>o.it).find(o=>o.x);if(f)$('ln').insertAdjacentHTML('afterend',fact(f));say(pick(pct>=80?['Nailed it!','I’m a legend.','Signed, sealed!']:['I had more in me.','Is that it?','Delivered. Yawn.']),2200);next()})}
const RANK=[[620,'Legendary Lifter'],[520,'Balance Genius'],[420,'Load Master'],[320,'Careful Courier'],[180,'Trainee Packer'],[0,'Flamingo Flattener']];
// a tidy tower for the menu and score screens
const tower=l=>{let y=PAL.y-5;const items=l,snap={ang:0,items:l.map((it,i)=>{const s=[i,(i%2?5:-5),y,0];y+=hullOf(it).top;return s})};return[items,snap]};
const find=n=>ALLIT.find(o=>o.n==n),ALLIT=T.flatMap(t=>t.items);
function final(){tok++;const r=G.run,tot=r.res.reduce((a,o)=>a+o.pts,0),rk=RANK.find(a=>tot>=a[0])[1];let nb=0;
  if(!r.counted){r.counted=1;if(r.daily){S.streak=S.last==dstr(-1)?S.streak+1:S.last==r.seed?S.streak:1;S.last=r.seed}if(tot>S.best){nb=S.best>0;S.best=tot}save()}
  resetScene(0,...tower(r.res.slice().reverse().map(o=>find(o.k)).filter(Boolean).slice(0,4)));V.happy=1;V.hop=.7;if(tot>=320)confetti(80);
  $('sign').hidden=$('logo').hidden=true;$('home').hidden=false;$('tags').innerHTML='';$('say').classList.remove('on');panel.classList.remove('lock');[0,4,7,12,16].forEach((n,i)=>setTimeout(()=>tone(330*2**(n/12),.3,'triangle',.3),i*110));
  ui.innerHTML=`<div class="sc"><span class="big">${tot}<span style="font-size:19px"> / 800</span></span><b>${rk}${nb?'<br>New best!':''}</b></div>
  ${r.res.map((o,i)=>`<div class="rs"><span>${T[i].name}</span><div class="bar"><i class="${o.c=='r'?'bad':''}" style="width:${o.c=='r'?100:o.p}%"></i></div><em>${o.c=='r'?'Splat':o.p+'%'}</em></div>`).join('')}
  <div class="row"><button class="btn b2" id="again">${r.daily?'Free play':'Play again'}</button><button class="btn" id="share">Share</button></div>
  <p class="meta">${r.daily?`Streak: ${S.streak} · Best: ${S.best} · New deliveries at midnight`:`Best: ${S.best}`}</p>`;
  $('again').onclick=()=>startRun(0);
  $('share').onclick=async()=>{const s=`Cargo Margo ${r.daily?'#'+dayNo(r.seed):'(free play)'}\n${tot}/800 · ${rk}\n${r.res.map(o=>o.c=='r'?'💥':o.p>=97?'🪶':o.p>=80?'🟩':'🟨').join('')}\n${r.res.some(o=>o.c=='r')?'Flattened by: '+r.res.filter(o=>o.c=='r').map(o=>o.k).join(', '):'Not one splat. 🦩'}`;
    try{if(navigator.share){await navigator.share({text:s});return}}catch(x){if(x.name=='AbortError')return}
    try{await navigator.clipboard.writeText(s);$('share').textContent='Copied!'}catch(x){if(!$('tx')){const a=document.createElement('textarea');a.id='tx';a.readOnly=true;a.setAttribute('aria-label','Your score to copy');a.value=s;ui.append(a);a.focus();a.select()}}}}
function menu(){tok++;G=null;resetScene(0,...tower([find('Bicycle'),find('Giant panda'),find('Fluffy cloud'),find('Donut')]));V.menu=1;V.stage=1;V.bt=.3;panel.classList.remove('lock');
  $('logo').hidden=false;$('sign').hidden=$('home').hidden=true;$('tags').innerHTML='';$('say').classList.remove('on');
  const d=dstr(),on=S.day==d&&S.run,done=on&&S.run.res.length>=5;
  ui.innerHTML=`<ul class="how"><li>Pick a thing, slide to aim, let go to drop.</li><li>Weights are real but secret. Heavy things tip her more!</li><li>Get close to her limit. Over it, or off balance: splat!</li></ul>
  <button class="btn" id="pl">${done?'See today’s score':on&&(S.run.i||S.run.st)?'Carry on today’s run':'Today’s deliveries'}</button>
  <div class="row"><button class="btn b2" id="ty">Type a food</button><button class="btn b2" id="fr">Free play</button></div>
  <div class="seg" role="group" aria-label="Units"><button id="u0" class="${S.imp?'':'on'}" aria-pressed="${!S.imp}">g, kg, tonnes</button><button id="u1" class="${S.imp?'on':''}" aria-pressed="${!!S.imp}">oz, lb, tons</button></div>
  <p class="meta">Daily #${dayNo(d)}${S.best?` · Best: ${S.best}`:''}${S.streak?` · Streak: ${S.last==d||S.last==dstr(-1)?S.streak:0}`:''}</p>`;
  $('pl').onclick=()=>startRun(1);$('fr').onclick=()=>startRun(0);$('ty').onclick=startFood;[0,1].forEach(k=>$('u'+k).onclick=()=>{S.imp=k;S.fu=k?'oz':'g';save();menu();$('u'+k).focus()})}
$('home').onclick=menu;
addEventListener('resize',size);
try{boot3();menu();requestAnimationFrame(frame)}catch(x){console.error(x);ui.innerHTML='<h2>This phone can’t show 3D right now</h2><p>Try closing other tabs, then open the game again.</p>'}
