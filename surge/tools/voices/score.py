# score every take: words understood, liveliness, clean ends; writes scores, one file per worker
import json,sys,re,glob,os,numpy as np,parselmouth
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
from difflib import SequenceMatcher
HERE=os.path.dirname(os.path.abspath(__file__))+'/'
L=json.load(open(HERE+'lines.json')); k=int(sys.argv[1]); m=WhisperModel('ws/m',device='cpu',compute_type='int8',cpu_threads=1)
N=lambda s:re.sub(r'[^a-z ]','',re.sub(r'<.*?>','',s.lower()).replace("goodnight","good night").replace('okay','ok')).split()
R={}
F=sorted(glob.glob('tk/*.npy'))[k::4]; import random; random.Random(7).shuffle(F)
def trim(f):
    x=np.load(f); e=np.abs(x); z=np.where(e>e.max()*.02)[0]; return x[max(0,z[0]-600):z[-1]+2500]
B=[[]]; T=1.
for f in F:
    x=trim(f); d=len(x)/44100+1.1
    if T+d>28: B.append([]); T=1.
    B[-1].append((f,x,T)); T+=d
for n,b in enumerate(B):
    y=np.zeros(16000*29,'f')
    for f,x,t in b: q=resample_poly(x,160,441); o=int(t*16000); y[o:o+len(q)]=q
    W=[w for c in m.transcribe(y,language='en',beam_size=1,condition_on_previous_text=False,word_timestamps=True)[0] for w in c.words]
    for f,x,t in b:
        e=t+len(x)/44100; ws=[w for w in W if t-.55<(w.start+w.end)/2<e+.55]; h=' '.join(w.word.strip() for w in ws); i,w,j,q=f[3:-4].split('.'); txt=L[i]['l'][w][int(j)]
        r=SequenceMatcher(None,''.join(N(txt)),''.join(N(h))).ratio(); lp=float(np.mean([np.log(max(w.probability,1e-3)) for w in ws])) if ws else -3
        p=parselmouth.Sound(x.astype('d'),44100).to_pitch(None,60,600).selected_array['frequency']; p=p[p>0]; sd=float(np.std(12*np.log2(p/np.median(p)))) if len(p)>5 else 0
        R[f]=[round(r,2),round(lp,2),round(min(sd,9),1),round(len(x)/44100,2),h]
    json.dump(R,open(f'part{k}.json','w')); print(k,n+1,'/',len(B),flush=True)
json.dump(R,open(f'sc{k}.json','w')); print('scored',k,len(R))
