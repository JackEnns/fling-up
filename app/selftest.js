// Runs inside the app on the test iPhone (app/ios/App/App/Account.swift). Each line comes back as PASS or FAIL.
const L=[], ok=(n,c,x='')=>L.push((c?'PASS ':'FAIL ')+n+(c?'':' '+x)), nap=t=>new Promise(r=>setTimeout(r,t)), till=async(f,s)=>{ for(let i=0;i<s*4;i++){ if(f()) return true; await nap(250); } return false; };
try{
  ok('game finished loading',await till(()=>window.done,90)); if(!window.done) return L.join('\n')+'\n'+(document.querySelector('#ldt')?.textContent||'');
  const A=await import('/js/native.js'), P=(p,m,o={})=>Capacitor.nativePromise(p,m,o);
  ok('knows it is the app',A.APP); ok('opened sideways',innerWidth>innerHeight,innerWidth+'x'+innerHeight); ok('not turned a second time',!/rotate/.test(document.querySelector('#app').style.transform),document.querySelector('#app').style.transform);
  ok('game fonts',document.fonts.check('20px Bungee')&&document.fonts.check('700 20px "Barlow Condensed"'));
  await P('Haptics','impact',{style:'LIGHT'}).then(()=>ok('vibration',true),e=>ok('vibration',false,e.message));
  A.backup('{"probe":1}'); A.flush(); await nap(400); ok('second copy of the save',(await P('Preferences','get',{key:'surge.v1'})).value==='{"probe":1}');
  const was=localStorage.getItem('surge.v1'); localStorage.removeItem('surge.v1'); await A.restore(); ok('lost save comes back',localStorage.getItem('surge.v1')==='{"probe":1}'); if(was) localStorage.setItem('surge.v1',was); else localStorage.removeItem('surge.v1'); A.backup(was||JSON.stringify(SURGE.save)); A.flush();
  await P('Filesystem','writeFile',{path:'t.png',data:'iVBORw0KGgo=',directory:'CACHE'}).then(r=>ok('share picture can be written',/^file:/.test(r.uri)),e=>ok('share picture can be written',false,e.message));
  await P('Account','google',{client:''}).then(()=>ok('sign-in plugin answers',false),e=>ok('sign-in plugin answers',/not set up/.test(e.message),e.message));
  const snd=await fetch('/snd/fx.mp3').then(r=>r.arrayBuffer()), ac=new (window.AudioContext||webkitAudioContext)(); await ac.decodeAudioData(snd).then(b=>ok('sound files play',b.duration>5),e=>ok('sound files play',false,e.message)); ac.close();
  document.querySelector('[data-go=menu]'); ok('no links back to the website to load the game',performance.getEntriesByType('resource').every(r=>r.name.startsWith(location.origin)),performance.getEntriesByType('resource').filter(r=>!r.name.startsWith(location.origin)).map(r=>r.name).join());
  if(!window.NOONLINE){ // makes one throwaway guest and deletes it again
    try{ await SURGE.N.init(); ok('accounts connect',!!SURGE.N.O.user); await SURGE.N.wipe(); ok('throwaway guest deleted',true); }catch(e){ ok('accounts connect and clean up',false,(e.code||'')+' '+e.message); } }
  SURGE.save.games=9; SURGE.fight('solo'); ok('match starts',await till(()=>SURGE.G&&SURGE.G.t>0,40)); let n=0; const t=performance.now(), g0=SURGE.G.t; await new Promise(r=>{ const f=()=>{ n++; performance.now()-t<6000?requestAnimationFrame(f):r(); }; f(); }); ok('match keeps running',SURGE.G.t-g0>1,SURGE.G.t-g0); L.push('INFO '+Math.round(n/6)+' frames a second on the virtual phone');
}catch(e){ L.push('FAIL '+(e.stack||e.message||e)); }
return L.join('\n');
