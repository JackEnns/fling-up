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

// Picks how sharp the 3D picture is. If the game runs slowly it tries the smallest picture once.
// If that is not clearly faster, the picture was not the cause (iPhone Low Power Mode holds every
// web game to 30 frames a second), so it goes straight back to full sharpness.
export class Pace {
  constructor(caps){ this.caps=caps; this.i=0; this.min=0; this.from=0; this.was=0; this.locked=false; this.base=0; this.avg=0; this.n=this.sum=0; this.skip=40; }
  get cap(){ return this.caps[this.i]; } get low(){ return this.i===this.caps.length-1; }
  // hand it the length of every frame; true means the sharpness changed
  add(raw){ if(raw>=.09) return false; if(this.skip>0){ this.skip--; return false; } this.sum+=raw; if(++this.n<90) return false; const a=this.avg=this.sum/this.n, last=this.caps.length-1; this.n=this.sum=0;
    if(this.was){ const helped=a<this.was*.88; if(helped){ this.min=Math.min(last,this.from+1); this.locked=false; } else { this.i=this.from; this.locked=true; this.base=Math.min(a,this.was); } this.was=0; this.skip=20; return !helped; }
    if(this.locked&&a<.019) this.locked=false;
    if(a>.0215&&this.i<last&&(!this.locked||a>this.base*1.2)){ this.from=this.i; this.was=a; this.i=last; this.skip=20; return true; }
    return false; }
  // a new match: climb back one step if the last one ran well
  fresh(){ const o=this.i; if(this.was){ this.i=this.from; this.was=0; } else if(this.i>this.min&&this.avg&&this.avg<.0185) this.i--; this.n=this.sum=0; this.skip=40; return this.i!==o; }
  get held(){ return this.locked&&this.avg>.031&&this.avg<.036; } // steady 30: the phone is holding it there
}
