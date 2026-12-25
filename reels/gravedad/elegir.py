"""elegir.py guion.json carpeta_tomas carpeta_whisper carpeta_utmos : mide cada toma (naturalidad, texto entendido, expresividad, ritmo) y escribe carpeta_tomas/eleccion.json.
utmos.pt y sm/ (github.com/tarepan/SpeechMOS) van en carpeta_utmos. Un campo "toma" en el guion manda sobre la medición."""
import sys,json,glob,os,re,unicodedata,difflib,numpy as np,torch,librosa
G,D,WS,UD=json.load(open(sys.argv[1])),*sys.argv[2:5]; torch.set_num_threads(4); sys.path.insert(0,f'{UD}/sm')
from speechmos.utmos22.strong.model import UTMOS22Strong
from faster_whisper import WhisperModel
U=UTMOS22Strong(); U.load_state_dict(torch.load(f'{UD}/utmos.pt',map_location='cpu')); U.eval(); W=WhisperModel(WS,device='cpu',compute_type='int8',cpu_threads=4)
nz=lambda s:re.sub(r'[^a-z0-9ñ ]','',''.join(c for c in unicodedata.normalize('NFD',s.lower()) if unicodedata.category(c)!='Mn' or c=='\u0303')).split()
C=f'{D}/medidas.json'; M=json.load(open(C)) if os.path.exists(C) else {}; E={}
for g in G:
    if g.get('mudo'): continue
    c=[]
    for f in sorted(glob.glob(f"{D}/{g['id']}_{g.get('ref',g['q'])}_*.wav")):
        b=os.path.basename(f)
        if b not in M:
            a,_=librosa.load(f,sr=16000); a=a/max(1e-6,np.abs(a).max())*.8; s=librosa.effects.trim(a,top_db=38)[0]
            with torch.no_grad(): u=float(U(torch.tensor(a)[None],16000))
            t=' '.join(x.text for x in W.transcribe(a,language='es',beam_size=3)[0]); p=librosa.pyin(s,fmin=60,fmax=800,sr=16000,frame_length=1024)[0]; p=p[~np.isnan(p)]
            M[b]=dict(nat=round(u,2),oye=t.strip(),dur=round(len(s)/16000,2),hz=round(float(np.median(p)) if len(p) else 0),var=round(float(np.std(12*np.log2(p/np.median(p)))) if len(p)>5 else 0,1))
        m=M[b]; e=difflib.SequenceMatcher(a=nz(g['t']),b=nz(m['oye'])).ratio(); r=len(g['t'])/m['dur']      # letras por segundo
        c.append((round(m['nat']+3*e+.12*min(m['var'],6)-.12*max(0,9-r)-.12*max(0,r-19),2),b,round(e,2),m))
    if not c: continue
    c.sort(key=lambda x:-x[0]); E[g['id']]=g.get('toma') or c[0][1]
    print(f"{g['id']} «{g['t']}»"); [print(f"   {'>' if x[1]==E[g['id']] else ' '} {x[0]:5.2f} {x[1]:24s} nat {x[3]['nat']} texto {x[2]} {x[3]['dur']}s {x[3]['hz']}Hz var {x[3]['var']} | {x[3]['oye'] if x[2]<1 else ''}") for x in c]
json.dump(M,open(C,'w'),ensure_ascii=False,indent=0); json.dump(E,open(f'{D}/eleccion.json','w'),indent=0)
