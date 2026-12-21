// Turns match events into characters, effects, sound and camera moves.
import * as T from './three.js';
import { EL, FUSE } from './data.js';
import { Rig, G, toon, uTime } from './rig.js';
import { FX, COL } from './fx.js';
import { City } from './city.js';
import { Map2 } from './map.js';
import * as S from './audio.js';
import { SCR } from './screen.js';
const R=Math.random, V=new T.Vector3(), V2=new T.Vector3();

export class View {
  constructor(canvas){
    this.r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'}); this.r.shadowMap.enabled=true; this.r.shadowMap.type=T.PCFShadowMap;
    this.s=new T.Scene(); this.cam=new T.PerspectiveCamera(38,1,.5,260); this.cap=matchMedia('(pointer:coarse)').matches?1.75:2;
    const sun=this.sun=new T.DirectionalLight('#ffd9a0',2.7); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:1,far:60}); sun.shadow.bias=-.002; sun.shadow.normalBias=.04; this.s.add(sun,sun.target,new T.HemisphereLight('#ffdcec','#7a4f9a',1.75));
    this.city=new City(this.s,new Map2()); this.fx=new FX(this.s); this.fx.cam=this.cam; this.rigs=new Map(); this.shake=0; this.zoom=1; this.look=new T.Vector3(); this.dmg=[]; this.feed=[]; this.pops=[];
    const B=this.B={}, mats={}; const sh=(g,c,o={})=>new T.Mesh(g,mats[c+(o.e??.55)]||(mats[c+(o.e??.55)]=new T.MeshToonMaterial({color:c,emissive:c,emissiveIntensity:o.e??.55}))); this.sh=sh;
    B.make={ fire:()=>sh(G.sph(.2),'#ffc23e',{e:1}), fireball:()=>sh(G.sph(.42),'#ff9a1f',{e:1}), water:()=>sh(G.sph(.21),'#4dc4ff'), volt:()=>{ const m=sh(G.gem(.2),'#fff27a',{e:1}); m.scale.set(.6,.6,2.6); return m; }, earth:()=>sh(G.rock(.36),'#a39680',{e:.15}), ice:()=>{ const m=sh(G.gem(.17),'#bff3ff',{e:.7}); m.scale.set(.7,.7,2.2); return m; }, lance:()=>{ const m=sh(G.gem(.32),'#d8f9ff',{e:.8}); m.scale.set(.7,.7,3.4); return m; },
      wind:()=>{ const m=sh(G.tor(.38,.075),'#9dffdf',{e:.8}); m.rotation.order='YXZ'; m.rotation.x=1.45; return m; }, wave:()=>{ const g=new T.Group(); for(let i=0;i<5;i++){ const m=sh(G.sph(.55),i%2?'#1f8fe8':'#37b0ff',{e:.4}); m.position.set((i-2)*.62,.05,-Math.abs(i-2)*.24); m.scale.set(1,1.35-Math.abs(i-2)*.2,.75); g.add(m); const f=sh(G.sph(.3),'#e8fbff',{e:.9}); f.position.set((i-2)*.62,.68-Math.abs(i-2)*.12,.16-Math.abs(i-2)*.24); g.add(f); } return g; }, quake:()=>sh(G.rock(.5),'#8d8172',{e:.1}) };
    this.ices=[]; for(let i=0;i<8;i++){ const m=new T.Mesh(G.box(1.35,2.1,1.35,.18),new T.MeshToonMaterial({color:'#bff0ff',emissive:'#6fc8f0',emissiveIntensity:.35,transparent:true,opacity:.5})); m.visible=false; m.renderOrder=3; this.s.add(m); this.ices.push(m); }
    // aiming guide
    this.aimM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime,c:{value:new T.Color()},q:{value:0},fan:{value:0}},vertexShader:'varying vec2 u; void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u; uniform vec3 c; uniform float q,uTime,fan; void main(){ float x=abs(u.x-.5)*2.; float w=mix(1.,.12+.88*u.y,fan); if(x>w) discard; float e=step(w-.13*mix(1.,.6,fan),x); float fill=step(u.y,q); float ch=step(.5,fract(u.y*7.-uTime*(1.5+q*3.)+x*.35)); vec3 k=mix(c,vec3(1.),q>=1.?.35+.3*sin(uTime*22.):0.); gl_FragColor=vec4(k,(.2+.24*fill+.12*ch*fill+.5*e)*(1.-.55*u.y));
