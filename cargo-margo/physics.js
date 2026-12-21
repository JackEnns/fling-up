// Balance rules. Works in Margo's own frame: 0,0 is her hip, y down, the pallet sits on top.
// Every drop starts from a saved snapshot, so the same drop always ends the same way (also after a reload).
const PAL={y:-36,w:176,h:10,rail:16},ISC=.8,TIPK=.0092,TIPMAX=.5;
const hullOf=it=>{if(it.hull)return it.hull;let p=[];recOf(it).forEach(o=>o.subs.forEach(s=>s.p.forEach(v=>p.push({x:v[0]*ISC,y:Math.min(0,v[1])*ISC}))));const top=Math.min(...p.map(v=>v.y));
  p.forEach(v=>{if(v.y>-9)v.y=0;else if(v.y<top+13)v.y=top}); // small flat feet and tops, so round things can be stacked
  const h=Matter.Vertices.hull(p),q=[];h.forEach((v,i)=>{const a=q[q.length-1];if(!a||Math.hypot(v.x-a.x,v.y-a.y)>3||i==h.length-1)q.push(v)});const c=Matter.Vertices.centre(q);return it.hull={p:q,c,top}};
const rot=(x,y,a)=>{const c=Math.cos(a),s=Math.sin(a);return[c*x-s*y,s*x+c*y]},r2=x=>Math.round(x*100)/100,r4=x=>Math.round(x*1e4)/1e4;
class Sim{
  constructor(st,items,lim,add){const M=Matter;M.Common._nextId=0;M.Common._seed=0;this.lim=lim;this.ang=st.ang;this.av=0;this.n=0;this.calm=0;this.lost=[];this.tip=0;
    this.en=M.Engine.create({gravity:{y:1.1},positionIterations:12,velocityIterations:10});this.pal=M.Bodies.rectangle(0,PAL.y,PAL.w,PAL.h,{isStatic:true,friction:1});this.rl=[-1,1].map(s=>M.Bodies.rectangle(0,0,8,PAL.rail+PAL.h,{isStatic:true,friction:.4}));this.pose();this.pose();M.Composite.add(this.en.world,[this.pal,...this.rl]);
    this.o=st.items.map(s=>this.body(items[s[0]],s[0],rot(s[1],s[2],this.ang),s[3]+this.ang));
    if(add){this.neu=this.body(items[add.i],add.i,[add.x,this.top()-46],0);this.o.push(this.neu)}}
  pose(){const p=rot(0,PAL.y,this.ang);Matter.Body.setPosition(this.pal,{x:p[0],y:p[1]},true);Matter.Body.setAngle(this.pal,this.ang,true);this.rl.forEach((b,i)=>{const q=rot((i?1:-1)*(PAL.w/2-4),PAL.y-PAL.rail/2,this.ang);Matter.Body.setPosition(b,{x:q[0],y:q[1]},true);Matter.Body.setAngle(b,this.ang,true)})}
  body(it,i,p,a){const h=hullOf(it),B=Matter.Bodies.fromVertices(0,0,[h.p.map(v=>({x:v.x,y:v.y}))],{friction:1,frictionStatic:3,frictionAir:.02,restitution:0,slop:.04});const c=rot(h.c.x,h.c.y,a);Matter.Body.setMass(B,cl(4*Math.sqrt(it.w/this.lim),.9,2.6));Matter.Body.setAngle(B,a);Matter.Body.setPosition(B,{x:p[0]+c[0],y:p[1]+c[1]});Matter.Composite.add(this.en.world,B);return{it,i,b:B,h}}
  origin(o){const c=rot(o.h.c.x,o.h.c.y,o.b.angle);return[o.b.position.x-c[0],o.b.position.y-c[1],o.b.angle]}
  local(o){const p=this.origin(o),q=rot(p[0],p[1],-this.ang);return[q[0],q[1],p[2]-this.ang]}
  top(){let t=PAL.y-5;this.o&&this.o.forEach(o=>t=Math.min(t,o.b.bounds.min.y));return t}
  held(){const on=new Set([this.pal.id,this.rl[0].id,this.rl[1].id]);for(let k=0,g1=1;g1&&k<30;k++){g1=0;for(const p of this.en.pairs.list){if(!p.isActive)continue;const a=p.bodyA.parent.id,b=p.bodyB.parent.id;if(on.has(a)!=on.has(b)){on.add(a);on.add(b);g1=1}}}return this.o.filter(o=>on.has(o.b.id))}
  step(){if(this.done)return;this.n++;const h=this.held();if(this.neu&&!this.hit&&h.includes(this.neu))this.hit=1;let tq=0;h.forEach(o=>tq+=o.it.w*rot(o.b.position.x,o.b.position.y,-this.ang)[0]);const tg=cl(tq/this.lim*TIPK,-1,1);
    this.av+=((tg-this.ang)*34-this.av*9.5)/60;this.ang+=this.av/60;this.pose();this.o.forEach(o=>{if(o!=this.neu||this.hit)Matter.Body.setAngularVelocity(o.b,o.b.angularVelocity*.86)});Matter.Engine.update(this.en,16.667);
    this.o=this.o.filter(o=>{if(o.b.position.y<34&&Math.abs(o.b.position.x)<190)return true;o.vel=[o.b.velocity.x*60,-o.b.velocity.y*60];this.lost.push(o);Matter.Composite.remove(this.en.world,o.b);return false});
    if(Math.abs(this.ang)>TIPMAX){this.tip=1;this.done=1;return}
    const still=(!this.neu||this.hit||!this.o.includes(this.neu))&&Math.abs(this.av)<.02&&Math.abs(tg-this.ang)<.01&&this.o.every(o=>o.b.speed<.16&&Math.abs(o.b.angularVelocity)<.004);this.calm=still?this.calm+1:0;if((this.n>40&&this.calm>14)||this.n>420)this.done=1}
  snap(){return{ang:r4(this.ang),items:this.o.map(o=>{const l=this.local(o);return[o.i,r2(l[0]),r2(l[1]),r4(l[2])]})}}
}
