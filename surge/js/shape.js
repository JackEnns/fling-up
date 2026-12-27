// Soft building blocks: every edge is rounded or bevelled, so light has something to catch.
import * as T from './three.js';
import { FIN } from './mat.js';
const cache = {};
export const Q = { hi:false }; // full detail is only used close up, on the menu
const memo = (k, f) => cache[k+Q.hi] || (cache[k+Q.hi] = f()), q=(h,l)=>Q.hi?h:l;
const geo=(P,N,I)=>{ const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3)); if(N) g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N),3)); if(I) g.setIndex(I); return g; };
const sp=(v,e)=>Math.sign(v)*Math.abs(v)**e;
// a rounded blob between a ball and a box. jaw narrows the lower half
function egg(w,h,d,n,jaw,U,V,vn=n){ const e=2/n, v=2/vn, P=[], N=[], I=[]; for(let j=0;j<=V;j++){ const b=(j/V-.5)*Math.PI, cb=Math.cos(b), sb=Math.sin(b); for(let i=0;i<=U;i++){ const a=i/U*Math.PI*2, ca=Math.cos(a), sa=Math.sin(a), y=sp(sb,v), k=1-jaw*Math.max(0,-y)**1.5; P.push(w/2*sp(cb,v)*sp(sa,e)*k,h/2*y,d/2*sp(cb,v)*sp(ca,e)*k); let nx=sp(cb,2-v)*sp(sa,2-e)/w, ny=sp(sb,2-v)/h-jaw*.25*(y<0?1:0), nz=sp(cb,2-v)*sp(ca,2-e)/d; const l=Math.hypot(nx,ny,nz)||1; N.push(nx/l,ny/l,nz/l); } } for(let j=0;j<V;j++) for(let i=0;i<U;i++){ const a=j*(U+1)+i, b=a+U+1; if(j<V-1) I.push(a+1,b+1,b); if(j>0) I.push(a,a+1,b); if(j===V-1) I.push(a,a+1,b); if(j===0) I.push(a+1,b+1,b); } return geo(P,N,I); }
// spun shape with softened rims
function drum(a,b,h,n){ const c=Math.min(h*.24,Math.max(.012,Math.min(a||b,b)*.14)), sl=(b-a)/h, L=Math.hypot(1,sl), S=[1/L,sl/L], pr=[[b-c,-h/2,0,-1],[b,-h/2+c,S[0],S[1]],[a,h/2-c,S[0],S[1]],[a-c,h/2,0,1]], P=[], N=[], I=[];
  for(const [r,y,nr,ny] of pr) for(let i=0;i<=n;i++){ const t=i/n*Math.PI*2, s=Math.sin(t), k=Math.cos(t); P.push(s*r,y,k*r); N.push(s*nr,ny,k*nr); } for(let j=0;j<3;j++) for(let i=0;i<n;i++){ const x=j*(n+1)+i, z=x+n+1; I.push(x,x+1,z+1,x,z+1,z); }
  for(const [j,s] of [[0,-1],[3,1]]){ const m=P.length/3; P.push(0,s*h/2,0); N.push(0,s,0); for(let i=0;i<n;i++){ const x=j*(n+1)+i; s>0?I.push(m,x,x+1):I.push(m,x+1,x); } } return geo(P,N,I); }
// bevelled box: flat faces, but every edge and corner is cut and smoothly lit (44 triangles)
function slab(w,h,d,r){ const H=[w/2,h/2,d/2], P=[], N=[], b=Math.min(r,w*.3,h*.3,d*.3), at=(s,f)=>{ const p=[0,0,0], n=[0,0,0]; for(let a=0;a<3;a++) p[a]=s[a]*(H[a]-(a===f?0:b)); n[f]=s[f]; return [p,n]; };
  const tri=(A,B,C)=>{ const [a,x]=A,[c,y]=B,[e,z]=C, u=[c[0]-a[0],c[1]-a[1],c[2]-a[2]], v=[e[0]-a[0],e[1]-a[1],e[2]-a[2]], k=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]], o=k[0]*(x[0]+y[0]+z[0])+k[1]*(x[1]+y[1]+z[1])+k[2]*(x[2]+y[2]+z[2]); for(const [p,n] of o>0?[A,B,C]:[A,C,B]){ P.push(...p); N.push(...n); } }, quad=(a,b,c,d)=>{ tri(a,b,c); tri(a,c,d); };
  for(let f=0;f<3;f++) for(const s of [1,-1]){ const u=(f+1)%3, v=(f+2)%3, c=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>{ const k=[0,0,0]; k[f]=s; k[u]=i; k[v]=j; return at(k,f); }); quad(...c); }
  for(let e=0;e<3;e++){ const u=(e+1)%3, v=(e+2)%3; for(const i of [1,-1]) for(const j of [1,-1]){ const k=[0,0,0], l=[0,0,0]; k[u]=l[u]=i; k[v]=l[v]=j; k[e]=1; l[e]=-1; quad(at(k,u),at(k,v),at(l,v),at(l,u)); } }
  for(const x of [1,-1]) for(const y of [1,-1]) for(const z of [1,-1]) tri(at([x,y,z],0),at([x,y,z],1),at([x,y,z],2)); return geo(P,N); }