#include <colorspace_fragment>
 }`}); const pg=new T.PlaneGeometry(1,1); pg.rotateX(-Math.PI/2); pg.translate(0,0,-.5); this.aim=new T.Mesh(pg,this.aimM); this.aim.position.y=.09; this.aim.renderOrder=3; this.aim.visible=false; this.s.add(this.aim);
    this.you=new T.Mesh(new T.RingGeometry(.72,.86,32),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.9,depthWrite:false})); this.you.rotation.x=-Math.PI/2; this.you.position.y=.08; this.you.renderOrder=3; this.you.visible=false; this.s.add(this.you);
    this.pod=new T.Group(); const p1=new T.Mesh(G.cyl(1.5,1.65,.32,28),toonFlat('#1d1426')), p2=new T.Mesh(G.cyl(1.42,1.42,.36,28),this.podM=toonFlat('#ff5a1f')); p1.position.y=.16; p2.position.y=.19; p1.castShadow=true; p2.receiveShadow=true; this.pod.add(p1,p2); this.pod.position.set(0,0,2); this.s.add(this.pod);
    this.resize();
  }
  resize(){ const w=SCR.w,h=SCR.h; this.w=w; this.h=h; this.r.setPixelRatio(Math.min(devicePixelRatio||1,this.cap)); this.r.setSize(w,h,false); this.cam.aspect=w/h; this.cam.updateProjectionMatrix(); }
  /* ---------- menu ---------- */
  hero(id,drip,gear){ if(this.H) this.H.dispose(); this.H=new Rig(id,drip,gear,true); this.H.g.position.set(0,.37,2); this.s.add(this.H.g); this.podM.color.set(EL[this.H.def.el].c); this.H.squash=.25; this.fx.ring(0,2,2.6,this.H.def.el,.5,.35,.4); }
  heroMove(){ if(!this.H||this.H.anim) return; this.H.play('heavy',.75); setTimeout(()=>{ if(this.H){ const e=this.H.def.el; this.H.hand(V); this.fx.flash(V.x,V.y,V.z,e,2); this.fx.ring(0,2,2.4,e,.5,.3,.4); } },90); }
  menu(dt,o){ // o.view: where the fighter sits on screen
    const H=this.H; this.pod.visible=true; if(H){ H.g.visible=true; H.update(dt,o.dance?{dance:1}:{hero:1}); H.g.rotation.y=.12+(o.spin||0); H.hand(V); if(!o.dance) this.fx.aura(V.x,V.y,V.z,H.def.el,.55,dt,.16); else if(R()<dt*20) this.fx.p((R()-.5)*7,5.5,R()*4,{sh:4,c:['#ff5f8f','#5ff4ff','#ffd90f','#8dff9e'][R()*4|0],size:.16,life:2.4,vy:-1.5,vr:6,grav:.6}); }
    const port=this.w/this.h<.85, d=port?10.2:8.6, cx=o.x||0, cy=o.y||0; this.cam.fov=32; const t=performance.now()/1000;
    this.cam.position.set(Math.sin(t*.25)*.35,1.75,2+d); this.cam.lookAt(0,1.55,2); this.cam.setViewOffset(this.w,this.h,-cx*this.w,-cy*this.h,this.w,this.h); this.cam.updateProjectionMatrix(); this.sun.position.set(6,11,14); this.sun.target.position.set(0,0,0); this.sun.target.updateMatrixWorld(); this.city.ring(null); this.aim.visible=this.you.visible=false;
    this.fx.update(dt); uTime.value+=dt; this.r.render(this.s,this.cam);
  }
  portraits(ids,size=176){ // small head shots for the roster
    const out={}, s=new T.Scene(), c=new T.PerspectiveCamera(20,1,.1,40), l=new T.DirectionalLight('#ffe2b8',2.8); l.position.set(3,5,6); s.add(l,new T.HemisphereLight('#ffe6f0','#7a4f9a',1.9)); const pr=this.r.getPixelRatio(); this.r.setPixelRatio(1); this.r.setSize(size,size,false); this.r.setClearColor(0,0); const cv=document.createElement('canvas'); cv.width=cv.height=size;
    for(const id of ids){ const r=new Rig(id,0,{},true); r.g.scale.setScalar(1); s.add(r.g); for(let i=0;i<30;i++) r.update(1/30,{hero:1}); r.g.rotation.y=.35; c.position.set(0,1.95,5.2); c.lookAt(0,1.82,0); this.r.clear(); this.r.render(s,c); const x=cv.getContext('2d'); x.clearRect(0,0,size,size); x.drawImage(this.r.domElement,0,0,size,size); out[id]=cv.toDataURL(); r.dispose(); }
    this.r.setPixelRatio(pr); this.resize(); return out; }
  /* ---------- match ---------- */
  begin(g){
    this.g=g; this.end(); this.g=g; this.cam.clearViewOffset(); this.pod.visible=false; if(this.H) this.H.g.visible=false; this.dmg=[]; this.feed=[]; this.pops=[]; this.kick=null; this.zoom=1.35; this.cam.fov=38; this.cam.updateProjectionMatrix();
    for(const f of g.f){ const r=new Rig(f.id,f.drip,f.gear); r.g.position.set(f.x,0,f.z); r.ghost.visible=true; this.s.add(r.g); this.rigs.set(f,r); } this.city.props.forEach(o=>{o.visible=true;o.scale.setScalar(1)}); const f=g.me||g.f[0]; this.look.set(Math.max(-15.5,Math.min(15.5,f.x)),0,Math.max(-18,Math.min(17.5,f.z))); this.lead=null; this.warm();
  }
  // draw every effect once behind the countdown, so nothing stutters the first time it appears
  warm(){ if(this.warmed) return; this.warmed=true; const show=[], fx=this.fx; for(const L of [fx.rings,fx.decals,fx.tw,fx.bolts,fx.sp,this.ices]) for(const m of L.slice(0,2)) show.push([m,m.visible]); for(const m of [this.aim,this.you,this.city.bo,this.city.bw]) show.push([m,m.visible]); const tmp=[]; for(const k in this.B.make){ const m=this.B.make[k](); m.position.set(this.look.x,1,this.look.z); this.s.add(m); tmp.push(m); } for(const [m] of show) m.visible=true; fx.p(0,1,0,{life:.01,add:1}); fx.p(0,1,0,{life:.01}); this.r.compile(this.s,this.cam); this.r.render(this.s,this.cam); for(const [m,v] of show) m.visible=v; for(const m of tmp) m.removeFromParent(); }
  end(){ for(const r of this.rigs.values()) r.dispose(); this.rigs.clear(); for(const L of ['sm','om','im','wm']) { for(const m of (this[L]||new Map()).values()) m.removeFromParent(); this[L]=new Map(); } this.fx.clear(); this.pm=new Map(); this.ices.forEach(m=>m.visible=false); this.g=null; }
  vol(x,z){ const d=Math.hypot(x-this.look.x,z-this.look.z); return Math.max(0,1-d/21)**1.4; }
  jolt(a,x,z){ const k=x==null?1:this.vol(x,z); this.shake=Math.min(1.1,this.shake+a*k); }
  buzz(n){ if(this.vib) try{ navigator.vibrate?.(n) }catch(e){} }
  pop(txt,x,z,c,big){ this.pops.push({txt,x,z,c,big,t:0}); if(this.pops.length>7) this.pops.shift(); }
  event(k,...a){ const fx=this.fx, g=this.g, me=g&&g.me; const E={
    light:f=>{ this.rigs.get(f).play('light',.3); S.sfx('light',this.vol(f.x,f.z),f.el); }, heavy:f=>{ const r=this.rigs.get(f); r.play('heavy',.55); r.squash=.16; S.sfx('heavy',this.vol(f.x,f.z),f.el); fx.ring(f.x,f.z,1.5,f.el,.3,.4); this.jolt(f===me?.28:.08,f.x,f.z); if(f===me) this.buzz(18); },
    charged:f=>{ fx.ring(f.x,f.z,1.6,f.el,.35,.35); fx.flash(f.x,1,f.z,f.el,1.8); if(f===me){ S.sfx('charged',1); this.buzz(12); } },
    dash:f=>{ S.sfx('dash',this.vol(f.x,f.z)); fx.burst(f.x,.15,f.z,6,{sh:2,c:'#e8d3dd',size:.36,life:.4,drag:5,grow:.8},3,.3); }, dodge:f=>{ this.pop('Dodged',f.x,f.z,'#ffffff'); if(f===me) S.sfx('dodge'); },
    hurt:(f,d,src,el,o)=>{ const r=this.rigs.get(f); if(!r) return; if(!o.dot&&!o.ring){ r.mat.userData.u.uTint.value=[1,1,1,.85]; if(!r.anim||r.anim.name==='hit') r.play('hit',.26,{d:R()<.5?1:-1}); const c=COL[el]; if(c) fx.burst(f.x,1.05,f.z,5,{sh:{fire:6,water:5,volt:1,earth:4,ice:4,wind:2}[el],c:c[0],c2:c[1],size:.26,life:.34,grav:8},4.5,.9); fx.p(f.x,1.1,f.z,{sh:1,add:1,size:1,life:.12,c:'#ffffff',rot:R()*3}); }
      if(src===me||f===me||o.heavy){ const L=this.dmg.find(q=>q.f===f&&q.mine===(src===me)&&q.t<.32); if(L){ L.v+=d; L.t=0; } else this.dmg.push({f,x:f.x+(R()-.5)*.6,z:f.z,v:d,t:0,mine:src===me,me:f===me,c:el?EL[el].c2:'#d9a2ff'}); if(this.dmg.length>26) this.dmg.shift(); }
      if(f===me){ if(!o.dot||R()<.4){ S.sfx('me',.9); this.jolt(o.ring?.12:.14+d/900); this.hurtT=1; this.buzz(o.dot?8:22); } } else S.sfx('hurt',this.vol(f.x,f.z)*(src===me?1:.45)); },
    blast:(x,z,r,el,el2,o)=>{ fx.blast(x,z,r,el,{el2:o.el2}); S.sfx('blast',this.vol(x,z)); this.jolt(.2+r*.09,x,z); }, fuse:(x,z,a,b,n,src,small)=>{ this.pop(n,x,z,EL[b].c,small?0:1); if(!small||src===me) S.sfx('fuse',this.vol(x,z)*(small?.5:1)); if(src===me&&!small){ this.hit=.03; this.buzz(35); } this.onFuse?.(n,src); },
    freeze:f=>S.sfx('freeze',this.vol(f.x,f.z)), shatter:f=>{ S.sfx('shatter',this.vol(f.x,f.z)); fx.burst(f.x,1,f.z,20,{sh:4,c:'#bff3ff',c2:'#ffffff',size:.42,life:.7,grav:13},6,1); this.pop('Shattered',f.x,f.z,'#bff3ff'); },
    zap:(x,z,x2,z2,w,f)=>{ fx.bolt({x,y:1.1,z},{x:x2,y:1,z:z2},'#ffd90f',.2*w,.28,.55); fx.flash(x2,1,z2,'volt',2.2*w); S.sfx('strike',this.vol(x2,z2)*.7); }, strike:(x,z)=>{ fx.strike(x,z); S.sfx('strike',this.vol(x,z)); this.jolt(.22,x,z); },
    gust:(f,a)=>{ for(let i=0;i<34;i++){ const b=a+(R()-.5)*1.5, v=9+R()*11; fx.p(f.x+Math.sin(b),.4+R()*1.3,f.z+Math.cos(b),{sh:R()<.6?2:3,c:R()<.5?'#dcfff2':'#7af0cc',size:.2+R()*.42,life:.4,drag:2.6,vx:Math.sin(b)*v,vz:Math.cos(b)*v,grow:.6,al:.85}); } fx.ring(f.x+Math.sin(a)*2,f.z+Math.cos(a)*2,2.6,'wind',.32,.2,.6); },
    wall:w=>{ const m=new T.Group(), x=new T.Mesh(this.city.wallGeo,this.city.tm); x.castShadow=true; m.add(x,new T.Mesh(this.city.wallGeo.line,this.city.om)); m.position.set(w.x,-1.8,w.z); m.rotation.y=R()*6; this.s.add(m); this.wm.set(w,m); fx.burst(w.x,.2,w.z,10,{sh:2,c:'#c9a98f',size:.6,life:.6,drag:4,grow:.8},4,.4); }, wallgone:w=>{ const m=this.wm.get(w); if(m) m.removeFromParent(); this.wm.delete(w); fx.burst(w.x,.7,w.z,14,{sh:4,c:'#8d8172',size:.42,life:.7,grav:15},5,1); S.sfx('crate',this.vol(w.x,w.z)*.6); },
    crate:p=>{ this.city.props[g.map.props.indexOf(p)].visible=false; fx.burst(p.x,.6,p.z,16,{sh:4,c:'#c98a4b',c2:'#e8b06a',size:.42,life:.7,grav:15},6,1); fx.burst(p.x,.5,p.z,6,{sh:2,c:'#e8d3b5',size:.5,life:.5,drag:4,grow:.8},3,.5); S.sfx('crate',this.vol(p.x,p.z)); }, knock:p=>{ const o=this.city.props[g.map.props.indexOf(p)]; if(o) fx.run(.2,q=>o.scale.set(1+.14*Math.sin(q*9)*(1-q),1-.16*Math.sin(q*9)*(1-q),1+.14*Math.sin(q*9)*(1-q)),null,o); S.sfx('crate',this.vol(p.x,p.z)*.3); },
    hydrant:p=>{ this.city.props[g.map.props.indexOf(p)].visible=false; S.sfx('heavy',this.vol(p.x,p.z),'water'); fx.blast(p.x,p.z,2.2,'water'); fx.run(3.2,q=>{ for(let i=0;i<3;i++) fx.p(p.x,.2,p.z,{sh:5,c:'#8fe0ff',size:.24+R()*.2,life:.9,vy:(9+R()*4)*(1-q*.7),vx:(R()-.5)*3,vz:(R()-.5)*3,grav:17}); }); },
    pool:p=>{ const m=fx.free(fx.decals.slice(0,20)); fx.act=fx.act.filter(a=>a.key!==m); fx.setDecal(m,p.k,p.x,p.z,p.r); this.pm.set(p,m); }, poolend:p=>{ const m=this.pm.get(p); if(m) m.visible=false; this.pm.delete(p); }, change:p=>{ const m=this.pm.get(p); if(m) fx.setDecal(m,p.k,p.x,p.z,p.r); const e={shock:'volt',ice:'ice',mud:'earth',water:'water',lava:'fire'}[p.k]; fx.ring(p.x,p.z,p.r*1.1,e,.5,.3); fx.flash(p.x,.6,p.z,e,3); this.pop({shock:'Electrified',ice:'Frozen over',mud:'Mud',water:'Melted',lava:'Lava'}[p.k],p.x,p.z,EL[e].c); S.sfx(e==='volt'?'strike':'freeze',this.vol(p.x,p.z)); },
    buzz:p=>{ for(let i=0;i<4;i++){ const a=R()*6.3,b=a+1.5+R()*2,r=p.r*.85; fx.bolt({x:p.x+Math.sin(a)*r,y:.15,z:p.z+Math.cos(a)*r},{x:p.x+Math.sin(b)*r,y:.15,z:p.z+Math.cos(b)*r},'#ffe14a',.09,.25,.7); } S.sfx('light',this.vol(p.x,p.z)*.8,'volt'); }, storm:s=>{ s.m=fx.tornado(s); S.sfx('heavy',this.vol(s.x,s.z),'wind'); }, stormend:s=>{ if(s.m&&s.m.s===s) s.m.visible=false; },
    surge:f=>{ this.rigs.get(f).play('surge',1); S.sfx('surge',f===me?1:this.vol(f.x,f.z)*.6); if(f===me){ S.duck(); this.slow={t:.62,k:.62}; this.punch=1; this.buzz([20,40,20]); this.onSurge?.(f); } fx.ring(f.x,f.z,2.6,f.el,.55,.5); }, surgego:f=>{ fx.ring(f.x,f.z,4,f.el,.55,.3); fx.flash(f.x,1.2,f.z,f.el,6); this.jolt(f===me?.7:.35,f.x,f.z); S.sfx('blast',this.vol(f.x,f.z)); if(f===me) this.buzz(60); },
    ko:(f,src)=>{ S.sfx('ko',Math.max(.25,this.vol(f.x,f.z))); fx.blast(f.x,f.z,1.9,f.el,{quiet:1}); this.pop('KO',f.x,f.z,'#ffffff',1); this.jolt(.45,f.x,f.z); this.feed.push({a:src,b:f,t:0}); if(this.feed.length>4) this.feed.shift(); const r=this.rigs.get(f); r.koT=0; r.kx=(R()-.5)*3; r.kz=-R()*2; if(src===me&&me){ this.hit=.045; this.slow={t:.22,k:.5}; this.buzz([30,30,60]); } },
    steal:(f,el)=>{ fx.ring(f.x,f.z,2.4,el,.5,.4); fx.flash(f.x,1.1,f.z,el,3); S.sfx('steal',f===me?1:this.vol(f.x,f.z)*.4); if(f===me) this.onSteal?.(el); }, item:(f,k)=>{ S.sfx('item',this.vol(f.x,f.z)); fx.burst(f.x,1,f.z,10,{sh:1,add:1,c:k==='boba'?'#ff8fb3':'#5ff4ff',size:.4,life:.5},3,1); if(f===me) this.pop(k==='boba'?'Healed':'Surge up',f.x,f.z,k==='boba'?'#ff9fc0':'#5ff4ff'); },
    shrink:()=>{ S.sfx('warn'); this.onShrink?.(); }, over:w=>{ this.slow={t:1.1,k:.25}; this.onOver?.(w); },
  }[k]; E&&E(...a); }
  scale(dt){ if(this.hit>0){ this.hit-=dt; return .03; } if(this.slow){ this.slow.t-=dt; if(this.slow.t<=0) this.slow=null; else return this.slow.k; } return 1; }
  sync(map,list,make,upd){ for(const [k,m] of map) if(!list.includes(k)){ m.removeFromParent(); map.delete(k); } for(const o of list){ let m=map.get(o); if(!m){ m=make(o); map.set(o,m); this.s.add(m); } upd(o,m); } }
  frame(dt,real,aim){
    const g=this.g, me=g.me, fx=this.fx; uTime.value+=dt; let ii=0;
    for(const f of g.f){ const r=this.rigs.get(f); if(!f.alive){ if(r.g.visible===false) continue; r.ghost.visible=false; r.koT+=dt*1.25; r.g.position.x+=r.kx*dt; r.g.position.z+=r.kz*dt; r.update(dt,{ko:r.koT}); const q=Math.max(0,(r.koT-.45)/.55); r.mat.userData.u.uFade.value=r.omat.userData.fade.value=q; if(r.koT>1) r.g.visible=false; continue; }
      const p=r.g.position, bl=g.blend??1; f.rx=p.x=f.px==null?f.x:f.px+(f.x-f.px)*bl; f.rz=p.z=f.pz==null?f.z:f.pz+(f.z-f.pz)*bl;
      let da=(f.face-(r.yaw??f.face))%6.2832; if(da>3.1416) da-=6.2832; if(da<-3.1416) da+=6.2832; r.yaw=(r.yaw??f.face)+da*(1-Math.exp(-(f.cd>.12||f.holding?26:15)*dt)); r.g.rotation.y=r.yaw;
      // how hard they are speeding up, felt as a lean
      if(dt>0){ const kk=1-Math.exp(-9*dt), ax=(f.vx-(r.ovx??f.vx))/dt, az=(f.vz-(r.ovz??f.vz))/dt; r.ovx=f.vx; r.ovz=f.vz; r.ax=(r.ax||0)+(Math.max(-60,Math.min(60,ax))-(r.ax||0))*kk; r.az=(r.az||0)+(Math.max(-60,Math.min(60,az))-(r.az||0))*kk; } const sn=Math.sin(r.yaw), cs=Math.cos(r.yaw), lf=(r.ax||0)*sn+(r.az||0)*cs, ls=(r.ax||0)*cs-(r.az||0)*sn;
      const v=Math.hypot(f.vx,f.vz), sp=v/5.2, back=v>.3?(f.vx*sn+f.vz*cs)/v:1; let tw=v>.6?Math.atan2(f.vx*cs-f.vz*sn,f.vx*sn+f.vz*cs):0; if(back<-.35) tw=tw>0?tw-3.1416:tw+3.1416; tw=Math.max(-1.15,Math.min(1.15,tw))*Math.min(1,v/3);
      r.update(f.freeze>0?dt*.05:dt,{spd:Math.min(1.15,sp),back,twist:tw,lx:Math.max(-.2,Math.min(.24,lf*.0075)),lz:Math.max(-.2,Math.min(.2,-ls*.0085)),charge:f.charge,dash:f.dash>0,stun:f.stun>0,dance:g.over&&f===g.win&&g.t-(g.overT||(g.overT=g.t))>.25});
      const t=r.mat.userData.u.uTint.value; if(f.freeze>0){ t[0]=.55;t[1]=.88;t[2]=1;t[3]=.55; } else if(f.inv>.1&&f.surging>0){ const c=COL[f.el][1]; t[0]=c.r;t[1]=c.g;t[2]=c.b;t[3]=.35+.2*Math.sin(uTime.value*30); } else t[3]*=Math.exp(-13*dt);
      if(f.freeze>0&&ii<8){ const m=this.ices[ii++]; m.visible=true; m.position.set(f.x,1.02,f.z); m.rotation.y=f.face; m.scale.setScalar(f.d.big); }
      if(f.charge>.1){ r.hand(V); fx.aura(V.x,V.y-.2,V.z,f.el,f.charge,dt,.6); if(f.charge>=1&&f.stolen) fx.aura(V.x,V.y-.2,V.z,f.stolen,1,dt,.8); fx.p(V.x,V.y,V.z,{sh:0,add:1,size:.4+f.charge*1.1,life:.06,c:COL[f.el][0]}); }
      if(f.surging>0) fx.aura(f.x,.2,f.z,f.el,1,dt*2.4,1.1); else if(f.surge>=1) fx.aura(f.x,.1,f.z,f.el,.4,dt,.7);
      if(f.stolen&&R()<dt*9){ const a=uTime.value*3+f.i; fx.p(f.x+Math.sin(a)*.8,1.1,f.z+Math.cos(a)*.8,{sh:0,add:1,size:.42,life:.35,c:COL[f.stolen][0]}); }
      if(f.dash>0&&R()<dt*70){ fx.p(f.x+(R()-.5)*.5,.4+R(),f.z+(R()-.5)*.5,{sh:2,c:COL[f.el][1],size:.4,life:.28,al:.8}); } else if(v>3&&R()<dt*5) fx.p(f.x,.1,f.z,{sh:2,c:'#d9c2cf',size:.2,life:.35,grow:.8,vy:.6});
      if(f.mark&&R()<dt*5) fx.p(f.x+(R()-.5)*.7,.6+R(),f.z+(R()-.5)*.5,{sh:{fire:6,water:5,volt:1,earth:4,ice:4,wind:2}[f.mark.el],c:COL[f.mark.el][0],size:.17,life:.45,grav:f.mark.el==='water'?8:-1});
    }
    while(ii<8) this.ices[ii++].visible=false;
    this.sync(this.sm,g.shots,s=>{ const m=this.B.make[s.kind](); m.castShadow=false; return m; },(s,m)=>{ const bl=g.blend??1, sx=s.px==null?s.x:s.px+(s.x-s.px)*bl, sz=s.pz==null?s.z:s.pz+(s.z-s.pz)*bl; m.position.set(sx,s.kind==='quake'?.35:s.kind==='wave'?.55:.95+(s.kind==='earth'?Math.sin(Math.min(1,s.t/s.life)*Math.PI)*.8:0),sz); if(s.kind==='wind') m.rotation.z=uTime.value*18; else if(s.kind==='earth'||s.kind==='quake'){ m.rotation.x+=dt*9; m.rotation.z+=dt*5; } else m.rotation.y=Math.atan2(s.vx,s.vz); fx.trail(s,dt); });
    this.sync(this.om,g.orbs,o=>{ const m=this.B.make[o.el==='wind'?'wind':o.el](); m.scale.multiplyScalar(1.7); return m; },(o,m)=>{ m.position.set(o.x,1.1+Math.sin(uTime.value*4)*.15+Math.sin(Math.min(1,o.t*1.6)*Math.PI)*1.1,o.z); m.rotation.y+=dt*4; fx.aura(o.x,.6,o.z,o.el,.7,dt,.7); if(R()<dt*20) fx.p(o.x,1.1,o.z,{sh:0,add:1,size:1.7,life:.14,c:COL[o.el][0],al:.6}); });
    this.sync(this.im,g.items,o=>{ const q=new T.Group(); const M=(ge,c,y,e=.35)=>{ const m=this.sh(ge,c,{e}); m.position.y=y; m.castShadow=true; q.add(m); return m; }; if(o.k==='boba'){ M(G.cyl(.27,.2,.5),'#ffb7cd',.0); M(G.cyl(.29,.29,.07),'#fff6e8',.27); M(G.cyl(.04,.04,.4,8),'#5a2f9e',.42).rotation.z=.2; M(G.cyl(.215,.205,.14),'#4a2a33',-.17); } else { M(G.cyl(.2,.2,.5),'#1d1426',0); M(G.cyl(.215,.215,.3),'#5ff4ff',0,.9); M(G.cyl(.09,.09,.1),'#ffd66b',.3); } return q; },(o,m)=>{ m.position.set(o.x,.75+Math.sin(uTime.value*3+o.x)*.12,o.z); m.rotation.y+=dt*2; });
    for(const m of this.wm.values()) m.position.y+=(0-m.position.y)*(1-Math.exp(-20*dt));
    for(const [p,m] of this.pm){ const e=Math.min(1,p.t*5+.2)*Math.min(1,(p.dur-p.t)*2.5); m.material.uniforms.a.value=Math.min(1,(p.dur-p.t)*2.5); m.scale.set(p.r*Math.sqrt(Math.max(.01,e)),p.r*Math.sqrt(Math.max(.01,e)),1); }
    this.city.ring(g.ring);
    if(me&&me.alive){ this.you.visible=true; this.you.position.x=me.rx??me.x; this.you.position.z=me.rz??me.z; this.you.material.color.set(EL[me.el].c2); } else this.you.visible=false;
    // aiming guide on the ground
    if(aim&&me&&me.alive&&me.cd<=.1&&aim.on){ const full=me.charge>=1, w=full?{fire:.9,water:3,volt:.5,earth:1.5,ice:.7,wind:5.6}[me.el]:{fire:2.8,water:.6,volt:.45,earth:.8,ice:1.1,wind:.95}[me.el], l=full?{fire:9.5,water:9,volt:11,earth:7,ice:11.5,wind:5.4}[me.el]:me.d.range; this.aim.visible=true; this.aim.position.x=me.rx??me.x; this.aim.position.z=me.rz??me.z; this.aim.rotation.y=me.inp.aim+Math.PI; this.aim.scale.set(w,1,l); const u=this.aimM.uniforms; u.c.value.set(full&&me.stolen?EL[me.stolen].c:EL[me.el].c); u.q.value=me.charge; u.fan.value=full?(me.el==='wind'?1:0):(me.el==='fire'?1:0); } else this.aim.visible=false;
    fx.update(dt); for(const L of [this.dmg,this.feed,this.pops]) for(const o of L) o.t+=real; this.dmg=this.dmg.filter(o=>o.t<.85); this.pops=this.pops.filter(o=>o.t<(o.big?1.25:.8)); this.feed=this.feed.filter(o=>o.t<4.5);
    // camera
    const f=me&&me.alive?me:(g.over&&g.win)||this.spec&&this.spec.alive&&this.spec||(this.spec=g.alive().sort((a,b)=>b.kos-a.kos)[0]); if(f){ const am=me===f&&aim&&aim.on&&aim.man?1.7:0, L=this.lead||(this.lead={x:0,z:0}), lk=1-Math.exp(-3.2*real), mv=f.dash>0?.12:.2; L.x+=(f.vx*mv+Math.sin(me===f?f.inp.aim:0)*am-L.x)*lk; L.z+=(f.vz*mv+Math.cos(me===f?f.inp.aim:0)*am-L.z)*lk; const hx=SCR.w>SCR.h?15.5:19, cl=(v,a,b)=>v<a?a:v>b?b:v; const tx=cl((f.rx??f.x)+L.x,-hx,hx), tz=cl((f.rz??f.z)+L.z,-18,17.5), k=1-Math.exp(-(me&&me.alive?9:3)*real); this.look.x+=(tx-this.look.x)*k; this.look.z+=(tz-this.look.z)*k; }
    this.punch=(this.punch||0)*Math.exp(-1.6*real); const want=g.over?.55:1-.25*(this.punch>.2?1:0); this.zoom+=(want-this.zoom)*(1-Math.exp(-(g.over?2:4.5)*real)); this.shake*=Math.exp(-6.5*real);
    const vf=this.cam.fov*Math.PI/180, wide=this.w/this.h; const need=(wide<.85?10.4:18)/(2*Math.tan(vf/2)*wide), D=Math.max(18.5,Math.min(30,need))*this.zoom, tilt=g.over?.72:.98; const sh=this.shake*this.shake*.9, t=uTime.value*60;
    this.cam.position.set(this.look.x+Math.sin(t*1.1)*sh,Math.sin(tilt)*D+Math.sin(t*1.37)*sh,this.look.z+Math.cos(tilt)*D+Math.cos(t*.93)*sh*.6); this.cam.lookAt(this.look.x+Math.sin(t*1.7)*sh*.4,.6,this.look.z); this.cam.updateMatrixWorld();
    // move the shadow in coarse steps so its edges don't crawl
    const gx=Math.round(this.look.x/2)*2, gz=Math.round(this.look.z/2)*2; this.sun.position.set(gx+9,20,gz+9); this.sun.target.position.set(gx,0,gz); this.sun.target.updateMatrixWorld(); this.hurtT=Math.max(0,(this.hurtT||0)-real*3);
    this.r.render(this.s,this.cam);
  }
  screen(x,y,z){ V2.set(x,y,z).project(this.cam); return [(V2.x+1)/2*this.w,(1-V2.y)/2*this.h]; }
  ground(sx,sy){ V.set(sx/this.w*2-1,1-sy/this.h*2,.5).unproject(this.cam).sub(this.cam.position); const t=(.9-this.cam.position.y)/V.y; return [this.cam.position.x+V.x*t,this.cam.position.z+V.z*t]; }
}
function toonFlat(c){ return new T.MeshToonMaterial({color:c}); }
