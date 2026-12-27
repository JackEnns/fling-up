// Broken pieces that fall, spin, bounce, slide and come to rest. Looks only: nothing here can change a match.
// Every piece is a real rigid body (position, speed, spin). All of them share one mesh, so they cost one draw.
import * as T from './three.js';
const R=Math.random, rr=(a,b)=>a+R()*(b-a), BOXES=52, DISCS=16, SIDES=8, GRAV=21, STEP=1/90, BOUNCE=.36, GRIP=.55, LIFE=6;
const col=new Map(), rgb=c=>{ let k=col.get(c); if(!k){ const q=new T.Color(c); col.set(c,k=[q.r,q.g,q.b]); } return k; };
// a unit box and a unit disc as flat triangles: which corner, which way it faces
const BOX=(()=>{ const C=[], F=[]; for(let i=0;i<8;i++) C.push([i&1?1:-1,i&2?1:-1,i&4?1:-1]); for(let a=0;a<3;a++) for(const s of [1,-1]){ const n=[0,0,0]; n[a]=s; const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{ const p=[0,0,0]; p[a]=s; p[(a+1)%3]=u; p[(a+2)%3]=v; return C.findIndex(c=>c[0]===p[0]&&c[1]===p[1]&&c[2]===p[2]); }); for(const i of s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]) F.push([q[i],n,0]); } return {C,F}; })();
const DISC=(()=>{ const C=[], F=[]; for(const y of [-1,1]) for(let i=0;i<SIDES;i++){ const a=i/SIDES*Math.PI*2; C.push([Math.sin(a),y,Math.cos(a)]); } for(let i=0;i<SIDES;i++){ const j=(i+1)%SIDES, a=(i+.5)/SIDES*Math.PI*2, n=[Math.sin(a),0,Math.cos(a)]; for(const k of [i,j,j+SIDES,i,j+SIDES,i+SIDES]) F.push([k,n,1]); if(i>0&&i<SIDES-1){ F.push([SIDES,[0,1,0],0],[SIDES+i,[0,1,0],0],[SIDES+i+1,[0,1,0],0],[0,[0,-1,0],0],[i+1,[0,-1,0],0],[i,[0,-1,0],0]); } } return {C,F}; })();