// chipped stone: a ball cut by random flat planes
function rock(r,k){ const g=new T.IcosahedronGeometry(r,k), A=g.attributes.position; let s=77; const R=()=>(s=(s*16807)%2147483647)/2147483647, C=[]; for(let i=0;i<15;i++){ const z=R()*2-1, a=R()*6.283, q=Math.sqrt(1-z*z); C.push([q*Math.cos(a),z,q*Math.sin(a),r*(.74+R()*.14)]); } for(let i=0;i<A.count;i++){ let x=A.getX(i), y=A.getY(i), z=A.getZ(i); for(const [a,b,c,d] of C){ const o=x*a+y*b+z*c-d; if(o>0){ x-=a*o; y-=b*o; z-=c*o; } } A.setXYZ(i,x*1.08,y*1.08,z*1.08); } return smooth(g,.86); }
// share light between faces that nearly line up, keep real corners sharp
export function smooth(g,lim=.75){ if(g.index) g=g.toNonIndexed(); const P=g.attributes.position.array, n=P.length/9, F=new Float32Array(n*3), N=new Float32Array(P.length), M=new Map(); for(let i=0;i<n;i++){ const o=i*9, ux=P[o+3]-P[o], uy=P[o+4]-P[o+1], uz=P[o+5]-P[o+2], vx=P[o+6]-P[o], vy=P[o+7]-P[o+1], vz=P[o+8]-P[o+2]; F[i*3]=uy*vz-uz*vy; F[i*3+1]=uz*vx-ux*vz; F[i*3+2]=ux*vy-uy*vx; for(let j=0;j<3;j++){ const k=Math.round(P[o+j*3]*2e3)+','+Math.round(P[o+j*3+1]*2e3)+','+Math.round(P[o+j*3+2]*2e3); (M.get(k)||M.set(k,[]).get(k)).push(i*3+j); } }
  const L=i=>Math.hypot(F[i*3],F[i*3+1],F[i*3+2])||1e-9; for(const v of M.values()) for(const a of v){ const f=a/3|0, l=L(f); let x=0,y=0,z=0; for(const b of v){ const h=b/3|0; if((F[f*3]*F[h*3]+F[f*3+1]*F[h*3+1]+F[f*3+2]*F[h*3+2])/(l*L(h))>lim){ x+=F[h*3]; y+=F[h*3+1]; z+=F[h*3+2]; } } const m=Math.hypot(x,y,z)||1; N[a*3]=x/m; N[a*3+1]=y/m; N[a*3+2]=z/m; } g.setAttribute('normal',new T.BufferAttribute(N,3)); return g; }

