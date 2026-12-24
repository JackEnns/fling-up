// Copies the game into www/ for the iPhone app. Nothing is loaded from the website: the whole game ships inside.
import { cpSync, rmSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const at=p=>fileURLToPath(new URL(p,import.meta.url)), out=at('www/');
rmSync(out,{recursive:true,force:true}); mkdirSync(out);
for(const d of ['js','fonts','snd']) cpSync(at('../surge/'+d),out+d,{recursive:true});
cpSync(at('../fb'),out+'fb',{recursive:true});
let h=readFileSync(at('../surge/index.html'),'utf8');
const cut=(re,to='')=>{ if(!re.test(h)) throw new Error('index.html changed, update build.mjs: '+re); h=h.replace(re,to); };
cut(/<meta name="claude:search"[^>]*>\n?/); cut(/<meta name="robots"[^>]*>\n?/); cut(/<meta property="og:title"[\s\S]*?<meta name="twitter:card"[^>]*>\n?/); cut(/<link rel="manifest"[^>]*><link rel="icon"[^>]*><link rel="apple-touch-icon"[^>]*>\n?/);
cut(/src="js\/main\.js"/,'src="js/boot.js"');
writeFileSync(out+'index.html',h);
// puts a lost save back before the game reads it
writeFileSync(out+'js/boot.js',"import { restore } from './native.js';\nawait restore();\nimport('./main.js').catch(e=>{ console.error(e); LOADFAIL('Something went wrong while loading.',true); });\n");
console.log('www ready');
