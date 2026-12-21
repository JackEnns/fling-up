const $=i=>document.getElementById(i),ui=$('ui'),panel=$('panel');
const KEY='margo.v1';
let S={snd:1,imp:0,best:0,streak:0,last:'',day:'',run:null};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(x){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(x){}};
const dstr=(o=0)=>{const a=new Date();a.setDate(a.getDate()+o);return a.getFullYear()+'-'+String(a.getMonth()+1).padStart(2,'0')+'-'+String(a.getDate()).padStart(2,'0')};
const dayNo=s=>Math.round((Date.parse(s)-Date.parse('2026-12-21'))/864e5)+1;
/* weights */
const IMP={g:[.035274,'oz'],kg:[2.20462,'lb'],t:[1.10231,'tons']};
function fmt(w,u){let k=u;if(S.imp){w*=IMP[u][0];k=IMP[u][1]}return (w<20?Math.round(w*10)/10:Math.round(w)).toLocaleString('en')+'\u00a0'+k}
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
function placeSay(){const b=$('say'),w=b.offsetWidth/2+8;b.style.left=Math.max(w,Math.min(W-w,(V.headX||0)+w*.55))+'px';b.style.top=Math.max(134,(V.headY||0))+'px'}
const pick=a=>a[Math.random()*a.length|0];
const Q=[['Easy!','Is that all?','Pop it on.','I could do this all day.','Light as a feather.'],['Ooh. Bit wobbly.','I felt that one.','Is that… heavy?','My knee just clicked.','Fine. Totally fine.'],['MY KNEE.','No more. Maybe one.','I can see through time.','Please deliver me.','Don’t. Even. Breathe.']];
/* rounds: the same day gives everyone the same objects and limits */
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
function makeRound(seed,i){const q=rnd(hash(seed+'/'+i)),t=T[i],lim=Math.round(t.lo+q()*(t.hi-t.lo));let k;
  do{k=t.items.slice();for(let a=k.length;a-->1;){const b=q()*(a+1)|0;[k[a],k[b]]=[k[b],k[a]]}}while(!k.slice(0,3).some(o=>o.w<lim*.5));
  return{t,lim,deck:k}}
let G=null,tok=0;
const later=(ms,f)=>{const k=tok;setTimeout(()=>k==tok&&f(),ms)};
const ratio=()=>G.sum/G.R.lim,stageOf=x=>x<.45?0:x<.8?1:2;
function setup(){const R=makeRound(G.run.seed,G.run.i);Object.assign(G,{R,deck:R.deck.slice(3),shelf:R.deck.slice(0,3),sum:0,items:[],swapped:0,over:0,known:0,weighing:0})}
function act(a){ // pure rules, also used to restore a run after a reload
  if(a[0]=='w'){G.known=G.shelf[a[1]];return}
  if(a=='s'){G.deck.push(...G.shelf.filter(Boolean));G.shelf=[0,1,2].map(()=>G.deck.shift()||null);G.swapped=1;return}
  const it=G.shelf[a];G.shelf[a]=G.deck.shift()||null;G.items.push(it);G.sum+=it.w;if(G.sum>G.R.lim+1e-9)G.over=1;return it}
function startRun(daily){tok++;wake();
  if(daily){const d=dstr();if(!S.run||S.day!=d){S.day=d;S.run={seed:d,i:0,acts:[],res:[],daily:1};save()}G={run:S.run}}
  else G={run:{seed:'free'+Math.random(),i:0,acts:[],res:[]}};
  if(G.run.res.length>=5)return final();
  round()}
function round(){tok++;setup();const run=G.run;resetScene(run.i);$('logo').hidden=true;$('home').hidden=false;$('sign').hidden=false;$('say').classList.remove('on');
  for(const a of run.acts){if(G.over)break;act(a)}
  V.stack=G.items.map(it=>({it}));V.stage=stageOf(ratio());V.bt=[.06,.42,.74][V.stage];hud();
  if(G.over||run.done){G.busy=1;if(G.over)later(300,bust);else later(300,deliver);return}
  shelf(true);G.busy=0;
  if(!run.acts.length){say(run.i?pick(['Next delivery!','Bring it on.','Bigger? Fine.']):'Tap something. Load me up!',2400);squawk()}}