export const G = {
  // big rounded boxes become true curves; small ones keep crisp soft edges
  box:(w,h,d,r=.06)=>memo(`b${w},${h},${d},${r}`,()=>{ const m=Math.min(w,h,d); if(r>=.24) return egg(w*1.02,h*1.03,d*1.02,2.9,.14,q(40,20),q(28,12)); if(h<=.15&&w>.4&&d>.3&&w<1) return egg(w*1.02,h,d*1.05,2.9,0,q(40,18),q(8,4),4); if(m>=.2&&r>=.09) return egg(w*1.03,h*1.03,d*1.05,w>1?5:2.9,0,q(40,18),q(24,8),w>1?5:4.6); return m<=.16&&!Q.hi?slab(w,h,d,Math.max(r,m*.3)):new T.RoundedBoxGeometry(w,h,d,q(m>.14?4:2,1),Math.min(Math.max(r,m*(m>.14?.34:.2)),m*.49)); }),
  slab:(w,h,d,r=.05)=>memo(`l${w},${h},${d},${r}`,()=>slab(w,h,d,r)),
  soft:(w,h,d,n=4,jaw=0,U=20,V=12,vn=n)=>memo(`e${w},${h},${d},${n},${jaw},${U},${V},${vn}`,()=>egg(w,h,d,n,jaw,q(36,U),q(24,V),vn)),
  sph:(r)=>memo('s'+r,()=>new T.SphereGeometry(r,q(28,r<.06?6:r<.14?9:r<.3?12:16),q(20,r<.06?4:r<.14?6:r<.3?8:11))),
  cap:(r,l)=>memo(`c${r},${l}`,()=>new T.CapsuleGeometry(r,l,q(7,r<.06?1:3),q(18,r<.06?5:11))),
  cyl:(a,b,h,n=16)=>memo(`y${a},${b},${h},${n}`,()=>{ const m=q(Math.max(n,20),Math.max(Math.min(a,b)<.1?6:10,Math.min(n,Math.max(a,b)>.3?20:14))); return Math.max(a,b)<.07&&!Q.hi?new T.CylinderGeometry(a,b,h,m):drum(a,b,h,m); }),
  cone:(r,h,n=8)=>memo(`o${r},${h},${n}`,()=>{ if(n<=4||r>=.45) return new T.ConeGeometry(r,h,r>=.45?q(28,Math.max(n,14)):n,1); const g=new T.ConeGeometry(r,h,q(16,r<.08?6:9),q(6,3)), A=g.attributes.position; for(let i=0;i<A.count;i++){ const t=A.getY(i)/h+.5, k=1+.32*Math.sin(t*Math.PI)*(1-t*.4); A.setX(i,A.getX(i)*k); A.setZ(i,A.getZ(i)*k); } return g; }), // slightly full, like a flame or a leaf
  tor:(r,t,arc=6.2832)=>memo(`t${r},${t},${arc}`,()=>new T.TorusGeometry(r,t,q(12,t<.04?4:6),q(36,arc<4?10:r<.2?12:18),arc)),
  // a crescent: a ring that thins out to points at both ends
  cres:(r,t,arc=4.4)=>memo(`k${r},${t},${arc}`,()=>{ const n=q(36,22), m=q(12,7), P=[], N=[], I=[]; for(let i=0;i<=n;i++){ const a=(i/n-.5)*arc, w=t*Math.max(.02,Math.sin(i/n*Math.PI)**.8), k=r-t+w; for(let j=0;j<=m;j++){ const b=j/m*Math.PI*2, c=Math.cos(b), s=Math.sin(b); P.push(Math.cos(a)*(k+w*c),Math.sin(a)*(k+w*c),w*s*.6); N.push(Math.cos(a)*c,Math.sin(a)*c,s); } } for(let i=0;i<n;i++) for(let j=0;j<m;j++){ const a=i*(m+1)+j, b=a+m+1; I.push(a,b,a+1,b,b+1,a+1); } return geo(P,N,I); }),
  rock:(r)=>memo('r'+r,()=>rock(r,q(4,2))),
  gem:(r)=>memo('g'+r,()=>{ const g=new T.OctahedronGeometry(r); g.flat=1; return g; }),
  // a side view pushed out to a width, with rounded edges. pts: [x,y] around the shape; narrow pulls the top in
  side:(key,pts,w,bev=.08,narrow=0,curve=true)=>memo('p'+key,()=>{ const s=new T.Shape(); if(curve){ s.moveTo(...pts[0]); s.splineThru([...pts.slice(1),pts[0]].map(p=>new T.Vector2(...p))); } else { s.moveTo(...pts[0]); for(const p of pts.slice(1)) s.lineTo(...p); s.closePath(); }
    const g=new T.ExtrudeGeometry(s,{depth:w-bev*2,bevelEnabled:true,bevelThickness:bev,bevelSize:bev*.8,bevelOffset:-bev*.8,bevelSegments:q(3,w>1?3:1),curveSegments:curve?q(3,w>1?3:2):1,steps:1}); g.translate(0,0,-w/2+bev); const A=g.attributes.position; let lo=1e9,hi=-1e9; for(const p of pts){ lo=Math.min(lo,p[1]); hi=Math.max(hi,p[1]); } if(narrow) for(let i=0;i<A.count;i++) A.setZ(i,A.getZ(i)*(1-narrow*Math.max(0,(A.getY(i)-lo)/(hi-lo))**1.4)); g.clearGroups(); for(const k of Object.keys(g.attributes)) if(k!=='position') g.deleteAttribute(k); return smooth(g,.7); }),
};

