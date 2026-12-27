# pick the best take of every line, finish it gently, pack one mp3 per fighter + clips.js
import json,glob,re,subprocess,os,sys,numpy as np
from scipy.io import wavfile
HERE=os.path.dirname(os.path.abspath(__file__))+'/'
R=os.path.abspath(HERE+'../..')+'/'; L=json.load(open(R+'tools/voices/lines.json')); FXV=json.load(open(R+'tools/voices/fx.json')); S={}
for k in range(4): S.update(json.load(open(f'sc{k}.json')))
os.makedirs('pk',exist_ok=True); VO={}; bad=[]
def pick(i,w,j):
    C=[(f,*v) for f,v in S.items() if f.startswith(f'tk/{i}.{w}.{j}.')]; md=np.median([c[4] for c in C]); lap='<laugh>' in L[i]['l'][w][j]
    sc=lambda c:3*c[1]+.5*max(c[2],-2)+.09*min(c[3],6)-(.0 if lap else .8*max(0,c[4]/md-1.25))
    b=max(C,key=sc)
    if b[1]<.75: bad.append((i,w,j,L[i]['l'][w][j],b[1],b[5]))
    return b
for i in L:
    P=[]; at=.1; VO[i]={}
    for w,l in L[i]['l'].items():
        VO[i][w]=[]
        for j,_ in enumerate(l):
            x=np.load(pick(i,w,j)[0]).astype('f'); wavfile.write('pk/a.wav',44100,x)
            subprocess.run(['ffmpeg','-v','error','-y','-i','pk/a.wav','-af',FXV[i],'-ar','44100','-ac','1','-c:a','pcm_f32le','pk/b.wav'],check=True); x=wavfile.read('pk/b.wav')[1].astype('f')
            e=np.convolve(np.abs(x),np.ones(220)/220,'same'); z=np.where(e>e.max()*.02)[0]; x=x[max(0,z[0]-350):min(len(x),z[-1]+1800)].copy(); n=250; x[:n]*=np.linspace(0,1,n); x[-1500:]*=np.linspace(1,0,1500)
            # even loudness by the loud part of the line, then a soft ceiling
            r=np.sqrt(np.convolve(x*x,np.ones(8820)/8820,'same').max()); x*=.215/r; x=np.where(np.abs(x)>.7,np.sign(x)*(.7+.25*np.tanh((np.abs(x)-.7)/.25)),x)
            VO[i][w].append([round(at,3),round(len(x)/44100,3)]); P+=[x]; g=.13; P+=[np.zeros(int(g*44100),'f')]; at+=len(x)/44100+int(g*44100)/44100
    y=np.concatenate([np.zeros(4410,'f')]+P); wavfile.write(f'pk/{i}.wav',44100,y); out=sys.argv[1] if len(sys.argv)>1 else R+'snd'
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'pk/{i}.wav','-c:a','libmp3lame','-b:a','64k','-ar','44100',f'{out}/{i}.mp3'],check=True); print(i,round(at,1),'s',os.path.getsize(f'{out}/{i}.mp3')//1000,'KB')
p=R+'js/clips.js'; s=open(p).read(); s=re.sub(r'export const VO=\{.*?\}\};','export const VO='+re.sub(r'"(\w+)":',r'\1:',json.dumps(VO,separators=(',',':')))+';',s,flags=re.S).replace('Voices are AI speech (Kokoro, Apache 2.0)','Voices are AI speech (Supertonic 3, OpenRAIL-M)'); open(p,'w').write(s)
print('WEAK',*bad,sep='\n')
