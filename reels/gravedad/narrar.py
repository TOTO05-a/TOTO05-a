"""narrar.py guion.json prefijo : narración con varias voces (Kokoro) y tono propio por personaje.
Se corre en la carpeta del entorno de voz (model.onnx, voices-v1.0.bin). Deja prefijo_narr.wav, .json y una pista por voz."""
import json,sys,os,hashlib,subprocess,numpy as np,soundfile as sf,onnxruntime as ort
from kokoro_onnx import Kokoro
G,pre=json.load(open(sys.argv[1])),sys.argv[2]; SR=48000
# voz de Kokoro, velocidad, filtro de ffmpeg
Q={'beto':('em_alex',1.07,'rubberband=pitch=1.10:formant=shifted'),
   'abuela':('ef_dora',.98,'rubberband=pitch=0.88:formant=shifted,vibrato=f=5.5:d=0.10'),
   'facundo':('em_santa',1.0,'rubberband=pitch=0.92:formant=shifted'),
   'alcalde':('em_santa',1.05,'rubberband=pitch=1.04:formant=shifted'),
   'nina':('ef_dora',1.08,'rubberband=pitch=1.32:formant=shifted'),
   'chepe':('em_alex',.7,'rubberband=pitch=1.25:formant=shifted'),
   'todos':('em_alex',.6,'rubberband=pitch=1.0')}
o=ort.SessionOptions(); o.intra_op_num_threads=4
K=None; os.makedirs('frases',exist_ok=True)
def crear(q,x,estira=1):
    global K
    v,sp,fx=Q[q]; fx+=f',rubberband=tempo={1/estira:.3f}' if estira!=1 else ''; p='frases/'+hashlib.md5(f'{v}{sp}{fx}{x}'.encode()).hexdigest()+'.wav'
    if not os.path.exists(p):
        if K is None: K=Kokoro.from_session(ort.InferenceSession('model.onnx',o,providers=['CPUExecutionProvider']),'voices-v1.0.bin')
        a,r=K.create(x,voice=v,speed=sp,lang='es-419'); sf.write('cruda.wav',np.asarray(a).ravel(),r)
        subprocess.run(['ffmpeg','-v','error','-y','-i','cruda.wav','-af',f'aresample={SR},{fx}','-ar',str(SR),'-ac','1',p],check=True)
    return sf.read(p,dtype='float32')[0]
t=.12; T=[]; P=[]
for g in G:
    s=crear(g['q'],g.get('voz',g['t']),g.get('estira',1)); e=np.where(np.abs(s)>.012)[0]; s=s[max(0,e[0]-int(.02*SR)):e[-1]+int(.09*SR)].copy()
    s*=.12/np.sqrt(np.mean(s[np.abs(s)>.02]**2))   # mismo volumen para todos
    n=int(.008*SR); s[:n]*=np.linspace(0,1,n); s[-n*4:]*=np.linspace(1,0,n*4)
    d=len(s)/SR
    if g.get('mudo'): d=min(d,.95); s=s*0     # los gritos los pone musica.py
    T.append(dict(id=g['id'],q=g['q'],t=g['t'],mudo=g.get('mudo',False),ini=round(t,3),fin=round(t+d,3))); P.append((t,s)); t+=d+g['post']
a=np.zeros(int((t+.5)*SR),np.float32)
for u,s in P: i=int(u*SR); a[i:i+len(s)]+=s
sf.write(f'{pre}_narr.wav',a,SR); json.dump(T,open(f'{pre}_narr.json','w'),ensure_ascii=False,indent=0)
for q in ('chepe','todos'): sf.write(f'{pre}_grito_{q}.wav',crear(q,'¡Aaaaaaaaah!'),SR)
print('total',round(t,2)); print(' | '.join(f"{x['id']} {x['ini']:.1f}-{x['fin']:.1f}" for x in T))
