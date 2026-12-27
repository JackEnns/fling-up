// Surfaces and light: physically based materials that read their finish from each vertex (rough, metal, pattern),
// one small texture holding four hand-made patterns, sky reflections, and the colour grade.
import * as T from './three.js';
export const uTime = { value: 0 };

/* ---------- finishes: roughness, metalness, pattern (1 cloth, 2 brick, 3 grain, 4 streaks), its strength, repeats per unit ---------- */
export const FIN = {
  plain:[.62,0,0,0,1], cloth:[.88,0,1,.36,3], knit:[.95,0,1,.6,2], skin:[.56,0,3,.035,1.4], leather:[.42,0,3,.15,2.6], plastic:[.34,0,0,0,1], rubber:[.72,0,3,.22,2],
  metal:[.28,.72,3,.1,.7], gold:[.24,.85,4,.14,1], steel:[.42,.4,3,.24,.7], paint:[.2,.12,3,.05,.5], glass:[.07,.35,0,0,1], hair:[.46,0,4,.5,1.6], stone:[.88,0,3,.95,.8],
  brick:[.9,0,2,.8,.5], plaster:[.92,0,3,.55,.35], concrete:[.9,0,3,.42,.55], wood:[.7,0,4,.9,.7], roof:[.86,0,3,.7,.6], snow:[.78,0,3,.35,.5], leaf:[.74,0,3,.7,1.1], slime:[.12,0,3,.12,.8], ice:[.1,.1,3,.2,.7],
};

// Four seamless height maps packed into one picture
let pat=null;
function patterns(){
  if(pat) return pat; const S=512, D=new Uint8Array(S*S*4); let s=11; const R=()=>(s=(s*16807)%2147483647)/2147483647;
  const lat=n=>{ const L=new Float32Array(n*n); for(let i=0;i<n*n;i++) L[i]=R(); return (x,y)=>{ const X=Math.floor(x), Y=Math.floor(y), a=x-X, b=y-Y, u=a*a*(3-2*a), v=b*b*(3-2*b), i=((X%n)+n)%n, j=((Y%n)+n)%n, k=(i+1)%n, l=(j+1)%n; return (L[j*n+i]*(1-u)+L[j*n+k]*u)*(1-v)+(L[l*n+i]*(1-u)+L[l*n+k]*u)*v; }; };
  const a=lat(8), b=lat(32), c=lat(96), d=lat(16), e=lat(128), br=[]; for(let i=0;i<64;i++) br.push(R());
  for(let y=0;y<S;y++) for(let x=0;x<S;x++){
    const u=x/S, v=y/S, i=(y*S+x)*4, n1=a(u*8,v*8), n2=b(u*32,v*32), n3=c(u*96,v*96), n4=R();
    const p=Math.PI*2, w1=Math.sin((u*40+v*40)*p)*.5+.5, w2=Math.sin((u*40-v*40)*p)*.5+.5, over=Math.sin(u*20*p)*Math.sin(v*20*p)>0; // twill
    D[i]=255*Math.min(1,.18+(over?w1:w2)*.52+n2*.2+n4*.1);
    const row=Math.floor(v*8), bx=(u*4+(row%2)*.5)%4, fx=bx%1, fy=(v*8)%1, ed=Math.min(Math.min(fx,1-fx)*2,Math.min(fy,1-fy)), t=Math.min(1,Math.max(0,(ed-.05)/.09)); // running bond
    D[i+1]=255*Math.min(1,.12+t*(.42+br[(row*4+Math.floor(bx))%64]*.26+n3*.12+n4*.06));
    D[i+2]=255*Math.min(1,Math.max(0,n1*.34+n2*.3+n3*.24+n4*.12+(n3>.86?.16:0)-(n2<.13?.2:0)));
    D[i+3]=255*Math.min(1,d(u*16,v*2)*.25+e(u*128,v*4)*.42+e(u*64+9,v*2)*.23+n4*.1); // long streaks
  }
  pat=new T.DataTexture(D,S,S,T.RGBAFormat); pat.wrapS=pat.wrapT=T.RepeatWrapping; pat.magFilter=T.LinearFilter; pat.minFilter=T.LinearMipmapLinearFilter; pat.generateMipmaps=true; pat.anisotropy=4; pat.needsUpdate=true; return pat;
}
const BUMP=`vec3 dent(vec3 P,vec3 N,vec2 d){ vec3 X=dFdx(P),Y=dFdy(P); vec3 a=cross(Y,N),b=cross(N,X); float D=dot(X,a); vec3 g=sign(D)*(d.x*a+d.y*b); return normalize(abs(D)*N-g); }`;
// A made-up sky to reflect, worked out from the angle alone: no picture to look up, so it is nearly free
const SKY={ uSky:{value:[0,1,2,3,4].map(()=>new T.Color())}, uEnv:{value:.8} };
const SKYF=`uniform vec3 uSky[5]; uniform float uEnv; vec3 skyAt(vec3 d,float r){ float b=.06+r*.7, y=d.y; vec3 c=mix(uSky[0],uSky[1],smoothstep(-b,b*.4,y)); c=mix(c,uSky[2],smoothstep(.0,.3+b,y)); c=mix(c,uSky[3],smoothstep(.25,.8+b,y)); float s=max(dot(d,vec3(-.42,.66,-.62)),0.); return c+uSky[4]*(pow(s,mix(90.,5.,r))*(1.6-1.45*r)); }`;
const SHINE='{ vec3 V=normalize(vViewPosition), W=inverseTransformDirection(reflect(-V,normal),viewMatrix); float k=pow(1.-clamp(dot(V,normal),0.,1.),4.); vec3 F0=mix(vec3(.04),diffuseColor.rgb,metalnessFactor), F=F0+(max(vec3(1.-roughnessFactor),F0)-F0)*k; outgoingLight+=skyAt(W,roughnessFactor)*F*uEnv; }\n';
const SWAY='transformed+=aFx.y*vec3(sin(uTime*9.+position.y*9.+position.x*6.),.7*sin(uTime*13.+position.x*11.),cos(uTime*8.+position.y*7.))*.06;';
const GONE='if(uFade>0.){ float n=fract(sin(dot(floor(gl_FragCoord.xy/3.),vec2(12.9,78.2)))*43758.5); if(n<uFade) discard; }\n';

