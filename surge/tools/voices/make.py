import json,sys,os,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__))+'/'
import sherpa_onnx as S, numpy as np, time, sys
def mk(v='stm/voice.bin',th=1):
    m='stm/'; return S.OfflineTts(S.OfflineTtsConfig(model=S.OfflineTtsModelConfig(supertonic=S.OfflineTtsSupertonicModelConfig(duration_predictor=m+'duration_predictor.onnx',text_encoder=m+'text_encoder.onnx',vector_estimator=m+'vector_estimator.onnx',vocoder=m+'vocoder.onnx',tts_json=m+'tts.json',unicode_indexer=m+'unicode_indexer.bin',voice_style=v),num_threads=th)))
def gen(t,text,sid,speed=1.,steps=16,seed=None):
    g=S.GenerationConfig(); g.sid=sid; g.speed=speed; g.num_steps=steps; g.extra={'lang':'en',**({'seed':str(seed)} if seed is not None else {})}
    a=t.generate(text,g); return np.array(a.samples,dtype='f'),a.sample_rate
import struct
b=open('stm/voice.bin','rb').read(); T=np.frombuffer(b,'<f4',128000,48).reshape(10,50,256); D=np.frombuffer(b,'<f4',1280,48+512000).reshape(10,8,16)
def write(mix,p):
    t=np.stack([sum(T[i]*w for i,w in m) for m in mix]); d=np.stack([sum(D[i]*w for i,w in m) for m in mix]); n=len(mix)
    open(p,'wb').write(struct.pack('<6q',n,50,256,n,8,16)+t.astype('<f4').tobytes()+d.astype('<f4').tobytes())
L=json.load(open(HERE+'lines.json')); ids=list(L); k=int(sys.argv[1]); n=int(sys.argv[2]); os.makedirs('tk',exist_ok=True)
write([L[i]['v'] for i in ids],f'stm/c{k}.bin'); t=mk(f'stm/c{k}.bin',1)
J=[(i,w,j,x) for i in ids for w,l in L[i]['l'].items() for j,x in enumerate(l)]
for q in range(n):
    for a,(i,w,j,x) in enumerate(J):
        if a%4!=k: continue
        f=f'tk/{i}.{w}.{j}.{q}.npy'
        if os.path.exists(f): continue
        s,sr=gen(t,x,ids.index(i),L[i]['s'],10); np.save(f,s)
print('done',k)
