// The block: where things stand, what blocks you, and how bots find their way. No graphics here.
export const HALF = 22;
// Each arena is one quarter, spun around four times. Boxes block you and shots; props can be smashed.
export const ARENAS = {
  block:{ n:'Block 6', q:[
  {k:'car',x:10,z:5.6,w:4.3,d:2.1,h:1.45},{k:'container',x:15.6,z:14.6,w:6.2,d:2.5,h:2.5},{k:'dumpster',x:5.2,z:13.6,w:2.5,d:1.5,h:1.35},
  {k:'barrier',x:4.6,z:4.6,w:2.4,d:.6,h:.95},{k:'barrier',x:12.6,z:-1.2,w:.6,d:2.4,h:.95},{k:'barrier',x:9.6,z:17.6,w:2.4,d:.6,h:.95},{k:'vend',x:20.9,z:5,w:1.3,d:1.6,h:2.1},
  ], p:[{k:'crate',x:9.6,z:10.4},{k:'crate',x:20.3,z:18.6},{k:'hydrant',x:16.2,z:8.8}] },
  market:{ n:'Night Market', q:[
    {k:'stall',x:7.6,z:4.2,w:4.4,d:2,h:2.5},{k:'stall',x:14.6,z:10.2,w:4.4,d:2,h:2.5},{k:'truck',x:12.8,z:18.2,w:5.6,d:2.4,h:2.7},
    {k:'table',x:3.6,z:10.4,w:1.7,d:1.7,h:.95},{k:'table',x:9.2,z:13.6,w:1.7,d:1.7,h:.95},{k:'lamp',x:16.6,z:4.4,w:.9,d:.9,h:3.4},{k:'scooter',x:20.6,z:10,w:.9,d:2.2,h:1.2},
  ], p:[{k:'crate',x:11.4,z:7.2},{k:'crate',x:19.6,z:19.6},{k:'hydrant',x:6.4,z:17.4}] },
  roof:{ n:'Rooftops', q:[
    {k:'tank',x:14.4,z:13.8,w:3.6,d:3.6,h:3.2},{k:'vent',x:6.2,z:8.4,w:2.4,d:2.4,h:1.5},{k:'skylight',x:12.6,z:4.4,w:4.6,d:2.4,h:1.1},
    {k:'pipe',x:7.4,z:17.2,w:4.6,d:.8,h:.95},{k:'vent',x:20,z:7.4,w:2.2,d:2.2,h:1.5},{k:'planter',x:2.8,z:13.6,w:2.6,d:.9,h:1},
  ], p:[{k:'crate',x:10.2,z:10.6},{k:'crate',x:19.4,z:19},{k:'hydrant',x:17.6,z:3.2}] },
};
const rot=(x,z,n)=>{ for(;n--;) [x,z]=[-z,x]; return [x,z]; };
export class Map2 {
  constructor(kind='block'){
    this.kind=ARENAS[kind]?kind:'block'; const {q:Q,p:QC}=ARENAS[this.kind];
    this.boxes=[]; this.props=[]; this.walls=[];
    for(let n=0;n<4;n++){
      for(const o of Q){ const [x,z]=rot(o.x,o.z,n), s=n&1; this.boxes.push({k:o.k,n,x,z,w:(s?o.d:o.w)/2,d:(s?o.w:o.d)/2,h:o.h,ry:-n*Math.PI/2}); }
      for(const o of QC){ const [x,z]=rot(o.x,o.z,n); this.props.push({k:o.k,x,z,r:o.k==='crate'?.62:.42,hp:o.k==='crate'?170:60,on:true}); }
    }
    this.N=HALF*2; this.grid=new Uint8Array(this.N*this.N);
    for(let j=0;j<this.N;j++) for(let i=0;i<this.N;i++) this.grid[j*this.N+i]=this.hitBox(i-HALF+.5,j-HALF+.5,.62)?1:0;
    this.dist=new Int16Array(this.N*this.N); this.q=new Int16Array(this.N*this.N);
  }
  hitBox(x,z,r){ if(Math.abs(x)>HALF-r||Math.abs(z)>HALF-r) return true; for(const b of this.boxes){ const dx=Math.max(Math.abs(x-b.x)-b.w,0), dz=Math.max(Math.abs(z-b.z)-b.d,0); if(dx*dx+dz*dz<r*r) return b; } return null; }
  // stops shots; returns what was hit
  shot(x,z,r){ const b=this.hitBox(x,z,r); if(b) return b; for(const p of this.props) if(p.on&&(x-p.x)**2+(z-p.z)**2<(r+p.r)**2) return p; for(const w of this.walls) if((x-w.x)**2+(z-w.z)**2<(r+w.r)**2) return w; return null; }
  push(o,r){ // slide a body out of everything solid
    const L=HALF-r; o.x=Math.max(-L,Math.min(L,o.x)); o.z=Math.max(-L,Math.min(L,o.z));
    for(const b of this.boxes){ const px=Math.max(b.x-b.w,Math.min(b.x+b.w,o.x)), pz=Math.max(b.z-b.d,Math.min(b.z+b.d,o.z)); let dx=o.x-px, dz=o.z-pz; const q=dx*dx+dz*dz;
      if(q<r*r){ if(q>1e-6){ const l=Math.sqrt(q); o.x=px+dx/l*r; o.z=pz+dz/l*r; } else { const ex=b.w-Math.abs(o.x-b.x), ez=b.d-Math.abs(o.z-b.z); if(ex<ez) o.x=b.x+Math.sign(o.x-b.x||1)*(b.w+r); else o.z=b.z+Math.sign(o.z-b.z||1)*(b.d+r); } } }
    for(const L of [this.props,this.walls]) for(const p of L){ if(p.on===false) continue; const dx=o.x-p.x, dz=o.z-p.z, R=r+p.r, q=dx*dx+dz*dz; if(q<R*R&&q>1e-6){ const l=Math.sqrt(q); o.x=p.x+dx/l*R; o.z=p.z+dz/l*R; } }
  }
  see(ax,az,bx,bz,r=.2,props=false){ const dx=bx-ax, dz=bz-az, l=Math.hypot(dx,dz), n=Math.ceil(l/.5); for(let i=1;i<n;i++){ const x=ax+dx*i/n, z=az+dz*i/n; if(props?this.shot(x,z,r):this.hitBox(x,z,r)) return false; } return true; }
  cell(x,z){ const c=v=>Math.max(0,Math.min(this.N-1,Math.floor(v+HALF))); return c(z)*this.N+c(x); }
  // next point to walk to on the way from a to b
  path(ax,az,bx,bz){
    if(this.see(ax,az,bx,bz,.6)) return [bx,bz];
    const {N,grid,dist,q}=this, s=this.cell(bx,bz), e=this.cell(ax,az); dist.fill(-1); let h=0,t=0; q[t++]=s; dist[s]=0;
    while(h<t){ const c=q[h++]; if(c===e) break; const x=c%N, z=(c/N)|0;
      for(let k=0;k<8;k++){ const dx=[1,-1,0,0,1,1,-1,-1][k], dz=[0,0,1,-1,1,-1,1,-1][k], nx=x+dx, nz=z+dz; if(nx<0||nz<0||nx>=N||nz>=N) continue; const m=nz*N+nx; if(dist[m]>=0||grid[m]&&m!==e) continue; if(k>3&&(grid[z*N+nx]||grid[nz*N+x])) continue; dist[m]=dist[c]+1; q[t++]=m; } }
    if(dist[e]<0) return [bx,bz];
    let c=e, out=[bx,bz];
    for(let i=0;i<9&&c!==s;i++){ const x=c%N, z=(c/N)|0; let best=c, bd=dist[c]; for(let k=0;k<8;k++){ const nx=x+[1,-1,0,0,1,1,-1,-1][k], nz=z+[0,0,1,-1,1,-1,1,-1][k]; if(nx<0||nz<0||nx>=N||nz>=N) continue; const m=nz*N+nx; if(dist[m]>=0&&dist[m]<bd){ if(k>3&&(grid[z*N+nx]||grid[nz*N+x])) continue; bd=dist[m]; best=m; } }
      if(best===c) break; c=best; const wx=c%N-HALF+.5, wz=((c/N)|0)-HALF+.5; if(i&&!this.see(ax,az,wx,wz,.55)) break; out=[wx,wz]; }
    return out;
  }
}