// Real light on real finishes, plus our own glow, wobble, edge light and full-body tint (for hits and freezing)
export function toon(rim='#000000', rimAmt=.5) {
  const m = new T.MeshStandardMaterial({ vertexColors:true, roughness:1, metalness:1 });
  const u = m.userData.u = { uTime, uTex:{value:patterns()}, uRim:{value:new T.Color(rim).multiplyScalar(rimAmt)}, uTint:{value:[1,1,1,0]}, uFade:{value:0} };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, SKY);
    s.vertexShader = 'attribute vec3 aFx,aMt; varying vec2 vFx,vSt; varying vec2 vRM; varying vec4 vMk; uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>
       vFx=aFx.xy; vSt=uv; vRM=aMt.xy; { float k=floor(aMt.z), q=fract(aMt.z); vMk=q*vec4(k==1.,k==2.,k==3.,k==4.); } ${SWAY}`);
    s.fragmentShader = `varying vec2 vFx,vSt,vRM; varying vec4 vMk; uniform sampler2D uTex; uniform vec3 uRim; uniform vec4 uTint; uniform float uFade,uTime;\n${SKYF}\n${BUMP}\n` + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
       float hh=dot(texture2D(uTex,vSt)-vec4(.5,.42,.5,.45),vMk); diffuseColor.rgb*=1.+hh*1.15;`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vRM.x-hh*.35,.05,1.);')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=vRM.y;')
      .replace('#include <normal_fragment_maps>', `{ vec2 a=dFdx(vSt),b=dFdy(vSt); float h0=dot(texture2D(uTex,vSt),vMk); vec2 d=vec2(dot(texture2D(uTex,vSt+a),vMk)-h0,dot(texture2D(uTex,vSt+b),vMk)-h0); normal=dent(-vViewPosition,normal,d*.03); }`)
      .replace('#include <opaque_fragment>', GONE+SHINE+`outgoingLight=mix(outgoingLight,diffuseColor.rgb*(1.18+.14*sin(uTime*7.)),vFx.x);
       float rim=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.4); outgoingLight+=uRim*smoothstep(.12,.85,rim)*(1.-vFx.x);
       outgoingLight=mix(outgoingLight,uTint.rgb,uTint.a);
       #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'pbr1';
  return m;
}
export function outline(w=.028, col='#1d1426') {
  const m = new T.MeshBasicMaterial({ color:col, side:T.BackSide, shadowSide:T.BackSide });
  m.userData.w = { value:w }; m.userData.fade = { value:0 };
  m.onBeforeCompile = s => {
    s.uniforms.uW = m.userData.w; s.uniforms.uTime = uTime; s.uniforms.uFade = m.userData.fade;
    s.vertexShader = 'attribute vec3 aFx; attribute vec3 aN; uniform float uW; uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${SWAY}\n transformed+=aN*uW*aFx.z;`);
    s.fragmentShader = 'uniform float uFade;\n' + s.fragmentShader.replace('#include <opaque_fragment>', GONE+'#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'outl2';
  return m;
}
// one plain colour with a finish, for shots, items and the menu stand
export function flat(c,o={}){ const m=new T.MeshStandardMaterial({ color:c, roughness:o.r??.4, metalness:o.m??0, emissive:o.e?c:'#000000', emissiveIntensity:o.e||0, ...(o.x||{}) }); m.onBeforeCompile=s=>{ Object.assign(s.uniforms,SKY); s.fragmentShader=SKYF+'\n'+s.fragmentShader.replace('#include <opaque_fragment>',SHINE+'#include <opaque_fragment>'); }; m.customProgramCacheKey=()=>'flat1'; return m; }