function hud(){const r=G.run;$('sName').textContent=G.R.t.name+': carry up to';$('sLim').textContent=fmt(G.R.lim,G.R.t.u);
  $('pips').innerHTML=[0,1,2,3,4].map(i=>`<i class="${r.res[i]?r.res[i].c:i==r.i?'n':''}"></i>`).join('')}
function shelf(all){
  ui.innerHTML='<div id="shelf"></div><div class="row"><button class="btn b2" id="swap" >New shelf</button><button class="btn b2" id="wt">Weigh one</button><button class="btn go" id="go">Deliver!</button></div>';
  G.shelf.forEach((it,i)=>{const b=document.createElement('button');b.className='card'+(it?'':' none')+((all||all===i)?' pop':'');if(it){b.innerHTML='<canvas width="236" height="225"></canvas><span></span>';b.lastChild.textContent=it.n;if(it==G.known)b.lastChild.innerHTML+=`<b>${fmt(it.w,G.R.t.u)}</b>`;if(G.weighing)b.classList.add('wm');icon(b.firstChild,it);b.onclick=()=>G.weighing?weigh(i):load(i)}else{b.disabled=true;b.setAttribute('aria-label','Empty')}$('shelf').append(b)});
  $('swap').disabled=!!G.swapped||!G.deck.length;if(G.swapped)$('swap').textContent='Used';$('go').disabled=!G.items.length;
  $('wt').disabled=!!G.known;if(G.known)$('wt').textContent='Used';if(G.weighing)$('wt').textContent='Cancel';
  $('wt').onclick=()=>{if(G.busy||G.known)return;G.weighing=!G.weighing;if(G.weighing)say('Which one shall we weigh?',2200);tone(440,.1);shelf()};
  $('swap').onclick=()=>{if(G.busy||G.swapped)return;G.weighing=0;G.run.acts.push('s');save();act('s');tone(300,.2,'triangle',.2,700);shelf(true)};
  $('go').onclick=()=>{if(G.busy||!G.items.length)return;G.busy=1;G.run.done=1;save();deliver()}}
function weigh(i){if(G.busy||G.known)return;G.weighing=0;G.run.acts.push('w'+i);save();act('w'+i);tone(660,.1);setTimeout(()=>tone(990,.2),90);say(`${G.known.n}: ${fmt(G.known.w,G.R.t.u)}`,2600);shelf(i)}
function load(i){if(G.busy)return;G.busy=1;panel.classList.add('lock');const before=ratio(),run=G.run;run.acts.push(i);save();
  const it=act(i),now=ratio(),risky=before>.62||now>.8;tone(520,.09,'sine',.25,820);
  V.fall={it,y:-(V.z?gy/V.z:700)-60,v:0,r:Math.min(1,it.w/G.R.lim),cb(){
    const p=Math.min(1,it.w/G.R.lim);tone(190-p*120,.22+p*.3,'sine',.7,50);noise(.12+p*.3,.25+p*.4,400+p*500);if(navigator.vibrate)try{navigator.vibrate(12+p*40)}catch(x){}
    // the held breath: safe and doomed loads look the same until it ends
    V.tense=risky?1:.3;V.stage=Math.max(stageOf(before),risky?2:0);V.bt=risky?.86:.3;if(risky){tone(110,1.3,'sawtooth',.05,170);say('…',1300)}
    later(risky?1350:420,()=>{V.tense=0;if(G.over)return bust();V.stage=stageOf(now);V.bt=[.06,.42,.74][V.stage];
      if(risky){tone(392,.12);setTimeout(()=>tone(587,.2),90)}else tone(500,.08,'sine',.2);if(Math.random()<.35)squawk();
      say(pick(Q[V.stage]));panel.classList.remove('lock');shelf(i);G.busy=0})}}}
