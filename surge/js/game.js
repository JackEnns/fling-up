// The match itself: movement, attacks, fusions, the blackout and the bots. No graphics here,
// so thousands of matches can be simulated to check balance. The view listens through this.ev().
import { FIGHTERS, GEAR, LVSTEP, fuseKey, fuseName, BOTN, CREW } from './data.js';
import { Map2, HALF } from './map.js';
const R=Math.random, PI2=Math.PI*2, clamp=(v,a,b)=>v<a?a:v>b?b:v;
const angd=(a,b)=>{ let d=(b-a)%PI2; if(d>Math.PI)d-=PI2; if(d<-Math.PI)d+=PI2; return d; };
const LEAD={fire:15,water:16,volt:27,earth:13.5,ice:19,wind:13,moon:15,sound:13,metal:24,toxic:14,shadow:90};
// what the second element adds when one of the newer elements leads a fusion
const FLAV={ice:{freeze:.5},volt:{stun:.35},earth:{stun:.2},moon:{lift:.8},toxic:{poison:1}}, PUSH={water:7,wind:9};
export const perks=(lv,gear)=>{ const o={spd:0,dash:0,ring:0,hp:LVSTEP*(lv-1),dmg:LVSTEP*(lv-1),surge:0}; for(const k of Object.values(gear||{})) if(k) for(const e in GEAR[k].e) o[e]+=GEAR[k].e[e]; return o; };

export class Game {
  // me: {id, drip, gear, lv}; skill: 0 to 1; mode: solo (last one standing), duo (four pairs), train (practice dummies)
  constructor({ me, skill=.4, ev=()=>{}, ids=null, mode='solo', arena='block', twist=null, edge=0 }={}) {
    this.edge=edge;
    this.tw=twist; this.wet=0;
    this.mode=mode; this.train=mode==='train';  this.ev=ev; this.map=new Map2(arena); this.t=-3; this.f=[]; this.shots=[]; this.pools=[]; this.storms=[]; this.orbs=[]; this.items=[]; this.later=[]; this.amps=[]; this.over=false; this.skill=skill;
    let list=ids?ids.map(id=>({id})):[{...me}];
    if(!ids){ const rest=CREW.filter(x=>x!==me.id).sort(()=>R()-.5).slice(0,7); if(me.id!=='phase'&&R()<.2) rest[6]='phase'; // now and then he shows up, so players know he exists
      list.push(...rest.map(id=>({id}))); }
    if(this.train) list=[{...me},...[...CREW,'phase'].filter(k=>k!==me.id).map(id=>({id}))];
    const names=BOTN.slice().sort(()=>R()-.5), off=R()*PI2;
    list.forEach((o,i)=>{
      const d=FIGHTERS[o.id], bot=!(me&&i===0), team=mode==='duo'?i>>1:i, a=off+i*PI2/list.length;
      // fair match: bots get the same level and the same number of gear pieces as you
      const lv=bot?(me?.lv||1):o.lv||1, gear=bot?this.botGear(me?.gear):o.gear||{}, p=perks(lv,gear), hp=Math.round(d.hp*2*(1+p.hp));
      const f={ i, team, id:o.id, d, pow:mode==='duo'?d.duo||d.pow:d.pow, el:d.el, bot, name:bot?names[i%names.length]:'You', drip:bot?(R()<.42?1+(R()*7|0):0):o.drip||0, gear, p, x:Math.cos(a)*18.5, z:Math.sin(a)*18.5, vx:0, vz:0, kx:0, kz:0, face:0, hp, max:hp, r:.55, spd:d.spd*(1+p.spd),
        charge:0, cd:0, dash:0, dashCd:0, inv:0, surge:0, surging:0, stun:0, freeze:0, slow:0, slowBy:1, mark:null, reactCd:0, stolen:null, calm:0, alive:true, kos:0, dealt:0, place:0, by:null, slip:0, seq:0,
        inp:{mx:0,mz:0,aim:0,hold:false,fire:false,dash:false,surge:false}, ai:{t:0,tg:null,str:R()<.5?1:-1,heavy:false,wait:0,seen:new Set(),err:0,gx:0,gz:0,sk:clamp(skill+(R()-.5)*.25,.05,1)} };
      if(twist==='tiny'){ f.r=.42; f.spd*=1.25; f.size=.68; } if(twist==='fuse'){ const E=Object.keys(LEAD).filter(k=>k!==f.el&&k!=='moon'); f.stolen=E[R()*E.length|0]; }
      this.map.push(f,.6); f.face=Math.atan2(-f.x,-f.z); f.inp.aim=f.face; this.f.push(f);
    });
    if(this.train) this.f.forEach((f,i)=>{ if(i){ const a=i*PI2/10, r=i%2?4.6:6.8; f.x=Math.sin(a)*r; f.z=Math.cos(a)*r; } else { f.x=0; f.z=0; f.surge=1; } this.map.push(f,.6); f.hx=f.x; f.hz=f.z; });
    this.me=me?this.f[0]:null; const ca=R()*PI2, cr=R()*7; this.ring={x:0,z:0,r:34,tx:Math.cos(ca)*cr,tz:Math.sin(ca)*cr,next:0};
  }
  botGear(g){ const o={}; for(const s of ['kicks','chain']) if(g&&g[s]){ const L=Object.keys(GEAR).filter(k=>GEAR[k].slot===s); o[s]=L[R()*L.length|0]; } return o; }
  alive(){ return this.f.filter(f=>f.alive); }
  mates(a,b){ return !!a&&!!b&&a.team===b.team; }
  teams(){ return new Set(this.alive().map(f=>f.team)).size; }
  // finished for good: in duos you come back while your partner is still up
  out(f){ return !f.alive&&(this.over||!this.f.some(q=>q.alive&&q.team===f.team)); }
  // everyone within reach, closest first; own leaves out that fighter and their partner
  near(x,z,r,own){ return this.f.filter(f=>f.alive&&!(own&&f.team===own.team)&&(f.x-x)**2+(f.z-z)**2<(r+f.r)**2).sort((a,b)=>(a.x-x)**2+(a.z-z)**2-(b.x-x)**2-(b.z-z)**2); }

