// Fighters: built from soft shapes, merged into one skinned mesh each, and animated entirely in code.
import * as T from './three.js';
import { FIGHTERS, DRIPS, GEAR, EL } from './data.js';

export const uTime = { value: 0 };
const grad = new T.DataTexture(new Uint8Array([95,150,215,255]), 4, 1, T.RedFormat);
grad.minFilter = grad.magFilter = T.NearestFilter; grad.needsUpdate = true;

// Cel shading with glow, wobble, rim light and a full-body tint (for hits and freezing)
export function toon(rim='#000000', rimAmt=.5) {
  const m = new T.MeshToonMaterial({ vertexColors:true, gradientMap:grad });
  const u = m.userData.u = { uTime, uRim:{value:new T.Color(rim).multiplyScalar(rimAmt)}, uTint:{value:[1,1,1,0]}, uFade:{value:0} };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = 'attribute vec3 aFx; varying vec3 vFx; uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>
       vFx=aFx; transformed+=aFx.y*vec3(sin(uTime*9.+position.y*9.+position.x*6.),.7*sin(uTime*13.+position.x*11.),cos(uTime*8.+position.y*7.))*.06;`);
    s.fragmentShader = 'varying vec3 vFx; uniform vec3 uRim; uniform vec4 uTint; uniform float uFade; uniform float uTime;\n' + s.fragmentShader.replace('#include <opaque_fragment>',
      `if(uFade>0.){ float n=fract(sin(dot(floor(gl_FragCoord.xy/3.),vec2(12.9,78.2)))*43758.5); if(n<uFade) discard; }
       outgoingLight=mix(outgoingLight,diffuseColor.rgb*(1.05+.12*sin(uTime*7.)),vFx.x);
       float rim=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.6); outgoingLight+=uRim*step(.42,rim)*(1.-vFx.x);
       outgoingLight=mix(outgoingLight,uTint.rgb,uTint.a);
       #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'toon1';
  return m;
}
export function outline(w=.028, col='#1d1426') {
  const m = new T.MeshBasicMaterial({ color:col, side:T.BackSide });
  m.userData.w = { value:w }; m.userData.fade = { value:0 };
  m.onBeforeCompile = s => {
    s.uniforms.uW = m.userData.w; s.uniforms.uTime = uTime; s.uniforms.uFade = m.userData.fade;
    s.vertexShader = 'attribute vec3 aFx; attribute vec3 aN; uniform float uW; uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>
       transformed+=aFx.y*vec3(sin(uTime*9.+position.y*9.+position.x*6.),.7*sin(uTime*13.+position.x*11.),cos(uTime*8.+position.y*7.))*.06;
       transformed+=aN*uW*aFx.z;`);
    s.fragmentShader = 'uniform float uFade;\n' + s.fragmentShader.replace('#include <opaque_fragment>',
      `if(uFade>0.){ float n=fract(sin(dot(floor(gl_FragCoord.xy/3.),vec2(12.9,78.2)))*43758.5); if(n<uFade) discard; }
       #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'outl1';
  return m;
}

const cache = {};
export const Q = { hi:false }; // full detail is only used close up, on the menu
const memo = (k, f) => cache[k+Q.hi] || (cache[k+Q.hi] = f()), q=(h,l)=>Q.hi?h:l;
export const G = {
  box:(w,h,d,r=.06)=>memo(`b${w},${h},${d},${r}`,()=>new T.RoundedBoxGeometry(w,h,d,q(2,1),Math.min(r,w/2,h/2,d/2))),
  // plain box for scenery: a tenth of the triangles. aC keeps its outline closed at the corners
  slab:(w,h,d)=>memo(`l${w},${h},${d}`,()=>{ const p=[], n=[], c=[]; for(let a=0;a<3;a++) for(const s of [1,-1]) for(const [u,v] of s>0?[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]:[[-1,-1],[1,1],[1,-1],[-1,-1],[-1,1],[1,1]]){ const q=[0,0,0]; q[a]=s; q[(a+1)%3]=u; q[(a+2)%3]=v; c.push(...q); p.push(q[0]*w/2,q[1]*h/2,q[2]*d/2); n.push(a===0?s:0,a===1?s:0,a===2?s:0); } const g=new T.BufferGeometry(); for(const [k,L] of [['position',p],['normal',n],['aC',c]]) g.setAttribute(k,new T.BufferAttribute(new Float32Array(L),3)); return g; }),
  sph:(r)=>memo('s'+r,()=>new T.SphereGeometry(r,q(16,r<.12?7:11),q(12,r<.12?5:8))),
  cap:(r,l)=>memo(`c${r},${l}`,()=>new T.CapsuleGeometry(r,l,q(4,2),q(12,8))),
  cyl:(a,b,h,n=14)=>memo(`y${a},${b},${h},${n}`,()=>new T.CylinderGeometry(a,b,h,q(n,Math.max(6,Math.ceil(n*.75))))),
  cone:(r,h,n=8)=>memo(`o${r},${h},${n}`,()=>new T.ConeGeometry(r,h,q(n,Math.min(n,6)),q(3,2))),
  tor:(r,t,arc=6.2832)=>memo(`t${r},${t},${arc}`,()=>new T.TorusGeometry(r,t,q(8,5),q(20,12),arc)),
  // a crescent: a ring that thins out to points at both ends
  cres:(r,t,arc=4.4)=>memo(`k${r},${t},${arc}`,()=>{ const n=q(26,16), m=q(8,6), P=[], N=[], I=[]; for(let i=0;i<=n;i++){ const a=(i/n-.5)*arc, w=t*Math.max(.02,Math.sin(i/n*Math.PI)**.8), k=r-t+w; for(let j=0;j<=m;j++){ const b=j/m*Math.PI*2, c=Math.cos(b), s=Math.sin(b); P.push(Math.cos(a)*(k+w*c),Math.sin(a)*(k+w*c),w*s*.6); N.push(Math.cos(a)*c,Math.sin(a)*c,s); } } for(let i=0;i<n;i++) for(let j=0;j<m;j++){ const a=i*(m+1)+j, b=a+m+1; I.push(a,b,a+1,b,b+1,a+1); } const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3)); g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N),3)); g.setIndex(I); return g; }),
  rock:(r)=>memo('r'+r,()=>{const g=new T.DodecahedronGeometry(r);g.flat=1;return g}),
  gem:(r)=>memo('g'+r,()=>{const g=new T.OctahedronGeometry(r);g.flat=1;return g}),
};

// Collects coloured parts and merges them into one mesh
export class Builder {
  constructor(){ this.list=[]; this.thin=[]; }
  add(geo, color, x,y,z, o={}, bone=0, bx=0,by=0,bz=0){
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    const M = new T.Matrix4().compose(new T.Vector3(x,y,z), new T.Quaternion().setFromEuler(new T.Euler(o.rx||0,o.ry||0,o.rz||0)).premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),o.wy||0)),
      new T.Vector3((o.sx||1)*(o.k||1),(o.sy||1)*(o.k||1),(o.sz||1)*(o.k||1)));
    g.applyMatrix4(M); g.translate(bx,by,bz);
    const n=g.attributes.position.count, P=g.attributes.position, N=g.attributes.normal, K=g.attributes.aC, qr=K&&new T.Quaternion().setFromRotationMatrix(M);
    const col=new T.Color(color), c2=o.c2?new T.Color(o.c2):null, C=new Float32Array(n*3), F=new Float32Array(n*3), A=new Float32Array(n*3);
    g.computeBoundingBox(); const bb=g.boundingBox, h=bb.max.y-bb.min.y||1, cc=new T.Color(), v=new T.Vector3(), ctr=new T.Vector3(x+bx,y+by,z+bz);
    for(let i=0;i<n;i++){
      cc.copy(col); if(c2) cc.lerp(c2,Math.pow((P.getY(i)-bb.min.y)/h,1));
      C.set([cc.r,cc.g,cc.b],i*3);
      F.set([o.g||0,(o.s||0)*(o.sTop?Math.max(0,(P.getY(i)-bb.min.y)/h):1),o.o??1],i*3);
      if(K) v.set(K.getX(i),K.getY(i),K.getZ(i)).applyQuaternion(qr); else if(geo.flat) v.set(P.getX(i),P.getY(i),P.getZ(i)).sub(ctr).normalize(); else v.set(N.getX(i),N.getY(i),N.getZ(i));
      A.set([v.x,v.y,v.z],i*3);
    }
    for(const k of Object.keys(g.attributes)) if(k!=='position'&&k!=='normal') g.deleteAttribute(k);
    g.setAttribute('color',new T.BufferAttribute(C,3)); g.setAttribute('aFx',new T.BufferAttribute(F,3)); g.setAttribute('aN',new T.BufferAttribute(A,3));
    if(bone>=0){ const si=new Uint16Array(n*4), sw=new Float32Array(n*4); for(let i=0;i<n;i++){si[i*4]=bone;sw[i*4]=1}
      g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4)); g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4)); }
    (o.o===0?this.thin:this.list).push(g); return this;
  }
  // the outline copy skips small parts that have no outline
  merge(){ const g=T.mergeGeometries([...this.list,...this.thin],false); g.line=T.mergeGeometries(this.list,false); for(const x of [...this.list,...this.thin]) x.dispose(); this.list=[]; this.thin=[]; return g; }
}

/* ---------- skeleton ---------- */
const BONES = [ // name, parent, x,y,z
  ['root',-1,0,0,0],['hips',0,0,.75,0],['spine',1,0,.06,0],['head',2,0,.56,0],
  ['armL',2,.36,.44,0],['foreL',4,0,-.27,0],['armR',2,-.36,.44,0],['foreR',6,0,-.27,0],
  ['legL',1,.17,-.02,0],['shinL',8,0,-.34,0],['legR',1,-.17,-.02,0],['shinR',10,0,-.34,0],
  ['hair',3,0,.5,0],['t1',2,0,.46,-.2],['t2',13,0,-.05,-.32],['t3',14,0,-.03,-.34],['wL',2,.13,.36,-.25],['wR',2,-.13,.36,-.25],['orb',0,0,1.12,0]];
const BI = Object.fromEntries(BONES.map((b,i)=>[b[0],i]));
const BW = []; BONES.forEach((b,i)=>{ const p=b[1]<0?[0,0,0]:BW[b[1]]; BW[i]=[p[0]+b[2],p[1]+b[3],p[2]+b[4]]; });

