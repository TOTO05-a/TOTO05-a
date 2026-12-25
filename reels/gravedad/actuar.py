"""actuar.py guion.json carpeta_voces carpeta_tomas [tomas] [ids] : graba varias tomas de cada frase con Qwen3-TTS (Apache 2.0).
carpeta_voces tiene, por personaje, una muestra inventada (q.wav) y su texto (q.txt). Modelo en $MODELO (Qwen3-TTS-12Hz-1.7B-Base)."""
import sys,json,time,os,zlib,torch,soundfile as sf
from qwen_tts import Qwen3TTSModel
G,V,D=json.load(open(sys.argv[1])),sys.argv[2],sys.argv[3]; K=int(sys.argv[4]) if len(sys.argv)>4 else 4; IDS=sys.argv[5].split(',') if len(sys.argv)>5 else None
torch.set_num_threads(int(os.environ.get('H','4'))); os.makedirs(D,exist_ok=True)
m=Qwen3TTSModel.from_pretrained(os.environ.get('MODELO','mqb'),device_map='cpu',dtype=torch.bfloat16,attn_implementation='sdpa'); R={}
def voz(q):
    if q not in R: R[q]=m.create_voice_clone_prompt(ref_audio=f'{V}/{q}.wav',ref_text=open(f'{V}/{q}.txt').read().strip())[0]
    return R[q]
L=[]
for g in G:
    if g.get('mudo') or (IDS and g['id'] not in IDS): continue
    x=g.get('voz',g['t']); q=g.get('ref',g['q'])
    for k in range(K):
        f=f"{D}/{g['id']}_{q}_{k}.wav"
        if not os.path.exists(f): L.append((x,q,f))
L.sort(key=lambda z:len(z[0])); B=int(os.environ.get('LOTE','12'))      # juntas las de largo parecido: el lote dura lo que dura la más larga
for i in range(0,len(L),B):
    z=L[i:i+B]; t=time.time(); torch.manual_seed(zlib.crc32(z[0][2].encode())+int(os.environ.get('SEMILLA','0')))
    w,sr=m.generate_voice_clone(text=[c[0] for c in z],language=['Spanish']*len(z),voice_clone_prompt=[voz(c[1]) for c in z],max_new_tokens=int(12.5*(3+len(z[-1][0])/8)))
    for (x,q,f),a in zip(z,w): sf.write(f,a,sr)
    print(f'{i+len(z)}/{len(L)}',' '.join(f"{os.path.basename(c[2])[:-4]}:{len(a)/sr:.1f}" for c,a in zip(z,w)),'en',round(time.time()-t),'s',flush=True)