  // remember where everything was, so drawing can glide between steps
  mark(){ for(const f of this.f){ f.px=f.x; f.pz=f.z; } for(const s of this.shots){ s.px=s.x; s.pz=s.z; } for(const s of this.storms){ s.px=s.x; s.pz=s.z; } }
  step(dt){
    this.t+=dt; const go=this.t>=0;
    for(let i=this.later.length;i--;){ const l=this.later[i]; if((l.t-=dt)<=0){ this.later.splice(i,1); l.fn(); } }
    if(go&&!this.train) this.stepRing(dt); if(go) this.stepBack(dt);
    for(const f of this.f) if(f.alive){ if(f.bot&&go) this.train&&f!==this.me?this.dummy(f,dt):this.think(f,dt); if(f.pois) this.stepPois(f,dt); if(f.alive) this.stepF(f,dt,go); }
    // bodies push apart; the heavier one gives way less
    const A=this.f; for(let i=0;i<A.length;i++) for(let j=i+1;j<A.length;j++){ const a=A[i],b=A[j]; if(!a.alive||!b.alive) continue; const dx=b.x-a.x, dz=b.z-a.z, q=dx*dx+dz*dz; if(q<1.1&&q>1e-6){ const l=Math.sqrt(q), m=(1.05-l)/2*(1-Math.exp(-14*dt)), nx=dx/l, nz=dz/l; if(m>0){ const A2=2*b.d.mass/(a.d.mass+b.d.mass), B2=2-A2, c=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz; if(c>0){ const w=c*.5*(1-Math.exp(-16*dt)); a.vx-=nx*w*A2; a.vz-=nz*w*A2; b.vx+=nx*w*B2; b.vz+=nz*w*B2; } a.x-=nx*m*A2; a.z-=nz*m*A2; b.x+=nx*m*B2; b.z+=nz*m*B2;
      // someone knocked flying passes the push on to whoever they hit
      const k=(a.kx-b.kx)*nx+(a.kz-b.kz)*nz; if(k>4){ const w=k*.62; a.kx-=nx*w*A2; a.kz-=nz*w*A2; b.kx+=nx*w*B2; b.kz+=nz*w*B2; this.ev('thud',(a.x+b.x)/2,(a.z+b.z)/2,k,a,b); } } } }
    this.stepShots(dt); this.stepZones(dt); this.stepAmps(dt); this.stepOrbs(dt);
    for(let i=this.map.walls.length;i--;){ const w=this.map.walls[i]; if((w.t-=dt)<=0||w.hp<=0){ this.map.walls.splice(i,1); this.ev('wallgone',w); } }
  }
  stepPois(f,dt){ const p=f.pois; if((p.t-=dt)<=0){ f.pois=null; return; } if((p.tick-=dt)<=0){ p.tick=.6; if(f.inv<=0) this.hurt(f,24*p.k,p.src,'toxic',{dot:1}); } }
  poison(f,src,t=2.5,k=1){ if(!f.alive||f.inv>0) return; if(!f.pois) this.ev('sig',src,'slimed'); f.pois={t:Math.max(t,f.pois?.t||0),tick:f.pois?.tick??.6,src,k}; }
  // dropped speakers: a beat every so often until they run out
  stepAmps(dt){ for(let i=this.amps.length;i--;){ const s=this.amps[i]; s.t+=dt; if(s.t>=s.dur){ this.amps.splice(i,1); this.ev('ampend',s); continue; } if((s.beat-=dt)<=0){ s.beat=1; this.pulse(s.own,s.x,s.z,3.3,72,5); this.ev('beat',s); } } }
  pulse(f,x,z,r,d,kb,o={}){ this.ev('pulse',x,z,r,f); for(const q of this.near(x,z,r,f)){ const a=Math.atan2(q.x-x,q.z-z); this.hit(q,d,f,'sound',{heavy:1,kb,dx:Math.sin(a),dz:Math.cos(a),...o}); } for(const p of this.map.props) if(p.on&&Math.hypot(p.x-x,p.z-z)<r) this.wallHit(p,d,f); }
  // partners return near each other; practice dummies return to their spot
  stepBack(dt){
    if(this.tw==='flood'&&(this.wet-=dt)<=0){ this.wet=2.5; let n=this.pools.filter(p=>p.k==='water').length; while(n++<9&&this.pools.length<15){ const a=R()*PI2, r=Math.sqrt(R())*Math.min(19,this.ring.r); this.pool('water',clamp(this.ring.x+Math.sin(a)*r,-20,20),clamp(this.ring.z+Math.cos(a)*r,-20,20),2.4+R()*1.2,24+R()*14,null); } }
    if(this.train||this.tw==='crates') for(const p of this.map.props) if(!p.on&&(p.back=(p.back??(this.train?9:5))-dt)<=0&&!this.near(p.x,p.z,.9,null).length){ p.on=true; p.back=undefined; p.hp=p.k==='crate'?170:60; this.ev('prop',p); }
    for(const f of this.f){ if(f.alive||!(f.back>0)) continue; const p=this.f.find(q=>q!==f&&q.alive&&q.team===f.team); if(!this.train&&!p){ f.back=0; continue; } if((f.back-=dt)>0) continue;
      if(this.train){ f.x=f.hx; f.z=f.hz; } else { const g=this.ring; let best=null, bd=-1e9; for(let i=0;i<14;i++){ const a=R()*PI2, d=2+R()*3, x=p.x+Math.sin(a)*d, z=p.z+Math.cos(a)*d; if(this.map.hitBox(x,z,.7)||Math.hypot(x-g.x,z-g.z)>g.r-1) continue; const e=this.near(x,z,99,f)[0], q=e?Math.hypot(e.x-x,e.z-z):0; if(q>bd){ bd=q; best=[x,z]; } } [f.x,f.z]=best||[p.x,p.z]; }
      Object.assign(f,{alive:true,float:0,pois:null,armor:0,slick:0,hide:0,tow:null,back:0,hp:this.train?f.max:f.max*.55,stolen:null,mark:null,stun:0,freeze:0,slow:0,surging:0,leap:null,charge:0,holding:false,cd:.3,dash:0,inv:1.4,vx:0,vz:0,kx:0,kz:0,wx:0,wz:0,px:f.x,pz:f.z,place:0}); f.inp.fire=f.inp.hold=f.inp.surge=f.inp.dash=false; f.ai.tg=null; f.ai.t=0; this.map.push(f,.6); this.ev('back',f); }
  }
  dummy(f,dt){ // practice targets: some stand still, some strafe
    const I=f.inp, dx=f.hx-f.x, dz=f.hz-f.z, l=Math.hypot(dx,dz), w=f.i%2?Math.sin(this.t*1.1+f.i)*.45:0; I.mx=l>.5?dx/l:w; I.mz=l>.5?dz/l:0; I.hold=I.fire=false; }
  stepRing(dt){
    const t=this.t, k=[[0,34],[14,31],[38,18],[48,18],[70,10],[78,10],[98,4],[118,0]]; let r=0; const g=this.ring;
    for(let i=0;i<k.length-1;i++) if(t>=k[i][0]&&t<k[i+1][0]) r=k[i][1]+(k[i+1][1]-k[i][1])*(t-k[i][0])/(k[i+1][0]-k[i][0]);
    const was=g.shrink; g.shrink=r<g.r-1e-4; if(g.shrink&&!was&&t>13) this.ev('shrink'); g.r=r; const m=clamp((t-14)/84,0,1); g.x=g.tx*m; g.z=g.tz*m;
    g.next-=dt; if(g.next<=0){ g.next=.5; for(const f of this.alive()) if(Math.hypot(f.x-g.x,f.z-g.z)>g.r) this.hurt(f,(26+t*.45)*(1-f.p.ring),null,null,{ring:1}); }
  }