const BASE = {
  cinder:{ skin:'#8d5436', coat:'#26202f', trim:'#ff5a1f', shirt:'#fff1dc', pants:'#c4281c', shoe:'#fff1dc', sole:'#ff8a1f', hair1:'#e0260c', hair2:'#ff7a12', hair3:'#ffe04a', glow:'#ffb02e', hat:'#ff5a1f', iris:'#ff8a1f' },
  rip:{ skin:'#c98a5e', coat:'#1679d8', trim:'#fff6e8', shirt:'#fff6e8', pants:'#123a78', shoe:'#fff6e8', sole:'#37d0ff', hair1:'#19b6e8', hair2:'#a9f3ff', glow:'#7fe9ff', hat:'#ffb400', iris:'#1fa2ff' },
  jolt:{ skin:'#f0bd92', coat:'#6a35c9', trim:'#ffd90f', shirt:'#1f1830', pants:'#2a2336', shoe:'#ffd90f', sole:'#fff', hair1:'#ffb700', hair2:'#fff27a', glow:'#5ff4ff', hat:'#1f1830', iris:'#ffd90f' },
  slab:{ skin:'#dba27a', coat:'#5f7d2c', trim:'#e8d9b5', shirt:'#e8d9b5', pants:'#57412f', shoe:'#c98a3c', sole:'#3a2a1e', hair1:'#a5482a', rock:'#8d8172', glow:'#c6ff5a', hat:'#d8452e', iris:'#8fc441' },
  nix:{ skin:'#f3d3c4', coat:'#dff6ff', coat2:'#a8e2f8', trim:'#3f7fd8', shirt:'#25345e', pants:'#25345e', shoe:'#ff5f8f', sole:'#fff', hair1:'#f6f2ff', glow:'#bff6ff', hat:'#3f7fd8', iris:'#48b8f0' },
  zeph:{ skin:'#a8693f', coat:'#fff9ef', coat2:'#dff5ea', trim:'#12b98a', shirt:'#12473c', pants:'#12473c', shoe:'#fff9ef', sole:'#ff7a4d', scarf:'#ff7a4d', scarf2:'#ffc48a', glow:'#b8ffe6', hair1:'#1c2b28', iris:'#3fe0b0' },
  phase:{ skin:'#1c1540', coat:'#3b2f9a', coat2:'#6655d8', trim:'#ffeeb0', shirt:'#1a1340', pants:'#2a2170', shoe:'#8674f0', sole:'#fff3c9', cape:'#2c2278', cape2:'#7a68f0', moon:'#fff3c9', glow:'#c9bcff', hair1:'#efe6ff', iris:'#8f7bff' },
  reverb:{ skin:'#7a4a30', coat:'#ff4fae', coat2:'#5b2a9c', trim:'#fff27a', shirt:'#241542', pants:'#3a2170', shoe:'#fff6e8', sole:'#ff4fae', hair1:'#3b1a5e', hair2:'#ff4fae', glow:'#5ff4ff', hat:'#fff27a', iris:'#ff8fcb' },
  rivet:{ skin:'#4a5468', coat:'#c8442e', coat2:'#8f2c1f', trim:'#ffc53d', shirt:'#2a3040', pants:'#39435a', shoe:'#8d9bb3', sole:'#ffc53d', steel:'#aab8cc', glow:'#7fe0ff', hair1:'#2a3040', hat:'#aab8cc', iris:'#7fe0ff' },
  ooze:{ skin:'#58d65a', coat:'#f0b62a', coat2:'#c98a12', trim:'#1f2a24', shirt:'#1f2a24', pants:'#3f5a4a', shoe:'#1f2a24', sole:'#3ddc4a', hair1:'#3ddc4a', glow:'#d9ff6a', hat:'#2d3b34', iris:'#d9ff6a' },
  murk:{ skin:'#3a1420', coat:'#2b1826', coat2:'#4a2036', trim:'#e0284f', shirt:'#160b14', pants:'#201422', shoe:'#4a2036', sole:'#e0284f', scarf:'#e0284f', scarf2:'#ff6a85', glow:'#ffd0d8', hair1:'#160b14', hat:'#2b1826', iris:'#ff4d6d' },
};

function face(a, c, o={}){
  const y=o.y??.27, w=o.w??.165, z=o.z??.362, tilt=o.angry??.2;
  for(const s of [1,-1]){
    if(!o.noEyes){ // half-lidded, confident eyes: heavy lash line cuts the top off
      a('head',G.sph(.1),'#fffdf8',s*w,y,z,{sx:1.02,sy:.92,sz:.35,o:.3});
      a('head',G.sph(.07),c.iris,s*(w-.02),y-.005,z+.024,{sx:.9,sy:1.1,sz:.32,o:0});
      a('head',G.sph(.042),'#1d1426',s*(w-.02),y-.005,z+.036,{sx:.9,sy:1.2,sz:.32,o:0});
      a('head',G.sph(.019),'#ffffff',s*(w-.02)+.028,y+.018,z+.05,{sz:.4,o:0,g:1});
      a('head',G.box(.235,.085,.09,.03),c.skin,s*w,y+.083,z+.012,{rz:s*tilt,o:0});
      a('head',G.box(.24,.034,.1,.015),'#1d1426',s*w,y+.044,z+.014,{rz:s*tilt,o:0});
      a('head',G.box(.21,.052,.05,.02),o.brow||c.hair1,s*(w+.005),y+.158,z+.005,{rz:s*(tilt+.08),o:.35});
    }
    a('head',G.sph(.075),c.skin,s*.4,.25,0,{sx:.6,o:.7});
  }
  if(!o.noMouth){ a('head',G.box(.15,.024,.03,.01),'#3a1420',.035,y-.165,z+.012,{rz:.16,o:0}); a('head',G.box(.03,.03,.03,.01),'#3a1420',.108,y-.148,z+.006,{rz:.7,o:0}); }
  a('head',G.box(.055,.07,.05,.025),c.skin,0,y-.07,z+.012,{o:.25});
}
function body(a, c, o={}){
  const w=o.w||1;
  // legs: baggy, cropped above chunky shoes
  for(const [L,S,s] of [['legL','shinL',1],['legR','shinR',-1]]){
    a(L,G.cyl(.16*w,.165*w,.4),c.pants,0,-.15,0);
    a(S,G.sph(.163*w),c.pants,0,0,0,{o:.6}); a(S,G.cyl(o.shorts?.115:.165*w,o.shorts?.115:.185*w,.26),o.shorts?c.shirt:c.pants,0,-.12,0); if(o.shorts) a(S,G.cyl(.12,.12,.035),c.trim2||c.sole,0,-.06,0,{o:.3});
    if(!o.noShoe){
      a(S,G.box(.25,.17,.42,.08),o.kick||c.shoe,0,-.27,.06);
      a(S,G.box(.28,.08,.47,.04),c.sole,0,-.35,.06);
      a(S,G.box(.27,.045,.12,.02),c.trim,0,-.25,.1,{o:0});
      a(S,G.sph(.09),o.kick||c.shoe,0,-.18,-.08,{o:.6});
    }
  }
  a('hips',G.box(.52*w,.24,.38,.1),c.pants,0,.0,0);
  a('hips',G.box(.54*w,.06,.4,.03),'#1d1426',0,.1,0,{o:.3});
  a('hips',G.box(.1,.07,.04,.02),'#ffd66b',0,.1,.2,{o:.3,g:.3});
}
function arms(a, c, o={}){
  const r=o.r||.125;
  for(const [A,F,s] of [['armL','foreL',1],['armR','foreR',-1]]){
    a(A,G.sph(r*1.15),o.sleeve||c.coat,0,-.02,0);
    a(A,G.cap(r,.16),o.sleeve||c.coat,0,-.13,0);
    a(F,G.cap(r*.98,.12),o.fore||o.sleeve||c.coat,0,-.08,0);
    if(!o.noCuff) a(F,G.cyl(r*1.12,r*1.05,.07),c.trim,0,-.17,0,{o:.6});
    if(!o.noHand){ a(F,G.sph(.125),o.glove||c.skin,0,-.27,.01,{sy:1.05}); a(F,G.sph(.05),o.glove||c.skin,-s*.1,-.24,.06,{o:.6}); }
  }
}
const chain = (a,col,o={}) => { a('spine',G.tor(.2,.028),col,0,.42,.1,{rx:-1.05,sy:1.1,o:.5,g:.35}); a('spine',o.pend||G.gem(.075),col,0,.2,.285,{sz:.5,o:.5,g:.45}); };

