// How hard is the ranked ladder? Stand-in players of different strength play real matches against each tier's bots,
// then climb thousands of times using those results.
// Run: node --experimental-default-type=module surge/tools/ranked.mjs 60
import {Worker,isMainThread,parentPort,workerData} from 'worker_threads'; import os from 'os';
import {Game} from '../js/game.js'; import {ORDER,TIERS,TOP} from '../js/data.js'; import {rankStep,tierName,tierOf} from '../js/meta.js';
// sk = aim and decisions, edge = reactions, up = how much more they get out of each hit than a bot can
const WHO={ beginner:{sk:.2,up:.85}, average:{sk:.55,up:1}, good:{sk:.85,up:1.12}, great:{sk:1,up:1.3}, elite:{sk:1,up:1.55}, best:{sk:1,up:1.9} };
if(!isMainThread){ const {jobs,N}=workerData; for(const [w,t] of jobs){ const P=[]; const o=WHO[w], T=TIERS[t]; for(let i=0;i<N;i++){ const g=new Game({me:{id:ORDER[i%ORDER.length],gear:{},lv:1},skill:T.sk,edge:T.edge,arena:['block','market','roof'][i%3]}), m=g.f[0]; m.bot=true; m.ai.sk=o.sk; m.pow*=o.up; m.p.hp=0; m.max=m.hp=Math.round(m.hp*(1+(o.up-1)*.6)); let s=0; while(!g.over&&s++<8000&&m.alive) g.step(1/30); P.push([m.alive?1:m.place,m.kos]); } parentPort.postMessage([w,t,P]); } }
else{ const N=+process.argv[2]||60, all=Object.keys(WHO).flatMap(w=>TIERS.map((_,t)=>[w,t])), C=Math.min(4,os.cpus().length), R={}; for(const w in WHO) R[w]=[];
  await Promise.all([...Array(C)].map((_,i)=>new Promise(ok=>{ const W=new Worker(new URL(import.meta.url),{workerData:{N,jobs:all.filter((_,j)=>j%C===i)}}); W.on('message',([w,t,P])=>R[w][t]=P); W.on('exit',ok); })));
  for(const w in WHO){ console.log(w.padEnd(9),'wins by tier',R[w].map(P=>String(Math.round(P.filter(p=>p[0]===1).length/P.length*100)).padStart(3)+'%').join(' '));
    const L=[], hit=[]; for(let i=0;i<400;i++){ let r={p:0,n:0,w:0,hi:0,crowns:0,t:null}, at=0; for(let g=1;g<=1500;g++){ const P=R[w][tierOf(r.p)], [pl,k]=P[Math.random()*P.length|0]; r=rankStep(r,pl,k); if(g===300) L.push(r.p); if(r.crowns&&!at) at=g; } if(at) hit.push(at); } L.sort((a,b)=>a-b); hit.sort((a,b)=>a-b);
    console.log('          after 300 matches:',tierName(L[200]),`(${tierName(L[40])} to ${tierName(L[360])})`,' Crown within 1500:',Math.round(hit.length/4)+'%',hit.length?'typical match '+hit[hit.length>>1]:''); } }
