"""zonos.py carpeta "texto" voz[:semilla] ... : muestras con ZONOS3-Mini; la voz '-' deja que el modelo invente una"""
import sys,time,torch,os
from huggingface_hub import hf_hub_download
from safetensors.torch import load_file
from transformers import AutoProcessor,Zonos3MiniForConditionalGeneration
torch.set_num_threads(4); I="Zyphra/ZONOS3-Mini"; t=time.time(); D,T=sys.argv[1:3]
p=AutoProcessor.from_pretrained(I); m=Zonos3MiniForConditionalGeneration.from_pretrained(I,dtype=torch.float32).eval(); print('carga',round(time.time()-t),flush=True)
for a in sys.argv[3:]:
    n,s=(a.split(':')+['1'])[:2]; t=time.time(); c=[{"type":"text","text":T}]; k={"language":"es",**({"condition_values":{"speaking_rate":float(os.environ["RITMO"])}} if os.environ.get("RITMO") else {})}
    if n!='-': k["speaker_audio_codes"]=[load_file(hf_hub_download(I,f"voices/{n}.safetensors"))["codes"]]; c=[{"type":"audio"}]+c
    try:
        x=p.apply_chat_template([{"role":"user","content":c}],tokenize=True,return_dict=True,processor_kwargs=k); torch.manual_seed(int(s))
        with torch.inference_mode(): o=m.generate(**x,return_dict_in_generate=True)
        f=f"{D}/zon_{'libre' if n=='-' else n}_{s}.wav"; p.save_audio(p.decode(o.audio_sequences,o.sequences),f); print(f,round(time.time()-t,1),'s',flush=True)
    except Exception as e: print(n,type(e).__name__,str(e)[:300],flush=True)
