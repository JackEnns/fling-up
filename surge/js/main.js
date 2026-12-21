// Save data, controls, HUD, menus and the main loop.
import { EL, ICON, FIGHTERS, ORDER, FUSE, fuseKey, fuseName, DRIPS, GEAR, LVCOST, LVSTEP, PAY } from './data.js';
import { Game, perks } from './game.js';
import { View } from './view.js';
import * as S from './audio.js';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], KEY='surge.v1';
const ico=(el,c)=>`<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="${ICON[el]}" fill="${c||'currentColor'}"/></svg>`;
const COIN='<svg viewBox="0 0 24 24" class="coin" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#ffc53d" stroke="#1d1426" stroke-width="2.4"/><path d="M13.6 5.6 7.6 13h3.6l-1 5.6 6-7.6h-3.6z" fill="#1d1426"/></svg>';
const save=Object.assign({v:1,coins:150,cur:'cinder',own:{cinder:1,rip:1,jolt:1},lv:{},drip:{},drips:{},gear:{},gears:{},games:0,wins:0,kos:0,best:0,skill:.12,set:{music:true,sfx:true,vib:true}},(()=>{ try{ return JSON.parse(localStorage.getItem(KEY))||{} }catch(e){ return {} } })());
const keep=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(save)) }catch(e){} };
S.vol.music=save.set.music; S.vol.sfx=save.set.sfx;
const cv=$('#gl'), hud=$('#hud'), hx=hud.getContext('2d'); let view, G=null, scr='menu', cur=save.cur, tab='drip', res=null, tryDrip=null, DPR=1, paused=false;
const P2={}; for(const k in ICON) P2[k]=new Path2D(ICON[k]);
const lvOf=id=>save.lv[id]||1;