  /* ---------- fighters ---------- */
  stepF(f,dt,go){
    const I=f.inp; for(const k of ['cd','dashCd','inv','stun','freeze','slow','reactCd','slip','float','armor','slick','hide']) if(f[k]>0) f[k]-=dt;
    if(f.mark&&(f.mark.t-=dt)<=0) f.mark=null; f.calm+=dt;
    if(f.calm>4&&f.hp<f.max) f.hp=Math.min(f.max,f.hp+f.max*.07*dt);
    if(go) f.surge=Math.min(1,f.surge+dt*(this.train?.2:this.tw==='surge'?.06:.011));
    if(f.tow){ const q=f.tow, m=Math.min(1,dt/q.t); f.x+=(q.x-f.x)*m; f.z+=(q.z-f.z)*m; if((q.t-=dt)<=0) f.tow=null; }
    if(f.slick>0&&(f.drip2=(f.drip2||0)-dt)<=0){ f.drip2=.34; this.pool('acid',f.x,f.z,1.7,3.6,f); }
    const out=f.stun>0||f.freeze>0; let mx=I.mx, mz=I.mz; const ml=Math.hypot(mx,mz); if(ml>1){mx/=ml;mz/=ml;}
    if(f.surging>0){ f.surging-=dt; if(f.el==='earth'&&f.surging<.34){ if(!f.leap){ const q=this.near(f.x,f.z,7,f)[0]; f.leap=q||f; } const q=f.leap; if(q!==f&&q.alive&&f.surging>0){ const dx=q.x-f.x, dz=q.z-f.z, l=Math.hypot(dx,dz), m=Math.max(0,l-.9)*Math.min(1,dt/f.surging); if(l>.01){ f.x+=dx/l*m; f.z+=dz/l*m; } } } if(f.surging<=0){ f.leap=null; this.surgeGo(f); } mx=mz=0; f.inv=Math.max(f.inv,.1); }
    if(out||!go){ mx=mz=0; if(out){ f.charge=0; f.holding=false; I.fire=false; } }
    if(!out&&go&&f.surging<=0){
      if(I.surge&&f.surge>=1){ f.surge=0; f.surging=.62; f.charge=0; f.holding=false; f.face=I.aim; f.cd=.95; this.ev('surge',f); }
      else if(I.dash&&f.dashCd<=0&&f.dash<=0){ const l=Math.hypot(mx,mz); f.dx=l>.15?mx/l:Math.sin(f.face); f.dz=l>.15?mz/l:Math.cos(f.face); f.dash=.3; f.dashCd=2.6*(1-f.p.dash); f.inv=.2; this.ev('dash',f); }
      if(I.hold&&f.cd<=0){ if(!f.holding){ f.holding=true; f.charge=0; } const was=f.charge; f.charge=Math.min(1,f.charge+dt/(this.tw==='quick'?.42:.85)); if(was<1&&f.charge>=1) this.ev('charged',f); f.face=I.aim; }
      if(I.fire){ if(f.cd<=0){ const full=f.charge>=1; f.face=I.aim; f.charge=0; f.holding=false; full?this.heavy(f):this.light(f); I.fire=false; } else if(f.cd>.25) I.fire=false; }
      else if(!I.hold&&f.holding){ f.holding=false; f.charge=0; }
    }
    I.dash=I.surge=false;
    if(go&&this.tw==='ice') f.slip=Math.max(f.slip,.1);
    // movement: quick to start, quick to stop, slippery on ice
    const ease=(a,b,r)=>a+(b-a)*(1-Math.exp(-r*dt)); f.pace=ease(f.pace??1,(f.charge>.12?.64:1)*(f.slow>0?f.slowBy:1),9); const sp=f.spd*f.pace*(f.slick>0?1.28:1); let tx=mx*sp, tz=mz*sp;
    if(f.dash>0){ // slide: bursts out, then eases back into a run
      f.dash-=dt; const p=1-Math.max(0,f.dash)/.3, v=p<.22?f.spd+(17-f.spd)*Math.sin(p/.22*1.5708):17+(f.spd-17)*((p-.22)/.78)**1.6, k=1-Math.exp(-30*dt); f.vx+=(f.dx*v-f.vx)*k; f.vz+=(f.dz*v-f.vz)*k; }
    else { // the push follows the thumb, so starts, stops and turns all curve instead of snapping
      const k=1-Math.exp(-(f.slip>0?4:26)*dt); f.wx=(f.wx||0)+(tx-(f.wx||0))*k; f.wz=(f.wz||0)+(tz-(f.wz||0))*k; const g=1-Math.exp(-(f.slip>0?2.4:tx||tz?15:12)*dt); f.vx+=(f.wx-f.vx)*g; f.vz+=(f.wz-f.vz)*g; if(!tx&&!tz&&f.slip<=0&&Math.hypot(f.vx,f.vz)<.06) f.vx=f.vz=0; }
    if(f.dash>0){ f.wx=f.vx; f.wz=f.vz; } if(f.freeze>0) f.vx=f.vz=f.wx=f.wz=0;
    f.x+=(f.vx+f.kx)*dt; f.z+=(f.vz+f.kz)*dt; const kk=Math.exp(-6*dt); f.kx*=kk; f.kz*=kk; const ox=f.x, oz=f.z; this.map.push(f,f.r); this.map.push(f,f.r);
    { const nx=f.x-ox, nz=f.z-oz, l=Math.hypot(nx,nz); if(l>1e-5) for(const [a,b] of [['vx','vz'],['kx','kz']]){ const d=(f[a]*nx+f[b]*nz)/l, e=a==='kx'&&d<-4.5?1.38:1; if(d<0){ f[a]-=nx/l*d*e; f[b]-=nz/l*d*e; } if(e>1) this.ev('thud',f.x-nx/l*f.r,f.z-nz/l*f.r,-d,f); } } // glide along walls, bounce off when knocked into one hard
    if(!out&&f.cd<=.12&&!f.holding&&f.surging<=0){ const l=Math.hypot(f.vx,f.vz); if(l>.6) f.face+=angd(f.face,Math.atan2(f.vx,f.vz))*(1-Math.exp(-13*dt)); }
  }
  shoot(f,a,o){ const s={ x:f.x+Math.sin(a)*.75, z:f.z+Math.cos(a)*.75, a, own:f, el:f.el, r:.22, hits:new Set(), t:0, kind:f.el, ...o }; s.vx=Math.sin(a)*o.v; s.vz=Math.cos(a)*o.v; s.life=o.range/o.v; this.shots.push(s); this.ev('shot',s); return s; }
  light(f){
    const a=f.face, d=f.d; f.cd=d.cd; f.seq++; this.ev('light',f);
    if(f.el==='fire') for(const s of [-.2,0,.2]) this.shoot(f,a+s,{v:15,range:d.range,dmg:68,r:.28});
    if(f.el==='water') for(let i=0;i<4;i++) this.after(i*.07,()=>f.alive&&this.shoot(f,f.face+Math.sin(i*2)*.05,{v:16,range:d.range,dmg:48,r:.24}));
    if(f.el==='volt') this.shoot(f,a,{v:27,range:d.range,dmg:100,r:.2});
    if(f.el==='earth') this.shoot(f,a,{v:13.5,range:d.range,dmg:172,r:.38,kb:4});
    if(f.el==='ice') for(let i=0;i<3;i++) this.after(i*.05,()=>f.alive&&this.shoot(f,f.face+(i-1)*.075,{v:19,range:d.range,dmg:55,r:.2,slow:.35}));
    if(f.el==='wind') this.shoot(f,a,{v:14,range:d.range,dmg:112,r:.45,ret:1,pierce:1});
    if(f.el==='moon') for(const s of [1,-1]) this.shoot(f,a+s*.38,{v:15,range:d.range,dmg:84,r:.32,curve:-s*.76*15/d.range}); // leave wide, meet again at full reach
    if(f.el==='sound') this.shoot(f,a,{v:13,range:d.range,dmg:108,r:.4,wide:.5,grow:1.5,pierce:1,thru:1,kb:2.5});
    if(f.el==='metal') for(let i=0;i<3;i++) this.after(i*.07,()=>f.alive&&this.shoot(f,f.face+(i-1)*.03,{v:24,range:d.range,dmg:46,r:.2}));
    if(f.el==='toxic') this.shoot(f,a,{v:14,range:d.range,dmg:92,r:.36,poison:1});
    if(f.el==='shadow'){ this.ev('slash',f.x,f.z,a,f); for(const q of this.near(f.x,f.z,3,f)) if(Math.abs(angd(a,Math.atan2(q.x-f.x,q.z-f.z)))<1.05&&this.map.see(f.x,f.z,q.x,q.z,.1)) this.hit(q,118,f,'shadow',{kb:1.5,dx:Math.sin(a),dz:Math.cos(a)}); for(const p of [...this.map.props,...this.map.walls]) if((p.on||p.hp!=null&&!p.k)&&Math.hypot(p.x-f.x,p.z-f.z)<2.7+p.r&&Math.abs(angd(a,Math.atan2(p.x-f.x,p.z-f.z)))<1.2) this.wallHit(p,118,f); }
  }
  heavy(f){
    const a=f.face; f.cd=.62; const fz=f.stolen; this.ev('heavy',f);
    const H={own:f,heavy:1,fuse:fz};
    if(f.el==='fire') this.shoot(f,a,{...H,v:14,range:9.5,dmg:90,r:.45,kind:'fireball',blast:{r:2.3,dmg:180,kb:6},leave:['fire',1.9,3.2]});
    if(f.el==='water') this.shoot(f,a,{...H,v:12.5,range:9,dmg:205,r:.5,wide:1.5,kind:'wave',pierce:1,kb:11,leave:['water',2.6,6]});
    if(f.el==='volt'){ let x=f.x,z=f.z; const L=11; let end=[x+Math.sin(a)*L,z+Math.cos(a)*L], hit=null;
      for(let s=.6;s<L&&!hit;s+=.3){ const px=x+Math.sin(a)*s,pz=z+Math.cos(a)*s, w=this.map.shot(px,pz,.12); if(w){ end=[px,pz]; this.wallHit(w,200,f); break; } hit=this.near(px,pz,.35,f).find(q=>q.inv<=0); if(hit) end=[hit.x,hit.z]; }
      this.ev('zap',f.x,f.z,end[0],end[1],1,f); this.touch(end[0],end[1],'volt',f); if(hit){ const done=new Set([hit]); let c=hit; this.hit(hit,190,f,'volt',{heavy:1,stun:.35}); for(const m of [130,95]){ const n=this.near(c.x,c.z,5.2,f).find(q=>!done.has(q)); if(!n) break; this.ev('zap',c.x,c.z,n.x,n.z,.7,f); done.add(n); this.hit(n,m,f,'volt',{heavy:1,stun:.25}); c=n; } }
      if(fz) this.fuse(f,f.el,fz,end[0],end[1],1); }
    if(f.el==='earth'){ this.after(.1,()=>f.alive&&this.shoot(f,a,{...H,v:15,range:7,dmg:235,r:.75,kind:'quake',pierce:1,kb:7,stun:.3,leave:['wall']})); }
    if(f.el==='ice') this.shoot(f,a,{...H,v:23,range:11.5,dmg:215,r:.34,kind:'lance',pierce:1,slow:1.6,freezeIf:1,leave:['ice',1.7,3.5]});
    if(f.el==='wind'){ this.ev('gust',f,a); for(const q of this.near(f.x,f.z,5.4,f)){ const an=Math.atan2(q.x-f.x,q.z-f.z); if(Math.abs(angd(a,an))<.8&&this.map.see(f.x,f.z,q.x,q.z,.1)) this.hit(q,185,f,'wind',{heavy:1,kb:15,dx:Math.sin(an),dz:Math.cos(an)}); }
      for(const s of this.shots) if(!this.mates(s.own,f)&&Math.hypot(s.x-f.x,s.z-f.z)<5.4&&Math.abs(angd(a,Math.atan2(s.x-f.x,s.z-f.z)))<.8){ s.own=f; s.a+=Math.PI; s.vx*=-1; s.vz*=-1; s.t=0; s.hits.clear(); s.fuse=null; }
      this.touch(f.x+Math.sin(a)*3,f.z+Math.cos(a)*3,'wind',f); if(fz) this.fuse(f,f.el,fz,f.x+Math.sin(a)*3.6,f.z+Math.cos(a)*3.6,1); }
    if(f.el==='moon') this.shoot(f,a,{...H,v:16,range:9.5,dmg:120,r:.42,kind:'orb',swap:1});
    if(f.el==='sound'){ let x=f.x,z=f.z; for(let s=.4;s<=2.4;s+=.2){ const px=f.x+Math.sin(a)*s, pz=f.z+Math.cos(a)*s; if(this.map.hitBox(px,pz,.5)) break; x=px; z=pz; } const L=this.amps.filter(s=>s.own===f); if(L.length>1) L[0].t=99; const s={own:f,x,z,t:0,dur:6.4,beat:.3}; this.amps.push(s); this.ev('amp',s); this.ev('sig',f,'amps'); if(fz) this.fuse(f,f.el,fz,x,z,1); }
    if(f.el==='metal') this.shoot(f,a,{...H,v:21,range:10,dmg:135,r:.42,kind:'hook',pull:1});
    if(f.el==='toxic') this.shoot(f,a,{...H,v:13,range:8.6,dmg:60,r:.4,kind:'can',blast:{r:2.5,dmg:120,kb:3,poison:1.4},leave:['acid',2.9,5]});
    if(f.el==='shadow'){ // sink, then come up behind whoever you aimed at
      const T=this.near(f.x,f.z,9,f).filter(q=>Math.abs(angd(a,Math.atan2(q.x-f.x,q.z-f.z)))<.75)[0]; f.inv=Math.max(f.inv,.34); f.stunk=1; this.ev('sink',f);
      this.after(.28,()=>{ if(!f.alive) return; let x,z,h=a; if(T&&T.alive&&Math.hypot(T.x-f.x,T.z-f.z)<12){ h=T.face; x=T.x-Math.sin(h)*1.35; z=T.z-Math.cos(h)*1.35; if(this.map.hitBox(x,z,.55)){ h=a; x=T.x-Math.sin(a)*1.35; z=T.z-Math.cos(a)*1.35; } } else for(let s=4.5;s>0;s-=.4){ x=f.x+Math.sin(a)*s; z=f.z+Math.cos(a)*s; if(!this.map.hitBox(x,z,.6)) break; }
        f.x=f.px=clamp(x,-HALF+.6,HALF-.6); f.z=f.pz=clamp(z,-HALF+.6,HALF-.6); f.kx=f.kz=0; this.map.push(f,.6); f.face=f.inp.aim=h; this.ev('rise',f); if(T&&T.alive&&Math.hypot(T.x-f.x,T.z-f.z)<2.6){ if(this.hit(T,235,f,'shadow',{heavy:1,stun:.3,kb:5,dx:Math.sin(h),dz:Math.cos(h)})) this.ev('sig',f,'sneaks'); } if(fz) this.fuse(f,f.el,fz,T?T.x:f.x,T?T.z:f.z,1); }); }
  }
  surgeGo(f){
    const a=f.inp.aim; this.ev('surgego',f);
    if(f.el==='fire'){ this.blast(f,f.x,f.z,4.4,225,8,'fire',{heavy:1}); this.pool('fire',f.x,f.z,4.2,4,f); for(let i=0;i<8;i++) this.shoot(f,i*Math.PI/4,{v:13,range:9,dmg:85,r:.35}); }
    if(f.el==='water'){ const h=new Set(); for(let i=-2;i<=2;i++) this.shoot(f,a+i*.27,{v:13,range:12,dmg:270,r:.5,wide:1.5,kind:'wave',pierce:1,kb:15,heavy:1,hits:h,leave:i%2?null:['water',2.6,6]}); }
    if(f.el==='volt'){ const T=this.near(f.x,f.z,9,f).slice(0,4); T.forEach((q,i)=>this.after(.05+i*.09,()=>{ if(q.alive){ this.ev('strike',q.x,q.z,'volt'); this.hit(q,265,f,'volt',{heavy:1,stun:.8}); this.touch(q.x,q.z,'volt',f); } })); if(!T.length) for(let i=0;i<4;i++) this.after(i*.1,()=>this.ev('strike',f.x+(R()-.5)*7,f.z+(R()-.5)*7,'volt')); }
    if(f.el==='earth'){ this.blast(f,f.x,f.z,4.3,330,9,'earth',{heavy:1,stun:.6}); }
    if(f.el==='ice'){ this.blast(f,f.x,f.z,5,200,2,'ice',{heavy:1,freeze:1.35}); this.pool('ice',f.x,f.z,4.6,5,f); }
    if(f.el==='wind') this.storm(f,'wind',null,f.x+Math.sin(a)*1.5,f.z+Math.cos(a)*1.5,3.4,4.5,125,12,a);
    if(f.el==='moon'){ const x=f.x, z=f.z, t=.95; this.ev('eclipse',x,z,t,5.2,f); for(const q of this.near(x,z,5.2,f)) if(q.inv<=0){ this.hit(q,60,f,'moon'); this.lift(q,t); } this.after(t,()=>this.blast(f,x,z,5.2,235,6,'moon',{heavy:1})); }
    if(f.el==='sound') for(let i=0;i<4;i++) this.after(i*.36,()=>f.alive&&this.pulse(f,f.x,f.z,3+i*.95,88,7,{stun:.2}));
    if(f.el==='metal'){ f.armor=4.5; this.blast(f,f.x,f.z,3.6,170,9,'metal',{heavy:1}); this.ev('armor',f); }
    if(f.el==='toxic'){ f.slick=3.6; f.drip2=0; this.blast(f,f.x,f.z,3.8,150,4,'toxic',{heavy:1,poison:1.3}); }
    if(f.el==='shadow'){ f.hide=3; this.ev('hide',f); const T=this.near(f.x,f.z,12,f); for(let i=0;i<5;i++) this.shoot(f,a+(i-2)*.7,{v:9.5,range:17,dmg:118,r:.45,kind:'shade',home:T.length?T[i%T.length]:null,heavy:1,kb:3}); }
  }
  // no gravity: they hang in the air and can't do anything
  lift(q,t){ if(!q.alive||q.inv>0) return; q.stun=Math.max(q.stun,t); q.float=t; q.vx=q.vz=0; this.ev('lift',q); }
  // trade places. Whoever got moved lands in a burst of moonlight, along with anyone who was chasing you
  swap(f,q){ if(!f.alive||!q.alive) return; const a=[f.x,f.z], b=[q.x,q.z]; for(const [o,[x,z]] of [[f,b],[q,a]]){ o.x=o.px=x; o.z=o.pz=z; o.kx=o.kz=0; } this.ev('swap',f,q); this.after(.12,()=>this.blast(f,a[0],a[1],2.2,115,3,'moon',{heavy:1,stun:.25})); }
  after(t,fn){ this.later.push({t,fn}); }

