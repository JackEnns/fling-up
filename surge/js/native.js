// The iPhone app's extras. On the website APP is false and nothing in here runs.
const C=globalThis.Capacitor; export const APP=!!C?.isNativePlatform?.();
export const GOOGLE_IOS=''; // the iOS client ID from Firebase. Empty hides the Google button in the app
const call=(plugin,method,o={})=>C.nativePromise(plugin,method,o);
export const quit=e=>/cancel/i.test((e?.code||'')+' '+(e?.message||''));
export function buzz(n){ const ms=Array.isArray(n)?Math.max(...n):n; call('Haptics','impact',{style:ms>=30?'HEAVY':ms>=15?'MEDIUM':'LIGHT'}).catch(()=>{}); }
const b64=b=>new Promise((ok,no)=>{ const r=new FileReader(); r.onload=()=>ok(String(r.result).split(',')[1]); r.onerror=no; r.readAsDataURL(b); });
export async function share({text,url,blob,name}){ const o={text:blob&&url?`${text} ${url}`:text}; if(blob) o.files=[(await call('Filesystem','writeFile',{path:name,data:await b64(blob),directory:'CACHE'})).uri]; else if(url) o.url=url; try{ await call('Share','share',o); }catch(e){ if(!quit(e)) throw e; } }
// phones may clear web storage when space runs low, so the app keeps a second copy of the save
let t=0, last=null; const put=()=>{ t=0; if(last!=null) call('Preferences','set',{key:'surge.v1',value:last}).catch(()=>{}); };
export function backup(json){ last=json; if(!t) t=setTimeout(put,1500); }
export function flush(){ if(t){ clearTimeout(t); put(); } }
export async function restore(){ try{ if(localStorage.getItem('surge.v1')) return; const r=await call('Preferences','get',{key:'surge.v1'}); if(r?.value&&JSON.parse(r.value)) localStorage.setItem('surge.v1',r.value); }catch(e){} }
export const apple=()=>call('Account','apple'), google=()=>call('Account','google',{client:GOOGLE_IOS}); // both give {idToken,nonce,code}