const MAKE = {
  cinder(a,c,k){
    body(a,c,k); a('spine',G.box(.5,.5,.36,.13),c.shirt,0,.2,0);
    // cropped bomber, open at the front
    for(const s of [1,-1]){ a('spine',G.box(.24,.44,.44,.11),c.coat,s*.19,.27,0); a('spine',G.box(.045,.4,.05,.02),c.trim,s*.085,.27,.21,{o:.3}); }
    a('spine',G.box(.62,.42,.2,.09),c.coat,0,.28,-.13); a('spine',G.box(.64,.09,.46,.04),c.trim,0,.06,0);
    a('spine',G.tor(.17,.065),c.coat,0,.5,.0,{rx:1.4});
    // flame patch on the back
    a('spine',G.cone(.13,.3),c.hair2,0,.31,-.235,{sz:.25,g:1,o:0}); a('spine',G.cone(.07,.18),c.hair3,0,.27,-.262,{sz:.25,g:1,o:0});
    arms(a,c,{glove:'#26202f'}); for(const f of ['foreL','foreR']) a(f,G.tor(.135,.022),c.hair3,0,-.2,0,{rx:1.57,g:1,o:.2});
    a('head',G.box(.78,.7,.74,.3),c.skin,0,.3,0); face(a,c,{angry:.3,brow:'#3a1a12'});
    a('head',G.box(.17,.055,.03,.02),'#ffe9cf',.0,.21,.4,{rz:.12,o:.3});
    // headphones
    a('head',G.tor(.42,.035,3.1416),'#26202f',0,.3,-.02,{o:.7}); for(const s of [1,-1]){ a('head',G.cyl(.15,.15,.12),'#26202f',s*.43,.29,-.02,{rz:1.5708}); a('head',G.cyl(.09,.09,.14),c.trim,s*.45,.29,-.02,{rz:1.5708,g:.8,o:0}); }
    // living flame hair
    const H=[[0,.2,.12,.27,.62,-.12],[0,.26,-.08,.3,.8,-.35],[0,.2,-.27,.27,.66,-.8],[.17,.17,.05,.21,.5,-.2],[-.17,.17,.05,.21,.5,-.2],[.2,.16,-.18,.22,.52,-.6],[-.2,.16,-.18,.22,.52,-.6],[.0,.12,.27,.15,.34,.4]];
    H.forEach(([x,y,z,r,h,rx],i)=>{ a('hair',G.cone(r,h),c.hair1,x,y,z,{rx,rz:-x*1.5,c2:c.hair2,g:.85,s:1,sTop:1}); a('hair',G.cone(r*.62,h*.8),c.hair2,x*1.02,y+.06,z+.075,{rx,rz:-x*1.5,c2:c.hair3,g:1,s:1.1,sTop:1,o:0}); });
    a('hair',G.sph(.36),c.hair1,0,.0,-.05,{sy:.62,g:.6});
  },
  rip(a,c,k){
    body(a,c,{...k,shorts:1}); a('spine',G.box(.64,.56,.44,.15),c.coat,0,.24,0);
    a('spine',G.box(.66,.12,.455,.05),c.trim,0,.26,0,{o:.4}); a('spine',G.box(.665,.045,.46,.02),c.hat,0,.17,0,{o:.2});
    a('spine',G.box(.03,.5,.03,.01),c.trim,0,.26,.215,{o:0}); a('spine',G.tor(.18,.06),c.trim,0,.5,.02,{rx:1.4});
    // cross-body bag
    a('spine',G.tor(.4,.028),'#1d1426',0,.24,0,{ry:.0,rz:.7,rx:0,sx:.92,sz:7.2,o:0}); a('spine',G.box(.26,.18,.12,.05),c.hat,-.2,.04,.24,{rz:.1}); a('spine',G.box(.18,.03,.13,.01),'#1d1426',-.2,.06,.245,{rz:.1,o:0});
    arms(a,c,{r:.14}); for(const A of ['armL','armR']) a(A,G.cyl(.148,.148,.06),c.trim,0,-.15,0,{o:.2});
    a('head',G.box(.78,.7,.74,.3),c.skin,0,.3,0); face(a,c,{angry:.02,brow:'#134a7c',y:.22});
    // wavy hair falling out of the hat
    for(let i=0;i<9;i++){ const t=-2.35+i*.587, x=Math.sin(t+Math.PI)*.38, z=Math.cos(t+Math.PI)*.36-.02; a('head',G.cap(.1,.26),c.hair2,x,.24,z,{rz:-x*.6,rx:z*.5,c2:c.hair1,s:.5,g:.25}); }
    a('hair',G.cap(.075,.16),c.hair1,.2,-.02,.36,{rz:.7,s:.4,g:.25}); a('hair',G.cap(.075,.14),c.hair1,-.16,-.01,.37,{rz:-.8,s:.4,g:.25});
    // bucket hat
    a('hair',G.cyl(.31,.4,.3,18),c.hat,0,.2,0); a('hair',G.cyl(.4,.6,.17,18),c.hat,0,.06,0,{rx:-.05}); a('hair',G.cyl(.405,.415,.07,18),c.trim,0,.13,0,{o:.2});
    a('hair',G.sph(.08),c.coat,.0,.24,.33,{sz:.35,o:.4});
  },
  jolt(a,c,k){
    body(a,c,k); a('spine',G.box(.64,.6,.44,.13),c.coat,0,.2,0); a('spine',G.box(.67,.07,.47,.03),c.trim,0,-.06,0,{o:.5});
    // bolt print, front and back
    for(const z of [.228,-.228]){ a('spine',G.box(.09,.2,.02,.01),c.trim,.045,.29,z,{rz:-.5,g:.9,o:0}); a('spine',G.box(.2,.05,.02,.01),c.trim,0,.21,z,{rz:.1,g:.9,o:0}); a('spine',G.box(.08,.2,.02,.01),c.trim,-.045,.12,z,{rz:-.5,g:.9,o:0}); }
    a('spine',G.tor(.17,.05),c.shirt,0,.5,.0,{rx:1.4});
    arms(a,c,{r:.11,fore:c.shirt,glove:c.shirt}); for(const A of ['armL','armR']) a(A,G.cyl(.15,.17,.2),c.coat,0,-.08,0); for(const f of ['foreL','foreR']) a(f,G.tor(.12,.02),c.glow,0,-.1,0,{rx:1.57,g:1,o:0});
    a('head',G.box(.76,.7,.74,.3),c.skin,0,.3,0); face(a,c,{noEyes:1});
    // full-width light visor
    a('head',G.box(.8,.24,.4,.1),'#1d1426',0,.34,.2); a('head',G.box(.72,.15,.4,.07),c.glow,0,.34,.222,{g:1,o:0}); a('head',G.box(.2,.03,.4,.01),'#fff',-.16,.375,.226,{g:1,o:0});
    // spikes
    const S=[[0,.1,.26,.17,.5,.75],[.2,.1,.18,.16,.48,.45],[-.2,.1,.18,.16,.48,.45],[0,.2,.02,.21,.66,-.1],[.25,.12,-.06,.18,.6,-.35],[-.25,.12,-.06,.18,.6,-.35],[0,.12,-.26,.21,.66,-1.0],[.2,.0,-.28,.17,.5,-1.4],[-.2,.0,-.28,.17,.5,-1.4]];
    S.forEach(([x,y,z,r,h,rx])=>a('hair',G.cone(r,h,5),c.hair1,x*1.15,y,z,{rx,rz:-x*2.6,c2:c.hair2,g:.4}));
    a('hair',G.sph(.38),c.hair1,0,-.04,-.04,{sy:.6,g:.2});
  },
  slab(a,c,k){
    body(a,c,{...k,w:1.2}); a('spine',G.box(.84,.66,.56,.2),c.coat,0,.24,0); a('spine',G.box(.5,.2,.1,.05),c.coat,0,.08,.27); a('spine',G.box(.86,.09,.58,.04),c.trim,0,-.05,0,{o:.5});
    a('spine',G.tor(.24,.09),c.coat,0,.52,-.04,{rx:1.35}); a('spine',G.sph(.24),c.coat,0,.46,-.26,{sy:.7,sz:.7});
    for(const s of [1,-1]) a('spine',G.cap(.018,.16),c.trim,s*.1,.36,.29,{rz:s*.1,o:0});
    // rock arms with glowing cracks
    for(const [A,F,s] of [['armL','foreL',1],['armR','foreR',-1]]){
      a(A,G.rock(.21),c.rock,s*.12,.0,0,{ry:.4}); a(A,G.cap(.13,.14),c.skin,s*.1,-.16,0); a(A,G.cone(.1,.2,5),c.rock,s*.16,.17,-.02,{rz:-s*.3});
      a(F,G.rock(.2),c.rock,s*.09,-.06,0,{ry:s}); a(F,G.rock(.25),c.rock,s*.09,-.28,.03,{rx:.5,rz:.3*s}); a(F,G.tor(.2,.03),c.glow,s*.09,-.15,.01,{rx:1.57,g:1,o:0}); a(F,G.box(.03,.2,.03,.01),c.glow,s*.09,-.3,.262,{rz:.5,g:1,o:0});
    }
    a('head',G.box(.8,.72,.74,.24),c.skin,0,.28,0); face(a,c,{angry:.34,z:.362,y:.3,noMouth:1}); a('head',G.box(.7,.2,.5,.1),c.hair1,0,-.01,.15); a('head',G.box(.34,.09,.1,.04),c.hair1,0,.13,.37,{o:.5}); a('head',G.box(.15,.03,.05,.01),'#3a1420',.02,.075,.41,{rz:.1,o:0}); a('head',G.tor(.045,.018),'#ffd66b',.41,.17,.03,{ry:1.57,o:.3,g:.3});
    // backwards cap
    a('hair',G.sph(.46),c.hat,0,.0,-.02,{sy:.72,o:1}); a('hair',G.box(.87,.14,.81,.07),c.hat,0,-.0,-.01); a('hair',G.box(.5,.05,.36,.025),c.trim,0,-.02,-.52,{rx:.2}); a('hair',G.sph(.05),c.trim,0,.33,-.02); a('hair',G.box(.3,.07,.04,.02),c.trim,0,.02,.4,{o:0});
  },
  nix(a,c,k){
    body(a,c,k);
    // stacked puffer
    [[.02,.35,1],[.18,.39,0],[.34,.38,1]].forEach(([y,r,q])=>a('spine',G.tor(r-.13,.15),q?c.coat:c.coat2,0,y,0,{rx:1.5708,sy:.82}));
    a('spine',G.cap(.24,.22),c.coat,0,.2,0); a('spine',G.tor(.19,.1),c.coat2,0,.5,0,{rx:1.45}); a('spine',G.box(.035,.44,.04,.01),c.trim,0,.2,.33,{o:.2});
    for(const [A,F] of [['armL','foreL'],['armR','foreR']]){ a(A,G.sph(.17),c.coat,0,-.01,0); a(A,G.sph(.165),c.coat2,0,-.15,0,{sy:.8}); a(F,G.sph(.16),c.coat,0,-.01,0,{sy:.8}); a(F,G.sph(.15),c.coat2,0,-.12,0,{sy:.75}); a(F,G.sph(.13),c.trim,0,-.26,0); }
    for(const s of [1,-1]) [[.3,.5,-.05,.13,.5],[.4,.46,-.1,.09,.9]].forEach(([x,y,z,r,rz])=>a('spine',G.gem(r),c.glow,s*x,y,z,{sy:1.8,rz:-s*rz,g:.65}));
    a('head',G.box(.76,.7,.72,.3),c.skin,0,.3,0); face(a,c,{angry:.12,noMouth:1,brow:'#b9b2d8'});
    a('head',G.box(.74,.22,.7,.1),c.trim,0,.05,.045); a('head',G.box(.2,.05,.02,.01),c.coat,0,.09,.4,{o:0}); a('head',G.box(.05,.14,.02,.01),c.coat,0,.09,.4,{o:0});
    // beanie, fringe and long braids
    a('hair',G.sph(.42),c.hat,0,.06,-.02,{sy:.86}); a('hair',G.tor(.37,.085),c.coat,0,.05,-.01,{rx:1.5708}); a('hair',G.gem(.15),c.glow,0,.52,-.02,{sy:1.3,g:.7});
    a('hair',G.cap(.07,.16),c.hair1,.14,-.05,.36,{rz:1.1}); a('hair',G.cap(.07,.12),c.hair1,-.12,-.05,.365,{rz:-1.0});
    for(const s of [1,-1]){ for(let i=0;i<5;i++) a('head',G.sph(.1-.008*i),c.hair1,s*(.37+i*.012),.18-i*.13,.1-.01*i,{sy:.9}); a('head',G.tor(.06,.03),c.trim,s*.42,-.42,.06,{rx:1.57,o:.4}); a('head',G.gem(.07),c.glow,s*.42,-.52,.06,{sy:1.4,g:.7}); }
  },
  zeph(a,c,k){
    body(a,c,{...k,noShoe:1}); a('spine',G.box(.58,.56,.4,.14),c.coat,0,.22,0); a('spine',G.box(.04,.5,.03,.01),c.trim,0,.22,.195,{o:0}); a('spine',G.box(.6,.07,.42,.03),c.trim,0,-.03,0,{o:.5});
    for(const s of [1,-1]) a('spine',G.box(.05,.5,.3,.02),c.trim,s*.285,.22,0,{o:.2});
    arms(a,c,{r:.12,glove:c.shirt}); for(const A of ['armL','armR']){ const s=A==='armL'?1:-1; a(A,G.box(.03,.3,.1,.01),c.trim,s*.115,-.12,0,{o:0}); }
    // hood up, face in shadow, glowing eyes
    a('head',G.box(.7,.64,.6,.27),c.shirt,0,.3,.05); for(const s of [1,-1]){ a('head',G.cap(.05,.09),c.glow,s*.15,.31,.352,{rz:s*1.05,sz:.4,g:1,o:0}); }
    a('head',G.sph(.47),c.coat,0,.36,-.1,{sx:.98,sy:.97,sz:.92}); a('head',G.tor(.35,.085),c.coat2,0,.34,.23,{sy:1.02}); a('head',G.cone(.24,.42),c.coat,0,.55,-.46,{rx:-1.9});
    // scarf
    a('spine',G.tor(.24,.11),c.scarf,0,.5,.02,{rx:1.42}); a('spine',G.box(.18,.3,.08,.03),c.scarf2,.12,.32,.24,{rz:.15});
    a('t1',G.box(.26,.07,.36,.03),c.scarf,.0,0,-.15,{rx:.1}); a('t2',G.box(.28,.065,.37,.03),c.scarf,0,0,-.16,{rx:.08}); a('t3',G.box(.3,.06,.32,.03),c.scarf2,0,0,-.13);
    // inline skates with a glowing wheel line
    for(const S of ['shinL','shinR']){ a(S,G.box(.23,.25,.36,.08),k.kick||c.shoe,0,-.18,.04); a(S,G.box(.25,.05,.2,.02),c.trim,0,-.12,.04,{o:.2}); a(S,G.box(.08,.06,.44,.02),'#1d1426',0,-.32,.05); for(let i=0;i<4;i++) a(S,G.cyl(.062,.062,.06,10),c.sole,0,-.355,-.13+i*.12,{rz:1.5708,g:.7,o:.4}); }
  },
  reverb(a,c,k){
    body(a,c,k); a('spine',G.box(.64,.56,.44,.15),c.coat,0,.24,0); for(const s of [1]) a('spine',G.box(.33,.57,.45,.12),c.coat2,s*.165,.24,.004,{o:.4});
    a('spine',G.box(.66,.08,.46,.03),c.trim,0,-.04,0,{o:.4}); a('spine',G.tor(.19,.075),c.coat2,0,.5,.02,{rx:1.4}); [.1,.17,.06,.2,.12].forEach((h,i)=>a('spine',G.box(.045,h,.02,.01),c.glow,-.13+i*.065,.24,.232,{g:1,o:0}));
    // a boombox on his back
    a('spine',G.box(.92,.52,.24,.05),'#2a2036',0,.3,-.36); a('spine',G.box(.5,.05,.05,.02),c.trim,0,.63,-.36); for(const s of [1,-1]){ a('spine',G.box(.05,.1,.05,.02),c.trim,s*.24,.59,-.36); for(const z of [-.49,-.235]){ a('spine',G.cyl(.18,.18,.03),c.trim,s*.27,.3,z,{rx:1.5708,o:.3}); a('spine',G.cyl(.13,.13,.05),'#1d1426',s*.27,.3,z,{rx:1.5708,o:0}); a('spine',G.sph(.07),c.glow,s*.27,.3,z,{sz:.6,g:1,o:0}); } }
    arms(a,c,{r:.14}); for(const f of ['foreL','foreR']) a(f,G.tor(.14,.025),c.glow,0,-.11,0,{rx:1.57,g:1,o:0});
    a('head',G.box(.78,.7,.74,.3),c.skin,0,.3,0); face(a,c,{angry:.05,brow:c.hair1}); for(let i=0;i<4;i++) a('head',G.box(.036,.05,.02,.008),'#ffffff',-.03+i*.04,.105,.385,{o:0});
    // round cloud of hair with a lit streak
    [[0,.24,-.02,.34],[.27,.14,.0,.26],[-.27,.14,0,.26],[.18,.32,.08,.24],[-.18,.32,.08,.24],[0,.12,-.28,.32],[.26,.05,-.2,.24],[-.26,.05,-.2,.24],[0,.44,-.06,.24]].forEach(([x,y,z,r],i)=>a('hair',G.sph(r),i===3||i===8?c.hair2:c.hair1,x,y,z,{s:.12}));
    a('head',G.tor(.5,.05,3.1416),c.hat,0,.36,-.02); for(const s of [1,-1]){ a('head',G.cyl(.2,.2,.14),c.hat,s*.46,.3,-.02,{rz:1.5708}); a('head',G.cyl(.13,.13,.17),c.glow,s*.47,.3,-.02,{rz:1.5708,g:1,o:0}); a('head',G.cyl(.07,.07,.19),c.coat2,s*.47,.3,-.02,{rz:1.5708,o:0}); }
  },
  rivet(a,c,k){
    body(a,c,{...k,w:1.08}); a('spine',G.box(.74,.6,.5,.12),c.coat,0,.24,0); a('spine',G.box(.5,.42,.1,.06),c.steel,0,.26,.24); a('spine',G.cyl(.11,.11,.06),'#1d1426',0,.28,.29,{rx:1.5708,o:.3}); a('spine',G.cyl(.075,.075,.08),c.glow,0,.28,.295,{rx:1.5708,g:1,o:0});
    for(const [x,y] of [[.19,.41],[-.19,.41],[.19,.12],[-.19,.12]]) a('spine',G.sph(.035),c.trim,x,y,.295,{o:.2}); a('spine',G.box(.76,.1,.52,.04),c.trim,0,-.05,0);
    for(const s of [1,-1]){ a('spine',G.cyl(.055,.055,.5),c.steel,s*.2,.4,-.3); a('spine',G.cyl(.08,.06,.1),'#1d1426',s*.2,.68,-.3); a('spine',G.cyl(.05,.05,.02),c.sole,s*.2,.735,-.3,{g:1,o:0}); }
    arms(a,c,{r:.145,sleeve:c.shirt,fore:c.steel,glove:c.steel}); for(const [A,s] of [['armL',1],['armR',-1]]){ a(A,G.sph(.25),c.steel,s*.05,.05,0,{sy:.82}); a(A,G.tor(.2,.03),c.trim,s*.05,-.03,0,{rx:1.57,o:.3}); for(let i=0;i<3;i++) a(A,G.sph(.032),c.trim,s*(.05+.12*Math.sin(i*1.1-1.1)),.12,.19*Math.cos(i*1.1-1.1),{o:.2}); }
    // the magnet
    a('foreR',G.tor(.2,.075,3.1416),c.coat,0,-.4,0,{rz:3.1416}); for(const s of [1,-1]){ a('foreR',G.cyl(.075,.075,.14),c.coat,s*.2,-.45,0) ; a('foreR',G.cyl(.08,.08,.1),'#f4f7ff',s*.2,-.56,0,{g:.3}); }
    a('foreL',G.box(.3,.3,.3,.08),c.steel,0,-.12,0); a('foreL',G.box(.31,.05,.31,.02),c.glow,0,-.1,0,{g:1,o:0});
    // welded helmet: a slit of light and a jaw plate
    a('head',G.box(.76,.72,.72,.2),c.steel,0,.32,0); a('head',G.box(.6,.15,.1,.04),'#1d1426',0,.34,.34,{o:0}); a('head',G.box(.52,.075,.1,.03),c.glow,0,.34,.352,{g:1,o:0}); a('head',G.box(.62,.24,.16,.05),c.coat,0,.08,.32); for(let i=0;i<4;i++) a('head',G.box(.05,.14,.02,.01),'#1d1426',-.165+i*.11,.08,.405,{o:0});
    a('head',G.box(.12,.2,.8,.05),c.trim,0,.7,-.02); a('head',G.box(.8,.07,.76,.03),c.coat2,0,.52,0,{o:.4}); for(const s of [1,-1]){ a('head',G.cyl(.12,.12,.08,6),c.trim,s*.4,.32,0,{rz:1.5708}); a('head',G.cyl(.05,.05,.1),'#1d1426',s*.41,.32,0,{rz:1.5708,o:0}); }
  },
  ooze(a,c,k){
    body(a,c,k); a('spine',G.box(.68,.58,.48,.17),c.coat,0,.22,0); a('spine',G.box(.05,.56,.03,.01),c.trim,0,.22,.235,{o:0}); a('spine',G.box(.7,.08,.5,.03),c.trim,0,.0,0,{o:.3}); for(const s of [1,-1]) a('spine',G.box(.07,.56,.5,.02),c.trim,s*.2,.24,0,{o:0});
    // tanks of the stuff on his back
    for(const s of [1,-1]){ a('spine',G.cap(.15,.32),c.hair1,s*.18,.26,-.36,{g:.55}); a('spine',G.cyl(.16,.16,.06),c.trim,s*.18,.08,-.36,{o:.3}); a('spine',G.cyl(.16,.16,.06),c.trim,s*.18,.44,-.36,{o:.3}); a('spine',G.cyl(.05,.05,.1),c.coat2,s*.18,.62,-.36); }
    arms(a,c,{r:.135,glove:c.skin}); for(const f of ['foreL','foreR']){ a(f,G.cone(.05,.16),c.skin,.05,-.4,.0,{rx:3.1416,s:.3}); a(f,G.cone(.04,.12),c.skin,-.06,-.37,.03,{rx:3.1416,s:.3}); }
    // gas mask
    a('head',G.box(.78,.7,.72,.3),c.skin,0,.3,0); a('head',G.box(.7,.5,.3,.14),c.hat,0,.22,.24); for(const s of [1,-1]){ a('head',G.cyl(.15,.15,.1),c.trim,s*.17,.31,.38,{rx:1.5708}); a('head',G.cyl(.115,.115,.12),c.glow,s*.17,.31,.385,{rx:1.5708,g:1,o:0}); a('head',G.box(.09,.025,.02,.01),'#ffffff',s*.17+.03,.35,.45,{rz:.6,g:1,o:0}); a('head',G.cyl(.1,.1,.16),c.coat2,s*.25,.05,.38,{rx:1.3,wy:s*.6}); a('head',G.cyl(.075,.075,.18),'#1d1426',s*.25,.05,.385,{rx:1.3,wy:s*.6,o:0}); }
    a('head',G.box(.18,.18,.14,.05),c.trim,0,.09,.4,{o:.4}); for(let i=0;i<3;i++) a('head',G.box(.12,.018,.02,.005),c.glow,0,.045+i*.045,.475,{g:.7,o:0});
    // slime for hair, running down
    a('hair',G.sph(.44),c.hair1,0,.04,-.03,{sy:.72,s:.5,g:.3}); [[.3,-.12,.2,.3],[-.32,-.16,.16,.4],[.12,-.02,.36,.2],[-.14,-.0,.36,.26],[.38,-.22,-.1,.42],[-.38,-.2,-.14,.36],[.15,-.2,-.36,.44],[-.16,-.16,-.36,.38]].forEach(([x,y,z,h])=>{ a('hair',G.cap(.075,h*.6),c.hair1,x,y+.06,z,{s:.5,g:.3}); a('hair',G.sph(.092),c.hair1,x,y-h*.35+.04,z,{s:.5,g:.3}); });
    [[.12,.36,.0,.12],[-.14,.33,.1,.09],[0,.35,-.2,.1]].forEach(([x,y,z,r])=>a('hair',G.sph(r),c.glow,x,y,z,{s:.8,g:.7}));
  },
  murk(a,c,k){
    body(a,c,{...k,w:.95}); a('spine',G.box(.54,.56,.38,.13),c.coat,0,.22,0); a('spine',G.box(.1,.7,.03,.01),c.trim,0,.24,.19,{rz:.7,o:0,g:.3}); a('spine',G.box(.1,.7,.03,.01),c.trim,0,.24,.192,{rz:-.7,o:0,g:.3}); a('spine',G.box(.56,.08,.4,.03),c.trim,0,-.02,0,{o:.4});
    for(const s of [1,-1]){ a('hips',G.box(.24,.4,.06,.02),c.coat2,s*.15,-.2,.2,{rz:s*.1}); a('hips',G.box(.24,.4,.06,.02),c.coat2,s*.15,-.2,-.2,{rz:s*.1}); }
    arms(a,c,{r:.115,fore:c.shirt,glove:c.shirt}); for(const f of ['foreL','foreR']){ a(f,G.cyl(.14,.12,.16),c.coat2,0,-.1,0); for(let i=0;i<3;i++) a(f,G.cone(.036,.34,4),c.trim,-.075+i*.075,-.46,.05,{rx:3.1416-.12,g:.75,o:.7}); }
    a('spine',G.sph(.16),c.coat2,.34,.46,0,{sy:.7}); a('spine',G.cone(.09,.26,5),c.trim,.42,.6,0,{rz:-.5}); a('spine',G.sph(.16),c.coat2,-.34,.46,0,{sy:.7}); a('spine',G.cone(.09,.26,5),c.trim,-.42,.6,0,{rz:.5});
    // wrapped face with burning eyes and a painted grin
    a('head',G.box(.74,.68,.68,.28),c.shirt,0,.3,.02); a('head',G.box(.6,.16,.08,.05),c.skin,0,.35,.34,{o:0}); for(const s of [1,-1]){ a('head',G.cone(.058,.25,4),c.iris,s*.155,.355,.385,{rz:s*1.95,sz:.4,g:1,o:0}); a('head',G.sph(.024),'#ffffff',s*.13,.352,.41,{g:1,o:0}); }
    for(let i=0;i<7;i++){ const x=-.18+i*.06; a('head',G.cone(.034,.09,4),c.trim,x,.12+Math.abs(i-3)*.018,.365,{rx:i%2?3.1416:0,sz:.4,g:.8,o:0}); }
    // hood swept into two points
    a('head',G.sph(.46),c.coat,0,.4,-.09,{sx:1,sy:.92,sz:.95}); a('head',G.box(.8,.14,.3,.06),c.coat2,0,.54,.2,{rx:.25,o:.7}); for(const s of [1,-1]){ a('head',G.cone(.16,.56,5),c.coat,s*.3,.86,-.14,{rz:-s*.42,rx:-.35}); a('head',G.cone(.07,.26,5),c.trim,s*.39,1.06,-.22,{rz:-s*.42,rx:-.35,g:.5,o:.3}); }
    a('spine',G.tor(.25,.115),c.scarf,0,.5,.02,{rx:1.42}); a('t1',G.box(.24,.07,.38,.03),c.scarf,.06,0,-.15,{rx:.1}); a('t2',G.box(.22,.06,.38,.03),c.scarf,.08,0,-.16,{rx:.08}); a('t3',G.cone(.15,.5,4),c.scarf2,.1,0,-.2,{rx:-1.57,sz:.3}); a('t1',G.box(.18,.06,.34,.03),c.scarf2,-.14,-.02,-.13,{rx:.2}); a('t2',G.cone(.11,.4,4),c.scarf2,-.16,-.02,-.16,{rx:-1.5,sz:.3});
  },
  phase(a,c,k){
    body(a,c,k); a('spine',G.box(.6,.58,.42,.14),c.coat,0,.22,0);
    // long coat, open at the front, with a lit edge
    for(const s of [1,-1]){ a('spine',G.box(.05,.56,.05,.02),c.trim,s*.1,.22,.2,{o:.2,g:.4}); a('hips',G.box(.2,.44,.1,.04),c.coat,s*.24,-.2,.17,{rz:s*.12,rx:-.12}); a('hips',G.box(.05,.42,.05,.02),c.trim,s*.15,-.2,.215,{rz:s*.12,rx:-.12,g:.4,o:0}); a('hips',G.box(.1,.48,.36,.04),c.coat,s*.32,-.2,.0,{rz:s*.16}); }
    a('spine',G.box(.13,.44,.03,.01),c.shirt,0,.24,.205,{o:0});
    arms(a,c,{r:.12,glove:c.shirt}); for(const [A,F,s] of [['armL','foreL',1],['armR','foreR',-1]]){ a(A,G.cone(.21,.34,6),c.coat2,s*.06,.08,0,{rz:-s*1.15}); a(A,G.cres(.17,.045,3.6),c.moon,s*.08,.06,.14,{rz:s>0?0:3.1416,g:.8,o:.3}); a(F,G.cone(.19,.26,8),c.coat,0,-.1,0,{o:.7}); a(F,G.tor(.17,.02),c.moon,0,-.22,0,{rx:1.57,g:.9,o:0}); }
    // the moon he carries on his back
    a('spine',G.cres(.86,.17,4.5),c.moon,0,.5,-.42,{rz:-1.05,g:.92,o:1.1}); a('spine',G.cres(.8,.05,4),c.glow,0,.5,-.35,{rz:-1.05,g:1,o:0});
    // face in the dark, half of it a crescent
    a('head',G.box(.7,.66,.62,.28),c.skin,0,.3,.05); a('head',G.cres(.27,.085,4.0),c.moon,.03,.27,.345,{rz:0,sx:.98,sy:1.12,sz:.8,g:.85,o:.15});
    for(const s of [1,-1]) a('head',G.cap(.048,.1),s>0?c.iris:c.glow,s*.135-.02,.29,.375,{rz:s*1.12,sz:.5,g:1,o:0});
    // deep pointed hood with stars sewn in
    a('head',G.sph(.48),c.coat,0,.38,-.1,{sx:.98,sy:.98,sz:.92}); a('head',G.tor(.36,.075),c.coat2,0,.34,.22,{sy:1.08}); a('head',G.tor(.33,.02),c.trim,0,.34,.285,{sy:1.08,g:.6,o:0}); a('head',G.cone(.27,.6),c.coat,0,.78,-.3,{rx:-.85}); a('head',G.gem(.085),c.moon,0,1.02,-.53,{sy:1.4,g:1,o:.6});
    [[.33,.62,.1],[-.38,.5,.06],[.2,.79,.05],[-.18,.76,.12],[.43,.36,-.05],[-.3,.6,-.38],[.25,.5,-.45],[0,.3,-.56]].forEach(([x,y,z],i)=>a('head',G.gem(i%3?.026:.04),c.moon,x,y,z,{g:1,o:0}));
    [[.24,.1,.23],[-.25,.34,.22],[.2,.4,.225],[-.2,.05,.22]].forEach(([x,y,z],i)=>a('spine',G.gem(i%2?.026:.036),c.moon,x,y,z,{g:1,o:0}));
    // cloak that splits into two tails
    a('spine',G.tor(.27,.075),c.coat2,0,.5,.0,{rx:1.4,sx:1.1}); a('t1',G.box(.6,.05,.4,.02),c.cape,0,0,-.14,{rx:.1}); a('t2',G.box(.7,.05,.42,.02),c.cape,0,0,-.17,{rx:.06});
    for(const s of [1,-1]){ a('t3',G.cone(.24,.62,4),c.cape,s*.2,0,-.2,{rx:-1.57,sz:.2,o:.8}); a('t3',G.gem(.05),c.moon,s*.2,.0,-.52,{g:1,o:.4}); a('t2',G.box(.035,.06,.42,.01),c.cape2,s*.345,0,-.17,{rx:.06,g:.6,o:0}); a('t1',G.box(.03,.06,.4,.01),c.cape2,s*.3,0,-.14,{rx:.1,g:.6,o:0}); }
    [[.15,-.1],[-.18,-.22],[.05,-.3],[-.05,-.05]].forEach(([x,z],i)=>a(i%2?'t1':'t2',G.gem(.035),c.moon,x,.035,z,{g:1,o:0}));
    // two little moons that never stop circling
    a('orb',G.sph(.125),c.moon,.98,.1,0,{g:.75}); a('orb',G.sph(.03),c.trim,1.05,.17,.07,{o:0}); a('orb',G.sph(.085),c.coat2,-.98,-.12,0,{g:.2}); a('orb',G.cres(.115,.03,3.4),c.glow,-.98,-.12,0,{rz:3.1416,g:1,o:0});
  },
};