  /* ---------- damage ---------- */
  hurt(f,d,src,el,o={}){
    if(!f.alive||this.over) return; if(f.armor>0&&!o.ring) d*=.5; if(src){ d*=(1+src.p.dmg)*(o.dot?1:src.pow); if(src!==f){ src.surge=Math.min(1,src.surge+d/1050*(1+src.p.surge)); src.dealt+=Math.min(d,f.hp); src.calm=0; } f.by=src; }
    f.hp-=d; f.calm=0; f.surge=Math.min(1,f.surge+d/3200*(1+f.p.surge)); this.ev('hurt',f,d,src,el,o); if(f.hp<=0) this.ko(f,src);
  }
  hit(f,d,src,el,o={}){
    if(!f.alive) return false; if(f.inv>0){ this.ev('dodge',f); return false; }
    if(f.freeze>0&&o.heavy){ d*=1.25; f.freeze=0; this.ev('shatter',f); }
    if(o.kb){ const k=o.kb*f.d.mass**-.55; f.kx+=(o.dx||0)*k; f.kz+=(o.dz||0)*k; } if(o.stun) f.stun=Math.max(f.stun,o.stun); if(o.freeze) this.chill(f,o.freeze,src); if(o.slow){ f.slow=Math.max(f.slow>0?f.slow:0,o.slow); f.slowBy=.6; } if(o.lift) this.lift(f,o.lift); if(o.poison) this.poison(f,src,2.5,o.poison);
    const m=f.mark; this.hurt(f,d,src,el,o); if(!f.alive) return true;
    if(o.heavy&&m&&m.el!==el&&f.reactCd<=0&&src&&!o.fused){ f.reactCd=2.2; f.mark=null; this.fuse(src,el,m.el,f.x,f.z,.55,true); } else if(el) f.mark={el,t:3};
    return true;
  }
  chill(f,t,src){ if(f.freeze<=0){ f.freeze=t; this.ev('freeze',f,t,src); } }
  blast(src,x,z,r,d,kb,el,o={}){ this.ev('blast',x,z,r,el,o.el2,o); for(const q of this.near(x,z,r,src)){ const a=Math.atan2(q.x-x,q.z-z), k=1-.35*Math.min(1,Math.hypot(q.x-x,q.z-z)/r); this.hit(q,d*k,src,el,{...o,kb,dx:Math.sin(a),dz:Math.cos(a)}); }
    for(const p of this.map.props) if(p.on&&Math.hypot(p.x-x,p.z-z)<r+p.r) this.wallHit(p,d,src); for(const w of this.map.walls) if(Math.hypot(w.x-x,w.z-z)<r+w.r) w.hp-=d; if(!o.fused) this.touch(x,z,el,src,r*.6); }
  ko(f,src){
    f.alive=false; f.hp=0; if(src===f) src=null; f.dead=this.t; const n=this.teams(), last=!this.f.some(q=>q.alive&&q.team===f.team); if(this.mode==='duo'){ if(last) for(const q of this.f) if(q.team===f.team){ q.place=n+1; q.back=0; } if(!last&&this.ring.r>9) f.back=7; } else f.place=n+1; if(this.train) f.back=2.2; this.ev('ko',f,src);
    if(src&&src.alive){ src.kos++; src.hp=Math.min(src.max,src.hp+src.max*.2); } this.orbs.push({x:f.x,z:f.z,el:f.el,to:src&&src.alive?src:null,t:0});
    if(n<=1&&!this.over&&!this.train){ this.over=true; const w=this.alive()[0]; if(w) for(const q of this.f) if(q.team===w.team) q.place=1; this.win=w; this.ev('over',w); }
  }
  wallHit(w,d,src){ if(!w||w===true||w.hp==null) return; w.hp-=d; if(w.k&&w.hp<=0&&w.on){ w.on=false; if(w.k==='crate'){ this.items.push({x:w.x,z:w.z,k:R()<.6?'boba':'cell',t:0}); this.ev('crate',w,src); } else { this.pool('water',w.x,w.z,3.2,11,null); this.ev('hydrant',w,src); } } else if(w.k) this.ev('knock',w); }