// Collects coloured parts and merges them into one mesh
const M4=new T.Matrix4(), QA=new T.Quaternion(), QB=new T.Quaternion(), EU=new T.Euler(), UP=new T.Vector3(0,1,0), VA=new T.Vector3(), VB=new T.Vector3(), c1=new T.Color(), c2=new T.Color();
export class Builder {
  constructor(o={}){ this.list=[]; this.o=o; }
  add(ge, color, x,y,z, o={}, bone=-1, bx=0,by=0,bz=0){
    const I=ge.index?.array, P=ge.attributes.position.array, N=ge.attributes.normal.array, cnt=I?I.length:P.length/3, k=o.k||1, f=typeof o.m==='string'?FIN[o.m]:o.m||FIN.plain, fs=f[4]*(o.u||1);
    QA.setFromEuler(EU.set(o.rx||0,o.ry||0,o.rz||0)); if(o.wy) QA.premultiply(QB.setFromAxisAngle(UP,o.wy)); const sx=(o.sx||1)*k, sy=(o.sy||1)*k, sz=(o.sz||1)*k; M4.compose(VA.set(x,y,z),QA,VB.set(sx,sy,sz)); const m=M4.elements;
    // the pattern is laid on from whichever side each triangle faces; corners that match are shared, which phones like
    const ix=new Uint32Array(cnt), src=[], ax=[], seen=I?new Int32Array(P.length).fill(-1):null; let y0=1e9, y1=-1e9;
    for(let i=0;i<cnt;i+=3){ const a=(I?I[i]:i)*3, b=(I?I[i+1]:i+1)*3, c=(I?I[i+2]:i+2)*3, ux=(P[b]-P[a])*sx, uy=(P[b+1]-P[a+1])*sy, uz=(P[b+2]-P[a+2])*sz, vx=(P[c]-P[a])*sx, vy=(P[c+1]-P[a+1])*sy, vz=(P[c+2]-P[a+2])*sz, X=Math.abs(uy*vz-uz*vy), Y=Math.abs(uz*vx-ux*vz), Z=Math.abs(ux*vy-uy*vx), w=f[2]?(Y>=X&&Y>=Z?1:X>=Z?0:2):0;
      for(let q=0;q<3;q++){ const v=I?I[i+q]:i+q, h=v*3+w; let id=seen?seen[h]:-1; if(id<0){ id=src.length; src.push(v); ax.push(w); if(seen) seen[h]=id; } ix[i+q]=id; } }
    const n=src.length, p=new Float32Array(n*3), nn=new Float32Array(n*3), uv=new Float32Array(n*2); let lo=1e9, hi=-1e9; for(let i=0;i<n;i++){ const v=P[src[i]*3+1]; if(v<y0) y0=v; if(v>y1) y1=v; }
    const [tb,tt]=o.tp||[1,1];
    for(let i=0;i<n;i++){ const j=src[i]*3, a=i*3, w=o.tp?tb+(tt-tb)*(P[j+1]-y0)/(y1-y0||1):1, X=P[j]*w, Y=P[j+1], Z=P[j+2]*(1+(w-1)*.6), q=ax[i], d=i*2; uv[d]=(q===0?Z*sz:X*sx)*fs; uv[d+1]=(q===1?Z*sz:Y*sy)*fs;
      p[a]=m[0]*X+m[4]*Y+m[8]*Z+m[12]+bx; p[a+1]=m[1]*X+m[5]*Y+m[9]*Z+m[13]+by; p[a+2]=m[2]*X+m[6]*Y+m[10]*Z+m[14]+bz; if(p[a+1]<lo) lo=p[a+1]; if(p[a+1]>hi) hi=p[a+1];
      VA.set(N[j]/sx,N[j+1]/sy,N[j+2]/sz).normalize().applyQuaternion(QA); nn[a]=VA.x; nn[a+1]=VA.y; nn[a+2]=VA.z; }
    c1.set(color); if(o.c2) c2.set(o.c2); const C=new Float32Array(n*3), F=new Float32Array(n*3), A=new Float32Array(n*3), R=new Float32Array(n*3), h=hi-lo||1, sh=o.g?0:o.sh??.12, pz=f[2]?f[2]+Math.min(.98,f[3]*(o.ps||1)):0, G0=o.g||0, S0=o.s||0, O0=o.o??1;
    for(let i=0;i<n;i++){ const a=i*3, t=(p[a+1]-lo)/h, w=1-sh+sh*1.35*t; let r=c1.r, g=c1.g, b=c1.b; if(o.c2){ r+=(c2.r-r)*t; g+=(c2.g-g)*t; b+=(c2.b-b)*t; } C[a]=r*w; C[a+1]=g*w; C[a+2]=b*w; F[a]=G0; F[a+1]=S0*(o.sTop?t:1); F[a+2]=O0;
      if(ge.flat){ VA.set(p[a]-x-bx,p[a+1]-y-by,p[a+2]-z-bz).normalize(); A[a]=VA.x; A[a+1]=VA.y; A[a+2]=VA.z; } else { A[a]=nn[a]; A[a+1]=nn[a+1]; A[a+2]=nn[a+2]; } R[a]=f[0]; R[a+1]=f[1]; R[a+2]=pz; }
    this.list.push({n,ix,p,nn,uv,C,F,A,R,bone,thin:O0===0,g:G0}); return this;
  }
  // soft contact shadows: each point is darkened by the other parts that sit close in front of it
  shade(amt){ const L=this.list, B=L.map(q=>{ let a=[1e9,1e9,1e9], b=[-1e9,-1e9,-1e9]; for(let i=0;i<q.n;i++) for(let j=0;j<3;j++){ const v=q.p[i*3+j]; if(v<a[j]) a[j]=v; if(v>b[j]) b[j]=v; } const s=[0,1,2].map(j=>b[j]-a[j]).sort((x,y)=>x-y); return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,z:(a[2]+b[2])/2,r:(s[1]*.65+s[0]*.35)/2,g:q.g}; });
    L.forEach((q,k)=>{ if(q.g>.5) return; const me=B[k], near=B.filter((b,i)=>i!==k&&b.r>.06&&b.g<.5&&Math.hypot(b.x-me.x,b.y-me.y,b.z-me.z)<b.r+me.r*2.4+.25); for(let i=0;i<q.n;i++){ const a=i*3; let o=0; for(const b of near){ const dx=b.x-q.p[a], dy=b.y-q.p[a+1], dz=b.z-q.p[a+2], d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-4, c=(dx*q.nn[a]+dy*q.nn[a+1]+dz*q.nn[a+2])/d; if(c>0){ const e=b.r/Math.max(d,b.r); o+=c*e*e*e; } } const w=1-amt*Math.min(1,o*.75); q.C[a]*=w; q.C[a+1]*=w*(.98+.02*w); q.C[a+2]*=w+(1-w)*.18; } }); return this; }
  split(n,f){ const out=Array.from({length:n},()=>new Builder()); for(const q of this.list) out[f(q.p[0],q.p[2])].list.push(q); this.list=[]; return out.filter(b=>b.list.length); }
  // line: the copy that draws the ink edge, without the small parts that have none
  merge(line=true){
    const put=(L,keys)=>{ const n=L.reduce((s,q)=>s+q.n,0), g=new T.BufferGeometry(); for(const [name,k,sz] of keys){ const a=new Float32Array(n*sz); let o=0; for(const q of L){ a.set(q[k],o); o+=q.n*sz; } g.setAttribute(name,new T.BufferAttribute(a,sz)); } { const m=L.reduce((s,q)=>s+q.ix.length,0), I=n>65535?new Uint32Array(m):new Uint16Array(m); let o=0, v=0; for(const q of L){ for(let i=0;i<q.ix.length;i++) I[o++]=q.ix[i]+v; v+=q.n; } g.setIndex(new T.BufferAttribute(I,1)); }
      if(L[0]&&L[0].bone>=0){ const si=new Uint16Array(n*4), sw=new Float32Array(n*4); let o=0; for(const q of L) for(let i=0;i<q.n;i++,o++){ si[o*4]=q.bone; sw[o*4]=1; } g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4)); g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4)); } return g; };
    const g=put(this.list,[['position','p',3],['normal','nn',3],['uv','uv',2],['color','C',3],['aFx','F',3],['aMt','R',3]]); if(line) g.line=put(this.list.filter(q=>!q.thin),[['position','p',3],['aN','A',3],['aFx','F',3]]); this.list=[]; return g; }
}