export class Debris {
  constructor(scene,mat,line){
    this.L=[]; let o=0; for(let i=0;i<BOXES+DISCS;i++){ const S=i<BOXES?BOX:DISC; this.L.push({S,o,on:false,w:S.C.map(()=>[0,0,0]),c:S.C.map(()=>[0,0,0]),q:[0,0,0,1],m:new Float32Array(9)}); o+=S.F.length; }
    this.n=o; const g=this.geo=new T.BufferGeometry(); for(const k of ['position','normal','color','aFx','aN']){ const a=new T.BufferAttribute(new Float32Array(o*3),3); if(k!=='aFx') a.setUsage(T.DynamicDrawUsage); g.setAttribute(k,a); } const fx=g.attributes.aFx.array; for(let i=0;i<o;i++) fx[i*3+2]=.75; const mt=new Float32Array(o*3); for(let i=0;i<o;i++){ mt[i*3]=.55; mt[i*3+2]=3.4; } g.setAttribute('aMt',new T.BufferAttribute(mt,3)); const uv=new Float32Array(o*2); for(let i=0;i<o*2;i++) uv[i]=(i%3)*.2; g.setAttribute('uv',new T.BufferAttribute(uv,2));
    this.mesh=new T.Mesh(g,mat); this.line=new T.Mesh(g,line); this.mesh.castShadow=true; for(const m of [this.mesh,this.line]){ m.frustumCulled=false; m.visible=false; scene.add(m); } this.acc=0; this.live=0; this.hitV=0; this.hitX=0; this.hitZ=0;
  }
  use(mat,line){ this.mesh.material=mat; this.line.material=line; }
  clear(){ for(const b of this.L) if(b.on){ b.on=false; this.write(b,0); } this.live=0; this.mesh.visible=this.line.visible=false; }
  // o: disc, size [half width, half height, half depth], c colour, c2 rim colour, rough: uneven like stone, p/v/w: place, speed, spin
  add(o){
    let b=null; for(const x of this.L) if((x.S===DISC)===!!o.disc){ if(!x.on){ b=x; break; } if(!b||x.t>b.t) b=x; } // full: the oldest piece makes room
    const [hx,hy,hz]=o.size; b.S.C.forEach((c,i)=>{ const k=o.rough?rr(.62,1.08):1; b.c[i][0]=c[0]*hx*k; b.c[i][1]=c[1]*hy*k; b.c[i][2]=c[2]*hz*k; });
    Object.assign(b,{on:true,t:0,rest:0,sleep:false,r:(hx+hz)/2+.02,x:o.p[0],y:o.p[1],z:o.p[2],vx:o.v[0],vy:o.v[1],vz:o.v[2],wx:o.w[0],wy:o.w[1],wz:o.w[2],I:1/((hx*hx+hy*hy+hz*hz)*.45+.004),first:true});
    const a=rr(-1,1), e=rr(-1,1), f=rr(-1,1), h=rr(.2,1), l=Math.hypot(a,e,f,h); b.q=[a/l,e/l,f/l,h/l]; const C=this.geo.attributes.color.array, m=rgb(o.c), s=rgb(o.c2||o.c), sh=rr(.9,1.08); b.S.F.forEach(([,,side],i)=>{ const k=side?s:m; for(let j=0;j<3;j++) C[(b.o+i)*3+j]=k[j]*sh; }); this.geo.attributes.color.needsUpdate=true; this.live++; return b;
  }
  // break something apart. from: where the hit came from. An off-centre push is what makes each piece spin.
  smash(x,z,parts,from,power=6){
    let dx=0, dz=0; if(from){ dx=x-from.x; dz=z-from.z; const l=Math.hypot(dx,dz); if(l>.05){ dx/=l; dz/=l; } else dx=dz=0; }
    for(const o of parts){ const [ax,ay,az]=o.at, out=Math.hypot(ax,az)||1, f=rr(.55,1.15), v=[dx*power*f+ax/out*rr(.8,2.6),rr(3,6.6)*(o.up||1),dz*power*f+az/out*rr(.8,2.6)];
      const px=rr(-1,1)*o.size[0], py=rr(-1,1)*o.size[1], pz=rr(-1,1)*o.size[2], I=1/((o.size[0]**2+o.size[1]**2+o.size[2]**2)*2+.05); // where on the piece it was struck
      const w=[(py*v[2]-pz*v[1])*I,(pz*v[0]-px*v[2])*I,(px*v[1]-py*v[0])*I].map(k=>Math.max(-15,Math.min(15,k))); this.add({...o,p:[x+ax,ay,z+az],v,w}); }
  }
  wake(b){ b.sleep=false; b.rest=0; }
  // a blast throws whatever is lying around
  shove(x,z,r,p){ if(this.live) for(const b of this.L) if(b.on){ const dx=b.x-x, dz=b.z-z, l=Math.hypot(dx,dz); if(l>r+.6) continue; const k=p*(1-.6*l/(r+.6)); this.wake(b); b.vx+=dx/(l||1)*k; b.vz+=dz/(l||1)*k; b.vy+=k*.75; b.wx+=dz/(l||1)*k*1.4; b.wz-=dx/(l||1)*k*1.4; b.wy+=rr(-3,3); } }
  // fighters kick pieces out of the way
  kick(x,z,vx,vz,r){ for(const b of this.L) if(b.on&&b.y<.7){ const dx=b.x-x, dz=b.z-z, l=Math.hypot(dx,dz), R0=r+b.r*.6; if(l>R0||l<1e-4) continue; const nx=dx/l, nz=dz/l, c=(vx-b.vx)*nx+(vz-b.vz)*nz; if(c<.6) continue; this.wake(b); b.vx+=nx*c*1.15; b.vz+=nz*c*1.15; b.vy+=Math.min(2.6,c*.32); b.wx+=nz*c*1.6; b.wz-=nx*c*1.6; } }
  update(dt,map,foes){
    if(!this.live) return; this.hitV=0; if(foes) for(const f of foes) if(f.alive&&!(f.float>0)){ const vx=f.vx+f.kx, vz=f.vz+f.kz; if(vx*vx+vz*vz>1) this.kick(f.x,f.z,vx,vz,f.r); }
    this.acc=Math.min(this.acc+dt,.07); let n=0; while(this.acc>=STEP){ this.acc-=STEP; n++; } let move=false, on=0;
    for(const b of this.L){ if(!b.on) continue; b.t+=dt; if(!b.sleep) for(let i=0;i<n;i++) this.step(b,STEP,map); const end=b.t-LIFE; if(end>.45){ b.on=false; this.write(b,0); move=true; continue; } on++; if(!b.sleep||end>0){ this.write(b,end>0?1-end/.45:1); move=true; } }
    this.live=on; this.mesh.visible=this.line.visible=on>0; if(move){ const A=this.geo.attributes; A.position.needsUpdate=A.normal.needsUpdate=A.aN.needsUpdate=true; }
  }
  floor(x,z,y,map){ for(const o of map.boxes) if(y>o.h-.22&&Math.abs(x-o.x)<o.w&&Math.abs(z-o.z)<o.d) return o.h; return 0; }
  step(b,dt,map){
    b.vy-=GRAV*dt; const air=Math.exp(-.25*dt); b.vx*=air; b.vz*=air; b.x+=b.vx*dt; b.y+=b.vy*dt; b.z+=b.vz*dt;
    const q=b.q, h=dt*.5, [x,y,z,w]=q; q[0]+=h*(b.wx*w+b.wy*z-b.wz*y); q[1]+=h*(b.wy*w+b.wz*x-b.wx*z); q[2]+=h*(b.wz*w+b.wx*y-b.wy*x); q[3]-=h*(b.wx*x+b.wy*y+b.wz*z); const l=1/Math.hypot(q[0],q[1],q[2],q[3]); for(let i=0;i<4;i++) q[i]*=l; this.turn(b);
    // walls, cars, speakers and hydrants
    for(const o of map.boxes){ if(b.y>o.h-.1||Math.abs(b.x-o.x)>o.w+b.r||Math.abs(b.z-o.z)>o.d+b.r) continue; const cx=Math.max(o.x-o.w,Math.min(o.x+o.w,b.x)), cz=Math.max(o.z-o.d,Math.min(o.z+o.d,b.z)), dx=b.x-cx, dz=b.z-cz, d=Math.hypot(dx,dz); if(d>=b.r) continue; if(d>1e-4) this.side(b,dx/d,dz/d,b.r-d); else { const ex=o.w-Math.abs(b.x-o.x), ez=o.d-Math.abs(b.z-o.z); ex<ez?this.side(b,Math.sign(b.x-o.x)||1,0,ex+b.r):this.side(b,0,Math.sign(b.z-o.z)||1,ez+b.r); } }
    for(const L of [map.props,map.walls]) for(const o of L){ if(o.on===false||b.y>1.2) continue; const dx=b.x-o.x, dz=b.z-o.z, d=Math.hypot(dx,dz), k=b.r+o.r; if(d<k&&d>1e-4) this.side(b,dx/d,dz/d,k-d); }
    const E=21.8; if(b.x>E) this.side(b,-1,0,b.x-E); if(b.x<-E) this.side(b,1,0,-E-b.x); if(b.z>E) this.side(b,0,-1,b.z-E); if(b.z<-E) this.side(b,0,1,-E-b.z);
    // the ground pushes back at each corner that touches it, so pieces tip, tumble and fall flat
    const fl=this.floor(b.x,b.z,b.y,map); let low=0, touch=0, hard=0; for(const c of b.w){ const g=b.y+c[1]-fl; if(g>=0) continue; touch++; low=Math.min(low,g);
      const [cx,cy,cz]=c, ux=b.vx+b.wy*cz-b.wz*cy, uy=b.vy+b.wz*cx-b.wx*cz, uz=b.vz+b.wx*cy-b.wy*cx; if(uy>=0) continue; hard=Math.max(hard,-uy);
      const j=-(1+(uy<-1.6?BOUNCE:0))*uy/(1+(cx*cx+cz*cz)*b.I); const s=Math.hypot(ux,uz), t=s>1e-5?Math.min(GRIP*j,s/(1+(cx*cx+cy*cy+cz*cz)*b.I)):0, jx=s>1e-5?-ux/s*t:0, jz=s>1e-5?-uz/s*t:0;
      b.vx+=jx; b.vy+=j; b.vz+=jz; b.wx+=(cy*jz-cz*j)*b.I; b.wy+=(cz*jx-cx*jz)*b.I; b.wz+=(cx*j-cy*jx)*b.I; }
    if(touch){ b.y-=low*.8; const slow=touch>2&&hard<1, k=Math.exp(-(slow?11:3.2)*dt); b.wx*=k; b.wy*=k; b.wz*=k; if(slow){ b.vx*=k; b.vz*=k; } if(hard>3&&hard>this.hitV&&b.t>.12){ this.hitV=hard; this.hitX=b.x; this.hitZ=b.z; } }
    // once it hardly moves, stop working it out
    if((touch||b.rest>0)&&b.vx*b.vx+b.vy*b.vy+b.vz*b.vz<.16&&b.wx*b.wx+b.wy*b.wy+b.wz*b.wz<.9){ if((b.rest+=dt)>.22){ b.sleep=true; b.vx=b.vy=b.vz=b.wx=b.wy=b.wz=0; } } else b.rest=0;
  }
  side(b,nx,nz,d){ b.x+=nx*d; b.z+=nz*d; const c=b.vx*nx+b.vz*nz; if(c<0){ b.vx-=nx*c*1.42; b.vz-=nz*c*1.42; const s=-c*.5; b.wx+=nz*s; b.wz-=nx*s; b.wy+=(b.vx*nz-b.vz*nx)*.35; } }
  // rotation matrix, then every corner where it really is
  turn(b){ const [x,y,z,w]=b.q, m=b.m; m[0]=1-2*(y*y+z*z); m[1]=2*(x*y-z*w); m[2]=2*(x*z+y*w); m[3]=2*(x*y+z*w); m[4]=1-2*(x*x+z*z); m[5]=2*(y*z-x*w); m[6]=2*(x*z-y*w); m[7]=2*(y*z+x*w); m[8]=1-2*(x*x+y*y); for(let i=0;i<b.c.length;i++){ const c=b.c[i], o=b.w[i]; o[0]=m[0]*c[0]+m[1]*c[1]+m[2]*c[2]; o[1]=m[3]*c[0]+m[4]*c[1]+m[5]*c[2]; o[2]=m[6]*c[0]+m[7]*c[1]+m[8]*c[2]; } }
  write(b,k){ const A=this.geo.attributes, P=A.position.array, N=A.normal.array, U=A.aN.array, m=b.m, F=b.S.F; for(let i=0,j=b.o*3;i<F.length;i++,j+=3){ const f=F[i], c=b.w[f[0]], n=f[1], l=k?.62/(Math.hypot(c[0],c[1],c[2])||1):0; P[j]=(b.x||0)+c[0]*k; P[j+1]=(b.y||0)+c[1]*k; P[j+2]=(b.z||0)+c[2]*k; N[j]=m[0]*n[0]+m[1]*n[1]+m[2]*n[2]; N[j+1]=m[3]*n[0]+m[4]*n[1]+m[5]*n[2]; N[j+2]=m[6]*n[0]+m[7]*n[1]+m[8]*n[2]; U[j]=c[0]*l*1.6; U[j+1]=c[1]*l*1.6; U[j+2]=c[2]*l*1.6; } }
}

