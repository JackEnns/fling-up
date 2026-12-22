// Effects: particles, shockwaves, lightning, puddles, tornadoes, crystals.
import * as T from './three.js';
import { EL } from './data.js';
import { Builder, G, toon, outline, uTime } from './rig.js';
const R=Math.random, rr=(a,b)=>a+R()*(b-a), PI2=Math.PI*2;
const col=h=>new T.Color(h), C={}; for(const k in EL) C[k]=[col(EL[k].c),col(EL[k].c2),col(EL[k].dark)];
const WHITE=col('#ffffff'), INK=col('#1d1426'), SMOKE=col('#6b5a78'), DUST=col('#c9a98f');
export const SH={glow:0,star:1,puff:2,ring:3,shard:4,drop:5,flame:6,streak:7,cres:8};
const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.15;}`;
const FIN='\n#include <colorspace_fragment>\n';

class Particles {
  constructor(scene,max,add){
    this.max=max; this.n=0; this.P=[]; const g=new T.InstancedBufferGeometry(); g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)); g.setIndex([0,1,2,0,2,3]);
    const at=(n,s)=>{ const a=new T.InstancedBufferAttribute(new Float32Array(max*s),s); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n,a); return a; };
    this.a=at('aP',3); this.b=at('aD',4); this.c=at('aC',3); this.g=g;
    this.mesh=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,
      vertexShader:`attribute vec3 aP,aC; attribute vec4 aD; varying vec2 u; varying vec3 c; varying float s,al; void main(){u=position.xy;c=aC;s=aD.z;al=aD.w; float a=aD.y,cs=cos(a),sn=sin(a); vec2 q=position.xy; if(s>6.5&&s<7.5) q.x*=.16; q=mat2(cs,sn,-sn,cs)*q; vec4 m=viewMatrix*vec4(aP,1.); m.xy+=q*aD.x; m.z+=.35; gl_Position=projectionMatrix*m;}`,
      fragmentShader:`varying vec2 u; varying vec3 c; varying float s,al; void main(){ float d=length(u),a=0.; vec3 k=c;
        if(s<.5){ a=pow(max(0.,1.-d),2.2); }
        else if(s<1.5){ float q=abs(u.x)*abs(u.y); a=smoothstep(.06,.02,q)*step(d,.98); k=mix(c,vec3(1.),smoothstep(.45,.1,d)); }
        else if(s<2.5){ a=step(d,.92); k=mix(c*.78,c,step(length(u-vec2(-.22,.26)),.72)); k=mix(k,c*1.18,step(length(u-vec2(-.3,.36)),.3)); }
        else if(s<3.5){ a=smoothstep(.98,.92,d)*smoothstep(.62,.72,d); }
        else if(s<4.5){ float q=abs(u.x)*1.7+abs(u.y); a=step(q,.95); k=mix(c*.72,c*1.15,step(u.x,0.)); }
        else if(s<5.5){ a=step(d,.9); k=mix(c,vec3(1.),step(length(u-vec2(-.3,.32)),.24)); k=mix(k*.8,k,step(length(u-vec2(-.1,.12)),.78)); }
        else if(s<6.5){ vec2 q=u; q.x*=1.+max(0.,q.y)*1.6; q.y=q.y*.85+.12; float e=length(q); a=step(e,.8); k=mix(c,vec3(1.,.93,.55),step(length(q-vec2(0,-.2)),.42)); }
        else if(s<7.5) a=1.-smoothstep(.6,1.,abs(u.y));
        else { a=step(d,.92)*step(.7,length(u-vec2(.42,.16))); k=mix(c,vec3(1.),step(length(u-vec2(-.35,.2)),.35)*.6); }
        if(a*al<.01) discard; gl_FragColor=vec4(k,a*al); ${FIN} }`}));
    this.mesh.frustumCulled=false; this.mesh.renderOrder=add?6:5; scene.add(this.mesh);
  }
  add(p){ if(this.P.length>=this.max) this.P.shift(); this.P.push(p); }
  update(dt){ const P=this.P; let n=0; for(let i=0;i<P.length;i++){ const p=P[i]; p.t+=dt; if(p.t>=p.life) continue; const k=p.t/p.life; if(p.t>0){ const d=Math.exp(-p.drag*dt); p.vx*=d; p.vy=p.vy*d-p.grav*dt; p.vz*=d; p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt; if(p.y<.06&&p.grav>0){ p.y=.06; p.vy*=-.35; p.vx*=.6; p.vz*=.6; } p.rot+=p.vr*dt; }
      P[n]=p; const s=p.t<0?0:p.size*(p.grow?(.35+.65*Math.min(1,k*5))*(p.grow>0?1+k*p.grow:1)*(k>.65?1-(k-.65)/.35:1):1-k*k); const A=this.a.array, B=this.b.array, i3=n*3, i4=n*4; A[i3]=p.x; A[i3+1]=p.y; A[i3+2]=p.z; B[i4]=s; B[i4+1]=p.rot; B[i4+2]=p.sh; B[i4+3]=p.al*(p.fade?1-k:1); const c=p.c, e=p.c2; if(e){ this.c.array[n*3]=c.r+(e.r-c.r)*k; this.c.array[n*3+1]=c.g+(e.g-c.g)*k; this.c.array[n*3+2]=c.b+(e.b-c.b)*k; } else this.c.array.set([c.r,c.g,c.b],n*3); n++; }
    P.length=n; this.g.instanceCount=n; this.a.needsUpdate=this.b.needsUpdate=this.c.needsUpdate=true; }
}

const PK={fire:0,lava:1,water:2,shock:3,mud:4,ice:5,scorch:6,acid:7};
const poolMat=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime,k:{value:0},a:{value:1},s:{value:0},R:{value:1}},
  vertexShader:`varying vec2 u; void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:NOISE+`varying vec2 u; uniform float uTime,k,a,s,R; void main(){ float t=uTime,d=length(u),an=atan(u.y,u.x); vec2 w=u*R; float edge=.86+.1*sin(an*5.+s)+.05*sin(an*9.-s*2.); d/=edge; if(d>1.) discard; vec3 c=vec3(1.); float al=1.;
    float rim=step(.9,d);
    if(k<.5){ float n=fbm(w*1.6+vec2(0,-t*2.2)); float f=n+.35*(1.-d); c=mix(vec3(.75,.1,.02),vec3(1.,.42,.03),step(.42,f)); c=mix(c,vec3(1.,.83,.2),step(.6,f)); al=step(.3+d*.22,n+.12)*.92; }
    else if(k<1.5){ float n=fbm(w*1.1+vec2(t*.16,-t*.1)); c=mix(vec3(1.,.72,.12),vec3(1.,.27,.02),step(.44,n)); c=mix(c,vec3(.27,.06,.05),step(.57,n)); c=mix(c,vec3(.2,.05,.06),rim); }
    else if(k<2.5){ float n=ns(w*1.6+vec2(t*.5,t*.3)); float q=abs(n-.5); c=mix(vec3(.05,.45,.86),vec3(.13,.62,.95),step(.5,n)); c=mix(c,vec3(.75,.96,1.),step(q,.035)); c=mix(c,vec3(.8,.97,1.),rim); al=.86; }
    else if(k<3.5){ float n=ns(w*1.6+vec2(t*.5,t*.3)); c=mix(vec3(.05,.35,.8),vec3(.12,.5,.95),step(.5,n)); float z=abs(ns(w*1.5+vec2(floor(t*14.)*1.7,0.))-.5); c=mix(c,vec3(1.,.95,.35),step(z,.05)); c=mix(c,vec3(1.),step(z,.018)); c=mix(c,vec3(1.,.93,.3),rim); al=.92; }
    else if(k<4.5){ float n=fbm(w*1.3+vec2(t*.07)); c=mix(vec3(.24,.14,.07),vec3(.38,.23,.11),step(.48,n)); c=mix(c,vec3(.6,.42,.24),step(.66,n)); c=mix(c,vec3(.17,.09,.05),rim); al=.95; }
    else if(k<5.5){ float n=abs(ns(w*.9+s)-.5), m=abs(ns(w*1.7-s)-.5); c=mix(vec3(.62,.9,1.),vec3(.8,.96,1.),step(.5,ns(w*.7))); c=mix(c,vec3(1.),step(n,.02)); c=mix(c,vec3(.45,.75,.95),step(m,.012)); c=mix(c,vec3(1.),rim); al=.86; }
    else if(k>6.5){ float n=ns(w*1.5+vec2(t*.25,-t*.2)), b=ns(w*3.4+vec2(-t*.4,t*.5)); c=mix(vec3(.1,.5,.14),vec3(.24,.86,.29),step(.45,n)); c=mix(c,vec3(.85,1.,.42),step(.74,b)); c=mix(c,vec3(.07,.3,.12),rim); al=.88; }
    else { c=vec3(.08,.04,.1); al=smoothstep(1.,.35,d)*.6; }
    gl_FragColor=vec4(c,al*a); ${FIN} }`});
