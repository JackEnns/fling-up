// Everything you grind for: street rep, mastery, daily jobs, feats and earned outfits.
// Works only on the save object, so it can be tested without a browser.
import { ORDER, CORE, CREW, FIGHTERS, PHASES, DRIPS, FUSE, ALLF, MAST, RANKS, REP, XP, FEATS, FUSEPAY, JOBS, JOBALL, PAY, TWISTS, TWISTPAY, TIERS, TOP, TRIAL } from './data.js';
export const START=150; // coins a brand new player gets
export const fresh=()=>({v:2,at:0,coins:START,cur:'cinder',own:{cinder:1,rip:1,jolt:1},lv:{},drip:{},drips:{},gear:{},gears:{},games:0,wins:0,kos:0,best:0,skill:.12,rep:0,rp:0,mx:{},mp:{},st:{},fus:{},fp:0,jobs:null,gift:{d:'',n:0},tw:'',rk:null,name:'',age:0,set:{mv:4,sv:4,vib:true,voice:true,track:'mix',mode:'solo',arena:'mix'}});
const isO=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
export function load(raw){ // fills gaps and upgrades old saves
  const s=fresh(); if(!isO(raw)) return s; for(const k in raw) if(!(k in s)||isO(s[k])===isO(raw[k])||s[k]===null) s[k]=raw[k];
  const d=fresh().set; s.set={...d,...s.set}; if('music' in s.set){ if(!s.set.music) s.set.mv=0; if(!s.set.sfx) s.set.sv=0; delete s.set.music; delete s.set.sfx; }
  for(const k of ['cinder','rip','jolt']) s.own[k]=1; if(!s.own[s.cur]) s.cur='cinder'; if((s.st.wins||0)<s.wins) s.st.wins=s.wins; s.v=2; return s; }