/* ---------- what things break into: half sizes, where each piece started ---------- */
const B=(c,size,at,o)=>({c,size,at,...o}), D=(c,c2,r,h,at,o)=>({disc:1,c,c2,size:[r,h,r],at,...o});
export const PARTS={
  speaker:()=>{ const s=R()<.5?1:-1, P='#4d3a82', K='#ff5f8f'; return [ B(P,[.42,.06,.36],[.3,.95,0]), B(P,[.36,.06,.4],[-.4,.7,.1]), B(P,[.3,.06,.42],[.1,.5,-.4]), B(P,[.24,.05,.2],[.35,.35,.3]), B(P,[.2,.14,.12],[-.3,.3,-.2]), B(K,[.52,.06,.09],[0,1.2,.45*s]), B(K,[.4,.06,.09],[.1,.15,-.45*s]), B('#fff6e8',[.3,.06,.08],[0,1.4,0],{up:1.25}), D('#1d1426','#fff6e8',.36,.05,[0,.5,.5*s],{up:1.1}), D('#1d1426','#fff6e8',.34,.05,[0,.5,-.5*s]), D('#5ff4ff','#5ff4ff',.16,.045,[0,1,.5*s],{up:1.2}), D('#ffc53d','#ffc53d',.13,.07,[.1,.5,.5*s],{up:1.2}), ...[0,1,2,3].map(i=>B(i%2?K:'#5a4591',[rr(.06,.13),rr(.04,.08),rr(.06,.12)],[rr(-.4,.4),rr(.3,1),rr(-.4,.4)],{up:1.2})) ]; },
  hydrant:()=>[ B('#e8392b',[.22,.24,.2],[0,.6,0],{up:1.5}), B('#e8392b',[.2,.14,.18],[.1,.25,.1]), B('#e8392b',[.13,.17,.11],[-.15,.4,-.1],{up:1.2}), D('#e8392b','#ffd66b',.3,.05,[0,.7,0],{up:1.5}), D('#ffd66b','#ffd66b',.3,.05,[0,.1,0]), B('#ffd66b',[.16,.09,.09],[.35,.5,0],{up:1.2}), B('#ffd66b',[.16,.09,.09],[-.35,.5,0],{up:1.2}) ],
  rock:()=>[...Array(9)].map((_,i)=>{ const k=rr(.13,.33), a=i*2.4; return B(['#8d8172','#a39680','#97897a'][i%3],[k,k*rr(.7,1),k*rr(.8,1.1)],[Math.sin(a)*.5,.25+(i%4)*.32,Math.cos(a)*.5],{rough:1,up:.75}); }),
};