// The painted floors: grit, small bumps, and puddles that mirror the sky
export function floorMat(map, wet=0, rough=.9) {
  const m = new T.MeshStandardMaterial({ map, roughness:rough, metalness:0 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms,SKY); s.uniforms.uTex={value:patterns()}; s.uniforms.uWet={value:wet};
    s.vertexShader='varying vec2 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vW=(modelMatrix*vec4(position,1.)).xz;');
    s.fragmentShader=`varying vec2 vW; uniform sampler2D uTex; uniform float uWet;\n${SKYF}\n${BUMP}\n`+s.fragmentShader
      .replace('#include <map_fragment>',`#include <map_fragment>
       float g1=texture2D(uTex,vW*.31).b, g2=texture2D(uTex,vW*.071+.3).b; float pud=smoothstep(.3+.1*uWet,.2+.1*uWet,g2+(g1-.5)*.08)*step(.001,uWet); diffuseColor.rgb*=(.8+g1*.42)*(.86+g2*.3)*mix(1.,.78,pud);`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(clamp(roughness+.25-g1*.5,.3,1.),.06,pud);')
      .replace('#include <normal_fragment_maps>',`{ vec2 q=vW*.31,a=dFdx(q),b=dFdy(q); vec2 d=vec2(texture2D(uTex,q+a).b-g1,texture2D(uTex,q+b).b-g1); normal=dent(-vViewPosition,normal,d*.032*(1.-pud)); }`)
      .replace('#include <opaque_fragment>',SHINE+'#include <opaque_fragment>'); };
  m.customProgramCacheKey=()=>'floor1'; return m;
}

export const STUDIO={ top:'#fff2e2', mid:'#ffc9b8', low:'#c98ab0', ground:'#6a4a86', sun:'#ffffff', e:.9 };
// what shiny things reflect: change it when the place changes
export function setSky(o){ SKY.uSky.value.forEach((c,i)=>c.set(o[['ground','low','mid','top','sun'][i]])); SKY.uEnv.value=o.e??.8; }

// Colour grade, done while drawing so it costs nothing extra: richer colour, cool shadows, warm lights, soft highlights
T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
`vec3 CustomToneMapping( vec3 c ) { c=max(c*toneMappingExposure,0.); float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,1.14),0.); c=mix(c,.62+.42*(1.-exp(-(c-.62)/.42)),step(.62,c));
 vec3 s=sqrt(c); s=mix(s,s*s*(3.-2.*s),.24); float k=dot(s,vec3(.3,.59,.11)); s+=mix(vec3(-.012,-.006,.03),vec3(.018,.006,-.016),smoothstep(.15,.8,k)); return s*s; }`);
export function grade(r,exposure=1){ r.toneMapping=T.CustomToneMapping; r.toneMappingExposure=exposure; }
