{
LAB.sort((a,b)=>parseInt(a.n)-parseInt(b.n));
const views=LAB.map(o=>{const s=document.createElement('section');s.innerHTML=`<canvas class="v" width="720" height="800" tabindex="0" role="button" aria-label="${o.n}: drop the next object"></canvas><h2>${o.n}</h2><p>${o.d}</p>`;document.getElementById('m').append(s);const c=s.firstChild,v={o,c,q:c.getContext('2d'),t:0,acc:9,beat:new Beat(o.beat)};c.onclick=()=>v.beat.tap();c.onkeydown=x=>{if(x.key==' '||x.key=='Enter'){x.preventDefault();v.beat.tap()}};return v});
const paint=v=>{g=v.q;g.setTransform(2,0,0,2,0,0);g.save();v.o.draw(v);g.restore()};
const tick=(v,dt,show=1)=>{if(v.bad)return;try{if(!v.up){v.up=1;v.o.init&&v.o.init(v)}v.t+=dt;v.beat.step(dt);v.o.step&&v.o.step(v,dt);v.acc+=dt;if(show&&(!v.o.fps||v.acc>=1/v.o.fps)){v.acc=0;paint(v)}}catch(x){v.bad=1;console.error(v.o.id,x);v.c.nextSibling.nextSibling.textContent+=' (This one could not start on this device.)'}};
const io=new IntersectionObserver(l=>l.forEach(x=>{views.find(v=>v.c==x.target).on=x.isIntersecting}),{threshold:.15});views.forEach(v=>io.observe(v.c));
let last=0;function loop(n){if(window.STOP)return;requestAnimationFrame(loop);const dt=Math.min(.034,(n-last)/1000);last=n;for(const v of views)if(v.on)tick(v,dt)}
requestAnimationFrame(loop);window.LV={views,tick};
}