export const day=(t=new Date())=>`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`;
export const mLevel=x=>{ let l=1; while(l<MAST.length&&(x||0)>=MAST[l]) l++; return l; };
export const rankOf=r=>{ let i=0; while(i+1<RANKS.length&&(r||0)>=RANKS[i+1].at) i++; return i; };
export const mProg=x=>{ const l=mLevel(x); return l>=MAST.length?1:((x||0)-MAST[l-1])/(MAST[l]-MAST[l-1]); };
export const rProg=r=>{ const i=rankOf(r); return i+1>=RANKS.length?1:((r||0)-RANKS[i].at)/(RANKS[i+1].at-RANKS[i].at); };
export const feat=(s,k)=>{ const f=FEATS[k]; return Math.min(f.to,s.st[f.k]||0); };
export function hasDrip(s,id,i){ const o=DRIPS[id][i]; if(!o) return false; if(!i) return true; if(o.p) return !!s.drips[id]?.[i]; if(o.m) return mLevel(s.mx[id])>=o.m; if(o.r) return rankOf(s.rep)>=o.r; if(o.f) return feat(s,o.f)>=FEATS[o.f].to; return false; }
export const earned=s=>{ const L=[]; for(const id of ORDER) DRIPS[id].forEach((o,i)=>{ if((o.m||o.r||o.f)&&hasDrip(s,id,i)) L.push(id+':'+i); }); return L; };
export const need=(s,id,i)=>{ const o=DRIPS[id][i]; if(o.m) return {t:`Mastery ${o.m}`,p:Math.min(1,(s.mx[id]||0)/MAST[o.m-1])}; if(o.r) return {t:`Reach ${RANKS[o.r].n}`,p:Math.min(1,s.rep/RANKS[o.r].at)}; if(o.f) return {t:`${FEATS[o.f].d} (${feat(s,o.f)}/${FEATS[o.f].to})`,p:feat(s,o.f)/FEATS[o.f].to}; return null; };
// three jobs a day, picked from the date so everyone gets the same ones
export function jobs(s,d=day()){ if(!s.jobs||s.jobs.d!==d){ let h=2166136261; for(const c of d) h=Math.imul(h^c.charCodeAt(0),16777619)>>>0; s.jobs={d,i:JOBS.map((g,k)=>{ h=Math.imul(h^(k+7),16777619)>>>0; return (h>>>9)%g.length; }),p:[0,0,0],done:[0,0,0],all:0}; } return s.jobs.i.map((i,k)=>({...JOBS[k][i],p:Math.min(s.jobs.p[k],JOBS[k][i].to),done:!!s.jobs.done[k]})); }
export const tally=()=>({games:0,kos:0,wins:0,top3:0,fus:0,surge:0,crates:0,hyd:0,dodges:0,steals:0,frozen:0,swaps:0,amps:0,hooks:0,slimed:0,sneaks:0,dealt:0,found:{}});
export const twist=(d=day())=>{ const [y,m,n]=d.split('-').map(Number); return TWISTS[new Date(y,m-1,n).getDay()]; };
// ---------- ranked ----------
// Seasons start on the first of December, March, June and September.
export function season(t=new Date()){ const m=t.getMonth(), q=m===11?0:Math.floor((m+1)/3), y=t.getFullYear()+(m===11?1:0); return {id:`${y}-${q}`,n:['Winter','Spring','Summer','Fall'][q],end:new Date(t.getFullYear()+(m===11?1:0),q*3+2,1)}; }
const RK0=id=>({s:id,p:0,n:0,w:0,hi:0,paid:0,crowns:0,t:null});
// the ranked record, moved to a new season when one has started: you drop four and a half divisions and climb again
export function ranked(s,t){ const id=season(t).id; if(!isO(s.rk)) s.rk=RK0(id); const r=s.rk; if(r.s<id) s.rk={...RK0(id),p:Math.max(0,Math.floor((Math.min(r.p,TOP)-450)/100)*100),paid:r.paid,crowns:r.crowns}; return s.rk; }
// wins and KOs for every loss; one loss means one time you went down
export const ratio=(w,g,k)=>{ const l=Math.max(1,(g||0)-(w||0)), f=n=>n>=100?String(Math.round(n)):n.toFixed(2); return {wl:f((w||0)/l),kd:f((k||0)/l)}; };
// what stands beside a name: the ranked tier once you have played ranked, your street rank before that
export const badge=(rep,p)=>p==null?{n:RANKS[rankOf(rep)].n,c:RANKS[rankOf(rep)].c,p:rProg(rep)}:{n:tierName(p),c:TIERS[tierOf(p)].c,p:p>=TOP?1:p%100/100};
export const rkp=s=>ranked(s).n?s.rk.p:null;
export const tierOf=p=>p>=TOP?6:Math.floor(p/300);
export const tierName=p=>{ const t=tierOf(p); return t===6?'Crown':`${TIERS[t].n} ${['III','II','I'][Math.floor(p%300/100)]}`; };
export const divProg=p=>p>=TOP?1:p%100/100;
// what one finish does to a ranked record. Leaving counts as last place.
export function rankStep(r,place,kos=0){ r={...r,n:r.n+1,w:r.w+(place===1?1:0)}; const t=tierOf(r.p);
  if(r.t){ const q={g:r.t.g+1,w:r.t.w+(place===1?1:0)}; if(q.w>=TRIAL.wins){ r.t=null; r.p=TOP; r.crowns++; } else if(TRIAL.games-q.g+q.w<TRIAL.wins){ r.t=null; r.p=TRIAL.back; } else r.t=q; r.hi=Math.max(r.hi,r.p); return r; }
  const d=TIERS[t].win[place-1]+Math.min(5,kos); let p=r.p+d; if(d<0&&r.p>t*300) p=Math.max(p,t*300); // you only drop a tier when you lose from its very bottom
  p=Math.max(0,p); if(t<6&&p>=TOP){ p=TOP-1; r.t={g:0,w:0}; } r.p=p; r.hi=Math.max(r.hi,p); return r; }
// charged as a last place the moment a match starts, so closing the game never saves you. The real result replaces it.
export function rankStart(s){ const was={...ranked(s)}; s.rk=rankStep(was,8); return was; }
export function rankEnd(s,was,place,kos){ const from=s.rk&&s.rk.s===was.s&&s.rk.n===was.n+1?was:{...ranked(s),n:s.rk.n-1}; const r=s.rk=rankStep(from,place,kos), a=tierOf(from.p), b=tierOf(r.p), out={from:from.p,to:r.p,trial:r.t,wasTrial:from.t,up:b>a,down:b<a,notes:[],coins:0};
  for(let i=(r.paid||0)+1;i<=b;i++){ r.paid=i; out.coins+=TIERS[i].pay; out.notes.push({t:`Reached ${TIERS[i].n}`,c:TIERS[i].pay,rank:i}); } s.coins+=out.coins; return out; }
