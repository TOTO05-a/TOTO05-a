import sys,json,soundfile as sf
from faster_whisper import WhisperModel
v=sys.argv[1]; m=WhisperModel('ws',device='cpu',compute_type='int8',cpu_threads=2)
s,_=m.transcribe(sf.read(f'n16_{v}.wav',dtype='float32')[0],language='es',word_timestamps=True,beam_size=3,condition_on_previous_text=False)
W=[];txt=''
for x in s:
    txt+=x.text
    W+=[(w.word.strip(),round(w.start,2),round(w.end,2),round(w.probability,2)) for w in x.words]
json.dump(W,open(f'asr_{v}.json','w'),ensure_ascii=False); print(v,'confianza',round(sum(w[3] for w in W)/len(W),3),'| dudosas',[w for w in W if w[3]<.55]); print(txt)