// Extras that come with earned outfits
const TOP={cinder:.24,rip:.34,jolt:.26,slab:.3,nix:.33,zeph:.38,phase:.42,reverb:.5,rivet:.4,ooze:.42,murk:.42};
const ACC = {
  horns(a,c){ for(const s of [1,-1]){ a('head',G.cone(.12,.34),'#2a1520',s*.31,.66,.12,{rz:-s*.55,c2:'#ffc23e'}); a('head',G.cone(.075,.26),'#ffc23e',s*.44,.86,.12,{rz:s*.35,g:.4}); } },
  tail(a,c){ for(let i=0;i<6;i++) a('hips',G.sph(.075-.005*i),c.skin,Math.sin(i*.7)*.09,-.02-.04*i+.018*i*i,-.24-i*.1,{s:.12*i,o:.7}); a('hips',G.gem(.14),c.trim,.0,.43,-.88,{s:.7,sy:1.3,g:.5}); },
  halo(a,c,id){ a('hair',G.tor(.3,.042),c.wing2,0,TOP[id]+(id==='cinder'||id==='jolt'?.78:.5),-.05,{rx:1.45,g:1,o:.4}); },
  wings(a,c,id){ const w=id==='slab'?1.12:1; for(const [b,s] of [['wL',1],['wR',-1]]) for(let i=0;i<5;i++){ const an=.35+i*.42, L=(.62-.07*i)*w; a(b,G.gem(1),i%2?c.wing2:c.wing,s*Math.sin(an)*L*.95,Math.cos(an)*L*.95,-.05-.02*i,{sx:.105,sy:L*.8,sz:.05,rz:-s*an,g:.92,o:.8}); } },
  crown(a,c,id){ const y=TOP[id], r=id==='cinder'||id==='jolt'?.4:.33; a('hair',G.cyl(r,r*.94,.15,18),'#ffc53d',0,y,-.02,{g:.25}); for(let i=0;i<7;i++){ const t=i*.8976; a('hair',G.cone(.085,.24,4),'#ffd66b',Math.sin(t)*r*.92,y+.17,Math.cos(t)*r*.92-.02,{g:.3}); a('hair',G.sph(.04),i%2?'#ff4d6d':'#5ff4ff',Math.sin(t)*r,y,Math.cos(t)*r-.02,{g:.8,o:.3}); } },
  cape(a,c){ a('spine',G.tor(.26,.05),c.cape2,0,.48,.0,{rx:1.4,sx:1.15}); a('t1',G.box(.62,.05,.4,.02),c.cape,0,0,-.14,{rx:.1}); a('t2',G.box(.72,.05,.42,.02),c.cape,0,0,-.17,{rx:.06}); a('t3',G.box(.8,.05,.3,.02),c.cape,0,0,-.13); a('t3',G.box(.82,.06,.09,.02),c.cape2,0,0,-.3); },
  shades(a,c){ a('head',G.box(.62,.04,.06,.02),'#1d1426',0,.35,.39,{o:0}); for(const s of [1,-1]){ a('head',G.box(.27,.17,.07,.05),'#1d1426',s*.165,.28,.4,{o:.5}); a('head',G.box(.08,.03,.02,.01),'#ff8a5a',s*.165+.05,.32,.44,{rz:.5,g:1,o:0}); } },
  pipes(a,c){ for(const s of [1,-1]){ a('spine',G.cyl(.075,.075,.62),c.trim,s*.2,.38,-.3,{rx:-.25,rz:-s*.3}); a('spine',G.cyl(.1,.085,.1),'#1d1426',s*.3,.69,-.38,{rx:-.25,rz:-s*.3}); a('spine',G.cone(.09,.3),'#ff7a12',s*.35,.86,-.42,{rx:-.25,rz:-s*.3,c2:'#ffe04a',g:1,s:1.2,sTop:1}); } },
  fin(a,c){ a('hair',G.cone(.24,.52,4),c.coat,0,.5,-.08,{sx:.35,rx:-.45}); a('spine',G.cone(.24,.5,4),c.coat,0,.38,-.36,{sx:.3,rx:-1.1}); },
  teeth(a,c){ for(let i=0;i<7;i++){ const t=-.9+i*.3; a('hair',G.cone(.055,.13,4),'#ffffff',Math.sin(t)*.53,.0,Math.cos(t)*.53,{rx:3.1416,o:.5}); } for(const s of [1,-1]) a('hair',G.sph(.055),'#1d1426',s*.27,.24,.23,{o:0}); },
  tank(a,c){ for(const s of [1,-1]){ a('spine',G.cap(.13,.34),c.tank,s*.15,.26,-.33); a('spine',G.cyl(.05,.05,.1),'#1d1426',s*.15,.58,-.33); a('spine',G.tor(.13,.022),'#1d1426',s*.15,.3,-.33,{rx:1.57,o:0}); } },
  antenna(a,c){ for(const s of [1,-1]){ a('hair',G.cyl(.022,.03,.5),'#3b4358',s*.3,.38,0,{rz:-s*.25}); a('hair',G.sph(.075),c.glow,s*.365,.64,0,{g:1,o:.5}); a('head',G.cyl(.13,.13,.1),'#3b4358',s*.42,.3,0,{rz:1.5708}); } },
  core(a,c){ a('spine',G.cyl(.15,.15,.07),'#1d1426',0,.24,.235,{rx:1.5708}); a('spine',G.cyl(.105,.105,.09),c.glow,0,.24,.24,{rx:1.5708,g:1,o:0}); },
  cans(a,c){ a('head',G.tor(.46,.04,3.1416),'#0e1a16',0,.32,-.02); for(const s of [1,-1]){ a('head',G.cyl(.17,.17,.13),'#0e1a16',s*.45,.29,-.02,{rz:1.5708}); a('head',G.tor(.1,.025),c.glow,s*.525,.29,-.02,{ry:1.5708,g:1,o:0}); } },
  spikes(a,c){ for(const [x,y,z,r,rx,rz] of [[.42,.6,-.05,.13,0,-.5],[-.42,.6,-.05,.13,0,.5],[.2,.62,-.26,.12,-.5,-.2],[-.2,.62,-.26,.12,-.5,.2],[0,.36,-.36,.13,-1.1,0]]) a('spine',G.cone(r,.38,5),c.rock,x,y,z,{rx,rz,c2:c.spike,g:.55}); },
  cone(a,c,id){ a('hair',G.box(.72,.07,.72,.03),'#ff7a1f',0,.33,-.02); a('hair',G.cyl(.05,.28,.62),'#ff7a1f',0,.66,-.02); a('hair',G.cyl(.135,.195,.15),'#ffffff',0,.7,-.02,{o:.3}); },
  scarf(a,c){ a('spine',G.tor(.27,.1),c.scarf,0,.52,.02,{rx:1.42}); a('t1',G.box(.22,.07,.36,.03),c.scarf,0,0,-.15,{rx:.1}); a('t2',G.box(.24,.065,.37,.03),c.scarf2,0,0,-.16,{rx:.08}); a('t3',G.box(.26,.06,.28,.03),c.scarf,0,0,-.12); },
  muffs(a,c){ a('head',G.tor(.44,.035,3.1416),c.trim,0,.3,.0); for(const s of [1,-1]) a('head',G.sph(.16),'#ffffff',s*.43,.27,0,{sx:.7}); },
  ears(a,c){ for(const s of [1,-1]){ a('head',G.cone(.17,.42,4),c.coat,s*.27,.88,-.02,{rz:-s*.25,sz:.6}); a('head',G.cone(.09,.26,4),c.coat2,s*.27,.85,.05,{rz:-s*.25,sz:.4,o:0}); } },
  brush(a,c){ for(let i=0;i<5;i++) a('hips',G.sph([.1,.15,.19,.17,.11][i]),i>3?c.coat2:c.coat,0,.03+i*i*.035,-.27-i*.15,{s:.14*i}); },
  blades(a,c){ for(const s of [1,-1]){ a('spine',G.box(.07,.95,.05,.02),'#e9e4f2',s*.06,.36,-.3-s*.03,{rz:s*.75}); a('spine',G.box(.09,.3,.08,.03),c.trim,-s*.36,.76,-.3-s*.03,{rz:s*.75}); a('spine',G.box(.2,.05,.1,.02),'#ffc53d',-s*.25,.65,-.3-s*.03,{rz:s*.75}); } },
};