function finish(o){const r=G.run;if(!r.res[r.i])r.res[r.i]=o;save();hud()}
function bust(){panel.classList.remove('lock');crash();V.stage=2;V.bt=.5;noise(.7,1,1400);tone(300,.8,'sawtooth',.16,40);setTimeout(squawk,260);if(navigator.vibrate)try{navigator.vibrate([60,40,120])}catch(x){}
  const it=G.items.at(-1),was=G.sum-it.w,u=G.R.t.u,prev=Math.floor(was/G.R.lim*100);finish({p:0,pts:0,c:'r',k:it.n});
  later(1100,()=>{say(pick(['Tell my mum.','I warned you.','Ow. Everything.','I live here now.']),2600);
  ui.innerHTML=`<div class="sc"><span class="big">Splat!</span><b>0 points</b></div><div class="bar"><i class="bad" style="width:100%"></i></div><p>Over by <b>${fmt(G.sum-G.R.lim,u)}</b>. The last straw: <b>${it.n}</b>, ${fmt(it.w,u)}.</p><p>${was?`You were sitting on ${prev}% before that.`:'That one was never going to work.'}</p>${fact(it)}`;next()})}
const fact=it=>it&&it.x?`<p class="fact">${it.x}</p>`:'';
function next(){const l=G.run.i>=4,b=document.createElement('div');b.className='row';b.innerHTML=`<button class="btn" id="nx">${l?'See my score':'Next delivery'}</button>`;ui.append(b);
  $('nx').onclick=()=>{const r=G.run;tok++;tone(500,.1,'sine',.25,900);r.acts=[];r.done=0;r.i++;save();r.i>4?final():round()}}
function deliver(){panel.classList.remove('lock');V.stage=Math.min(V.stage,1);V.bt=.2;const R=G.R,u=R.t.u,pct=Math.floor(ratio()*100+1e-9);
  ui.innerHTML='<div class="sc"><span class="big" id="pc">0%</span><b id="pt">Weighing…</b></div><div class="bar"><i id="fi"></i></div><p id="ln">&nbsp;</p>';
  let run=0;const step=Math.max(230,Math.min(480,2400/G.items.length));
  G.items.forEach((it,i)=>later(250+i*step,()=>{run+=it.w;const o=V.stack[i];o.tag=fmt(it.w,u);o.sq=.25;const p=run/R.lim;$('fi').style.cssText=`width:${p*100}%;transition:width .2s`;$('pc').textContent=Math.floor(p*100+1e-9)+'%';$('ln').textContent=`${it.n}: ${fmt(it.w,u)}`;tone(300*2**(p*1.3),.16,'triangle',.35)}));
  later(550+G.items.length*step,()=>{
    const bonus=pct>=97?50:pct>=90?25:0,pts=pct+bonus,left=R.lim-G.sum;
    finish({p:pct,pts,c:pct>=80?'g':'y',k:G.items.slice().sort((a,b)=>b.w-a.w)[0].n});
    V.happy=1;V.stage=0;V.bt=0;V.bv=-3;
    const v=pct>=97?'Feather-perfect!':pct>=90?'Brilliant balance':pct>=80?'Solid delivery':pct>=60?'Bit cautious':'She barely noticed';
    [0,4,7,12].slice(0,pct>=90?4:pct>=70?3:2).forEach((n,i)=>setTimeout(()=>tone(392*2**(n/12),.25,'triangle',.35),i*95));if(pct>=80)confetti(pct>=90?90:35);
    const fit=G.shelf.filter(o=>o&&o.w<=left+1e-9).sort((a,b)=>b.w-a.w)[0],shy=G.shelf.filter(Boolean).sort((a,b)=>a.w-b.w)[0];
    const reg=fit&&Math.floor((G.sum+fit.w)/R.lim*100)>pct?`<b>${fit.n}</b> (${fmt(fit.w,u)}) would still have fit: ${Math.floor((G.sum+fit.w)/R.lim*100+1e-9)}%.`:shy?`Good call. Even <b>${shy.n}</b> (${fmt(shy.w,u)}) would have flattened her.`:'You used up everything!';
    $('pt').innerHTML=`${v}<br>${pts} points`;$('ln').innerHTML=`${fmt(left,u)} to spare${bonus?`, +${bonus} bonus`:''}. ${reg}`;
    const f=G.items.find(o=>o.x);if(f)$('ln').insertAdjacentHTML('afterend',fact(f));say(pick(pct>=80?['Nailed it!','I’m a legend.','Signed, sealed!']:['I had more in me.','Is that it?','Delivered. Yawn.']),2200);next()})}