/* ---------- menus ---------- */
function setEl(){ const e=EL[FIGHTERS[cur].el], r=document.documentElement.style; r.setProperty('--el',e.c); r.setProperty('--el2',e.c2); r.setProperty('--eld',e.dark); }
function hero(){ view.hero(cur,tryDrip??save.drip[cur]??0,save.gear); setEl(); }
function menu(){
  const d=FIGHTERS[cur], own=save.own[cur]; $$('.coins b').forEach(b=>b.textContent=save.coins.toLocaleString());
  $('#name').textContent=d.name; $('#tag').textContent=d.tag; $('#elm').innerHTML=ico(d.el)+EL[d.el].name+` <i>Level ${lvOf(cur)}</i>`;
  $('#bars').innerHTML=['Health','Power','Speed'].map((n,i)=>`<div><span>${n}</span><em style="--v:${d.bars[i]*20}%"></em></div>`).join('');
  $('#moves').innerHTML=[['Tap',d.light],['Hold',d.heavy],['Surge',d.surge]].map(([a,b])=>`<div><span>${a}</span>${b}</div>`).join('');
  $('#desc').textContent=d.desc;
  $('#roster').innerHTML=ORDER.map(id=>{ const f=FIGHTERS[id],e=EL[f.el]; return `<button data-f="${id}" class="${id===cur?'on':''} ${save.own[id]?'':'lock'}" style="--c:${e.c};--cd:${e.dark}" aria-label="${f.name}, ${e.name}${save.own[id]?'':', locked'}"><img src="${pics[id]}" alt=""><u>${save.own[id]?ico(f.el,'#1d1426'):COIN}</u></button>`; }).join('');
  const p=$('#play'); p.innerHTML=own?'Fight':`Unlock ${COIN}${d.price}`; p.classList.toggle('poor',!own&&save.coins<d.price);
}
function show(s){ scr=s; document.body.dataset.s=s; for(const id of ['menu','shop','result','how','set','pause']) $('#'+id).hidden=!(id===s||(s==='shop'||s==='how'||s==='set')&&id==='menu'&&false); }
function toast(t){ const e=$('#toast'); e.textContent=t; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
function buy(cost,fn){ if(save.coins<cost){ S.sfx('no'); toast(`You need ${cost-save.coins} more coins. Play a match to earn some.`); return false; } save.coins-=cost; fn(); keep(); S.sfx('buy'); return true; }
function shop(){
  const d=FIGHTERS[cur], own=save.drips[cur]||{0:1}; $$('.coins b').forEach(b=>b.textContent=save.coins.toLocaleString()); $$('#tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===tab));
  const price=n=>`${COIN}${n}`; let h='';
  if(tab==='drip') h=`<p class="note">Outfits for ${d.name}. Looks only, no extra power.</p>`+DRIPS[cur].map((o,i)=>{ const c={...o.c}, sw=i?[c.coat,c.trim,c.hair1||c.hat||c.scarf||c.pants]:[EL[d.el].c,EL[d.el].c2,EL[d.el].dark], has=own[i]||!i, on=(save.drip[cur]||0)===i; return `<button class="item ${on?'on':''}" data-d="${i}"><span class="sw">${sw.map(q=>`<i style="background:${q}"></i>`).join('')}</span><b>${o.n}</b><em>${on?'Wearing':has?'Wear':tryDrip===i?'Buy '+price(o.p):price(o.p)}</em></button>`; }).join('');
  if(tab==='gear') h=`<p class="note">One pair of kicks and one chain. Works on every fighter.</p>`+Object.entries(GEAR).map(([k,o])=>{ const has=save.gears[k], on=save.gear[o.slot]===k; return `<button class="item ${on?'on':''}" data-g="${k}"><span class="gi" style="background:${o.c}"><svg viewBox="0 0 24 24">${o.slot==='kicks'?'<path d="M3 7h5l5 5 7 2c1.500 .5 2 2 2 4H3z" fill="#fff6e8" stroke="#1d1426" stroke-width="1.800" stroke-linejoin="round"/><path d="M3 18h19v2H3z" fill="#1d1426"/>':'<path d="M4 3c0 9 4 11 8 11s8-2 8-11" fill="none" stroke="#1d1426" stroke-width="2.400" stroke-linecap="round"/><path d="m12 12 4 5-4 5-4-5z" fill="#fff6e8" stroke="#1d1426" stroke-width="1.800"/>'}</svg></span><b>${o.n}<small>${o.d}</small></b><em>${on?'On':has?'Put on':price(o.p)}</em></button>`; }).join('');
  if(tab==='lv'){ const l=lvOf(cur), c=LVCOST[l-1]; h=`<p class="note">Each level gives ${d.name} ${LVSTEP*100}% more health and damage. Level 5 is the top.</p><div class="lv">${[1,2,3,4,5].map(i=>`<i class="${i<=l?'f':''}">${i}</i>`).join('')}</div><button class="big" data-lv="1" ${c&&save.own[cur]?'':'disabled'}>${!save.own[cur]?`Unlock ${d.name} first`:c?`Go to level ${l+1} ${price(c)}`:'Top level reached'}</button>`; }
  h+=`<p class="fair"><b>Fair fights</b> Levels and gear add up to a small edge, and every match gives your rivals the same level and as much gear as you.</p>`; $('#items').innerHTML=h;
}
function lay(){ // where the fighter stands on screen for each menu
  const port=innerWidth/innerHeight<.85; if(scr==='shop') return port?{y:-.24}:{x:-.24}; if(scr==='result') return port?{y:-.1}:{x:-.2}; if(scr==='menu') return port?{x:.09,y:-.1}:{x:-.02,y:-.03}; return {}; }

/* ---------- match ---------- */
let tips=null, last=0, acc=0, countN=9;
function fight(){
  S.start(); if(!save.own[cur]) return; tryDrip=null; view.vib=save.set.vib; G=new Game({me:{id:cur,drip:save.drip[cur]||0,gear:save.gear,lv:lvOf(cur)},skill:save.skill,ev:(k,...a)=>view.event(k,...a)}); view.begin(G); show('fight'); countN=9; S.setMode('fight'); res=null; tips=save.games<2?{i:0,t:0}:null; stick.id=atk.id=null; atk.on=false; big('',0); }
function hooks(){
  view.onSurge=f=>{ const e=$('#banner'); $('#banner b').textContent=FIGHTERS[f.id].surge; $('#banner img').src=pics[f.id]; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); };
  view.onSteal=el=>{ big(`${EL[el].name} stolen`,1.6,EL[el].c,fuseKey(G.me.el,el) in FUSE?`Charged attack is now ${fuseName(G.me.el,el)}`:`Charged attack hits even harder`); if(tips) tips.i=Math.max(tips.i,4); };
  view.onShrink=()=>big('Blackout closing in',1.5,'#d98cff','Stay in the light'); view.onOver=w=>{ if(w===G.me) finish(1,1900); }; }
let bigT=null; function big(t,d,c='#fff6e8',sub=''){ bigT=d?{t,d,c,sub,a:0}:null; }
function finish(place,delay){ if(res) return; const me=G.me, win=place===1, coins=PAY[place-1]+me.kos*10+(win&&!save.first?50:0); res={place,kos:me.kos,dealt:Math.round(me.dealt),coins}; if(win) save.first=1; save.games++; save.kos+=me.kos; if(win) save.wins++; if(!save.best||place<save.best) save.best=place; save.coins+=coins;
  // rivals get sharper when you win and ease off when you go out early
  save.skill=Math.max(.05,Math.min(1,save.skill+(win?.07:place<=3?.025:place>=6?-.05:-.01))); keep(); const my=G; setTimeout(()=>{ if(G!==my) return; result(); },delay); S.setMode(win?'menu':'menu'); S.sfx(win?'win':'lose'); }
function result(){ const r=res; view.end(); G=null; hero(); show('result'); const w=r.place===1; $('#rt').textContent=w?'Last one standing':r.place<=3?'So close':'Knocked out'; $('#rp').innerHTML=`${r.place}<sup>${['st','nd','rd'][r.place-1]||'th'}</sup>`; $('#rs').innerHTML=`<div><b>${r.kos}</b>KOs</div><div><b>${r.dealt.toLocaleString()}</b>Damage</div><div><b>+${r.coins}</b>Coins</div>`; const next=ORDER.find(i=>!save.own[i]); $('#rn').textContent=next?save.coins>=FIGHTERS[next].price?`You can unlock ${FIGHTERS[next].name} now.`:`${FIGHTERS[next].price-save.coins} more coins to unlock ${FIGHTERS[next].name}.`:''; }
function home(){ $('#banner').classList.remove('go'); if(G){ view.end(); G=null; } paused=false; tryDrip=null; hero(); menu(); show('menu'); S.setMode('menu'); }

/* ---------- controls ---------- */
const stick={id:null,x:0,y:0,dx:0,dy:0}, atk={id:null,on:false,man:false,x:0,y:0,dx:0,dy:0}, keys={}, mouse={x:0,y:0}; let touch=matchMedia('(pointer:coarse)').matches;
function pads(){ const w=innerWidth,h=innerHeight, s=Math.min(1.1,Math.max(.86,Math.min(w,h)/400)), b=Math.max(18,safe.b+10); return { s, atk:[w-88*s-safe.r,h-104*s-b,52*s], surge:[w-170*s-safe.r,h-46*s-b,35*s], dash:[w-46*s-safe.r,h-206*s-b,31*s], mv:[84*s+safe.l,h-104*s-b,50*s] }; }
const safe={l:0,r:0,t:0,b:0}; function readSafe(){ const c=getComputedStyle($('#safe')); safe.t=parseFloat(c.paddingTop)||0; safe.b=parseFloat(c.paddingBottom)||0; safe.l=parseFloat(c.paddingLeft)||0; safe.r=parseFloat(c.paddingRight)||0; }
const inC=(e,c,k=1.2)=>Math.hypot(e.clientX-c[0],e.clientY-c[1])<c[2]*k;
hud.addEventListener('pointerdown',e=>{ if(!G||scr!=='fight') return; e.preventDefault(); S.start(); try{ hud.setPointerCapture(e.pointerId) }catch(_){}
  if(e.pointerType==='mouse'){ touch=false; if(e.button===0){ atk.id=e.pointerId; atk.on=atk.man=true; atk.mouse=true; } if(e.button===2) G.me.inp.surge=true; return; } touch=true; const p=pads();
  if(inC(e,p.surge)){ if(G.me.surge>=1) aimAuto(9), G.me.inp.surge=true; else S.sfx('no'); return; } if(inC(e,p.dash)){ G.me.inp.dash=true; return; }
  if(e.clientX<innerWidth*.5){ if(stick.id==null) Object.assign(stick,{id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0}); }
  else if(atk.id==null&&e.clientY>innerHeight*.3) Object.assign(atk,{id:e.pointerId,on:true,man:false,mouse:false,was:false,x:e.clientX,y:e.clientY,dx:0,dy:0}); });
hud.addEventListener('pointermove',e=>{ mouse.x=e.clientX; mouse.y=e.clientY; if(e.pointerId===stick.id){ let dx=e.clientX-stick.x, dy=e.clientY-stick.y; const l=Math.hypot(dx,dy), m=46; if(l>m){ stick.x+=dx*(1-m/l); stick.y+=dy*(1-m/l); dx*=m/l; dy*=m/l; } stick.dx=dx/m; stick.dy=dy/m; }
  if(e.pointerId===atk.id&&!atk.mouse){ atk.dx=e.clientX-atk.x; atk.dy=e.clientY-atk.y; const l=Math.hypot(atk.dx,atk.dy); atk.man=l>17; if(atk.man) atk.was=true; } });
const up=e=>{ if(e.pointerId===stick.id){ stick.id=null; stick.dx=stick.dy=0; } if(e.pointerId===atk.id){ const cancel=atk.was&&!atk.man||e.type==='pointercancel'; if(G&&atk.on&&!cancel){ G.me.inp.fire=true; } atk.id=null; atk.on=false; atk.was=false; } }; hud.addEventListener('pointerup',up); hud.addEventListener('pointercancel',up); hud.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{ if(e.repeat) return; keys[e.code]=1; if(scr==='fight'&&G){ if(e.code==='Space'){ G.me.inp.dash=true; e.preventDefault(); } if(e.code==='KeyE'||e.code==='KeyQ') G.me.inp.surge=true; if(e.code==='Escape'||e.code==='KeyP') pause(!paused); } }); addEventListener('keyup',e=>keys[e.code]=0);
function aimAuto(R0){ const m=G.me, rg=R0||m.d.range*1.3; let b=null,bd=1e9; for(const f of G.f){ if(!f.alive||f===m) continue; const d=Math.hypot(f.x-m.x,f.z-m.z); if(d>rg) continue; const q=d+(G.map.see(m.x,m.z,f.x,f.z,.15)?0:6); if(q<bd){bd=q;b=f;} } if(b){ const v={fire:15,water:16,volt:27,earth:13.5,ice:19,wind:14}[m.el], t=Math.hypot(b.x-m.x,b.z-m.z)/v*.75; m.inp.aim=Math.atan2(b.x+b.vx*t-m.x,b.z+b.vz*t-m.z); return; }
  const c=G.map.props.filter(p=>p.on&&Math.hypot(p.x-m.x,p.z-m.z)<m.d.range).sort((p,q)=>Math.hypot(p.x-m.x,p.z-m.z)-Math.hypot(q.x-m.x,q.z-m.z))[0]; m.inp.aim=c?Math.atan2(c.x-m.x,c.z-m.z):Math.hypot(m.vx,m.vz)>.5?Math.atan2(m.vx,m.vz):m.face; }