const geoCache = {};
export class Rig {
  constructor(id, drip=0, gear={}, hi=false) {
    const def=FIGHTERS[id]; this.id=id; this.def=def;
    const skin=this.skin=DRIPS[id][drip]||DRIPS[id][0], c={...BASE[id],...(skin.c||{})}, key=id+drip+(gear.kicks||'')+(gear.chain||'')+hi;
    if(!geoCache[key]){ const old=Object.keys(geoCache); if(old.length>20) for(const k of old) if(!geoCache[k].used){ geoCache[k].line.dispose(); geoCache[k].dispose(); delete geoCache[k]; } Q.hi=hi; const b=new Builder();
      const a=(bone,geo,slot,x,y,z,o={})=>{ const i=BI[bone], w=BW[i]; b.add(geo,c[slot]||slot,x,y,z,o,i,w[0],w[1],w[2]); };
      MAKE[id](a,c,{kick:gear.kicks&&GEAR[gear.kicks].c});
      for(const k of skin.x||[]) ACC[k](a,c,id);
      if(gear.chain) chain(a,GEAR[gear.chain].c); else if(id==='jolt'||id==='slab') chain(a,'#ffd66b');
      geoCache[key]=b.merge(); Q.hi=false; }
    const g=this.geo=geoCache[key]; g.used=(g.used||0)+1;
    this.g=new T.Group(); this.b={}; const bones=BONES.map(([n,p,x,y,z])=>{const o=new T.Bone(); o.position.set(x,y,z); this.b[n]=o; return o;});
    BONES.forEach(([n,p],i)=>p>=0&&bones[p].add(bones[i])); this.g.add(bones[0]); this.g.updateMatrixWorld(true);
    const sk=new T.Skeleton(bones);
    this.mat=toon(EL[def.el].c,.55); this.omat=outline(skin.line?.034:.026,skin.line);
    this.mesh=new T.SkinnedMesh(g,this.mat); this.line=new T.SkinnedMesh(g.line,this.omat);
    for(const m of [this.mesh,this.line]){ m.frustumCulled=false; this.g.add(m); m.bind(sk,new T.Matrix4()); }
    // coloured silhouette, drawn only where something hides the fighter (depth test 6 = "behind")
    this.xmat=new T.MeshBasicMaterial({color:EL[def.el].c,depthWrite:false}); this.xmat.depthFunc=6; this.ghost=new T.SkinnedMesh(g.line,this.xmat); this.ghost.frustumCulled=false; this.ghost.renderOrder=.2; this.ghost.visible=false; this.mesh.renderOrder=this.line.renderOrder=.4; this.g.add(this.ghost); this.ghost.bind(sk,new T.Matrix4());
    this.mesh.castShadow=true; this.sk=sk;
    this.b.head.scale.setScalar(.9); this.g.scale.setScalar(def.big); this.p={}; this.phase=Math.random()*6; this.anim=null; this.t=Math.random()*9; this.sw=[0,0,0]; this.side=1; this.lag=new T.Vector3();
  }
  dispose(){ if(this.geo){ this.geo.used--; this.geo=null; } this.mat.dispose(); this.omat.dispose(); this.xmat.dispose(); this.sk.dispose(); this.g.removeFromParent(); }
  play(name,dur,o={}){ this.anim={name,dur,t:0,...o}; if(name==='light') this.side*=-1; }
  hand(v,right=true){ this.b[right?'foreR':'foreL'].getWorldPosition(v); return v; }
  // s: {spd (0-1), back (-1..1 facing vs travel), charge 0-1, dash, stun, frozen, ko, dance}
  update(dt, s={}) {
    this.t+=dt; const t=this.t, A=this.anim, q={}; let rate=16;
    const set=(n,x=0,y=0,z=0)=>{ q[n]=[x,y,z]; };
    let ry=0, rootY=0, sq=0, rx=0, rz=0, hy=0, hz=0; const st=this.def.style, sd=this.side;
    // idle: a relaxed groove, different for each fighter
    const beat=Math.sin(t*(this.id==='slab'?2.4:3.4)+(this.id.length)), b2=Math.sin(t*1.7);
    hy=-.02+beat*.018; set('spine',.06+beat*.03,b2*.08,0); set('head',-.02-beat*.05,b2*-.12+.05,b2*.04);
    set('armL',.1,0,.28+beat*.03); set('foreL',-.5-beat*.06); set('armR',.1,0,-.28-beat*.03); set('foreR',-.5+beat*.06);
    set('legL',-.06,.18,.09); set('shinL',.1); set('legR',.02,-.18,-.09); set('shinR',.08); set('hips',0,b2*.05,b2*.03);
    const ph=this.id==='phase'; if(ph){ rootY=.2+Math.sin(t*2.1)*.06; set('legL',-.5+b2*.06,.12,.06); set('shinL',.85); set('legR',.12,-.12,-.08); set('shinR',.42+b2*.08); set('armL',.05,0,.5+beat*.05); set('armR',.05,0,-.5-beat*.05); }
    if(this.id==='zeph'){ rootY=.06+Math.sin(t*2.6)*.035; }
    const v=s.spd||0;
    if(v>.05){
      const dir=(s.back??1)<-.35?-1:1; this.phase+=dt*(3.5+v*11)*dir; const f=this.phase, S=Math.sin(f), C=Math.cos(f)*dir, k=Math.min(1,v*1.2);
      if(this.id==='zeph'){ // skating: long glides
        const g=Math.sin(f*.55), h=Math.cos(f*.55); set('legL',-.25+g*.75,0,.12+Math.max(0,g)*.35); set('shinL',.45+Math.max(0,-g)*.5); set('legR',-.25-g*.75,0,-.12-Math.max(0,-g)*.35); set('shinR',.45+Math.max(0,g)*.5);
        hy=-.1; set('spine',.42*k,-g*.35,g*.12); set('head',-.3,g*.25); set('armL',g*1.0+.2,0,.45); set('foreL',-.6); set('armR',-g*1.0+.2,0,-.45); set('foreR',-.6); rz=-h*.1; rootY=.02;
      } else if(ph){ // he never touches the ground
        const g=Math.sin(f*.3)*.08; rootY=.24+Math.sin(t*3)*.03; hy=-.04; set('hips',.18*k*dir,0,0); set('spine',.34*k*dir,g,0); set('head',-.34*k*dir,-g,0); set('legL',.35*k*dir+g,0,.05); set('shinL',.55); set('legR',.6*k*dir-g,0,-.05); set('shinR',.75); set('armL',.75*k*dir,0,.5+g); set('foreL',-.35); set('armR',.75*k*dir,0,-.5+g); set('foreR',-.35);
      } else {
        const L=.95*k; set('legL',-S*L-.12); set('shinL',.25+1.25*Math.max(0,C)*k); set('legR',S*L-.12); set('shinR',.25+1.25*Math.max(0,-C)*k);
        hy=-.05+Math.abs(C)*.085*k; set('hips',0,-S*.2*k,C*.05); set('spine',.2*k*dir+.04,S*.34*k,0); set('head',-.12*k,-S*.2*k,0);
        const wide=this.id==='slab'?.5:.3; set('armL',S*1.05*k,0,wide); set('foreL',-1.15); set('armR',-S*1.05*k,0,-wide); set('foreR',-1.15);
        if(this.id==='jolt'){ set('spine',.5*k,S*.18,0); set('head',-.4*k,0,0); set('armL',1.1*k,0,.35); set('foreL',-.15); set('armR',1.1*k,0,-.35); set('foreR',-.15); }
      }
      rate=22;
    }
    const ch=s.charge||0;
    if(ch>.02 && !A){ // wind-up: sink low, coil, start to tremble
      const e=Math.min(1,ch), shake=ch>=1?.05:ch*.018, j=()=>(Math.random()-.5)*shake*2;
      hy=(v>.05?hy:0)-.13*e; const tw=.75*e; rate=14;
      if(st==='slam'){ set('spine',-.25*e+j(),0,j()); set('armL',-2.6*e,0,.35); set('foreL',-.9); set('armR',-2.6*e,0,-.35); set('foreR',-.9); set('head',.15); }
      else if(st==='cast'){ set('spine',-.2*e+j(),-.2*e,j()); set('head',-.25*e,.1); set('armR',-2.75*e+j(),0,-.25); set('foreR',-.35); set('armL',-.4*e,0,1.0*e); set('foreL',-.9*e); rootY=.24+.2*e; }
      else if(st==='spin'){ set('spine',.3*e,-1.1*e+j(),0); set('armL',-.6,0,1.1*e); set('foreL',-.5); set('armR',.5,0,-1.2*e); set('foreR',-.4); set('head',-.2,.9*e); }
      else { set('spine',.16*e+j(),-tw,j()); set('head',-.1,tw*.85); set('armR',.75*e+j(),0,-.95*e); set('foreR',-1.7*e); set('armL',-1.35*e,-.3,.25); set('foreL',-.35); }
      if(v<=.05&&!ph){ set('legL',-.7*e,.25,.14); set('shinL',.85*e); set('legR',.35*e,-.35,-.2); set('shinR',.5*e); }
    }
    if(A){ A.t+=dt; const p=Math.min(1,A.t/A.dur), out=1-Math.pow(1-p,3), ret=p<.45?1:Math.max(0,1-(p-.45)/.55); rate=A.rate||34;
      const n=A.name;
      if(n==='light'){ const w=p<.16?-1:1, m=ret*w; // snap wind-up, then punch through
        const R=sd>0?'R':'L', O=sd>0?'L':'R', g=sd; hz=m*.1;
        set('spine',.12+.12*m,g*.75*m,0); set('head',0,-g*.55*m); set('arm'+R,-1.55*(w>0?1:-.4)*ret,0,-g*.12); set('fore'+R,w>0?-.06:-1.9); set('arm'+O,.7*ret,0,g*.5); set('fore'+O,-1.4);
        if(v<=.05){ set('leg'+O,-.5*ret,0,0); set('shin'+O,.45*ret); set('leg'+R,.4*ret,0,0); set('shin'+R,.15); hy=-.06*ret; } }
      else if(n==='heavy'){
        if(st==='slam'){ hy=-.26*ret; set('spine',1.05*ret,0,0); set('head',-.7*ret); set('armL',-1.5*ret,0,.1); set('foreL',-.1); set('armR',-1.5*ret,0,-.1); set('foreR',-.1); set('legL',-1*ret,.3,.2); set('shinL',1.3*ret); set('legR',-.5*ret,-.3,-.2); set('shinR',1.2*ret); }
        else if(st==='cast'){ rootY=.3; set('spine',.35*ret,.5*ret,0); set('head',-.2*ret,-.4*ret); set('armR',-1.55*ret,0,-.05); set('foreR',-.05); set('armL',.5*ret,0,1.3*ret); set('foreL',-.6); set('legL',.3*ret); set('shinL',.7); set('legR',.7*ret); set('shinR',.9); }
        else if(st==='spin'){ ry=out*Math.PI*2; hy=.12*Math.sin(p*Math.PI); set('spine',.1,0,-.5*ret); set('legR',-1.6*ret,0,-.3); set('shinR',.05); set('legL',.1); set('shinL',.3); set('armL',0,0,1.5*ret); set('armR',0,0,-1.5*ret); set('foreL',-.2); set('foreR',-.2); }
        else if(st==='sweep'){ set('spine',.25*ret,(-1.1+2.1*Math.min(1,p*3))*ret,0); set('head',-.1,-.3); set('armR',-1.5*ret,-.6+1.2*p,-.9+1.2*p); set('foreR',-.1); set('armL',-1.3*ret,.4,.7); set('foreL',-.2); hy=-.14*ret; set('legL',-.8*ret); set('shinL',.8*ret); set('legR',.6*ret); set('shinR',.2); }
        else if(st==='point'){ const k=p<.3?1.25:1; set('spine',-.12*ret,.8*ret,0); set('head',.05,-.75*ret); set('armR',-1.57*k*ret,0,-.05); set('foreR',0); set('armL',.4,0,.9*ret); set('foreL',-1.6); set('legL',-.55*ret,0,.1); set('shinL',.5); set('legR',.55*ret); set('shinR',.1); hy=-.1*ret; hz=-.12*ret; }
        else { hz=.18*ret; hy=-.13*ret; set('spine',.5*ret,.95*ret,0); set('head',-.3,-.7*ret); set('armR',-1.9*ret,0,-.05); set('foreR',-.05); set('armL',1.1*ret,0,.6); set('foreL',-1); set('legL',-1.05*ret); set('shinL',.95*ret); set('legR',.8*ret); set('shinR',.15); } }
      else if(n==='surge'){ // rise up, then release
        if(p<.62){ const e=Math.min(1,p*3); rootY=(.7*e+Math.sin(t*14)*.02); ry=p*6*0; rate=12; set('spine',-.35*e,0,0); set('head',-.35*e); set('armL',-.5*e,0,1.35*e); set('foreL',-.5); set('armR',-.5*e,0,-1.35*e); set('foreR',-.5); set('legL',-.75*e); set('shinL',1.2*e); set('legR',.15); set('shinR',.55*e); }
        else { const e=1-(p-.62)/.38; rate=40; hy=-.28*e; set('spine',.8*e,0,0); set('head',-.5*e); set('armL',-.9*e,0,.7*e); set('foreL',-.1); set('armR',-.9*e,0,-.7*e); set('foreR',-.1); set('legL',-1.2*e,.4,.15); set('shinL',1.5*e); set('legR',-.7*e,-.4,-.15); set('shinR',1.4*e); if(!A.hit){A.hit=1; this.squash=.45;} } }
      else if(n==='hit'){ const e=ret; rate=40; set('spine',-.35*e,(A.d||1)*.5*e,0); set('head',.4*e,-(A.d||1)*.3*e,.2*e); set('armL',.5*e,0,.8*e); set('armR',.5*e,0,-.8*e); }
      if(p>=1) this.anim=null;
    }
    if(s.dash){ rate=40; rootY=-.02; hy=-.24; rx=-.3; set('spine',-.1,.2,0); set('head',.35); set('legL',-1.45,0,.1); set('shinL',.1); set('legR',-.9,0,-.2); set('shinR',1.5); set('armL',.9,0,.7); set('foreL',-.4); set('armR',-1.2,0,-.5); set('foreR',-.5); }
    if(s.stun){ rate=30; set('spine',.35,Math.sin(t*30)*.08,Math.sin(t*6)*.15); set('head',.3,Math.sin(t*5)*.4,Math.sin(t*6)*.25); set('armL',.05,0,.15); set('foreL',-.1); set('armR',.05,0,-.15); set('foreR',-.1); set('legL',-.2,0,.12); set('shinL',.5); set('legR',-.2,0,-.12); set('shinR',.5); hy=-.08; }
    if(s.ko!=null){ const e=s.ko; rate=40; rx=-e*7; ry=e*4; rootY=Math.sin(Math.min(1,e)*Math.PI)*2.1+e*.3; set('armL',-2.4,0,1.2); set('armR',-2.4,0,-1.2); set('foreL',-.2); set('foreR',-.2); set('legL',-1,0,.4); set('shinL',1.2); set('legR',.6,0,-.4); set('shinR',.8); set('spine',-.4); }
    if(s.dance){ // win celebrations, on the beat of the menu track
      const f=t*Math.PI*2*(140/60)/2, S=Math.sin(f), C=Math.cos(f), up=Math.abs(S), k=['cinder','rip','jolt','slab','nix','zeph'].indexOf(this.id)%3; rate=20;
      hy=-.12+up*.1;
      if(k===0){ set('spine',.1,S*.35,C*.12); set('head',.1*S,-S*.3,0); set('armL',-2.5-S*.35,0,.35+S*.3); set('foreL',-.7+C*.5); set('armR',-2.5+S*.35,0,-.35+S*.3); set('foreR',-.7-C*.5); set('legL',-.5-.4*Math.max(0,S),.2,.18); set('shinL',.7+.4*Math.max(0,S)); set('legR',-.5-.4*Math.max(0,-S),-.2,-.18); set('shinR',.7+.4*Math.max(0,-S)); }
      else if(k===1){ // the wave
        const w=o=>Math.sin(f*.5-o); set('spine',.05,0,w(1.5)*.25); set('head',0,0,-w(1.5)*.3); set('armL',0,0,1.45+w(2.4)*.5); set('foreL',0,0,w(3.1)*.8); set('armR',0,0,-1.45+w(.6)*.5); set('foreR',0,0,w(0)*.8); set('legL',-.35,.1,.2); set('shinL',.6+w(1)*.2); set('legR',-.35,-.1,-.2); set('shinR',.6-w(1)*.2); set('hips',0,0,w(1.8)*.15); }
      else { const sp=(t*.45)%1; ry=sp>.7?((sp-.7)/.3)*Math.PI*2:0; hy=-.05+Math.max(0,S)*.14; set('spine',.2+S*.1,C*.2,0); set('head',-.25+S*.25); set('armL',-1.4+S*.7,.4,.1); set('foreL',-1.7+S*.4); set('armR',-1.4-S*.7,-.4,-.1); set('foreR',-1.7-S*.4); set('legL',-.8*Math.max(0,S),0,.15); set('shinL',1.1*Math.max(0,S)); set('legR',-.8*Math.max(0,-S),0,-.15); set('shinR',1.1*Math.max(0,-S)); }
    }
    if(s.hero){ // menu stance: weight on one hip, power idling in the hand
      hy=-.05+beat*.02; set('hips',0,.15,.09); set('spine',.03,-.3+b2*.04,-.1); set('head',.02-beat*.03,.2+b2*.1,.08); set('armR',-.75,-.1,-.35); set('foreR',-1.35-beat*.05); set('armL',.25,0,.5); set('foreL',-1.0); set('legL',-.22,.3,.16); set('shinL',.3); set('legR',.08,-.25,-.2); set('shinR',.02);
      if(st==='slam'){ set('armR',-.4,0,-.5); set('foreR',-1.9); set('armL',-.4,0,.5); set('foreL',-1.9); }
      if(this.id==='jolt'){ set('armL',-2.2,0,.6); set('foreL',-1.7); }
      if(ph){ rootY=.26+Math.sin(t*1.7)*.06; hy=0; set('hips',0,.1,0); set('spine',-.04,-.22,0); set('head',.08,.16+b2*.08,.05); set('armR',-1.1,-.15,-.5); set('foreR',-.9-beat*.05); set('armL',.1,0,.75+b2*.06); set('foreL',-.45); set('legL',-.85,.1,.1); set('shinL',1.35); set('legR',.05,-.1,-.08); set('shinR',.35+b2*.08); }
      if(A&&A.name!=='hit'){ /* attack previews win */ }
    }
    // hips turn toward the direction of travel while the chest keeps facing the target
    this.tw=(this.tw||0)+(((A&&A.name==='heavy'&&st==='spin')||s.dash||s.stun||s.ko!=null?0:(s.twist||0))-(this.tw||0))*(1-Math.exp(-11*dt)); if(q.hips) q.hips[1]+=this.tw; if(q.spine) q.spine[1]-=this.tw*.85;
    // lean into starts, stops and turns
    rx+=s.lx||0; rz+=s.lz||0;
    // blend toward the target pose
    const k=1-Math.exp(-rate*(s.hero||s.dance?.55:1)*dt), b=this.b;
    for(const n in q){ const r=b[n].rotation, w=q[n]; r.x+=(w[0]-r.x)*k; r.y+=(w[1]-r.y)*k; r.z+=(w[2]-r.z)*k; }
    const R=this.p; R.hy=(R.hy||0)+(hy-(R.hy||0))*k; R.hz=(R.hz||0)+(hz-(R.hz||0))*k; R.y=(R.y||0)+(rootY-(R.y||0))*k; R.rx=(R.rx||0)+(rx-(R.rx||0))*(s.ko!=null?1:k); R.rz=(R.rz||0)+(rz-(R.rz||0))*k;
    b.hips.position.set(0,.75+R.hy,R.hz); b.root.position.y=R.y; b.root.rotation.set(R.rx,ry,R.rz);
    this.squash=(this.squash||0)*Math.exp(-9*dt); sq=this.squash*Math.cos(t*32); b.root.scale.set(1+sq*.5,1-sq,1+sq*.5);
    // hair and scarf lag behind the motion
    const tx=v*.55+(s.dash?.5:0), sw=this.sw; for(let i=0;i<3;i++) sw[i]+=((i?sw[i-1]:tx)-sw[i])*(1-Math.exp(-9*dt));
    b.hair.rotation.x=-sw[1]*.28+Math.sin(t*3)*.02; b.hair.rotation.z=Math.sin(t*2.3)*.025;
    { const fl=Math.sin(t*(v>.3?11:3.4))*(v>.3?.3:.16)+(s.dash?.5:0); b.wL.rotation.set(.1,-.42-fl,0); b.wR.rotation.set(.1,.42+fl,0); }
    const cp=ph||(this.skin.x||[]).includes('cape'); b.orb.rotation.set(.22,t*1.5,.18); b.t1.rotation.set((cp?-1.42+sw[0]*.95:-1.0+sw[0]*1.5)+Math.sin(t*5)*.1,Math.sin(t*3.1)*.2,0); b.t2.rotation.set((cp?-.08-sw[1]*.3:-.3+sw[1]*.45)+Math.sin(t*5-1)*(cp?.1:.22),Math.sin(t*3.1-1)*.3,0); b.t3.rotation.set(-.1+Math.sin(t*5-2)*.35,Math.sin(t*3.1-2)*.4,0);
  }
}