  /* ---------- fusions ---------- */
  fuse(src,a,b,x,z,p,small){
    if(a===b){ this.ev('fuse',x,z,a,b,'Double '+a,src,small); return this.blast(src,x,z,3.1*(.7+.3*p),230*p,8,a,{fused:1,heavy:1}); }
    const k=fuseKey(a,b), o={fused:1,heavy:1,el2:b}, q=.65+.35*p; this.ev('fuse',x,z,a,b,fuseName(a,b),src,small);
    const B=(r,d,kb,e={})=>this.blast(src,x,z,r*q,d*p,kb,a,{...o,...e}), P=(t,r,d)=>this.pool(t,x,z,r*q,d*q,src);
    switch(k){
      case 'fire+water': B(3.2,185,15); break;
      case 'fire+volt': B(3.7,245,8); break;
      case 'earth+fire': B(2,90,3); P('lava',2.8,5); break;
      case 'fire+ice': B(2.1,330,6); break;
      case 'fire+wind': this.storm(src,'fire','wind',x,z,2.2*q,4*q,130,5); break;
      case 'volt+water': P('shock',3.2,4.5); B(3,70,0,{stun:.5}); break;
      case 'earth+water': B(3.2,120,2); P('mud',3.7,6); break;
      case 'ice+water': B(3,110,1,{freeze:1*q}); P('ice',3.7,6); break;
      case 'water+wind': this.storm(src,'water','wind',x,z,2.9*q,3.6*q,95,13); break;
      case 'earth+volt': this.storm(src,'volt','earth',x,z,3.4*q,.65,30,22); this.after(.65,()=>this.blast(src,x,z,2.8*q,250*p,7,'earth',o)); break;
      case 'ice+volt': { let c={x,z}; const done=new Set(); for(let i=0;i<4;i++){ const n=this.near(c.x,c.z,6,src).find(v=>!done.has(v)); if(!n) break; done.add(n); const [cx,cz]=[c.x,c.z]; this.after(i*.08,()=>{ this.ev('zap',cx,cz,n.x,n.z,.9,src); this.hit(n,185*p,src,'ice',{...o,slow:1.5}); }); c=n; } if(!done.size) B(2,120,2); break; }
      case 'volt+wind': for(let i=0;i<8;i++) this.after(.1+i*.2,()=>{ const T=this.near(x,z,3.8,src), g=T[R()*T.length|0], a=R()*PI2, r=R()*3.2, sx=g&&R()<.65?g.x:x+Math.sin(a)*r, sz=g&&R()<.65?g.z:z+Math.cos(a)*r; this.ev('strike',sx,sz,'volt'); for(const v of this.near(sx,sz,1,src)) this.hit(v,105*p,src,'volt',{fused:1,stun:.1}); }); break;
      case 'earth+ice': B(2.9,235,4,{slow:1.8,spikes:1}); break;
      case 'earth+wind': this.storm(src,'earth','wind',x,z,3.8*q,4*q,70,3); break;
      case 'ice+wind': B(3.7,130,2,{freeze:1.1*q}); break;
      case 'fire+moon': { const was=src.dealt; B(3.1,205,5); if(src.alive) src.hp=Math.min(src.max,src.hp+(src.dealt-was)*.4); break; }
      case 'moon+water': this.storm(src,'water','moon',x,z,3.3*q,.6,30,20); this.after(.6,()=>{ this.blast(src,x,z,3*q,185*p,14,'water',o); this.pool('water',x,z,2.6*q,6*q,src); }); break;
      case 'moon+volt': this.ev('eye',x,z,2.3*q,.55); this.after(.55,()=>{ this.ev('strike',x,z,'volt'); this.blast(src,x,z,2.4*q,310*p,6,'volt',{...o,stun:.4}); }); break;
      case 'earth+moon': for(let i=0;i<6;i++) this.after(.12+i*.15,()=>{ const T=this.near(x,z,4*q,src), g=T[R()*T.length|0], a=R()*PI2, r=R()*3.2*q, on=g&&R()<.6; this.blast(src,on?g.x:x+Math.sin(a)*r,on?g.z:z+Math.cos(a)*r,1.6,88*p,3,'earth',{...o,fall:1}); }); break;
      case 'ice+moon': B(3,85,1,{freeze:.95*q}); this.after(.85*q,()=>this.blast(src,x,z,3.1*q,120*p,5,'ice',o)); break;
      default: { // the newer elements each bring their own shape, the other element fills it
        const L=['sound','shadow','metal','toxic'].find(e=>e===a||e===b), y=a===L?b:a, E={...o,el2:L,...FLAV[y]}, kb=PUSH[y]||3; if(y==='fire') this.pool('fire',x,z,1.9*q,3*q,src); if(y==='water') this.pool('water',x,z,2.2*q,5*q,src);
        if(L==='sound') for(let i=0;i<3;i++) this.after(.02+i*.26,()=>this.blast(src,x,z,(1.9+i*.8)*q,88*p,kb+2,y,E));
        if(L==='shadow'){ const T=this.near(x,z,4.6*q,src).slice(0,4); T.forEach((n,i)=>this.after(.05+i*.1,()=>{ if(!n.alive) return; const h=R()*PI2; this.ev('slash',n.x-Math.sin(h)*1.2,n.z-Math.cos(h)*1.2,h,src); this.hit(n,195*p,src,y,{...E,kb,dx:Math.sin(h),dz:Math.cos(h)}); })); if(!T.length) this.blast(src,x,z,2*q,120*p,kb,y,E); }
        if(L==='metal'){ this.blast(src,x,z,2.3*q,150*p,kb,y,E); for(let i=0;i<8;i++) this.shoot(src,i*PI2/8,{x,z,el:y,kind:'metal',v:17,range:4.5,dmg:42*p,r:.24}); }
        if(L==='toxic'){ this.blast(src,x,z,2.6*q,125*p,kb,y,{...E,poison:1.2}); this.pool('acid',x,z,3*q,5*q,src); } break; }
      case 'moon+wind': this.ev('blast',x,z,3.6*q,'moon','wind',{}); for(const v of this.near(x,z,3.6*q,src)) if(v.inv<=0){ this.hit(v,130*p,src,'moon',{fused:1,heavy:1}); this.lift(v,1.25*q); } break;
    }
  }
  pool(k,x,z,r,dur,own){ if(Math.abs(x)>HALF||Math.abs(z)>HALF) return; if(this.pools.length>=20) this.ev('poolend',this.pools.shift()); // the most that can be drawn at once
    const p={k,x,z,r,dur,t:0,own,tick:.2,zap:0}; this.pools.push(p); this.ev('pool',p); }
  storm(own,el,el2,x,z,r,dur,dps,pull,a){ const s={el,el2,x,z,r,dur,t:0,own,dps,pull,tick:0,a:a??R()*PI2}; this.storms.push(s); this.ev('storm',s); }
  // elements change puddles: zap water, freeze it, melt ice
  touch(x,z,el,src,r=.4){ for(const p of this.pools){ if(Math.hypot(p.x-x,p.z-z)>p.r+r) continue; let n=null; if(p.k==='water') n={volt:'shock',ice:'ice',earth:'mud',toxic:'acid'}[el]; else if(p.k==='ice'&&el==='fire') n='water'; else if(p.k==='mud'&&el==='fire') n='lava'; if(n){ p.k=n; p.own=src; p.t=0; p.dur=Math.min(p.dur,5); p.zap=0; this.ev('change',p); } } }

