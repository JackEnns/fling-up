// Balance check: plays bot matches and prints win rates (12.5% is perfectly fair, 25% in duos) plus suggested power values.
// Run: node --experimental-default-type=module surge/tools/balance.mjs 0 600 market duo
// First number: tuning rounds (0 = just measure). Then matches, arena (block, market, roof) and mode (solo, duo).
import {Worker,isMainThread,parentPort,workerData} from 'worker_threads'; import os from 'os';
import {Game} from '../js/game.js'; import {ORDER,FIGHTERS} from '../js/data.js';
const [arena='block',mode='solo']=isMainThread?process.argv.slice(4):workerData, PK=mode==='duo'?'duo':'pow'; // duos have their own power numbers
const run=(N,sk)=>{const w={},n={};let T=0,L=[];for(const k of ORDER)w[k]=n[k]=0;for(let i=0;i<N;i++){const ids=[...ORDER,...ORDER.slice().sort(()=>Math.random()-.5).slice(0,2)].sort(()=>Math.random()-.5);const g=new Game({ids,skill:sk,arena,mode});let s=0;while(!g.over&&s<8000){g.step(1/30);s++}T+=g.t;L.push(g.t);for(const f of g.f){n[f.id]++;w[f.id]+=f.place===1}}return{w,n,T,N,L}};
if(!isMainThread){parentPort.on('message',({pow,N,sk})=>{for(const k of ORDER)FIGHTERS[k][PK]=pow[k];parentPort.postMessage(run(N,sk))})}
else{const C=Math.max(1,Math.min(4,os.cpus().length-1)),W=[...Array(C)].map(()=>new Worker(new URL(import.meta.url),{workerData:process.argv.slice(4)}));
const all=(pow,N,sk)=>Promise.all(W.map(w=>new Promise(r=>{w.once('message',r);w.postMessage({pow,N:Math.ceil(N/C),sk})}))).then(R=>{const o={w:{},n:{},T:0,N:0,L:[]};for(const r of R){o.T+=r.T;o.N+=r.N;o.L.push(...r.L);for(const k of ORDER){o.w[k]=(o.w[k]||0)+r.w[k];o.n[k]=(o.n[k]||0)+r.n[k]}}o.p=Object.fromEntries(ORDER.map(k=>[k,o.w[k]/o.n[k]]));return o});
const pow=Object.fromEntries(ORDER.map(k=>[k,FIGHTERS[k][PK]||FIGHTERS[k].pow])),it=process.argv[2]===undefined?9:+process.argv[2],N=+process.argv[3]||320;
const show=o=>{o.L.sort((a,b)=>a-b);return 'len '+(o.T/o.N).toFixed(0)+' (10-90%: '+o.L[o.L.length*.1|0].toFixed(0)+'-'+o.L[o.L.length*.9|0].toFixed(0)+') '+ORDER.map(k=>k+' '+(o.p[k]*100).toFixed(1)).join('  ')};
const t0=Date.now();for(let i=0;i<it&&Date.now()-t0<42000;i++){const o=await all(pow,N,.55);if(!i||i==it-1)console.log(show(o));const g=.55/(1+i*.18);for(const k of ORDER)pow[k]=Math.max(.6,Math.min(1.7,pow[k]*Math.pow((mode==='duo'?.25:.125)/Math.max(.02,o.p[k]),g*.5)))}
console.log(JSON.stringify(Object.fromEntries(ORDER.map(k=>[k,+pow[k].toFixed(2)]))));for(const sk of[.2,.55,.9])console.log('skill',sk,show(await all(pow,N,sk)));process.exit()}