// ---------- the moon ----------
// four phases to light before Phase joins you. Each one is {t: words, n, of, p: 0 to 1, done}
export function moon(s){ const row=(i,n,of)=>({t:PHASES[i].d,n:Math.min(n,of),of,p:Math.min(1,n/of),done:n>=of}), rp=Math.max(s.rk?.hi||0,(s.rk?.paid||0)>=PHASES[3].t?PHASES[3].t*300:0);
  return [row(0,CREW.filter(id=>s.own[id]).length,10),row(1,Object.keys(FUSE).filter(k=>s.fus[k]).length,15),row(2,CREW.filter(id=>mLevel(s.mx[id])>=PHASES[2].m).length,6),row(3,rp,PHASES[3].t*300)]; }
// fighters you earn by playing instead of buying: how far along you are, or null for the ones with a price
export function goal(s,id){ const f=FIGHTERS[id]; if(f.moon){ const n=moonN(s); return {t:'Light all four moon phases',n,of:4,p:n/4,done:n===4}; } if(!f.goal) return null; const {k,of,t}=f.goal, n=Math.min(of,k==='rank'?Math.max(s.rk?.hi||0,(s.rk?.paid||0)*300):s[k]||0); return {t,n,of,p:n/of,done:n>=of}; }
export const moonN=s=>moon(s).filter(q=>q.done).length;
// a present every day. Missing a day never sets you back, you just carry on from where you were
export const GIFTS=[30,40,50,60,80,100,200];
export const giftReady=(s,d=day())=>s.gift.d!==d;
export function gift(s,d=day()){ if(!giftReady(s,d)) return 0; const c=GIFTS[s.gift.n%7]; s.gift={d,n:s.gift.n+1}; s.coins+=c; return c; }
// call once when a match ends; returns everything worth celebrating
// duos have four places instead of eight, so each one counts as two
export function award(s,id,at,t,d=day(),mode='solo'){ const duo=mode==='duo', place=duo?at*2-1:at;
  const before=new Set(earned(s)), r0=rankOf(s.rep), m0=mLevel(s.mx[id]), out={place:at,duo,kos:t.kos,dealt:Math.round(t.dealt),coins:PAY[place-1]+t.kos*10,rep:REP[place-1]+t.kos*2,xp:XP[place-1]+t.kos*10,notes:[],drips:[]}, moon0=moonN(s), can0=CREW.filter(i=>!s.own[i]&&goal(s,i)?.done);
  const win=place===1; if(win&&!s.first){ s.first=1; out.coins+=50; } t.games=1; t.wins=win?1:0; t.top3=(duo?at<=2:at<=3)?1:0;
  s.games++; s.kos+=t.kos; if(win) s.wins++; if(!duo&&(!s.best||place<s.best)) s.best=place;
  const st=s.st; for(const k of ['wins','crates','hyd','dodges','frozen','fus','surge','steals','swaps','amps','hooks','slimed','sneaks']) st[k]=(st[k]||0)+(t[k]||0); st.maxKos=Math.max(st.maxKos||0,t.kos);
  s.rep=(s.rep||0)+out.rep; s.mx[id]=(s.mx[id]||0)+out.xp; let extra=0;
  const J=jobs(s,d); J.forEach((j,k)=>{ if(j.done) return; s.jobs.p[k]+=t[j.k]||0; if(s.jobs.p[k]>=j.to){ s.jobs.done[k]=1; extra+=j.c; out.notes.push({t:`Job done: ${j.d}`,c:j.c}); } });
  if(!s.jobs.all&&s.jobs.done.every(Boolean)){ s.jobs.all=1; extra+=JOBALL; out.notes.push({t:'All daily jobs done',c:JOBALL}); }
  if(mode==='twist'&&win&&s.tw!==d){ s.tw=d; extra+=TWISTPAY; out.notes.push({t:"Beat today's twist",c:TWISTPAY}); }
  const r1=rankOf(s.rep); for(let i=(s.rp||0)+1;i<=r1;i++){ s.rp=i; extra+=RANKS[i].pay; out.notes.push({t:`New rank: ${RANKS[i].n}`,c:RANKS[i].pay,rank:i}); }
  const m1=mLevel(s.mx[id]); for(let i=(s.mp[id]||1)+1;i<=m1;i++){ s.mp[id]=i; extra+=i*20; out.notes.push({t:`Mastery ${i}`,c:i*20,m:i}); }
  for(const k in t.found) if(!s.fus[k]){ s.fus[k]=1; extra+=25; out.notes.push({t:`New fusion: ${ALLF[k].n}`,c:25}); } if(!s.fp&&Object.keys(FUSE).every(k=>s.fus[k])){ s.fp=1; extra+=FUSEPAY; out.notes.push({t:'All 15 fusions discovered',c:FUSEPAY}); }
  out.extra=extra; s.coins+=out.coins+extra; if(mode!=='rank') s.skill=Math.max(.05,Math.min(1,s.skill+(win?.07:place<=3?.025:place>=6?-.05:-.01)));
  out.drips=earned(s).filter(k=>!before.has(k)).map(k=>{ const [a,b]=k.split(':'); return {id:a,i:+b}; }); out.r0=r0; out.m0=m0; out.moon0=moon0; out.moon=moonN(s); out.can=CREW.filter(i=>!s.own[i]&&goal(s,i)?.done&&!can0.includes(i)); return out; }