  stepShots(dt){
    for(let i=this.shots.length;i--;){ const s=this.shots[i]; s.t+=dt; let end=false;
      if(s.ret&&!s.back&&s.t>s.life){ s.back=1; s.hits.clear(); } if(s.back){ const a=Math.atan2(s.own.x-s.x,s.own.z-s.z); s.vx=Math.sin(a)*17; s.vz=Math.cos(a)*17; if(!s.own.alive||Math.hypot(s.own.x-s.x,s.own.z-s.z)<.7||s.t>3) end=true; }
      const n=Math.max(1,Math.ceil(Math.hypot(s.vx,s.vz)*dt/.35));
      for(let k=0;k<n&&!end;k++){ if(s.grow) s.wide+=s.grow*dt/n*2; if(s.home&&s.t>.18){ if(!s.home.alive) s.home=this.near(s.x,s.z,9,s.own)[0]||null; else { const v=Math.hypot(s.vx,s.vz); s.a+=clamp(angd(s.a,Math.atan2(s.home.x-s.x,s.home.z-s.z)),-5*dt/n,5*dt/n); s.vx=Math.sin(s.a)*v; s.vz=Math.cos(s.a)*v; } } if(s.curve&&!s.back){ s.a+=s.curve*dt/n; const v=Math.hypot(s.vx,s.vz); s.vx=Math.sin(s.a)*v; s.vz=Math.cos(s.a)*v; } s.x+=s.vx*dt/n; s.z+=s.vz*dt/n;
        const w=!s.thru&&this.map.shot(s.x,s.z,s.wide?.2:Math.min(s.r,.3)); if(w&&!s.back){ this.wallHit(w,s.dmg+(s.blast?.dmg||0),s.own); if(s.ret){ s.back=1; s.hits.clear(); } else { end='wall'; break; } }
        for(const f of this.f){ if(!f.alive||this.mates(f,s.own)||s.hits.has(f)) continue; const dx=f.x-s.x, dz=f.z-s.z; let hit; if(s.wide){ const c=Math.cos(s.a), sn=Math.sin(s.a), al=dx*sn+dz*c, ac=dx*c-dz*sn; hit=Math.abs(al)<f.r+.3&&Math.abs(ac)<s.wide+f.r*.6; } else hit=dx*dx+dz*dz<(s.r+f.r)**2;
          if(!hit) continue; s.hits.add(f); const l=Math.hypot(s.vx,s.vz)||1, cold=s.freezeIf&&f.mark?.el==='ice'; if(f.inv>0){ this.ev('dodge',f); continue; }
          if(f.armor>0&&!s.heavy&&!s.bounced&&!s.ret){ s.bounced=1; s.own=f; s.a+=Math.PI; s.vx*=-1; s.vz*=-1; s.curve=0; s.t=0; s.hits.clear(); s.hits.add(f); this.ev('clang',f); break; }
          const ok=this.hit(f,s.back?s.dmg*.75:s.dmg,s.own,s.el,{heavy:s.heavy,kb:s.kb||1.2,dx:s.vx/l,dz:s.vz/l,stun:s.stun,slow:s.slow,poison:s.poison,freeze:cold?.7:0,shot:1}); if(ok&&s.swap) this.swap(s.own,f); if(ok&&s.pull&&f.alive&&s.own.alive){ const o=s.own, h=Math.atan2(f.x-o.x,f.z-o.z); f.tow={x:o.x+Math.sin(h)*1.4,z:o.z+Math.cos(h)*1.4,t:.24}; f.kx=f.kz=0; f.stun=Math.max(f.stun,.55); this.ev('yank',o,f); this.ev('sig',o,'hooks'); } if(ok&&s.fuse){ this.fuse(s.own,s.el,s.fuse,f.x,f.z,1); s.fuse=null; s.fused=1; }
          if(!s.pierce){ end='hit'; break; } } }
      if(!end&&!s.ret&&s.t>=s.life) end='far';
      if(end){ this.shots.splice(i,1); if(s.blast) this.blast(s.own,s.x,s.z,s.blast.r,s.blast.dmg,s.blast.kb,s.el,{heavy:1,poison:s.blast.poison}); if(s.fuse) this.fuse(s.own,s.el,s.fuse,s.x,s.z,1);
        if(s.leave&&!s.fused&&!s.fuse){ if(s.leave[0]==='wall'){ if(end!=='wall'){ const w={x:s.x,z:s.z,r:.95,hp:380,t:4.5}; this.map.walls.push(w); this.ev('wall',w); } } else this.pool(s.leave[0],s.x,s.z,s.leave[1],s.leave[2],s.own); }
        if(s.el&&!s.blast) this.touch(s.x,s.z,s.el,s.own); this.ev('shotend',s,end); }
    }
  }
  stepZones(dt){
    for(let i=this.pools.length;i--;){ const p=this.pools[i]; p.t+=dt; p.tick-=dt; p.zap-=dt; if(p.t>=p.dur){ this.pools.splice(i,1); this.ev('poolend',p); continue; }
      const T=this.near(p.x,p.z,p.r-.4,null); for(const f of T){ if(p.k==='ice') f.slip=.15; if(this.mates(f,p.own)) continue; if(p.k==='mud'){ f.slow=Math.max(f.slow,.15); f.slowBy=.45; } if(p.k==='lava'){ f.slow=Math.max(f.slow,.15); f.slowBy=.75; } if((p.k==='water'||p.k==='shock')&&!f.mark) f.mark={el:'water',t:1.2}; }
      if(p.tick<=0){ p.tick=.4; const d={fire:20,lava:46,shock:24,mud:9,ice:6,water:0,acid:30}[p.k]; if(d) for(const f of T) if(!this.mates(f,p.own)&&f.inv<=0) this.hurt(f,d,p.own,{fire:'fire',lava:'fire',shock:'volt',mud:'earth',ice:'ice',acid:'toxic'}[p.k],{dot:1}); }
      if(p.k==='shock'&&p.zap<=0){ p.zap=1.3; for(const f of T) if(!this.mates(f,p.own)&&f.alive&&f.inv<=0) f.stun=Math.max(f.stun,.3); this.ev('buzz',p); } }
    for(let i=this.storms.length;i--;){ const s=this.storms[i]; s.t+=dt; s.tick-=dt; if(s.t>=s.dur){ this.storms.splice(i,1); this.ev('stormend',s); continue; }
      const g=this.near(s.x,s.z,8,s.own)[0]; if(g&&s.dur>1){ s.a+=angd(s.a,Math.atan2(g.x-s.x,g.z-s.z))*dt*2.2; s.x+=Math.sin(s.a)*2.1*dt; s.z+=Math.cos(s.a)*2.1*dt; s.x=clamp(s.x,-HALF,HALF); s.z=clamp(s.z,-HALF,HALF); }
      for(const f of this.near(s.x,s.z,s.r+1.2,s.own)){ const dx=s.x-f.x, dz=s.z-f.z, l=Math.hypot(dx,dz)||1; f.kx+=(dx/l+dz/l*.6)*s.pull*dt*2; f.kz+=(dz/l-dx/l*.6)*s.pull*dt*2; if(s.el==='earth'){ f.slow=.2; f.slowBy=.55; } }
      if(s.tick<=0){ s.tick=.25; for(const f of this.near(s.x,s.z,s.r-.3,s.own)) if(f.inv<=0) this.hurt(f,s.dps*.25,s.own,s.el,{dot:1}); } }
  }
  stepOrbs(dt){
    for(let i=this.orbs.length;i--;){ const o=this.orbs[i]; o.t+=dt; if(o.to&&!o.to.alive) o.to=null; if(o.to&&o.t>.55){ const dx=o.to.x-o.x, dz=o.to.z-o.z, l=Math.hypot(dx,dz)||1, v=Math.min(l/dt,6+o.t*9); o.x+=dx/l*v*dt; o.z+=dz/l*v*dt; }
      if(o.t<.5) continue; const f=o.to?(Math.hypot(o.to.x-o.x,o.to.z-o.z)<.9?o.to:null):this.near(o.x,o.z,.5,null)[0]; if(f){ this.orbs.splice(i,1); f.stolen=o.el; this.ev('steal',f,o.el); } }
    for(let i=this.items.length;i--;){ const o=this.items[i]; o.t+=dt; const f=o.t>.3&&this.near(o.x,o.z,.5,null)[0]; if(f){ this.items.splice(i,1); if(o.k==='boba') f.hp=Math.min(f.max,f.hp+f.max*.3); else f.surge=Math.min(1,f.surge+.35); this.ev('item',f,o.k); } }
  }

