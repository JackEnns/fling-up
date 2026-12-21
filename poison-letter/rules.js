// The rules, with no screen code. A question, 5 purple letters, one of them poison.
const ROUNDS=5,SECS=30,MAXL=16;
const rng=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);h>>>=0;return()=>{h|=0;h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const shuffle=(a,q)=>{a=a.slice();for(let i=a.length;i-->1;){const j=q()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
// purple letters count double
const score=(w,sus)=>[...w].reduce((t,c)=>t+(sus.includes(c)?20:10),0);
// the purple letters are ones that common answers really need: two vowels and three consonants
function makeRound(cat,q){const n={};cat.c.forEach(w=>new Set(w).forEach(c=>n[c]=(n[c]||0)+1));const top=(s,k)=>[...s].sort((a,b)=>(n[b]||0)-(n[a]||0)).slice(0,k);
  for(let t=0;;t++){const sus=[...shuffle(top('aeiou',4),q).slice(0,2),...shuffle(top('bcdfghjklmnpqrstvwxyz',7),q).slice(0,3)];
    const free=cat.c.filter(w=>w.length>3&&![...w].some(c=>sus.includes(c))).length;if(free>=1||t>60)return{cat,sus:sus.sort(),poison:sus[q()*5|0]}}}
function makeGame(seed){const q=rng(seed);return shuffle(CATS,q).slice(0,ROUNDS).map(c=>makeRound(c,q))}
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z]/g,'');
// singular or plural both count
function known(cat,w){const h=x=>x.length>1&&cat.all.has(x);return w.length>1&&(h(w)||h(w+'s')||(w.endsWith('s')&&h(w.slice(0,-1)))||(w.endsWith('es')&&h(w.slice(0,-2)))||(w.endsWith('ves')&&(h(w.slice(0,-3)+'f')||h(w.slice(0,-3)+'fe')))||(w.endsWith('ies')&&h(w.slice(0,-3)+'y')))}
// the best common answer that would have been safe
const bestSafe=r=>r.cat.c.filter(w=>w.length<=MAXL&&!w.includes(r.poison)).sort((a,b)=>score(b,r.sus)-score(a,r.sus))[0];