function input(){ const I=G.me.inp; let x=stick.dx,z=stick.dy; if(keys.KeyA||keys.ArrowLeft)x-=1; if(keys.KeyD||keys.ArrowRight)x+=1; if(keys.KeyW||keys.ArrowUp)z-=1; if(keys.KeyS||keys.ArrowDown)z+=1; const l=Math.hypot(x,z); I.mx=l<.12?0:x; I.mz=l<.12?0:z; I.hold=atk.on;
  if(atk.on){ if(atk.mouse){ const [gx,gz]=view.ground(mouse.x,mouse.y); I.aim=Math.atan2(gx-G.me.x,gz-G.me.z); } else if(atk.man) I.aim=Math.atan2(atk.dx,atk.dy); else if(!atk.was) aimAuto(); } else if(!touch&&I.surge){ const [gx,gz]=view.ground(mouse.x,mouse.y); I.aim=Math.atan2(gx-G.me.x,gz-G.me.z); } }

/* ---------- HUD ---------- */
const INK='#1d1426'; const F=(s,b)=>`${b?'':'700 '}${s}px ${b?'Bungee':'"Barlow Condensed"'}, sans-serif`;
function txt(t,x,y,c,font,w=4,al='center'){ hx.font=font; hx.textAlign=al; hx.textBaseline='middle'; hx.lineJoin='round'; hx.strokeStyle=INK; hx.lineWidth=w; if(w) hx.strokeText(t,x,y); hx.fillStyle=c; hx.fillText(t,x,y); }
function icon(k,x,y,s,c,st){ hx.save(); hx.translate(x-s/2,y-s/2); hx.scale(s/24,s/24); if(st){ hx.strokeStyle=INK; hx.lineWidth=st; hx.lineJoin='round'; hx.stroke(P2[k]); } hx.fillStyle=c; hx.fill(P2[k]); hx.restore(); }
const pill=(x,y,w,h,c)=>{ hx.fillStyle=c; hx.beginPath(); hx.roundRect(x,y,w,h,Math.min(h/2,99)); hx.fill(); };
function drawHud(dt){
  const w=innerWidth,h=innerHeight, me=G.me, t=performance.now()/1000; hx.setTransform(DPR,0,0,DPR,0,0); hx.clearRect(0,0,w,h);
  // health bars
  for(const f of G.f){ if(!f.alive) continue; const [x,y]=view.screen(f.x,2.25*f.d.big+(f.surging>0?.7:0),f.z); if(x<-60||x>w+60||y<-30||y>h+30) continue; const mine=f===me, bw=mine?64:52, hp=f.hp/f.max; f.hs=f.hs==null?hp:f.hs>hp?Math.max(hp,f.hs-dt*.7):hp;
    txt(mine?'You':f.name,x,y-13,mine?'#fff6e8':'#ffd3dc',F(13),3.5); pill(x-bw/2-2,y-5,bw+4,11,INK); if(f.hs>.01) pill(x-bw/2,y-3,bw*Math.max(.07,f.hs),7,'#fff6e8'); if(hp>0) pill(x-bw/2,y-3,bw*Math.max(.07,hp),7,mine?'#7be36a':'#ff4d6d');
    hx.fillStyle=INK; hx.beginPath(); hx.arc(x-bw/2-5,y,9.5,0,7); hx.fill(); icon(f.el,x-bw/2-5,y,12,EL[f.el].c); if(f.stolen){ hx.fillStyle=INK; hx.beginPath(); hx.arc(x+bw/2+5,y,9.5,0,7); hx.fill(); icon(f.stolen,x+bw/2+5,y,12,EL[f.stolen].c); }
    if(f.stun>0) for(let i=0;i<3;i++){ const a=t*5+i*2.1; txt('★',x+Math.cos(a)*20,y+16+Math.sin(a)*6,'#ffd90f',F(15),3); } }
  // arrows to nearby rivals off screen
  if(me.alive) for(const f of G.f){ if(!f.alive||f===me) continue; const d=Math.hypot(f.x-me.x,f.z-me.z); if(d>17) continue; const [x,y]=view.screen(f.x,1,f.z); if(x>0&&x<w&&y>0&&y<h) continue; const a=Math.atan2(y-h/2,x-w/2), ex=Math.max(20,Math.min(w-20,x)), ey=Math.max(70,Math.min(h-20,y)); hx.save(); hx.translate(ex,ey); hx.rotate(a); hx.fillStyle=EL[f.el].c; hx.strokeStyle=INK; hx.lineWidth=3; hx.beginPath(); hx.moveTo(12,0); hx.lineTo(-7,-9); hx.lineTo(-3,0); hx.lineTo(-7,9); hx.closePath(); hx.stroke(); hx.fill(); hx.restore(); }
  for(const o of view.dmg){ const [x,y]=view.screen(o.f.alive?o.f.x:o.x,2.2,o.f.alive?o.f.z:o.z), k=o.t/.85, s=(o.mine?20:16)*(1+.55*Math.max(0,1-o.t*9))*(o.v>220?1.35:1); hx.globalAlpha=k>.6?1-(k-.6)/.4:1; txt(Math.round(o.v),x+(o.mine?16:-16),y-26-k*26,o.me?'#ff6a7f':o.mine?o.c:'#e8d3dd',F(s,1),5); hx.globalAlpha=1; }
  for(const o of view.pops){ const [x,y]=view.screen(o.x,1.2,o.z), L=o.big?1.25:.8, k=o.t/L, s=(o.big?29:15)*(o.t<.1?.5+o.t*7:1.2-Math.min(.2,(o.t-.1)*1.5)); hx.globalAlpha=k>.7?1-(k-.7)/.3:1; hx.save(); hx.translate(Math.max(90,Math.min(w-90,x)),y-46-k*22); hx.rotate(o.big?-.06:0); txt(o.txt,0,0,o.c,F(s,1),o.big?8:5); hx.restore(); hx.globalAlpha=1; }
  // top bar
  const T=safe.t+12, n=G.alive().length; hx.fillStyle=INK; pill(w/2-52,T,104,34,INK); txt(n,w/2-24,T+18,'#ffd90f',F(20,1),0); txt('left',w/2+14,T+18,'#fff6e8',F(17),0); if(me.kos){ pill(w/2-34,T+39,68,24,'#ff4d6d'); txt(`${me.kos} KO${me.kos>1?'s':''}`,w/2,T+52,'#fff6e8',F(15),0); }
  hx.fillStyle=INK; hx.beginPath(); hx.arc(28+safe.l,T+17,17,0,7); hx.fill(); hx.fillStyle='#fff6e8'; hx.fillRect(22+safe.l,T+10,4,14); hx.fillRect(30+safe.l,T+10,4,14);
  view.feed.forEach((f,i)=>{ const y=T+17+i*25, a=Math.min(1,(4.5-f.t)*2); hx.globalAlpha=a; const A=f.a?(f.a===me?'You':f.a.name):'Blackout', B=f.b===me?'You':f.b.name; hx.font=F(14); const wb=hx.measureText(B).width, wa=hx.measureText(A).width, X=w-10-safe.r; pill(X-wa-wb-46,y-11,wa+wb+46,22,'rgba(29,20,38,.82)'); txt(B,X-10,y+1,'#ff9fb0',F(14),0,'right'); icon(f.a?f.a.el:'volt',X-10-wb-13,y,14,f.a?EL[f.a.el].c:'#d98cff'); txt(A,X-10-wb-26,y+1,f.a===me?'#ffd90f':'#fff6e8',F(14),0,'right'); hx.globalAlpha=1; });
  // controls
  if(me.alive&&!G.over){ const p=pads(), e=EL[me.el], q=me.stolen?EL[me.stolen]:null;
    if(touch){ const mx=stick.id!=null?stick.x:p.mv[0], my=stick.id!=null?stick.y:p.mv[1]; hx.globalAlpha=stick.id!=null?.75:.4; hx.lineWidth=4; hx.strokeStyle='#fff6e8'; hx.fillStyle='rgba(29,20,38,.35)'; hx.beginPath(); hx.arc(mx,my,48,0,7); hx.fill(); hx.stroke(); hx.fillStyle='#fff6e8'; hx.beginPath(); hx.arc(mx+stick.dx*46,my+stick.dy*46,23,0,7); hx.fill(); hx.globalAlpha=1; }
    const [ax,ay,ar]=p.atk, kx=atk.on&&!atk.mouse?Math.max(-1,Math.min(1,atk.dx/50))*ar*.5:0, ky=atk.on&&!atk.mouse?Math.max(-1,Math.min(1,atk.dy/50))*ar*.5:0; hx.fillStyle='rgba(29,20,38,.55)'; hx.beginPath(); hx.arc(ax,ay,ar+5,0,7); hx.fill(); if(me.charge>0){ hx.strokeStyle=me.charge>=1?(Math.sin(t*22)>0?'#ffffff':(q||e).c):e.c2; hx.lineWidth=7; hx.beginPath(); hx.arc(ax,ay,ar+1,-1.57,-1.57+6.283*me.charge); hx.stroke(); }
    const btn=(x,y,r,c,c2)=>{ hx.fillStyle=INK; hx.beginPath(); hx.arc(x,y,r+3,0,7); hx.fill(); hx.fillStyle=c; hx.beginPath(); hx.arc(x,y,r,0,7); hx.fill(); if(c2){ hx.fillStyle=c2; hx.beginPath(); hx.arc(x,y,r,-.78,2.36); hx.fill(); } };
    btn(ax+kx,ay+ky,ar*.72,e.c,q&&q.c); if(q){ icon(me.el,ax+kx-ar*.24,ay+ky-ar*.18,ar*.56,'#fff6e8',5); icon(me.stolen,ax+kx+ar*.24,ay+ky+ar*.2,ar*.56,'#fff6e8',5); } else icon(me.el,ax+kx,ay+ky,ar*.8,'#fff6e8',4); if(q) txt(fuseName(me.el,me.stolen),Math.min(w-10-safe.r,ax+ar),ay+ar+15,'#fff6e8',F(15),4,'right');
    const [sx,sy,sr]=p.surge, rd=me.surge>=1, pu=rd?1+.07*Math.sin(t*9):1; hx.fillStyle=INK; hx.beginPath(); hx.arc(sx,sy,sr*pu+4,0,7); hx.fill(); hx.save(); hx.beginPath(); hx.arc(sx,sy,sr*pu,0,7); hx.clip(); hx.fillStyle='#4a3a5c'; hx.fillRect(sx-50,sy-50,100,100); hx.fillStyle=rd?'#ffd90f':e.c; const fy=sy+sr-2*sr*me.surge; hx.beginPath(); hx.moveTo(sx-50,sy+60); for(let i=-50;i<=50;i+=10) hx.lineTo(sx+i,fy+(rd?-9:Math.sin(i*.12+t*5)*2.5)); hx.lineTo(sx+50,sy+60); hx.fill(); hx.restore(); txt('SURGE',sx,sy+1,rd?INK:'#fff6e8',F(sr*.42,1),rd?0:3); if(rd){ hx.strokeStyle='#fff6e8'; hx.lineWidth=3; hx.beginPath(); hx.arc(sx,sy,sr*(1.12+(t*1.4%1)*.35),0,7); hx.globalAlpha=1-(t*1.4%1); hx.stroke(); hx.globalAlpha=1; }
    const [dx,dy,dr]=p.dash, dk=Math.max(0,me.dashCd/(2.6*(1-me.p.dash))); btn(dx,dy,dr,dk>0?'#5a4a6c':'#fff6e8'); if(dk>0){ hx.fillStyle='#fff6e8'; hx.beginPath(); hx.moveTo(dx,dy); hx.arc(dx,dy,dr,-1.57,-1.57+6.283*(1-dk)); hx.fill(); } hx.strokeStyle=INK; hx.lineWidth=4.5; hx.lineCap='round'; hx.lineJoin='round'; hx.beginPath(); for(const o of [-7,4]){ hx.moveTo(dx+o-3,dy-8); hx.lineTo(dx+o+5,dy); hx.lineTo(dx+o-3,dy+8); } hx.stroke();
    if(!touch){ txt('E',sx,sy+sr+14,'#fff6e8',F(15),4); txt('Space',dx,dy+dr+13,'#fff6e8',F(15),4); } }
  if(view.hurtT>0||me.alive&&me.hp/me.max<.28){ const a=Math.max(view.hurtT*.5,me.alive&&me.hp/me.max<.28?.25+.12*Math.sin(t*7):0), g=hx.createRadialGradient(w/2,h/2,Math.min(w,h)*.42,w/2,h/2,Math.max(w,h)*.68); g.addColorStop(0,'rgba(255,40,80,0)'); g.addColorStop(1,`rgba(255,40,80,${a})`); hx.fillStyle=g; hx.fillRect(0,0,w,h); }
  const cd=Math.ceil(-G.t); if(G.t<0){ const k=1-(-G.t-Math.floor(-G.t)); txt(cd,w/2,h*.32,'#ffd90f',F(100*(1.35-.35*Math.min(1,k*5)),1),16); if(cd!==countN){ countN=cd; S.sfx('count'); } } else if(countN!==0){ countN=0; S.sfx('go'); big('Fight!',.9,'#ffd90f'); }
  if(bigT){ bigT.a+=dt; const k=bigT.a/bigT.d; if(k>=1) bigT=null; else { const s=Math.min(34,w*.082)*(bigT.a<.12?.6+bigT.a*4:1.08-Math.min(.08,(bigT.a-.12))); hx.globalAlpha=k>.8?(1-k)/.2:1; txt(bigT.t,w/2,h*.25,bigT.c,F(s,1),9); if(bigT.sub) txt(bigT.sub,w/2,h*.25+s*.95,'#fff6e8',F(19),5); hx.globalAlpha=1; } }
  if(tips&&G.t>0&&me.alive){ const L=touch?['Drag on the left side to move','Tap the right side to attack','Hold the right side to charge up, then let go','Knock someone out to steal their element','Tap SURGE when it glows','']:['Move with W A S D','Click to attack','Hold the mouse to charge up, then let go','Knock someone out to steal their element','Press E when your surge is full','']; tips.t+=dt; const i=tips.i, done=[()=>Math.hypot(me.inp.mx,me.inp.mz)>.3&&tips.t>1.6,()=>me.seq>0&&tips.t>1.4,()=>me.cd>.5&&tips.t>1,()=>me.stolen||tips.t>9,()=>me.surging>0||tips.t>14][i]; if(done&&done()){ tips.i++; tips.t=0; } if(L[i]){ hx.font=F(19); const q=hx.measureText(L[i]).width+32, y=h*.7-(touch?60:0); pill(w/2-q/2,y-19,q,38,'#fff6e8'); txt(L[i],w/2,y+1,INK,F(19),0); } }
}
function pause(p){ if(scr!=='fight'&&scr!=='pause') return; paused=p; show(p?'pause':'fight'); }

