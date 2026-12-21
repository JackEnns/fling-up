// The game is always played sideways. If a phone is held upright (or its rotation is locked),
// the whole page is turned a quarter turn, and touches are turned with it.
export const SCR = { w:0, h:0, rot:false, safe:{t:0,r:0,b:0,l:0} };
export function fit() {
  const w=innerWidth, h=innerHeight, S=SCR; S.rot=matchMedia('(pointer:coarse)').matches && h>w; S.w=S.rot?h:w; S.h=S.rot?w:h;
  const c=getComputedStyle(document.getElementById('safe')), g=k=>parseFloat(c['padding'+k])||0, t=g('Top'), r=g('Right'), b=g('Bottom'), l=g('Left');
  S.safe=S.rot?{t:r,r:b,b:l,l:t}:{t,r,b,l};
  const a=document.getElementById('app').style; a.width=S.w+'px'; a.height=S.h+'px'; a.transform=S.rot?`translateX(${w}px) rotate(90deg)`:'none';
  const R=document.documentElement; R.classList.toggle('land',S.w/S.h>=.85); R.classList.toggle('short',S.w/S.h>=.85&&S.h<=520); R.classList.toggle('low',S.w/S.h<.85&&S.h<=700);
  for(const k in S.safe) R.style.setProperty('--s'+k,S.safe[k]+'px'); R.style.setProperty('--vw',S.w/100+'px'); R.style.setProperty('--vh',S.h/100+'px');
}
export const pt = e => SCR.rot ? { x:e.clientY, y:innerWidth-e.clientX } : { x:e.clientX, y:e.clientY };