const RANK=[[620,'Legendary Lifter'],[520,'Balance Genius'],[420,'Load Master'],[320,'Careful Courier'],[180,'Trainee Packer'],[0,'Flamingo Flattener']];
function final(){tok++;const r=G.run,tot=r.res.reduce((a,o)=>a+o.pts,0),rk=RANK.find(a=>tot>=a[0])[1];let nb=0;
  if(!r.counted){r.counted=1;if(r.daily){S.streak=S.last==dstr(-1)?S.streak+1:S.last==r.seed?S.streak:1;S.last=r.seed}if(tot>S.best){nb=S.best>0;S.best=tot}save()}
  resetScene(tot>=420?0:2);V.happy=1;V.stack=[1,2,3,4].map(i=>({it:T[i].items.find(o=>o.n==(r.res[i]||{}).k)||T[0].items[3]}));V.bt=.1;if(tot>=320)confetti(110);
  $('sign').hidden=true;$('logo').hidden=true;$('home').hidden=false;$('say').classList.remove('on');[0,4,7,12,16].forEach((n,i)=>setTimeout(()=>tone(330*2**(n/12),.3,'triangle',.3),i*110));
  ui.innerHTML=`<div class="sc"><span class="big">${tot}<span style="font-size:19px"> / 750</span></span><b>${rk}${nb?'<br>New best!':''}</b></div>
  ${r.res.map((o,i)=>`<div class="rs"><span>${T[i].name}</span><div class="bar"><i class="${o.c=='r'?'bad':''}" style="width:${o.c=='r'?100:o.p}%"></i></div><em>${o.c=='r'?'Splat':o.p+'%'}</em></div>`).join('')}
  <div class="row"><button class="btn b2" id="again">${r.daily?'Free play':'Play again'}</button><button class="btn" id="share">Share</button></div>
  <p class="meta">${r.daily?`Streak: ${S.streak} · Best: ${S.best} · New deliveries at midnight`:`Best: ${S.best}`}</p>`;
  $('again').onclick=()=>startRun(0);
  $('share').onclick=async()=>{const s=`Cargo Margo ${r.daily?'#'+dayNo(r.seed):'(free play)'}\n${tot}/750 · ${rk}\n${r.res.map(o=>o.c=='r'?'💥':o.p>=97?'🪶':o.p>=80?'🟩':'🟨').join('')}\n${r.res.some(o=>o.c=='r')?'Flattened by: '+r.res.filter(o=>o.c=='r').map(o=>o.k).join(', '):'Not one splat. 🦩'}`;
    try{if(navigator.share){await navigator.share({text:s});return}}catch(x){if(x.name=='AbortError')return}
    try{await navigator.clipboard.writeText(s);$('share').textContent='Copied!'}catch(x){if(!$('tx')){const a=document.createElement('textarea');a.id='tx';a.readOnly=true;a.setAttribute('aria-label','Your score to copy');a.value=s;ui.append(a);a.focus();a.select()}}}}
function menu(){tok++;G=null;resetScene(0);V.logo=1;V.stack=[T[1].items[6],T[2].items[1],T[4].items[1],T[0].items[3]].map(it=>({it}));V.stage=1;V.bt=.3;panel.classList.remove('lock');
  $('logo').hidden=false;$('sign').hidden=true;$('home').hidden=true;$('say').classList.remove('on');
  const d=dstr(),on=S.day==d&&S.run,done=on&&S.run.res.length>=5;
  ui.innerHTML=`<ul class="how"><li>Stack things on Margo. Weights are real, but secret.</li><li>Weigh one per round. Get close, then deliver.</li><li>Shaking means she’s past 80%. One too many: splat!</li></ul>
  <button class="btn" id="pl">${done?'See today’s score':on&&(S.run.i||S.run.acts.length)?'Carry on today’s run':'Today’s deliveries'}</button>
  <div class="row"><button class="btn b2" id="fr">Free play</button><button class="btn b2" id="un">Units: ${S.imp?'lb':'kg'}</button></div>
  <p class="meta">Daily #${dayNo(d)}${S.best?` · Best: ${S.best}`:''}${S.streak?` · Streak: ${S.last==d||S.last==dstr(-1)?S.streak:0}`:''}</p>`;
  $('pl').onclick=()=>startRun(1);$('fr').onclick=()=>startRun(0);$('un').onclick=()=>{S.imp=S.imp?0:1;save();menu();$('un').focus()}}
$('home').onclick=menu;
addEventListener('resize',size);size();menu();requestAnimationFrame(frame);