/* ---------- loop ---------- */
let slowN=0, fN=0;
function loop(now){ requestAnimationFrame(loop); const raw=Math.min(.1,(now-last)/1000||.016); last=now; const real=Math.min(.05,raw); if(document.hidden) return;
  if(G){ if(paused) return; if(raw>.027&&raw<.09) slowN+=1; if(++fN>150){ if(slowN>90&&view.cap>1){ view.cap-=.34; view.fx.q=Math.max(.5,view.fx.q-.2); view.resize(); } fN=slowN=0; }
    const k=view.scale(real), dt=real*k; if(G.me.alive) input(); const n=Math.max(1,Math.ceil(dt/.0125)); for(let i=0;i<n;i++) G.step(dt/n); if(!G.me.alive&&!res) finish(G.me.place,2100); if(G.ring.r<12) S.setMode('final'); view.frame(dt,real,{on:atk.on,man:atk.man}); drawHud(real); }
  else { hx.setTransform(1,0,0,1,0,0); if(hud.dirty!==0){ hx.clearRect(0,0,hud.width,hud.height); } view.menu(real,{...lay(),dance:scr==='result'&&res&&res.place===1,spin:spin.v}); if(!spin.id) spin.v*=Math.exp(-2*real); } }
const spin={v:0,id:null}; hud.addEventListener('pointerdown',e=>{ if(G) return; S.start(); spin.id=e.pointerId; spin.x=e.clientX; spin.m=0; }); hud.addEventListener('pointermove',e=>{ if(!G&&e.pointerId===spin.id){ spin.v+=(e.clientX-spin.x)*.012; spin.m+=Math.abs(e.clientX-spin.x); spin.x=e.clientX; } }); addEventListener('pointerup',e=>{ if(e.pointerId===spin.id){ if(!G&&spin.m<8) view.heroMove(); spin.id=null; } });
function resize(){ readSafe(); DPR=Math.min(2,devicePixelRatio||1); hud.width=innerWidth*DPR; hud.height=innerHeight*DPR; view.resize(); }
let pics={};
document.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; S.start(); const d=b.dataset;
  if(d.f){ cur=d.f; tryDrip=null; if(save.own[cur]){ save.cur=cur; keep(); } S.sfx('tap'); hero(); menu(); }
  else if(b.id==='play'){ const f=FIGHTERS[cur]; if(save.own[cur]) fight(); else if(buy(f.price,()=>{ save.own[cur]=1; save.cur=cur; })){ toast(`${f.name} joined your crew`); view.heroMove(); menu(); } }
  else if(b.id==='again') fight(); else if(d.go){ S.sfx('tap'); if(d.go==='menu') home(); else if(d.go==='shop'){ tab='drip'; shop(); show('shop'); } else { if(d.go==='set') sets(); show(d.go); } }
  else if(b.id==='resume') pause(false); else if(b.id==='quit') home();
  else if(d.t){ tab=d.t; tryDrip=null; hero(); S.sfx('tap'); shop(); }
  else if(d.d!=null){ const i=+d.d, own=save.drips[cur]||(save.drips[cur]={0:1}); if(own[i]||!i){ save.drip[cur]=i; tryDrip=null; keep(); S.sfx('tap'); } else if(!save.own[cur]){ tryDrip=i; toast(`Unlock ${FIGHTERS[cur].name} to buy this`); } else if(tryDrip!==i){ tryDrip=i; S.sfx('tap'); } else buy(DRIPS[cur][i].p,()=>{ own[i]=1; save.drip[cur]=i; tryDrip=null; }); hero(); shop(); }
  else if(d.g){ const g=GEAR[d.g]; if(save.gears[d.g]){ save.gear[g.slot]=save.gear[g.slot]===d.g?null:d.g; keep(); S.sfx('tap'); } else buy(g.p,()=>{ save.gears[d.g]=1; save.gear[g.slot]=d.g; }); hero(); shop(); }
  else if(d.lv){ const l=lvOf(cur); if(LVCOST[l-1]&&buy(LVCOST[l-1],()=>save.lv[cur]=l+1)){ view.heroMove(); } shop(); }
  else if(d.s){ save.set[d.s]=!save.set[d.s]; S.vol.music=save.set.music; S.vol.sfx=save.set.sfx; S.setVol(); keep(); sets(); S.sfx('tap'); } });
function sets(){ for(const b of $$('#set [data-s]')) b.setAttribute('aria-checked',!!save.set[b.dataset.s]); }
hud.addEventListener('pointerdown',e=>{ if(scr==='fight'&&e.clientX<54+safe.l&&e.clientY<54+safe.t){ stick.id=null; stick.dx=stick.dy=0; pause(true); } });
addEventListener('resize',resize); document.addEventListener('visibilitychange',()=>{ S.hide(document.hidden); if(document.hidden&&G) pause(true); }); for(const n of ['gesturestart','dblclick']) document.addEventListener(n,e=>e.preventDefault());
async function boot(){ try{ await Promise.race([Promise.all([document.fonts.load('40px Bungee'),document.fonts.load('700 20px "Barlow Condensed"')]),new Promise(r=>setTimeout(r,2500))]); }catch(e){}
  try{ view=new View(cv); }catch(e){ $('#load').textContent='This browser cannot show 3D graphics. Try Safari or Chrome.'; throw e; } hooks(); resize(); pics=view.portraits(ORDER); hero(); menu(); show('menu'); $('#load').remove(); requestAnimationFrame(loop); window.SURGE={ get G(){return G}, view, fight, save, get scr(){return scr}, atk, home }; window.done=1; }
boot();
