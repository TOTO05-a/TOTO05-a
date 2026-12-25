import json,sys,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
# narrar.py VOZ VELOCIDAD guion.json prefijo   ("voz" en el guion = cómo se pronuncia)
v,sp,G,pre=sys.argv[1],float(sys.argv[2]),json.load(open(sys.argv[3])),sys.argv[4]
import onnxruntime as ort,os,hashlib
o=ort.SessionOptions(); o.intra_op_num_threads=2
k=Kokoro.from_session(ort.InferenceSession('model.onnx',o,providers=['CPUExecutionProvider']),'voices-v1.0.bin'); os.makedirs('frases',exist_ok=True)
def crear(x):
    p='frases/'+hashlib.md5(f'{v}{sp}{x}'.encode()).hexdigest()+'.wav'
    if not os.path.exists(p): a,r=k.create(x,voice=v,speed=sp,lang='es-419'); sf.write(p,np.asarray(a).ravel(),r)
    return sf.read(p,dtype='float32')
out=[]; t=0.25; T=[]; sr=24000; out.append(np.zeros(int(t*sr)))
for g in G:
    s,sr=crear(g.get('voz',g['t'])); s=np.asarray(s,dtype=np.float32).ravel()
    e=np.where(np.abs(s)>0.012)[0]; s=s[max(0,e[0]-int(.02*sr)):e[-1]+int(.09*sr)]
    n=int(.008*sr); s[:n]*=np.linspace(0,1,n); s[-n*4:]*=np.linspace(1,0,n*4)
    T.append(dict(id=g['id'],t=g['t'],ini=round(t,3),fin=round(t+len(s)/sr,3))); out+= [s,np.zeros(int(g['post']*sr))]; t+=len(s)/sr+int(g['post']*sr)/sr
a=np.concatenate(out); sf.write(f'{pre}_narr.wav',a,sr); json.dump(T,open(f'{pre}_narr.json','w'),ensure_ascii=False,indent=0)
f0=[]
for i in range(0,len(a)-2048,2048):
    w=a[i:i+2048]; 
    if np.sqrt((w**2).mean())<.04: continue
    r=np.correlate(w,w,'full')[2047:]; lo,hi=int(sr/300),int(sr/65); p=lo+r[lo:hi].argmax()
    if r[p]>.5*r[0]: f0.append(sr/p)
print(v,'total',round(t,1),'s | tono medio',round(np.median(f0)),'Hz | variación',round(np.std(np.log2(f0))*12,1),'semitonos')