const ringMat=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{p:{value:0},c:{value:WHITE.clone()},c2:{value:WHITE.clone()},w:{value:.25}},
  vertexShader:`varying vec2 u; void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 u; uniform float p,w; uniform vec3 c,c2; void main(){ float d=length(u), e=1.-pow(1.-p,3.), i=e-w*(1.-p); if(d>e||d<i) discard; vec3 k=mix(c,c2,step(i+(e-i)*.6,d)); gl_FragColor=vec4(k,(1.-p*p)*.95); ${FIN} }`});
const stormMat=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uTime,a:{value:1},c:{value:WHITE.clone()},c2:{value:WHITE.clone()},d:{value:0}},
  vertexShader:`varying vec2 u; uniform float uTime; void main(){u=uv; vec3 p=position; float w=u.y*u.y*.35; p.x+=sin(uTime*5.+u.y*4.)*w; p.z+=cos(uTime*4.3+u.y*4.)*w; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:NOISE+`varying vec2 u; uniform float uTime,a,d; uniform vec3 c,c2; void main(){ float x=u.x*6.+u.y*3.5-uTime*(3.2+d*1.5); float n=ns(vec2(mod(x,6.)*1.,u.y*5.+d*9.))*.6+.4*ns(vec2(mod(x*2.,12.),u.y*11.)); if(n<.4) discard; vec3 q=mix(c,c2,step(.58,n)); gl_FragColor=vec4(q,a*(.95-.3*u.y)); ${FIN} }`});

export class FX {
  constructor(scene){
    this.scene=scene; this.n=new Particles(scene,900,false); this.a=new Particles(scene,700,true); this.q=1; this.shake=0;
    const plane=new T.PlaneGeometry(2,2);
    const mk=(n,f)=>Array.from({length:n},()=>{ const m=f(); m.visible=false; scene.add(m); return m; });
    this.rings=mk(20,()=>{ const m=new T.Mesh(plane,ringMat()); m.rotation.x=-Math.PI/2; m.renderOrder=3; return m; });
    this.decals=mk(28,()=>{ const m=new T.Mesh(plane,poolMat()); m.rotation.x=-Math.PI/2; m.renderOrder=1; return m; });
    const cone=new T.CylinderGeometry(1,.28,1,24,8,true); cone.translate(0,.5,0);
    this.tw=mk(5,()=>{ const g=new T.Group(); for(let i=0;i<2;i++){ const m=new T.Mesh(cone,stormMat()); m.material.uniforms.d.value=i; m.scale.set(i?.62:1,1,i?.62:1); m.renderOrder=4; g.add(m); } return g; });
    this.bolts=mk(26,()=>{ const g=new T.BufferGeometry(), a=new T.BufferAttribute(new Float32Array(13*2*3),3); a.setUsage(T.DynamicDrawUsage); g.setAttribute('position',a); const ix=[]; for(let i=0;i<12;i++) ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2); g.setIndex(ix); const m=new T.Mesh(g,new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide})); m.frustumCulled=false; m.renderOrder=7; return m; });
    // crystal and rock bursts
    const spikes=(c,c2,g)=>{ const b=new Builder(); for(let i=0;i<11;i++){ const a=i*2.4, r=.18+.78*Math.sqrt(i/11), h=1.75-r*1.0; const ge=memoCone; b.add(ge,i%3?c:c2,Math.sin(a)*r,h*.32,Math.cos(a)*r,{sy:h,sx:.8,sz:.8,rx:Math.cos(a)*r*.75,rz:-Math.sin(a)*r*.75,g},-1); } return b.merge(); };
    const memoCone=new T.ConeGeometry(.2,1,5); memoCone.flat=1; const tm=toon('#ffffff',.25), om=outline(.03); this.sg={ice:spikes('#8fe0ff','#e8fbff',.35),earth:spikes('#8d8172','#a99c88',0),fire:spikes('#ff6a1f','#ffc23e',.9)};
    this.sp=mk(8,()=>{ const g=new T.Group(); const a=new T.Mesh(this.sg.ice,tm), b=new T.Mesh(this.sg.ice.line,om); a.castShadow=true; g.add(a,b); return g; });
    this.act=[]; this.v=new T.Vector3(); this.cam=null;
  }
  free(L){ return L.find(m=>!m.visible)||L[0]; }
  p(x,y,z,o){ const c=typeof o.c==='string'?col(o.c):o.c||WHITE; (o.add?this.a:this.n).add({x,y,z,vx:0,vy:0,vz:0,life:.5,size:.3,rot:0,vr:0,grav:0,drag:0,al:1,sh:0,t:-(o.delay||0),grow:0,...o,c}); }
  burst(x,y,z,n,o,v=5,up=.6){ for(let i=0;i<n*this.q;i++){ const a=R()*PI2, e=R()*up, s=v*rr(.35,1); this.p(x,y,z,{...o,vx:Math.sin(a)*Math.cos(e*1.5)*s,vz:Math.cos(a)*Math.cos(e*1.5)*s,vy:Math.sin(e*1.5)*s,size:o.size*rr(.6,1.3),life:o.life*rr(.6,1.2),rot:o.sh===6?rr(-.4,.4):R()*6,vr:o.sh===6?0:rr(-6,6)}); } }
  ring(x,z,r,el,t=.45,w=.3,y=.07){ const m=this.free(this.rings), c=C[el]||[WHITE,WHITE]; m.visible=true; m.position.set(x,y,z); m.scale.set(r,r,1); const u=m.material.uniforms; u.c.value.copy(c[0]); u.c2.value.copy(c[1]); u.w.value=w; this.run(t,p=>u.p.value=p,()=>m.visible=false,m); }
  run(t,f,end,key){ if(key) this.act=this.act.filter(a=>a.key!==key); this.act.push({t:0,d:t,f,end,key}); f(0); }
  flash(x,y,z,el,s=2.4){ this.p(x,y,z,{sh:0,add:1,size:s,life:.22,c:C[el][0],al:.9}); this.p(x,y,z,{sh:1,add:1,size:s*.75,life:.18,c:C[el][1],rot:R()*3}); }
  bolt(a,b,c='#ffe14a',w=.16,t=.24,j=.5){ for(const [cc,ww] of [[c,w],['#ffffff',w*.42]]){ const m=this.free(this.bolts); m.visible=true; m.material.color.set(cc); const pos=m.geometry.attributes.position; let last=-1;
      const draw=k=>{ const fr=Math.floor(k*6); if(fr===last&&k<1) { m.material.opacity=1-k*k; return; } last=fr; const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,l=Math.hypot(dx,dy,dz)||1; const cv=this.v.copy(this.cam.position).sub(a).normalize(); let sx=dy*cv.z-dz*cv.y, sy=dz*cv.x-dx*cv.z, sz=dx*cv.y-dy*cv.x; const sl=Math.hypot(sx,sy,sz)||1; sx/=sl;sy/=sl;sz/=sl;
        const J=m.J||(m.J=[]); if(ww===w) this.J=[]; for(let i=0;i<=12;i++){ const e=i/12, env=Math.sin(e*Math.PI); const q=ww===w?(this.J[i]=[(R()-.5)*2,(R()-.5)*2]):(this.J?.[i]||[0,0]); const o=q[0]*j*env*Math.min(1,l/5), v=q[1]*j*env*.5, W=ww*(1-e*.4); const px=a.x+dx*e+sx*o, py=a.y+dy*e+sy*o+v, pz=a.z+dz*e+sz*o; pos.setXYZ(i*2,px-sx*W,py-sy*W,pz-sz*W); pos.setXYZ(i*2+1,px+sx*W,py+sy*W,pz+sz*W); } pos.needsUpdate=true; m.material.opacity=1-k*k; };
      this.run(t,draw,()=>m.visible=false,m); } }
  strike(x,z,c='#ffe14a'){ const b={x,y:.05,z}; this.bolt({x:x+rr(-1.5,1.5),y:11,z:z-2},b,c,.3,.3,1.1); this.flash(x,.6,z,'volt',4.2); this.ring(x,z,2,'volt',.35); this.scorch(x,z,1); this.burst(x,.3,z,9,{sh:7,c:C.volt[1],size:.42,life:.35,grav:14,add:1},9,1); }
  scorch(x,z,r,t=2.4){ const m=this.free(this.decals); this.setDecal(m,'scorch',x,z,r); this.run(t,p=>m.material.uniforms.a.value=1-p*p,()=>m.visible=false,m); }
  setDecal(m,k,x,z,r){ m.visible=true; m.position.set(x,.03+R()*.02,z); m.scale.set(r,r,1); const u=m.material.uniforms; u.k.value=PK[k]; u.s.value=R()*50; u.R.value=r; u.a.value=1; }
  spikes(x,z,r,el,t=.9){ const m=this.free(this.sp); m.visible=true; m.children[0].geometry=this.sg[el]; m.children[1].geometry=this.sg[el].line; m.position.set(x,0,z); m.rotation.y=R()*6; this.run(t,p=>{ const s=p<.16?Math.sin(p/.16*1.9)/Math.sin(1.9)*1.05:p>.75?1-(p-.75)/.25:1; m.scale.set(r,Math.max(.01,s)*r*.9,r); },()=>m.visible=false,m); }
  blast(x,z,r,el,o={}){
    this.flash(x,.8,z,el,r*1.7); this.ring(x,z,r*1.12,el,.5,.34); this.scorch(x,z,r*.8); const c=C[el], n=Math.round(r*4);
    if(el==='fire'){ this.burst(x,.6,z,n*1.3,{sh:6,c:c[1],c2:c[0],size:.75,life:.55,drag:4,grav:-3,grow:.4},r*3.6,.9); this.burst(x,.7,z,n*.7,{sh:2,c:SMOKE,size:.62,life:.85,drag:3,grav:-2.2,grow:.8,delay:.06},r*2.4,.9); this.burst(x,.6,z,n,{sh:7,c:c[1],size:.5,life:.5,grav:10,add:1},r*4.6,.9); }
    else if(el==='water'){ this.burst(x,.4,z,n*2,{sh:5,c:c[0],c2:c[1],size:.3,life:.75,grav:15},r*3.4,1); this.burst(x,.3,z,n*.7,{sh:2,c:c[1],size:.5,life:.45,drag:4,grow:.6},r*3,.4); }
    else if(el==='volt'){ this.burst(x,.8,z,n*1.4,{sh:1,c:c[0],size:.5,life:.4,drag:3,add:1},r*4,.9); for(let i=0;i<5;i++){ const a=i*1.257+R(); this.bolt({x,y:.8,z},{x:x+Math.sin(a)*r,y:.2,z:z+Math.cos(a)*r},'#ffe14a',.13,.26,.6); } }
    else if(el==='earth'){ this.burst(x,.4,z,n*1.1,{sh:4,c:col('#8d8172'),size:.42,life:.8,grav:16},r*3.4,1); this.burst(x,.3,z,n,{sh:2,c:DUST,size:.7,life:.75,drag:4,grow:.9},r*3.4,.3); if(!o.quiet) this.spikes(x,z,r*.62,'earth',.7); }
    else if(el==='ice'){ this.burst(x,.6,z,n*1.7,{sh:4,c:c[0],c2:c[1],size:.36,life:.7,grav:12},r*3.8,1); this.burst(x,.4,z,n*.7,{sh:2,c:c[1],size:.6,life:.6,drag:4,grow:.8},r*2.8,.4); this.spikes(x,z,r*.6,'ice',.9); }
    else if(el==='wind'){ this.ring(x,z,r*.8,el,.35,.2,.8); this.ring(x,z,r*1.1,el,.45,.15,1.4); this.burst(x,.6,z,n*1.2,{sh:2,c:c[1],size:.45,life:.5,drag:4,grow:.7},r*4,.6); }
    else if(el==='sound'){ this.ring(x,z,r*.75,el,.3,.16,.5); this.ring(x,z,r*1.2,el,.6,.1,1); this.burst(x,.7,z,n,{sh:1,c:c[1],c2:c[0],size:.4,life:.45,drag:3,add:1},r*4,.8); }
    else if(el==='metal'){ this.burst(x,.6,z,n*1.3,{sh:4,c:c[1],c2:c[0],size:.34,life:.7,grav:14},r*4,1); this.burst(x,.6,z,n,{sh:7,c:col('#ffc53d'),size:.5,life:.4,grav:9,add:1},r*4.6,.9); }
    else if(el==='toxic'){ this.burst(x,.4,z,n*1.8,{sh:5,c:c[0],c2:c[1],size:.34,life:.8,grav:14},r*3.4,1); this.burst(x,.5,z,n*.8,{sh:2,c:c[0],size:.7,life:1,drag:3,grav:-1.4,grow:.9,al:.7},r*2.2,.7); }
    else if(el==='shadow'){ this.burst(x,.5,z,n*1.3,{sh:6,c:c[2],c2:c[0],size:.75,life:.6,drag:4,grav:-3,grow:.4},r*3.4,.9); this.burst(x,.6,z,n*.6,{sh:0,c:c[0],size:.8,life:.4,drag:4,add:1},r*3,.8); }
    else if(el==='moon'){ this.ring(x,z,r*.7,el,.6,.12,.5); this.burst(x,.7,z,n*1.3,{sh:8,c:c[1],c2:c[0],size:.42,life:.75,drag:2.5,grav:-1.5},r*3,1); this.burst(x,.5,z,n,{sh:1,c:c[1],size:.4,life:.6,drag:3,add:1},r*3.8,.9); }
    if(o.el2&&o.el2!==el){ const e=C[o.el2]; this.burst(x,.7,z,n,{sh:{fire:6,water:5,volt:1,earth:4,ice:4,wind:2,moon:8,sound:3,metal:4,toxic:5,shadow:6}[o.el2],c:e[0],c2:e[1],size:.45,life:.6,grav:8},r*4,1); this.ring(x,z,r*.75,o.el2,.6,.3); }
  }
  trail(s,dt){ const c=C[s.el], x=s.x, z=s.z, y=s.kind==='quake'?.25:.95; s.tr=(s.tr||0)+dt*this.q; const step={fire:.022,fireball:.012,water:.035,wave:.012,volt:.02,earth:.05,quake:.014,ice:.035,lance:.014,wind:.03,moon:.03,orb:.018,sound:.02,metal:.03,hook:.016,toxic:.03,can:.03,shade:.016}[s.kind]||.03;
    while(s.tr>step){ s.tr-=step; const j=.12;
      if(s.kind==='fire') this.p(x+rr(-j,j),y,z+rr(-j,j),{sh:6,c:C.fire[1],c2:C.fire[0],size:.3,life:.24,rot:rr(-.4,.4),vy:1});
      else if(s.kind==='fireball'){ this.p(x+rr(-.25,.25),y+rr(-.2,.25),z+rr(-.25,.25),{sh:6,c:C.fire[1],c2:C.fire[0],size:.55,life:.38,rot:rr(-.4,.4),vy:1.8}); if(R()<.3) this.p(x,y,z,{sh:2,c:SMOKE,size:.35,life:.6,vy:1.5,grow:1,delay:.1}); }
      else if(s.kind==='water') this.p(x+rr(-j,j),y,z+rr(-j,j),{sh:5,c:c[1],size:.13,life:.35,grav:9,vy:1});
      else if(s.kind==='wave'){ const w=rr(-1.5,1.5); this.p(x+Math.cos(s.a)*w,.5+R()*.9,z-Math.sin(s.a)*w,{sh:R()<.6?5:2,c:R()<.5?c[1]:c[0],size:rr(.2,.42),life:.5,grav:9,vy:rr(1,4),vx:s.vx*.25,vz:s.vz*.25}); }
      else if(s.kind==='volt') this.p(x+rr(-j,j),y+rr(-j,j),z+rr(-j,j),{sh:1,add:1,c:c[0],size:.3,life:.2,rot:R()*3});
      else if(s.kind==='earth') this.p(x,y,z,{sh:2,c:DUST,size:.22,life:.35,grow:.6});
      else if(s.kind==='quake'){ this.p(x+rr(-.7,.7),.1,z+rr(-.7,.7),{sh:4,c:col('#8d8172'),size:rr(.25,.5),life:.5,grav:14,vy:rr(3,6),vr:rr(-6,6)}); this.p(x+rr(-.8,.8),.2,z+rr(-.8,.8),{sh:2,c:DUST,size:.55,life:.55,vy:1,grow:.8}); }
      else if(s.kind==='ice') this.p(x,y,z,{sh:4,c:c[1],size:.14,life:.3,grav:3,vr:5});
      else if(s.kind==='lance'){ this.p(x+rr(-.2,.2),y+rr(-.2,.2),z+rr(-.2,.2),{sh:4,c:c[1],c2:c[0],size:.26,life:.45,grav:5,vr:7}); this.p(x,y,z,{sh:0,add:1,c:c[0],size:.8,life:.2}); }
      else if(s.kind==='sound'){ const w=rr(-1,1)*s.wide; this.p(x+Math.cos(s.a)*w,y+rr(-.3,.3),z-Math.sin(s.a)*w,{sh:R()<.3?1:0,add:1,c:R()<.5?c[1]:c[0],size:.3,life:.25}); }
      else if(s.kind==='metal') this.p(x,y,z,{sh:7,add:1,c:c[1],size:.22,life:.14,rot:-s.a+1.57});
      else if(s.kind==='hook'){ this.p(x,y,z,{sh:0,add:1,c:'#7fe0ff',size:.7,life:.3}); this.p(s.own.x+(x-s.own.x)*R(),y,s.own.z+(z-s.own.z)*R(),{sh:1,add:1,c:'#7fe0ff',size:.22,life:.18}); }
      else if(s.kind==='toxic'||s.kind==='can') this.p(x+rr(-.15,.15),y,z+rr(-.15,.15),{sh:5,c:c[0],c2:c[1],size:rr(.12,.24),life:.5,grav:9,vy:1});
      else if(s.kind==='shade'){ this.p(x+rr(-.25,.25),y+rr(-.5,.3),z+rr(-.25,.25),{sh:6,c:c[2],c2:c[0],size:.5,life:.4,vy:1.2,rot:rr(-.4,.4)}); if(R()<.3) this.p(x,y,z,{sh:0,add:1,c:c[0],size:.7,life:.2}); }
      else if(s.kind==='moon') this.p(x+rr(-.1,.1),y,z+rr(-.1,.1),{sh:R()<.3?1:0,add:1,c:R()<.5?c[1]:c[0],size:R()<.3?.2:.34,life:.32,rot:R()*3});
      else if(s.kind==='orb'){ this.p(x+rr(-.3,.3),y+rr(-.3,.3),z+rr(-.3,.3),{sh:1,add:1,c:c[1],size:rr(.18,.36),life:.5,rot:R()*3}); this.p(x,y,z,{sh:0,add:1,c:c[0],size:1.2,life:.26}); }
      else if(s.kind==='wind') this.p(x+rr(-.3,.3),y,z+rr(-.3,.3),{sh:2,c:c[1],size:.17,life:.28,grow:.4}); } }
  aura(x,y,z,el,k,dt,r=.7){ if(R()<dt*(16+50*k)*this.q){ const a=R()*PI2, s={fire:6,water:5,volt:1,earth:4,ice:4,wind:2,moon:8,sound:3,metal:4,toxic:5,shadow:6}[el]; this.p(x+Math.sin(a)*r*(1.6-k*.5),y+rr(0,.4),z+Math.cos(a)*r*(1.6-k*.5),{sh:s,add:el==='volt'?1:0,c:C[el][0],c2:C[el][1],size:.12+.16*k,life:.4,vx:-Math.sin(a)*1.6,vz:-Math.cos(a)*1.6,vy:2+k*2.5,rot:s===6?0:R()*3,vr:s===6?0:4}); } }
  tornado(s){ const m=this.free(this.tw); m.visible=true; m.s=s; for(const c of m.children){ const u=c.material.uniforms, a=C[s.el], b=C[s.el2||s.el]; u.c.value.copy(a[0]); u.c2.value.copy(s.el2?b[1]:a[1]); } return m; }
  tick(dt){ // tornado follow and debris
    for(const m of this.tw) if(m.visible){ const s=m.s; if(!s) continue; const e=Math.min(1,s.t*4)*Math.min(1,Math.max(0,(s.dur-s.t)*3)); const tk=1-Math.exp(-18*dt); if(!m.on||m.on!==s){ m.on=s; m.position.set(s.x,0,s.z); } m.position.x+=(s.x-m.position.x)*tk; m.position.z+=(s.z-m.position.z)*tk; m.scale.set(s.r*e+.01,(2.4+s.r*.75)*e+.01,s.r*e+.01); if(R()<dt*46*this.q){ const a=R()*PI2, r=s.r*rr(.3,1.1); this.p(s.x+Math.sin(a)*r,rr(.1,2.5),s.z+Math.cos(a)*r,{sh:{fire:6,water:5,volt:1,earth:4,ice:4,wind:2,moon:8,sound:3,metal:4,toxic:5,shadow:6}[s.el],c:C[s.el][0],c2:C[s.el2||s.el][1],size:rr(.18,.42),life:.5,vx:Math.cos(a)*8,vz:-Math.sin(a)*8,vy:3,vr:5}); } } }
  update(dt){ for(let i=0;i<this.act.length;i++){ const a=this.act[i]; a.t+=dt; const p=Math.min(1,a.t/a.d); a.f(p); if(p>=1){ a.dead=1; a.end?.(); } } this.act=this.act.filter(a=>!a.dead); this.tick(dt); this.n.update(dt); this.a.update(dt); }
  clear(){ for(const L of [this.rings,this.decals,this.tw,this.bolts,this.sp]) for(const m of L) m.visible=false; this.act=[]; this.n.P.length=this.a.P.length=0; }
}
export { C as COL };
