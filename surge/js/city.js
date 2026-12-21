// The block itself: painted street, parked cars, shopfronts, neon and the blackout.
import * as T from './three.js';
import { Builder, G, toon, outline, uTime } from './rig.js';
import { HALF } from './map.js';
const R=(()=>{ let s=7; return ()=>(s=(s*16807)%2147483647)/2147483647; })(), pick=a=>a[R()*a.length|0];
const INK='#1d1426';

function ground(){
  const S=2048, W=64, k=S/W, c=document.createElement('canvas'); c.width=c.height=S; const x=c.getContext('2d'); x.fillStyle='#6f5a78'; x.fillRect(0,0,S,S);
  const m=v=>(v+W/2)*k, rect=(a,b,w,h,f)=>{ x.fillStyle=f; x.fillRect(m(a),m(b),w*k,h*k); };
  // sidewalks around the edge
  rect(-32,-32,64,64,'#a88c9b'); x.strokeStyle='#947a8b'; x.lineWidth=3; for(let i=-32;i<32;i+=2){ x.beginPath(); x.moveTo(m(i),0); x.lineTo(m(i),S); x.moveTo(0,m(i)); x.lineTo(S,m(i)); x.stroke(); }
  x.fillStyle='#d9bfae'; x.beginPath(); x.roundRect(m(-19.4),m(-19.4),38.8*k,38.8*k,50); x.fill(); x.fillStyle='#6d5877'; x.beginPath(); x.roundRect(m(-19),m(-19),38*k,38*k,46); x.fill();
  // asphalt speckle and patches
  for(let i=0;i<5200;i++){ x.fillStyle=R()<.5?'rgba(40,24,52,.13)':'rgba(255,225,215,.09)'; x.fillRect(R()*S,R()*S,2+R()*4,2+R()*4); }
  for(let i=0;i<13;i++){ x.fillStyle='rgba(45,28,60,.14)'; x.beginPath(); x.roundRect(m(-17+R()*31),m(-17+R()*31),(1.5+R()*3)*k,(1+R()*3)*k,8); x.fill(); }
  // crosswalks and lane lines on the four roads
  for(let r=0;r<4;r++){ x.save(); x.translate(S/2,S/2); x.rotate(r*Math.PI/2); x.fillStyle='#f6e4d0'; x.globalAlpha=.85; for(let i=-4;i<4;i++) x.fillRect((i+.2)*k*.95,15.6*k,.55*k,2.8*k); x.globalAlpha=.75; x.fillStyle='#ffc53d'; for(let i=0;i<3;i++) x.fillRect(-.12*k,(9.3+i*2)*k,.24*k,1.2*k); x.restore(); }
  // the court
  x.save(); x.translate(S/2,S/2); x.fillStyle='#e2674a'; x.beginPath(); x.roundRect(-8.2*k,-8.2*k,16.4*k,16.4*k,40); x.fill(); x.fillStyle='#2fa39a'; x.beginPath(); x.arc(0,0,6.4*k,0,7); x.fill(); x.fillStyle='#ffc53d'; x.beginPath(); x.arc(0,0,2.5*k,0,7); x.fill();
  x.strokeStyle='#fff1df'; x.lineWidth=.16*k; x.beginPath(); x.roundRect(-7.8*k,-7.8*k,15.6*k,15.6*k,30); x.stroke(); x.beginPath(); x.arc(0,0,6.4*k,0,7); x.stroke(); x.beginPath(); x.arc(0,0,2.5*k,0,7); x.stroke(); x.beginPath(); x.moveTo(-7.8*k,0); x.lineTo(-2.5*k,0); x.moveTo(2.5*k,0); x.lineTo(7.8*k,0); x.stroke();
  x.fillStyle=INK; x.scale(3.4*k/24,3.4*k/24); x.translate(-12,-12); x.fill(new Path2D('M14 1 4 14h6l-2 9L20 9h-7z')); x.restore();
  // spray paint
  const tag=(s,px,pz,a,f,z)=>{ x.save(); x.translate(m(px),m(pz)); x.rotate(a); x.font=`${z*k}px Bungee, sans-serif`; x.textAlign='center'; x.lineJoin='round'; x.lineWidth=.28*k; x.strokeStyle=INK; x.strokeText(s,0,0); x.fillStyle=f; x.fillText(s,0,0); x.restore(); };
  tag('SURGE',-12.6,-11.8,-.5,'#ff5f8f',1.7); tag('RUN IT',12.4,-12.4,.42,'#5ff4ff',1.5); tag('NO SLEEP',-12.6,12.4,.4,'#ffd90f',1.25); tag('BLOCK 6',12.6,12,-.35,'#8dff9e',1.3);
  for(let i=0;i<26;i++){ const px=m(-17+R()*34),pz=m(-17+R()*34); x.fillStyle=pick(['#ff5f8f','#5ff4ff','#ffd90f','#8dff9e','#ff8a3d']); x.globalAlpha=.55; for(let j=0;j<9;j++){ x.beginPath(); x.arc(px+(R()-.5)*50,pz+(R()-.5)*50,1+R()*7,0,7); x.fill(); } x.globalAlpha=1; }
  // manholes
  for(const [a,b] of [[-4,11],[11.2,-6],[-15,-2],[3,-15.5]]){ x.fillStyle='#4b3a57'; x.beginPath(); x.arc(m(a),m(b),.8*k,0,7); x.fill(); x.strokeStyle='#8a7593'; x.lineWidth=5; x.beginPath(); x.arc(m(a),m(b),.62*k,0,7); x.stroke(); x.beginPath(); x.moveTo(m(a-.5),m(b)); x.lineTo(m(a+.5),m(b)); x.moveTo(m(a),m(b-.5)); x.lineTo(m(a),m(b+.5)); x.stroke(); }
  const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; t.anisotropy=4; return t;
}
function neon(txt,bg,fg,w,h){ const c=document.createElement('canvas'); c.width=512; c.height=512*h/w; const x=c.getContext('2d'); x.fillStyle=INK; x.beginPath(); x.roundRect(0,0,c.width,c.height,28); x.fill(); x.fillStyle=bg; x.beginPath(); x.roundRect(12,12,c.width-24,c.height-24,20); x.fill(); x.font=`400 100px Bungee, sans-serif`; const s=Math.min((c.width-60)/x.measureText(txt).width,(c.height-36)/100); x.font=`${100*s}px Bungee, sans-serif`; x.textAlign='center'; x.textBaseline='middle'; x.fillStyle=fg; x.fillText(txt,c.width/2,c.height/2+4); const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true})); }

