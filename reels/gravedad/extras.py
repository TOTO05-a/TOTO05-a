"""extras.py tiempos.json narr.json narr.wav : agrega subtítulos cortos, quién habla y el volumen de la voz por cuadro."""
from itertools import combinations
import json,sys,re,numpy as np,soundfile as sf
D,N=json.load(open(sys.argv[1])),json.load(open(sys.argv[2])); a,r=sf.read(sys.argv[3],dtype='float32'); n=r//30
e=np.array([np.sqrt(np.mean(a[max(0,i*n-n//2):i*n+n]**2)) for i in range(len(a)//n+90) if i*n<len(a)]); D['env']=[round(float(x),2) for x in np.clip(e/.2,0,1)]
L=lambda c:sum(len(x['w'])+1 for x in c)-1
Q={f['id']:f for f in N}; mudas={f['id'] for f in N if f['mudo']}|{'h1'}; S=[]
for f in N:
    if f['id'] in mudas: continue
    q=[p for p in D['palabras'] if p['id']==f['id']]; cur=[]
    cl=[]
    for i,p in enumerate(q):
        cur.append(p)
        if i+1==len(q) or re.search(r'[.…?!,]$',p['w']): cl.append(cur); cur=[]
    J=[]                                              # une cláusulas muy cortas, parte las largas en trozos parejos
    for c in cl:
        if J and L(J[-1])+L(c)<21 and not re.search(r'[.…!?]$',J[-1][-1]['w']): J[-1]+=c
        else: J.append(c)
    for c in J:
        k=max(1,-(-L(c)//25)); m=None
        for z in combinations(range(1,len(c)),k-1):
            z=[0,*z,len(c)]; g=[c[z[i]:z[i+1]] for i in range(k)]; v=max(map(L,g))+(4 if any(len(x[-1]['w'])<4 for x in g[:-1]) else 0)
            if m is None or v<m[0]: m=(v,g)
        S+=m[1]
D['sub']=[dict(q=Q[g[0]['id']]['q'],ini=g[0]['ini'],fin=g[-1]['fin'],pal=[dict(w=p['w'],ini=p['ini'],fin=p['fin']) for p in g]) for g in S]
D['frases']=[dict(id=f['id'],q=f['q'],ini=f['ini'],fin=f['fin']) for f in N]; D['total']=round(N[-1]['fin']+2.35,2)
json.dump(D,open(sys.argv[1],'w'),ensure_ascii=False); print(D['total'],' / '.join(' '.join(p['w'] for p in g['pal']) for g in D['sub']))
