# Builds words.js: common answers (tools/common.txt) plus every matching noun in WordNet.
# usage: python3 tools/build.py <folder holding WordNet's data.noun>   (npm package wordnet-db)
import sys,re,os,json,collections
here=os.path.dirname(os.path.abspath(__file__));S={};by=collections.defaultdict(list)
for l in open(os.path.join(sys.argv[1],'data.noun')):
    if l[0]==' ':continue
    f=l.split(' | ')[0].split();n=int(f[3],16);ws=[f[4+2*i] for i in range(n)];k=4+2*n;c=int(f[k]);p=f[k+1:]
    S[f[0]]=(f[1],ws,[p[i*4+1] for i in range(c) if p[i*4] in('~','~i') and p[i*4+2]=='n'])
    for w in ws:by[w.lower()].append(f[0])
def tree(o,d=0,seen=None):
    seen=set() if seen is None else seen
    if o in seen:return seen
    seen.add(o)
    for c in S[o][2]:tree(c,d+1,seen)
    return seen
def size(o):return len(tree(o))
# which WordNet topic files a root may come from, to pick the right sense
LEX={'animal':['03','05'],'fruit':['13','20'],'job':['18'],'bodypart':['08'],'clothing':['06'],'food':['13'],'drink':['13'],'instrument':['06'],'sport':['04'],'vehicle':['06'],'kitchen':['06'],'colour':['07'],'house':['06'],'nature':['03','20']}
MORE={'animal':['bird'],'food':['nutriment','foodstuff','baked_goods','vegetable','edible_fruit','meat','seafood','dish','sauce','sweet','cheese'],'nature':['vascular_plant','herb','shrub','moss']}
BAD=set(open(os.path.join(here,'blocked.txt')).read().split())
out=[];norm=lambda w:re.sub(r'[^a-z]','',w.lower().split('(')[0])
for l in open(os.path.join(here,'common.txt')):
    k,q,roots,com=l.rstrip('\n').split('|');com=list(dict.fromkeys(com.replace('peppermintttea','pepperminttea').split()));al=set()
    names=[re.split('[%:]',r)[0] for r in roots.split(',') if r]+MORE.get(k,[])
    for r in names:
        os_=[o for o in by.get(r,[]) if S[o][0] in LEX.get(k,[])]
        if not os_:print('no root',k,r);continue
        o=max(os_,key=size)
        for t in tree(o):
            for w in S[t][1]:
                if re.search(r'\d',w):continue
                if k=='job' and (w[0].isupper()):continue
                if k in('animal','nature') and w[0].isupper() and '_' not in w:continue # Latin genus names
                n=norm(w)
                if 2<len(n)<=16:al.add(n)
    al-=set(com);al-=BAD;com=[c for c in com if 1<len(c)<=20]
    out.append((k,q,com,sorted(al)));print(k,len(com),len(al))
def pack(ws): # front coding: digit/letter = letters shared with the word before
    p='';o=[]
    for w in ws:
        i=0
        while i<min(len(p),len(w),35) and p[i]==w[i]:i+=1
        o.append('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i]+w[i:]);p=w
    return ''.join(o)
lic='''/* Built by tools/build.py. Word lists partly from WordNet 3.1: "WordNet 3.1 Copyright 2011 by Princeton University. All rights reserved."
   THIS SOFTWARE AND DATABASE IS PROVIDED "AS IS" AND PRINCETON UNIVERSITY MAKES NO REPRESENTATIONS OR WARRANTIES, EXPRESS OR IMPLIED. Licence: wordnet.princeton.edu/license-and-commercial-use */
'''
open(os.path.join(here,'..','words.js'),'w').write(lic+'const CATS='+json.dumps([{'k':k,'q':q,'c':' '.join(c),'a':pack(a)} for k,q,c,a in out],separators=(',',':'))+''';
// c = common answers (also used for "you could have said"), a = everything else that counts, front-coded
CATS.forEach(o=>{o.c=o.c.split(' ');const s=new Set(o.c);let p='';for(const m of o.a.matchAll(/([0-9A-Z])([a-z]*)/g)){p=p.slice(0,parseInt(m[1],36))+m[2];s.add(p)}o.all=s;delete o.a});
''')