export class City {
  constructor(scene,map){
    this.scene=scene; const g=new T.Group(); this.g=g; scene.add(g);
    const tex=ground(), gm=new T.MeshToonMaterial({map:tex}), fl=new T.Mesh(new T.PlaneGeometry(64,64),gm); fl.rotation.x=-Math.PI/2; fl.receiveShadow=true; g.add(fl); this.floor=fl;
    const pb=new Builder(); let b=pb, ox=0,oz=0,ry=0; const a=(geo,c,x,y,z,o={})=>{ const cs=Math.cos(ry), sn=Math.sin(ry); b.add(geo,c,ox+x*cs+z*sn,y,oz-x*sn+z*cs,{...o,wy:ry},-1); };
    const cars=['#ff5f8f','#2fb6c9','#ffc53d','#f4efe6'], cont=['#d8452e','#2a7fd1','#e39a1f','#3a9d6a'];
    for(const o of map.boxes){ ox=o.x; oz=o.z; ry=o.ry;
      if(o.k==='car'){ const c=cars[o.n]; a(G.box(4.3,.62,2.05,.22),c,0,.62,0); a(G.box(2.3,.62,1.75,.24),c,-.15,1.15,0); a(G.box(2.34,.36,1.5,.1),'#25344f',-.15,1.18,0,{o:0}); a(G.box(1.9,.36,1.8,.1),'#25344f',-.15,1.18,0,{o:0}); a(G.box(1.9,.1,1.4,.05),c,-.15,1.46,0,{o:0}); for(const [x,z] of [[1.35,.95],[1.35,-.95],[-1.35,.95],[-1.35,-.95]]){ a(G.cyl(.42,.42,.3,16),INK,x,.42,z,{rx:1.5708}); a(G.cyl(.22,.22,.34,10),'#e9dccb',x,.42,z,{rx:1.5708,o:0}); } for(const z of [.65,-.65]){ a(G.box(.1,.2,.4,.04),'#fff3c4',2.13,.7,z,{g:1,o:.4}); a(G.box(.1,.2,.4,.04),'#ff4a3a',-2.13,.7,z,{g:.9,o:.4}); } a(G.box(4.32,.1,.5,.04),'#ffffff',0,.88,0,{o:0}); }
      if(o.k==='container'){ const c=cont[o.n]; a(G.box(6.2,2.4,2.5,.06),c,0,1.25,0); for(let i=-5;i<=5;i++) a(G.box(.2,2.1,2.58,.03),c,i*.53,1.25,0,{o:0}); for(const x of [-3,3]) a(G.box(.22,2.5,2.62,.03),INK,x,1.25,0,{o:0}); a(G.box(6.3,.14,2.6,.03),'#f6e4d0',0,2.44,0,{o:.4}); a(G.box(5.7,.06,2.2,.03),c,0,2.52,0,{o:0}); }
      if(o.k==='dumpster'){ a(G.box(2.4,.95,1.4,.08),'#2f8f6b',0,.62,0); for(let i=-2;i<=2;i++) a(G.box(.12,.75,1.48,.03),'#26775a',i*.5,.6,0,{o:0}); a(G.box(2.5,.14,1.5,.05),INK,0,1.12,0); a(G.sph(.36),'#3a3148',-.55,1.25,.1,{sy:.8}); a(G.sph(.3),'#4a3f5c',.1,1.24,-.15,{sy:.8}); a(G.box(.5,.4,.4,.03),'#c98a55',.7,1.3,.1,{ry:.4}); }
      if(o.k==='barrier'){ a(G.box(2.4,.5,.6,.1),'#f4ead9',0,.25,0); a(G.box(2.4,.55,.36,.1),'#f4ead9',0,.68,0); for(let i=-2;i<=2;i++) a(G.box(.24,.34,.4,.03),'#ff6a3d',i*.48,.7,0,{rz:.45,o:0}); }
      if(o.k==='vend'){ const c=['#ff5f8f','#2fb6c9','#ff8a3d','#8a5cff'][o.n]; a(G.box(1.2,2.1,1.5,.1),c,0,1.05,0); for(const q of [-1,1]){ a(G.box(.06,1.2,1.1,.04),'#fff6d8',q*.6,1.3,0,{g:1,o:.3}); for(let i=0;i<3;i++) for(let j=0;j<3;j++) a(G.box(.05,.24,.2,.04),pick(['#ff5f8f','#5ff4ff','#ffd90f','#8dff9e']),q*.64,.95+i*.36,-.34+j*.34,{g:.7,o:0}); a(G.box(.06,.22,.9,.04),INK,q*.6,.4,0,{o:0}); } }
    }
    b=new Builder();
    // shopfronts on the far side, houses at the sides, a low wall nearest the camera
    ry=0; const wall=['#d9604c','#e88f5a','#7a5aa8','#3f8f98','#c94f6d','#efb45c','#5872c4'];
    const building=(cx,cz,w,h,d,face,i)=>{ ox=cx; oz=cz; ry=face; const c=wall[i%wall.length]; a(G.box(w,h,d,.08),c,0,h/2,0); a(G.box(w+.3,.4,d+.3,.08),'#f6e4d0',0,h,0,{o:.7}); a(G.box(w+.1,.35,d+.1,.05),INK,0,.18,0,{o:0});
      const n=Math.floor(w/2); for(let y=4;y<h-1;y+=2.2) for(let j=0;j<n;j++){ const X=(j-(n-1)/2)*(w/n); const lit=R()<.6; a(G.box(1.2,1.4,.1,.05),'#f6e4d0',X,y,d/2+.02,{o:.3}); a(G.box(.96,1.16,.12,.04),lit?'#ffd98a':'#3a4a78',X,y,d/2+.04,{g:lit?1:.1,o:0}); a(G.box(1.35,.14,.3,.04),'#f6e4d0',X,y-.76,d/2+.1,{o:.3}); }
      a(G.box(w-1,1.9,.1,.06),'#ffe2a3',0,1.35,d/2+.03,{g:.85,o:.4}); for(let j=-1;j<=1;j++) a(G.box(.1,1.9,.14,.02),INK,j*(w-1)/3,1.35,d/2+.05,{o:0}); a(G.box(1,1.9,.16,.05),pick(['#2fa39a','#5a2f7a','#c4281c']),w/2-1.4,1.15,d/2+.06,{o:.3});
      const st=Math.round((w-.4)/.8), ac=pick(['#ff5f8f','#2fb6c9','#ff6a3d','#3a9d6a']); for(let j=0;j<st;j++) a(G.box((w-.4)/st,.12,1.3,.03),j%2?'#fff6e8':ac,-(w-.4)/2+(j+.5)*(w-.4)/st,2.65,d/2+.6,{rx:.35,o:.3});
      if(R()<.7){ a(G.cyl(.7,.8,1.1,12),'#a0674a',w*.22,h+1.1,-.4); a(G.cone(.9,.6,12),'#7c4a35',w*.22,h+1.95,-.4); } else a(G.box(1.3,.8,1.1,.08),'#cfc3cf',-w*.2,h+.6,0); };
    let X=-31; for(let i=0;i<8;i++){ const w=7+R()*1.6; building(X+w/2,-26.4,w-.25,7+R()*5,6,0,i); X+=w; }
    for(const s of [1,-1]) for(let i=0;i<5;i++) building(s*27.2,-18+i*9.2,8.9,5+R()*2.5,6,-s*Math.PI/2,i+(s>0?2:4));
    // kerbside fence
    ry=0; for(let i=-11;i<=11;i++){ for(const s of [1,-1]){ ox=0;oz=0; a(G.cyl(.06,.06,1.3,6),INK,s*22.8,.65,i*2,{o:0}); if(s>0) a(G.cyl(.06,.06,1.3,6),INK,i*2,.65,22.8,{o:0}); a(G.cyl(.06,.06,1.3,6),INK,i*2,.65,-22.8,{o:0}); } }
    for(const y of [.55,1.15]){ ox=oz=0; for(const s of [1,-1]){ a(G.box(.08,.1,45.6,.03),'#f6e4d0',s*22.8,y,0,{o:.4}); a(G.box(45.6,.1,.08,.03),'#f6e4d0',0,y,s*22.8,{o:.4}); } }
    const add=(B,cast)=>{ const geo=B.merge(), m=new T.Mesh(geo,this.mat=toon('#ffd9b0',.12)), l=new T.Mesh(geo.line,outline(.035)); m.castShadow=cast; m.receiveShadow=true; g.add(m,l); }; add(pb,true); add(b,false); // only things inside the arena cast shadows
    const signs=[['NOODLES','#ff5f8f','#fff6e8',5.4,1.4],['ARCADE','#5a2f9e','#5ff4ff',5,1.4],['BOBA','#ffc53d',INK,4,1.4],['24 HR','#1f1830','#ff8a3d',3.6,1.3],['KICKS','#2fa39a','#fff6e8',4.6,1.4],['RECORDS','#c4281c','#ffd90f',5.4,1.3],['LAUNDRY','#2a7fd1','#fff6e8',5.4,1.3]];
    X=-27.2; for(const s of signs){ const p=neon(...s); p.position.set(X,3.5,-23.2); g.add(p); X+=7.75; }
    const sky=new T.Mesh(new T.SphereGeometry(120,24,12),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{uTime},vertexShader:'varying vec3 p; void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p; uniform float uTime; float h(float n){return fract(sin(n)*4375.5);} void main(){ float y=p.y; vec3 c=mix(vec3(1.,.72,.38),vec3(.98,.4,.42),smoothstep(-.02,.16,y)); c=mix(c,vec3(.45,.24,.6),smoothstep(.14,.5,y)); vec2 s=p.xy-vec2(-.18,.13); if(p.z<0.) c=mix(c,vec3(1.,.93,.66),step(length(s),.085)); float cl=sin(p.x*9.+uTime*.03)+sin(p.x*21.+1.7)*.5; c=mix(c,vec3(1.,.82,.62),.7*step(abs(y-.2-.012*cl),.012+.008*cl)*step(p.z,0.)); float a=atan(p.x,-p.z)*22.; float b=.05+.075*h(floor(a)); if(y<b) c=mix(vec3(.62,.27,.45),vec3(.5,.22,.44),h(floor(a)+3.)); if(y<b-.015&&h(floor(a*4.)+floor(y*140.)*7.)>.78) c=vec3(1.,.8,.45); gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
 }`})); sky.renderOrder=-1; scene.add(sky);
    // breakables
    const cb=new Builder(); cb.add(G.box(1.15,1.05,1.15,.06),'#c98a4b',0,.55,0,{},-1); for(const s of [1,-1]){ cb.add(G.box(1.22,.16,1.22,.03),'#e8b06a',0,.55+s*.44,0,{o:.4},-1); cb.add(G.box(.16,1.0,1.21,.02),'#e8b06a',s*.5,.55,0,{o:0},-1); } cb.add(G.sph(.2),'#5ff4ff',0,1.12,0,{sy:.3,g:1,o:.3},-1);
    const hb=new Builder(); hb.add(G.cyl(.26,.3,.75,12),'#e8392b',0,.4,0,{},-1).add(G.sph(.28),'#e8392b',0,.8,0,{sy:.8},-1).add(G.cyl(.36,.36,.1,12),'#ffd66b',0,.08,0,{},-1).add(G.cyl(.36,.36,.08,12),'#ffd66b',0,.68,0,{o:.4},-1).add(G.cyl(.12,.12,.8,8),'#ffd66b',0,.5,0,{rz:1.5708},-1).add(G.box(.12,.14,.12,.02),'#ffd66b',0,1.05,0,{},-1);
    const cg=cb.merge(), hg=hb.merge(), tm=toon('#ffd9b0',.12), om=outline(.03);
    this.props=map.props.map(p=>{ const o=new T.Group(), q=p.k==='crate'?cg:hg, m1=new T.Mesh(q,tm); m1.castShadow=true; o.add(m1,new T.Mesh(q.line,om)); o.position.set(p.x,0,p.z); if(p.k==='crate') o.rotation.y=R()*.6; g.add(o); return o; });
    // stone walls that fighters raise
    const wb=new Builder(); for(let i=0;i<5;i++) wb.add(G.rock(.55),i%2?'#8d8172':'#a39680',Math.sin(i*1.26)*.5,.4+(i%3)*.3,Math.cos(i*1.26)*.5,{ry:i,k:1-i*.06},-1); wb.add(G.rock(.6),'#97897a',0,1.1,0,{},-1).add(G.gem(.2),'#c6ff5a',.35,1.35,.45,{g:1,o:.4},-1); this.wallGeo=wb.merge(); this.tm=tm; this.om=om;
    // the blackout: darkness closing in
    this.bo=new T.Mesh(new T.PlaneGeometry(100,100),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime,c:{value:new T.Vector2()},r:{value:40}},vertexShader:'varying vec2 u; void main(){vec4 w=modelMatrix*vec4(position,1.);u=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:`varying vec2 u; uniform vec2 c; uniform float r,uTime; float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} void main(){ vec2 q=u-c; float d=length(q)-r+.18*sin(atan(q.y,q.x)*18.+uTime*3.); if(d<0.) discard; vec3 k=vec3(.12,.04,.24); float g=step(.93,h(floor(u*1.4)+floor(uTime*9.))); k=mix(k,vec3(.42,.16,.8),g*.6); k=mix(k,vec3(.93,.35,1.),step(d,.22)); k=mix(k,vec3(.42,.12,.72),step(d,.7)*step(.22,d)); gl_FragColor=vec4(k,mix(.72,.95,step(d,.22)));
#include <colorspace_fragment>
 }`})); this.bo.rotation.x=-Math.PI/2; this.bo.position.y=.06; this.bo.renderOrder=2; scene.add(this.bo);
    this.bw=new T.Mesh(new T.CylinderGeometry(1,1,1,72,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uTime},vertexShader:'varying vec2 u; void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u; uniform float uTime; float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} void main(){ float n=h(vec2(floor(u.x*180.),floor(uTime*7.))); float t=.35+.65*h(vec2(floor(u.x*180.),3.)); if(u.y>t) discard; gl_FragColor=vec4(mix(vec3(.4,.12,.72),vec3(.95,.45,1.),step(.86,n)),(1.-u.y/t)*.62);
#include <colorspace_fragment>
 }`})); this.bw.renderOrder=4; scene.add(this.bw);
  }
  ring(g){ const on=g&&g.r<33; this.bo.visible=this.bw.visible=!!on; if(on){ this.bo.material.uniforms.c.value.set(g.x,g.z); this.bo.material.uniforms.r.value=g.r; this.bw.position.set(g.x,1.3,g.z); this.bw.scale.set(g.r+.01,2.6,g.r+.01); } }
}
