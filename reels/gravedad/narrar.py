"""narrar.py guion.json prefijo carpeta_tomas : une las tomas elegidas (eleccion.json) en una sola pista con las pausas del guion.
Deja prefijo_narr.wav y prefijo_narr.json."""
import json,sys,os,subprocess,numpy as np,soundfile as sf
G,pre,D=json.load(open(sys.argv[1])),sys.argv[2],sys.argv[3]; SR=48000; E=json.load(open(f'{D}/eleccion.json'))
def lee(f,fx='anull'):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af',f'aresample={SR}:resampler=soxr,{fx}','-ar',str(SR),'-ac','1','-c:a','pcm_f32le','cruda.wav'],check=True); return sf.read('cruda.wav',dtype='float32')[0]
def recorta(s):          # quita el silencio de los extremos sin comerse el final de la última sílaba
    n=SR//100; e=np.array([np.sqrt(np.mean(s[i:i+n]**2)) for i in range(0,len(s)-n,n)]); v=np.where(e>max(.004,e.max()*.022))[0]; return s[max(0,v[0]*n-int(.03*SR)):(v[-1]+1)*n+int(.09*SR)].copy()
def junta(s,mx=.36):       # acorta las pausas de adentro que pasan de mx segundos
    n=SR//100; e=np.array([np.sqrt(np.mean(s[i:i+n]**2)) for i in range(0,len(s)-n,n)]); q=e<max(.004,e.max()*.022); o=[]; a=i=0
    while i<len(q):
        j=i
        while j<len(q) and q[j]: j+=1
        if j-i>mx*100: m=int(mx*50); o.append(s[a:(i+m)*n]); a=(j-m)*n
        i=max(j,i+1)
    o.append(s[a:]); k=n//2; r=o[0]                          # cada unión se funde 5 ms
    for x in o[1:]: r=np.concatenate([r[:-k],r[-k:]*np.linspace(1,0,k,dtype=np.float32)+x[:k]*np.linspace(0,1,k,dtype=np.float32),x[k:]])
    return r
t=.12; T=[]; P=[]
for g in G:
    if g.get('mudo'): d=.95; s=np.zeros(1,np.float32)      # los gritos los pone musica.py
    else:
        r=g.get('ritmo',1.08 if g['q']=='beto' else 1); s=recorta(lee(f"{D}/{E[g['id']]}",f"atempo={r},"+g.get('fx','anull'))); s=s if r==1 else junta(s);      # "ritmo": 1 deja la toma como se grabó
        s*=g.get('vol',1)*.12/np.sqrt(np.mean(s[np.abs(s)>.02*np.abs(s).max()/.5]**2)); s=np.tanh(s*1.1)/1.1
        n=int(.008*SR); s[:n]*=np.linspace(0,1,n); s[-n*4:]*=np.linspace(1,0,n*4); d=len(s)/SR
    T.append(dict(id=g['id'],q=g['q'],t=g['t'],mudo=g.get('mudo',False),ini=round(t,3),fin=round(t+d,3))); P.append((t,s)); t+=d+g['post']
a=np.zeros(int((t+.5)*SR),np.float32)
for u,s in P: i=int(u*SR); a[i:i+len(s)]+=s
sf.write(f'{pre}_narr.wav',a,SR); json.dump(T,open(f'{pre}_narr.json','w'),ensure_ascii=False,indent=0)
print('total',round(t,2)); print(' | '.join(f"{x['id']} {x['ini']:.1f}-{x['fin']:.1f}" for x in T))