// Joins progress from the cloud with this device. base = {at,coins} of the last cloud save this device saw, so a
// different `at` means another device has played since. how='switch' = a guest just signed in to an existing account.
export function merge(s,c,how,base){
  if(!isO(c)) return s; const num=v=>typeof v==='number'&&isFinite(v)&&v>=0; c=load(c); const newer=how==='switch'||c.at!==base?.at;
  if(num(c.coins)){ if(how==='switch') s.coins=c.coins+(s.games>0?Math.max(0,s.coins-START):0); else if(newer) s.coins=Math.max(0,c.coins+(s.coins-(base?.coins??s.coins))); }
  for(const k of ['games','wins','kos','rep','rp','fp','first','age']) if(num(c[k])&&c[k]>(s[k]||0)) s[k]=c[k]; if(num(c.best)&&c.best&&(!s.best||c.best<s.best)) s.best=c.best;
  for(const k of ['own','gears','fus']) for(const i in c[k]) if(c[k][i]) s[k][i]=1; for(const k of ['lv','mx','mp','st']) for(const i in c[k]) if(num(c[k][i])&&c[k][i]>(s[k][i]||0)) s[k][i]=c[k][i];
  for(const id in c.drips) if(isO(c.drips[id])){ s.drips[id]=s.drips[id]||{0:1}; for(const i in c.drips[id]) if(c.drips[id][i]) s.drips[id][i]=1; }
  for(const k of ['drip','gear']) for(const i in c[k]) if(newer||s[k][i]==null) s[k][i]=c[k][i]; if(newer){ if(s.own[c.cur]) s.cur=c.cur; if(num(c.skill)) s.skill=c.skill; }
  if(isO(c.gift)&&(c.gift.d>s.gift.d||c.gift.d===s.gift.d&&c.gift.n>s.gift.n)) s.gift={d:String(c.gift.d),n:num(c.gift.n)?c.gift.n:0};
  if(typeof c.tw==='string'&&c.tw>s.tw) s.tw=c.tw; if(isO(c.blk)&&newer) s.blk=how==='switch'?{...s.blk,...c.blk}:{...c.blk};
  if(isO(c.rk)&&num(c.rk.p)&&num(c.rk.n)){ const a=s.rk, b=c.rk, top=Math.max(a?.paid||0,b.paid||0), cr=Math.max(a?.crowns||0,b.crowns||0); if(!a||b.s>a.s||b.s===a.s&&(b.n>a.n||b.n===a.n&&b.p>a.p)) s.rk={...b}; s.rk.paid=top; s.rk.crowns=cr; }
  if(c.jobs&&c.jobs.d===day()){ if(!s.jobs||s.jobs.d!==c.jobs.d) s.jobs=c.jobs; else for(let k=0;k<3;k++){ s.jobs.p[k]=Math.max(s.jobs.p[k],c.jobs.p[k]||0); s.jobs.done[k]=s.jobs.done[k]||c.jobs.done[k]; s.jobs.all=s.jobs.all||c.jobs.all; } }
  for(const id of ORDER) if(!hasDrip(s,id,s.drip[id]||0)) s.drip[id]=0; return s; }
