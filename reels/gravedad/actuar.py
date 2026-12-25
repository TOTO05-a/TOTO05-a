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
for g in G:
    if g.get('mudo') or (IDS and g['id'] not in IDS): continue
    x=g.get('voz',g['t']); q=g.get('ref',g['q']); n=[f"{D}/{g['id']}_{q}_{k}.wav" for k in range(K)]
    if all(map(os.path.exists,n)): continue
    t=time.time(); torch.manual_seed(zlib.crc32((g['id']+x).encode())+int(os.environ.get('SEMILLA','0')))
    w,sr=m.generate_voice_clone(text=[x]*K,language=['Spanish']*K,voice_clone_prompt=[voz(q)]*K,max_new_tokens=int(12.5*(3+len(x)/8)))
    for f,a in zip(n,w): sf.write(f,a,sr)
    print(g['id'],q,[round(len(a)/sr,1) for a in w],'en',round(time.time()-t),'s',flush=True)