  /* ---------- bots ---------- */
  think(f,dt){
    const A=f.ai, I=f.inp, sk=A.sk, eye=6+Math.max(0,this.t)*.09; A.t-=dt; A.wait-=dt; if(f.stun>0||f.freeze>0) return;
    // dodge shots that are about to land
    if(f.dashCd<=0) for(const s of this.shots){ if(this.mates(s.own,f)||A.seen.has(s)) continue; const dx=f.x-s.x, dz=f.z-s.z, d=Math.hypot(dx,dz), v=Math.hypot(s.vx,s.vz)||1; if(d<4&&(dx*s.vx+dz*s.vz)/(d*v)>.93){ A.seen.add(s); if(R()<sk*(s.heavy?.75+.2*this.edge:.3+.3*this.edge)){ const q=R()<.5?1:-1; I.mx=s.vz/v*q; I.mz=-s.vx/v*q; I.dash=true; A.t=.2; return; } } }
    const tg=A.tg&&A.tg.alive?A.tg:null, dT=tg?Math.hypot(tg.x-f.x,tg.z-f.z):99;
    if(A.t<=0){ A.t=(.16+R()*.12)*(1-.35*this.edge); if(A.seen.size>40) A.seen.clear();
      // pick someone to fight: close, weak, and not already swarmed
      let best=null, bs=1e9; for(const q of this.f){ if(!q.alive||q.team===f.team) continue; const d=Math.hypot(q.x-f.x,q.z-f.z); if(q.hide>0&&d>2.6) continue; let s=d*(.65+.5*q.hp/q.max); for(const o of this.f) if(o!==f&&o.alive&&o.bot&&o.ai.tg===q) s+=o.team===f.team?-2:q.bot?1.5:3.5*(1.2-this.skill); if(q===tg) s-=2.5; if(q===f.by&&f.calm<2) s-=3; if(s<bs){bs=s;best=q;} } A.tg=best;
      const g=this.ring, rd=Math.hypot(f.x-g.x,f.z-g.z); let gx,gz,see=false; if(!best){ I.mx=I.mz=A.wx=A.wz=0; return; }
      const d=Math.hypot(best.x-f.x,best.z-f.z); see=d<(f.d.far||f.d.range*1.25)&&this.map.see(f.x,f.z,best.x,best.z,.15,true); A.see=see; const low=f.hp/f.max<.32;
      let it=null, id=low?14:6; for(const o of this.items){ const q=Math.hypot(o.x-f.x,o.z-f.z); if(q<id&&Math.hypot(o.x-g.x,o.z-g.z)<g.r){id=q;it=o;} } for(const o of this.orbs) if(!o.to){ const q=Math.hypot(o.x-f.x,o.z-f.z); if(q<id){id=q;it=o;} }
      const pal=this.mode==='duo'&&this.f.find(q=>q!==f&&q.alive&&q.team===f.team), pd=pal?Math.hypot(pal.x-f.x,pal.z-f.z):0;
      if(rd>g.r-1.8){ gx=g.x; gz=g.z; }
      else if(pd>9&&!see){ gx=pal.x; gz=pal.z; } // stay with your partner
      else if(it&&(low||!see||id<3)){ gx=it.x; gz=it.z; }
      else if(d>eye&&!see){ if(!A.go||Math.hypot(A.go[0]-f.x,A.go[1]-f.z)<1.6||R()<.01||Math.hypot(A.go[0]-g.x,A.go[1]-g.z)>g.r-2){ const c=this.map.props.filter(p=>p.on&&p.k==='crate'&&Math.hypot(p.x-f.x,p.z-f.z)<12&&Math.hypot(p.x-g.x,p.z-g.z)<g.r-2), a=R()*PI2, r=Math.sqrt(R())*Math.min(18,g.r-3); A.go=c.length&&R()<.6?[c[0].x,c[0].z]:[g.x+Math.sin(a)*r,g.z+Math.cos(a)*r]; } [gx,gz]=A.go; const c=this.map.props.find(p=>p.on&&p.k==='crate'&&Math.hypot(p.x-f.x,p.z-f.z)<3.5); if(c&&f.cd<=0&&!I.hold){ I.aim=Math.atan2(c.x-f.x,c.z-f.z); I.fire=true; } }
      else { const want=f.d.range*(low?1.15:.68), an=Math.atan2(f.x-best.x,f.z-best.z); if(R()<.12) A.str*=-1;
        if(see&&d<want*1.35){ const a=an+A.str*(.5+.3*R()); gx=best.x+Math.sin(a)*want; gz=best.z+Math.cos(a)*want; } else { gx=best.x; gz=best.z; } }
      gx=clamp(gx,-HALF+1,HALF-1); gz=clamp(gz,-HALF+1,HALF-1); const [px,pz]=this.map.path(f.x,f.z,gx,gz); let mx=px-f.x, mz=pz-f.z; const l=Math.hypot(mx,mz); if(l<.3) mx=mz=0; else { mx/=l; mz/=l; }
      for(const p of this.pools) if(!this.mates(p.own,f)&&p.k!=='water'){ const dx=f.x-p.x, dz=f.z-p.z, q=Math.hypot(dx,dz); if(q<p.r+1){ mx+=dx/(q||1)*1.4*sk; mz+=dz/(q||1)*1.4*sk; } } for(const s of this.storms) if(!this.mates(s.own,f)){ const dx=f.x-s.x, dz=f.z-s.z, q=Math.hypot(dx,dz); if(q<s.r+2.5){ mx+=dx/(q||1)*2; mz+=dz/(q||1)*2; } }
      // nudge off props when stuck
      if(Math.hypot(f.x-A.gx,f.z-A.gz)<.12&&l>1){ const a=R()*PI2; mx+=Math.sin(a)*1.3; mz+=Math.cos(a)*1.3; const pr=this.map.props.find(p=>p.on&&Math.hypot(p.x-f.x,p.z-f.z)<1.8); if(pr&&f.cd<=0){ I.aim=Math.atan2(pr.x-f.x,pr.z-f.z); I.fire=true; } } A.gx=f.x; A.gz=f.z;
      const m=Math.hypot(mx,mz)||1; A.wx=mx/Math.max(1,m); A.wz=mz/Math.max(1,m); A.err=(R()-.5)*(1-sk)*.55;
    }
    { const k=1-Math.exp(-9*dt); I.mx+=((A.wx||0)-I.mx)*k; I.mz+=((A.wz||0)-I.mz)*k; }
    const q=A.tg; if(!q||I.fire) return; const d=Math.hypot(q.x-f.x,q.z-f.z), v=LEAD[f.el], lt=d/v*sk; I.aim=Math.atan2(q.x+q.vx*lt-f.x,q.z+q.vz*lt-f.z)+A.err;
    if(f.surge>=1&&A.see&&d<(f.el==='water'?7:f.el==='volt'?7:4)){ if(R()<dt*2.5){ I.surge=true; I.hold=false; return; } }
    if(I.hold){ if(f.charge>=1||(!A.heavy)){ if(A.see||R()<.05){ I.hold=false; I.fire=true; A.wait=(.3+R()*.9)*(1.55-sk-.25*this.edge); } else if(d>(f.d.far||f.d.range)*2) I.hold=false; } }
    else if(f.d.far&&f.cd<=0&&A.wait<=0&&A.see&&d>f.d.range&&R()<dt*1.6){ A.heavy=true; I.hold=true; }
    else if(f.cd<=0&&A.wait<=0&&A.see&&d<f.d.range*1.05){ A.heavy=R()<(f.stolen?.55:.3); I.hold=true; }
  }
}
