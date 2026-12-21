// The pile on Margo's back. 2D physics in her own frame: 0,0 is her hip, y down, the pallet sits on top.
// Things can be added at any time. Tall unseen walls stop anything falling off: this game is about weight.
const PAL={y:-36,w:176,h:10,rail:16},ISC=.8;
const hullOf=it=>{if(it.hull)return it.hull;let p=[];recOf(it).forEach(o=>o.subs.forEach(s=>s.p.forEach(v=>p.push({x:v[0]*ISC,y:Math.min(0,v[1])*ISC}))));const top=Math.min(...p.map(v=>v.y));
  p.forEach(v=>{if(v.y>-9)v.y=0;else if(v.y<top+13)v.y=top}); // small flat feet and tops, so round things can be stacked
  const h=Matter.Vertices.hull(p),q=[];h.forEach((v,i)=>{const a=q[q.length-1];if(!a||Math.hypot(v.x-a.x,v.y-a.y)>3||i==h.length-1)q.push(v)});const c=Matter.Vertices.centre(q);return it.hull={p:q,c,top}};
const rot=(x,y,a)=>{const c=Math.cos(a),s=Math.sin(a);return[c*x-s*y,s*x+c*y]};
const MAXT=.09;
class Pile{
  constructor(){const M=Matter;this.en=M.Engine.create({gravity:{y:1.25},positionIterations:12,velocityIterations:10});this.ang=0;this.av=0;this.o=[];this.pal=M.Bodies.rectangle(0,PAL.y,PAL.w,PAL.h,{isStatic:true,friction:1});this.rl=[-1,1].map(()=>M.Bodies.rectangle(0,0,40,3000,{isStatic:true,friction:.1}));this.pose();this.pose();M.Composite.add(this.en.world,[this.pal,...this.rl])}
  pose(){const p=rot(0,PAL.y,this.ang);Matter.Body.setPosition(this.pal,{x:p[0],y:p[1]},true);Matter.Body.setAngle(this.pal,this.ang,true);this.rl.forEach((b,i)=>{const q=rot((i?1:-1)*(PAL.w/2+16),PAL.y-1400,this.ang);Matter.Body.setPosition(b,{x:q[0],y:q[1]},true);Matter.Body.setAngle(b,this.ang,true)})}
  top(){return this.o.reduce((t,o)=>Math.min(t,o.b.bounds.min.y),PAL.y-5)}
  add(it,p,x){const h=hullOf(it),B=Matter.Bodies.fromVertices(0,0,[h.p.map(v=>({x:v.x,y:v.y}))],{friction:1,frictionStatic:3,frictionAir:.02,restitution:0,slop:.04});let a=1e9,b=-1e9;h.p.forEach(v=>{a=Math.min(a,v.x);b=Math.max(b,v.x)});const lim=PAL.w/2-8,X=Math.max(-lim-a,Math.min(lim-b,x));
    Matter.Body.setMass(B,.9+cl(p)*1.7);Matter.Body.setPosition(B,{x:X+h.c.x,y:this.top()-74+h.c.y});Matter.Body.setVelocity(B,{x:0,y:5});Matter.Composite.add(this.en.world,B);const o={it,b:B,h,hit:0};this.o.push(o);return o}
  local(o){const c=rot(o.h.c.x,o.h.c.y,o.b.angle),q=rot(o.b.position.x-c[0],o.b.position.y-c[1],-this.ang);return[q[0],q[1],o.b.angle-this.ang]}
  // returns the things that touched down in this step
  step(){let tq=0,m=1;const hits=[];this.o.forEach(o=>{if(o.hit){tq+=o.b.mass*o.b.position.x;m+=o.b.mass}});const tg=cl(tq/m/45*MAXT,-MAXT,MAXT);this.av+=((tg-this.ang)*34-this.av*9)/60;this.ang+=this.av/60;this.pose();
    this.o.forEach(o=>{if(o.hit)Matter.Body.setAngularVelocity(o.b,o.b.angularVelocity*.86)});Matter.Engine.update(this.en,16.667);
    for(const p of this.en.pairs.list)if(p.isActive)for(const o of this.o)if(!o.hit&&p.isActive&&(p.bodyA.parent==o.b||p.bodyB.parent==o.b)&&!this.rl.includes(p.bodyA)&&!this.rl.includes(p.bodyB)){o.hit=1;hits.push(o)}
    return hits}
}
