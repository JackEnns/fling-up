// Usernames, sign-in, cloud saves and friends. The game never needs any of this to be playable.
// Uses the same free Firebase project as FLING UP, but its own ss_ collections and its own login session.
import { load, merge, fresh, mLevel } from './meta.js';
import { ORDER, CORE } from './data.js';
import { APP, apple as askApple, google as askGoogle } from './native.js';
const EMU=location.hostname==='localhost'&&/[?&]emu\b/.test(location.search); // practice server for tests, never the real one
export const CAN=EMU||APP||/^(www\.)?playflingup\.com$/.test(location.hostname);
const CFG={apiKey:'AIzaSyDlcQuGubL34b4bHv-OMKCSroriQBm1Az0',authDomain:'fling-up.firebaseapp.com',projectId:EMU?'demo-surge':'fling-up',storageBucket:'fling-up.firebasestorage.app',messagingSenderId:'777977752286',appId:'1:777977752286:web:be978812aec691817f704f'};
export const O={ready:false,user:null,busy:false,base:null,list:null,reqs:[],at:0}; let M=null, starting=null, s=null, store=()=>{}, changed=()=>{};
const FLAG='surge.on', BASE='surge.sync', WHO='surge.who'; // WHO: the account signed in on this device, so it can show before connecting
// FLAG: this device has used online before. BASE: the last cloud save it saw
export const MAX=50;
const err=m=>Object.assign(new Error(m),{say:m});
const BAD=['fuck','fuk','shit','bitch','cunt','dick','cock','pussy','nigg','fag','slut','whore','rape','porn','penis','vagina','hitler','nazi','kkk','retard','twat','wank','bastard','asshole','tits','jizz','kys','sex'];
export function nameErr(n){ if(!/^[A-Za-z0-9_]{3,16}$/.test(n)) return 'Use 3 to 16 letters, numbers or _ with no spaces'; const t=n.toLowerCase().replace(/0/g,'o').replace(/1/g,'i').replace(/3/g,'e').replace(/4/g,'a').replace(/5/g,'s').replace(/7/g,'t').replace(/_/g,''); return BAD.some(b=>t.includes(b))?'Please pick a different name':''; }
// browsers built into other apps: Google refuses to sign anyone in there and leaves a blank page
export function inApp(u=navigator.userAgent){ if(APP) return ''; const L=[[/Snapchat/i,'Snapchat'],[/Instagram/i,'Instagram'],[/musical_ly|TikTok|Bytedance/i,'TikTok'],[/FBAN|FBAV|FB_IAB/i,'Facebook'],[/Twitter/i,'X'],[/Discord/i,'Discord'],[/\bLine\//i,'LINE']], k=L.find(x=>x[0].test(u)); if(k) return k[1];
  if(/; wv\)/.test(u)||/iP(hone|ad|od)/.test(u)&&/AppleWebKit/.test(u)&&!/Safari\//.test(u)&&!navigator.standalone) return 'this app'; return ''; }
export function why(e){ if(e?.say) return e.say; const c=(e?.code||'')+' '+(e?.message||''); if(/popup-closed|cancelled-popup|signin-cancel/.test(c)) return ''; if(/popup-blocked/.test(c)) return 'The sign-in window was blocked. Open the game in Safari or Chrome and try again.'; if(/weak-password/.test(c)) return 'Password needs at least 6 characters'; if(/already-in-use/.test(c)) return 'That email already has an account. Tap Sign in.'; if(/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)) return 'Wrong email or password'; if(/invalid-email/.test(c)) return 'That email does not look right'; if(/too-many-requests/.test(c)) return 'Too many tries. Wait a few minutes.'; if(/network|offline|unavailable|fetch|import/i.test(c)) return 'No internet connection'; return 'Something went wrong. Try again.'; }
export const signedIn=()=>!!O.user&&!O.user.isAnonymous;
const get=k=>{ try{ return localStorage.getItem(k)||''; }catch(e){ return ''; } };
export const who=()=>get(WHO), known=()=>!!get(FLAG); // known: this device was online before, so an account may still be connecting
// notes the signed-in account, and asks the browser not to clear it when space runs low
function remember(){ O.user=M.auth.currentUser; if(!signedIn()) return; O.lost=''; try{ localStorage.setItem(WHO,O.user.email||'your account'); }catch(e){} try{ navigator.storage?.persist?.().catch(()=>{}); }catch(e){} }
const D=(...p)=>M.FS.doc(M.db,...p), me=()=>O.user.uid;
export function setup(save,st,ch){ s=save; store=st; changed=ch; try{ O.base=JSON.parse(localStorage.getItem(BASE)); }catch(e){} if(CAN&&localStorage.getItem(FLAG)) init().catch(()=>{}); }
export function init(){ if(!CAN) return Promise.reject(err('Accounts work on the real website, not in this preview')); if(starting) return starting;
  starting=(async()=>{ const u=f=>new URL('../../fb/'+f,import.meta.url).href, [A,AU,FS]=await Promise.all(['firebase-app.js','firebase-auth.js','firebase-firestore-lite.js'].map(f=>import(u(f))));
    if(!M){ const app=A.initializeApp(CFG,'surge'), auth=APP?AU.initializeAuth(app,{persistence:[AU.indexedDBLocalPersistence,AU.browserLocalPersistence]}):AU.getAuth(app), db=FS.getFirestore(app); if(EMU){ AU.connectAuthEmulator(auth,'http://localhost:9099',{disableWarnings:true}); FS.connectFirestoreEmulator(db,'localhost',8085); } M={A,AU,FS,auth,db}; }
    await M.auth.authStateReady(); if(!M.auth.currentUser) await M.AU.signInAnonymously(M.auth); remember(); if(!signedIn()&&who()) O.lost=who(); changed(); try{ localStorage.setItem(FLAG,'1'); }catch(e){} await pull(); O.ready=true; changed(); return O; })();
  starting.catch(()=>{ starting=null; }); return starting; }

/* ---------- cloud save ---------- */
const pack=x=>{ const {set,...r}=x; return JSON.stringify(r); };
const setBase=b=>{ O.base=b; try{ localStorage.setItem(BASE,JSON.stringify(b)); }catch(e){} };
// one careful read-merge-write, so playing on two devices never loses progress
async function pull(how){ const base=how==='switch'?null:O.base, uid=me(), at=Date.now(); let cloud=null, name='', sent=null;
  await M.FS.runTransaction(M.db,async tx=>{ const r=await tx.get(D('ss_users',uid)); cloud=null; name=''; if(r.exists()){ name=r.data().name||''; try{ cloud=JSON.parse(r.data().save); }catch(e){} }
    const copy=load(JSON.parse(JSON.stringify(s))); if(cloud&&(how==='switch'||cloud.at!==base?.at)) merge(copy,cloud,how,base); copy.name=name; copy.at=at; sent=copy; tx.set(D('ss_users',uid),{name,save:pack(copy),at:M.FS.serverTimestamp()}); });
  if(cloud&&(how==='switch'||cloud.at!==base?.at)) merge(s,cloud,how,base); s.name=name; setBase({at,coins:sent.coins}); O.pushed=Date.now(); O.dirty=false; store(true); await card(); }
let queue=Promise.resolve(); const line=f=>(queue=queue.catch(()=>{}).then(f)); // one cloud job at a time
export const sync=how=>line(()=>pull(how)).then(()=>changed());
export function later(){ O.dirty=true; if(!O.ready&&CAN&&known()) return void init().catch(()=>{}); if(!O.ready||O.busy) return; if(Date.now()-(O.pushed||0)>60000) sync().catch(()=>{}); }
export function leaving(){ if(O.ready&&O.dirty&&!O.busy) sync().catch(()=>{}); }
let cardWas=''; async function card(){ if(!s.name) return; const c={n:s.name,r:Math.min(1e6,Math.round(s.rep||0)),w:Math.min(1e6,s.wins||0),k:Math.min(1e6,s.kos||0),c:s.cur,d:Math.min(7,s.drip[s.cur]||0),m:ORDER.reduce((a,i)=>a+mLevel(s.mx[i]),0),g:Math.min(1e6,s.games||0),p:s.rk?.n?Math.max(0,Math.min(1e6,Math.round(s.rk.p))):-1}, j=JSON.stringify(c)+me(); if(j===cardWas) return; const put=o=>M.FS.setDoc(D('ss_cards',me()),{...o,t:M.FS.serverTimestamp()}); try{ await put(c); }catch(e){ if(e?.code!=='permission-denied') throw e; const {g,p,...old}=c; await put({...old,c:CORE.includes(c.c)?c.c:'cinder',d:CORE.includes(c.c)?c.d:0,m:Math.min(60,c.m)}); } cardWas=j; // older published rules only know the first six
  }

/* ---------- username ---------- */
export async function setName(n){ const bad=nameErr(n); if(bad) throw err(bad); await init(); if(n===s.name) return; await line(async()=>{ const uid=me(), lo=n.toLowerCase(), old=(s.name||'').toLowerCase();
    await M.FS.runTransaction(M.db,async tx=>{ const ref=D('ss_names',lo), r=await tx.get(ref), u=await tx.get(D('ss_users',uid)); if(r.exists()&&r.data().uid!==uid) throw err('That name is taken. Try another one.'); if(!r.exists()) tx.set(ref,{uid}); if(old&&old!==lo) tx.delete(D('ss_names',old)); tx.set(D('ss_users',uid),{name:n,save:u.exists()?u.data().save:pack(s),at:M.FS.serverTimestamp()}); });
    s.name=n; store(true); await card(); }); changed(); }

/* ---------- sign in ---------- */
async function wipeGuest(){ const a=O.user; if(!a?.isAnonymous) return; await friends(true).catch(()=>{}); await erase(); }
async function into(cred){ // guest moves into an account that already exists
  O.busy=true; const keep=s.name; try{ await wipeGuest(); cardWas=''; O.list=null; O.reqs=[]; s.name=''; await M.AU.signInWithCredential(M.auth,cred); remember(); await line(()=>pull('switch')); if(!s.name&&keep) await setName(keep).catch(()=>{}); } finally{ O.busy=false; } changed(); }
export async function google(){ if(!O.ready){ await init(); throw err('Connected. Tap it once more.'); } const p=new M.AU.GoogleAuthProvider(); try{ await M.AU.linkWithPopup(O.user,p); remember(); await sync().catch(()=>{}); return 'new'; }catch(e){ if(e?.code==='auth/credential-already-in-use'){ const c=M.AU.GoogleAuthProvider.credentialFromError(e); if(c){ await into(c); return 'old'; } } throw e; } }
// the app signs in with the phone's own Apple and Google windows
const nativeCred=async kind=>{ const r=await (kind==='apple'?askApple():askGoogle()), P=kind==='apple'?new M.AU.OAuthProvider('apple.com').credential({idToken:r.idToken,rawNonce:r.nonce}):M.AU.GoogleAuthProvider.credential(r.idToken); return {P,code:r.code}; };
export async function native(kind){ await init(); const {P}=await nativeCred(kind); try{ await M.AU.linkWithCredential(O.user,P); remember(); await sync().catch(()=>{}); return 'new'; }catch(e){ if(!/credential-already-in-use|email-already-in-use/.test(e?.code||'')) throw e; const X=kind==='apple'?M.AU.OAuthProvider:M.AU.GoogleAuthProvider; await into(X.credentialFromError(e)||P); return 'old'; } } // an Apple token only works once, so use the one the server handed back
async function revoke(code){ if(!code) return; try{ await fetch('https://identitytoolkit.googleapis.com/v2/accounts:revokeToken?key='+CFG.apiKey,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({providerId:'apple.com',tokenType:'CODE',token:code,idToken:await O.user.getIdToken()})}); }catch(e){} }
const chk=(em,pw)=>{ if(!/^\S+@\S+\.\S+$/.test(em)) throw err('Type your email'); if(pw!=null&&pw.length<6) throw err('Password needs at least 6 characters'); };
export async function emailNew(em,pw){ chk(em,pw); await init(); await M.AU.linkWithCredential(O.user,M.AU.EmailAuthProvider.credential(em,pw)); remember(); await sync().catch(()=>{}); }
export async function emailIn(em,pw){ chk(em,pw); await init(); // check the password on the side first, so a typo never touches the guest's progress
  const app=M.A.initializeApp(CFG,'surge-check'+Date.now()), au=M.AU.initializeAuth(app,{persistence:M.AU.inMemoryPersistence}); if(EMU) M.AU.connectAuthEmulator(au,'http://localhost:9099',{disableWarnings:true}); try{ await M.AU.signInWithEmailAndPassword(au,em,pw); } finally{ M.A.deleteApp(app).catch(()=>{}); } await into(M.AU.EmailAuthProvider.credential(em,pw)); }
export async function forgot(em){ chk(em); await init(); await M.AU.sendPasswordResetEmail(M.auth,em); }
const reset=()=>{ for(const k of [FLAG,BASE,WHO]) localStorage.removeItem(k); const f=fresh(); f.set=s.set; f.age=s.age; localStorage.setItem('surge.v1',JSON.stringify(f)); };
export async function signOut(){ await sync(); O.busy=true; try{ await M.AU.signOut(M.auth); }catch(e){ O.busy=false; throw e; } reset(); }

/* ---------- friends ---------- */
// ss_friends/{me}/f/{them} on both sides, ss_reqs/{to}/from/{sender} while waiting
export async function friends(force){ await init(); if(!force&&O.list&&Date.now()-O.at<45000) return; const uid=me(), F=M.FS, [a,b]=await Promise.all([F.getDocs(F.collection(M.db,'ss_friends',uid,'f')),F.getDocs(F.collection(M.db,'ss_reqs',uid,'from'))]);
  const L=await Promise.all(a.docs.slice(0,MAX).map(async d=>{ const r=await F.getDoc(D('ss_cards',d.id)); return {id:d.id,...(r.exists()?r.data():{gone:1})}; })); O.list=L.filter(x=>!x.gone&&typeof x.n==='string'&&!s.blk?.[x.id]); O.gone=L.filter(x=>x.gone).map(x=>x.id); for(const g of O.gone) drop(g).catch(()=>{});
  O.reqs=b.docs.map(d=>({id:d.id,...d.data()})).filter(x=>!x.x&&typeof x.n==='string'&&!s.blk?.[x.id]).slice(0,30); O.at=Date.now(); if(s.sent) for(const f of O.list) delete s.sent[f.id]; changed(); }
export async function add(n){ if(!s.name) throw err('Pick your own username first'); if(!/^[A-Za-z0-9_]{3,16}$/.test(n)) throw err('Type their exact username'); await friends(); if(n.toLowerCase()===s.name.toLowerCase()) throw err('That is you'); if(O.list.length>=MAX) throw err(`You can have up to ${MAX} friends`);
  const r=await M.FS.getDoc(D('ss_names',n.toLowerCase())); if(!r.exists()) throw err('Nobody has that username'); const id=r.data().uid; if(s.blk?.[id]) throw err('You blocked them. Unblock them first.'); if(O.list.some(f=>f.id===id)) throw err('You are already friends'); if(O.reqs.some(q=>q.id===id)){ await accept(id); return 'friends'; }
  try{ await M.FS.setDoc(D('ss_reqs',id,'from',me()),{n:s.name,t:M.FS.serverTimestamp()}); }catch(e){ if(/permission/.test(e.code||'')) throw err('You already asked them'); throw e; } (s.sent=s.sent||{})[id]=n; store(true); return 'sent'; }
export async function accept(id){ if((O.list||[]).length>=MAX) throw err(`You can have up to ${MAX} friends`); const b=M.FS.writeBatch(M.db), t=M.FS.serverTimestamp(); b.set(D('ss_friends',me(),'f',id),{t}); b.set(D('ss_friends',id,'f',me()),{t}); b.delete(D('ss_reqs',me(),'from',id)); await b.commit(); await friends(true); }
export async function decline(id){ await M.FS.updateDoc(D('ss_reqs',me(),'from',id),{x:true}); O.reqs=O.reqs.filter(q=>q.id!==id); changed(); }
async function drop(id){ const b=M.FS.writeBatch(M.db); b.delete(D('ss_friends',me(),'f',id)); b.delete(D('ss_friends',id,'f',me())); await b.commit(); }
export async function remove(id){ await drop(id); O.list=O.list.filter(f=>f.id!==id); changed(); }

// blocking ends the friendship, hides them, and stops new requests from them
export async function block(id,n){ await init(); (s.blk=s.blk||{})[id]=n; if(s.sent) delete s.sent[id]; const F=M.FS; O.reqs=O.reqs.filter(q=>q.id!==id); O.list=(O.list||[]).filter(f=>f.id!==id); store(true); changed(); await Promise.allSettled([drop(id),F.deleteDoc(D('ss_reqs',id,'from',me())),F.updateDoc(D('ss_reqs',me(),'from',id),{x:true}),F.setDoc(D('ss_blocks',me(),'b',id),{t:F.serverTimestamp()})]); }
export async function unblock(id){ await init(); if(s.blk) delete s.blk[id]; store(true); changed(); await Promise.allSettled([M.FS.deleteDoc(D('ss_blocks',me(),'b',id)),M.FS.deleteDoc(D('ss_reqs',me(),'from',id))]); }
export const WHY=['Bad username','Cheating','Bothering me','Something else'];
export async function report(id,n,why){ await init(); if(!WHY.includes(why)) throw err('Pick a reason'); try{ await M.FS.setDoc(D('ss_reports',id,'by',me()),{n:String(n).slice(0,16),why,t:M.FS.serverTimestamp()}); }catch(e){ if(!/permission/.test(e?.code||'')) throw e; await block(id,n); throw err('They are blocked, but the report did not send. Try again later.'); } await block(id,n); }

/* ---------- delete ---------- */
async function erase(){ const F=M.FS, uid=me(), jobs=[]; for(const f of [...(O.list||[]).map(x=>x.id),...(O.gone||[])]) jobs.push(drop(f)); const q=await F.getDocs(F.collection(M.db,'ss_reqs',uid,'from')); q.docs.forEach(d=>jobs.push(F.deleteDoc(d.ref))); for(const id in s.blk||{}) jobs.push(F.deleteDoc(D('ss_blocks',uid,'b',id)).catch(()=>{})); for(const id in s.sent||{}) jobs.push(F.deleteDoc(D('ss_reqs',id,'from',uid)).catch(()=>{})); await Promise.all(jobs); await F.deleteDoc(D('ss_cards',uid)); if(s.name) await F.deleteDoc(D('ss_names',s.name.toLowerCase())); await F.deleteDoc(D('ss_users',uid)); s.sent={}; }
export async function wipe(){ await init(); const u=O.user, t=Date.parse(u.metadata?.lastSignInTime)||0; const kind=APP&&!u.isAnonymous&&(u.providerData||[]).map(x=>x.providerId==='apple.com'?'apple':x.providerId==='google.com'?'google':'').find(Boolean);
  if(kind){ const c=await nativeCred(kind); await M.AU.reauthenticateWithCredential(u,c.P); if(kind==='apple') await revoke(c.code); } // proves it is you, and tells Apple the sign-in is over
  else if(!u.isAnonymous&&Date.now()-t>4.5*60000) throw err('For safety: tap Sign out, sign back in, then delete within 5 minutes.');
  O.busy=true; try{ await friends(true); await line(erase); // the login is shared with FLING UP, so only remove it if they have no FLING UP save
    let other=true; try{ other=(await M.FS.getDoc(D('users',u.uid))).exists(); }catch(e){} if(other) await M.AU.signOut(M.auth); else await M.AU.deleteUser(u).catch(()=>M.AU.signOut(M.auth)); reset(); } catch(e){ O.busy=false; throw e; } }
