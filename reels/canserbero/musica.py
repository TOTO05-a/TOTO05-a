"""Música y efectos originales, sintetizados. Uso: musica.py salida.wav (lee tiempos.json y le agrega los golpes de bombo)"""
import json,sys,os,numpy as np,soundfile as sf
from scipy.signal import fftconvolve,butter,sosfilt
R=48000; here=os.path.dirname(os.path.abspath(__file__)); D=json.load(open(here+'/tiempos.json')); F={f['id']:f for f in D['frases']}; T=D['total']; n=int(T*R)+R
wt=lambda i,w:next((p['ini'] for p in D['palabras'] if p['id']==i and p['n'].startswith(w)),F[i]['ini'])
rng=np.random.default_rng(7); M={k:np.zeros((n,2)) for k in('mus','drm','fx','rev')}
def put(b,t,s,g=1,pan=0,rv=0):
    i=int(t*R)
    if i<0 or i>=n: return
    s=s[:n-i]; st=np.stack([s*np.sqrt((1-pan)/2),s*np.sqrt((1+pan)/2)],1)*1.414*g; M[b][i:i+len(s)]+=st
    if rv: M['rev'][i:i+len(s)]+=st*rv
def filt(s,kind,f,o=2): return sosfilt(butter(o,f,kind,fs=R,output='sos'),s)
tt=lambda d:np.arange(int(d*R))/R
nt=lambda m:440*2**((m-69)/12)
def fade(s,a=.004,b=.02):
    a,b=max(1,int(a*R)),max(1,int(b*R)); s=s.copy(); s[:a]*=np.linspace(0,1,a); s[-b:]*=np.linspace(1,0,b); return s
def piano(m,d=2.6,v=1):
    t=tt(d); f=nt(m); s=sum(np.sin(2*np.pi*f*k*np.sqrt(1+.0004*k*k)*t+k)*np.exp(-t*(1.1+.75*k))*(.85**k)/k for k in range(1,9)); s+=.05*filt(rng.standard_normal(len(t)),'lowpass',2600)*np.exp(-t*70)
    return fade(filt(s*v*(1+.0*t),'lowpass',1500+2600*v),.002,.1)*.34
def pad(ms,d,a=.6,cut=900):
    t=tt(d); s=0
    for m in ms:
        for dt in(-.09,.0,.08): p=nt(m+dt)*t+rng.random(); s=s+(2*(p%1)-1)
    return fade(filt(s/len(ms)/3,'lowpass',cut),min(a,d/2),min(a*1.4,d/2))*.5
def bass(m,d): t=tt(d); return fade(np.tanh(1.8*np.sin(2*np.pi*nt(m)*t))*np.exp(-t*1.1),.006,.05)*.55
def kick(v=1): t=tt(.36); return np.tanh(2.1*np.sin(2*np.pi*(46*t+(128/34)*(1-np.exp(-t*34))))*np.exp(-t*9))*v*.85+.12*filt(rng.standard_normal(len(t)),'highpass',2500)*np.exp(-t*260)
def snare(v=1): t=tt(.26); return (filt(rng.standard_normal(len(t)),'bandpass',[900,7200])*np.exp(-t*19)*.75+np.sin(2*np.pi*188*t)*np.exp(-t*30)*.6)*v*.62
def hat(v=1,d=.05): t=tt(d+.03); return filt(rng.standard_normal(len(t)),'highpass',7500)*np.exp(-t/d*3)*.2*v
def boom(d=2.6,f=38,v=1): t=tt(d); return (np.tanh(2.4*np.sin(2*np.pi*(f*t+(95/9)*(1-np.exp(-t*9))/1.0))*np.exp(-t*2.1))*.85+filt(rng.standard_normal(len(t)),'lowpass',900)*np.exp(-t*7)*.8)*v
def heart(v=1): t=tt(.3); k=np.sin(2*np.pi*(44*t+1.6*(1-np.exp(-t*30))))*np.exp(-t*17); o=np.zeros(int(.62*R)); o[:len(k)]+=k; i=int(.23*R); o[i:i+len(k)]+=k*.65; return o*v*.95
def whoosh(d=.5,up=True,v=1):
    t=tt(d); x=rng.standard_normal(len(t)); k=t/d; e=(k**2.4 if up else (1-k)**1.8); lo=filt(x,'bandpass',[300,1300]); hi=filt(x,'bandpass',[1600,6500]); w=k if up else 1-k; return fade(((1-w)*lo+w*hi)*e,.01,.02)*.5*v
def tick(v=1): t=tt(.05); return (np.sin(2*np.pi*2300*t)*np.exp(-t*120)+.4*np.sin(2*np.pi*3600*t)*np.exp(-t*170))*.34*v
def growl(d,v=1): t=tt(d); s=filt(rng.standard_normal(len(t)),'bandpass',[60,520])*(.55+.45*np.sign(np.sin(2*np.pi*(27+5*np.sin(t*4))*t)))+.6*np.tanh(3*np.sin(2*np.pi*(52+6*np.sin(t*5))*t)); return fade(filt(s,'lowpass',780),.12,.35)*.55*v
def bell(m,v=1): t=tt(1.5); f=nt(m); return (np.sin(2*np.pi*f*t)*np.exp(-t*3.2)+.45*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*6)+.2*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*11))*.2*v
def scratch(d): t=tt(d); g=np.clip(np.sin(2*np.pi*6.3*t+1.5*np.sin(t*9)),0,1); return filt(rng.standard_normal(len(t)),'bandpass',[2600,7800])*g*.13
def crowd(d,v=1): t=tt(d); s=filt(rng.standard_normal(len(t)),'bandpass',[420,2600]); s*=.7+.3*filt(rng.standard_normal(len(t)),'lowpass',5)*30; return fade(np.clip(s,-3,3),.5,.7)*.13*v
B=60/84; CH=[(45,[57,60,64,67]),(41,[57,60,65,69]),(48,[55,60,64,67]),(43,[55,59,62,67])]; K=[]
def loop(t0,t1,full=True,lead=False):
    b=0
    while t0+b*B<t1-.12:
        t=t0+b*B; r,ch=CH[(b//4)%4]; q=b%4
        kv=[1,0,.9,0][q]
        if kv: put('drm',t,kick(kv)); K.append(round(t,3))
        if q==2 and t+B*.5<t1: put('drm',t+B*.56,kick(.7))
        if q in(1,3): put('drm',t,snare(),rv=.12)
        for h in(0,.56): 
            if t+h*B<t1: put('drm',t+h*B,hat(.9 if h==0 else .55),pan=.25)
        if q in(0,2) and full: put('mus',t,bass(r-(0 if r<44 else 12),B*1.8 if q==0 else B*1.4),.8)
        seqs=[[0,2],[1],[3,1],[2]][q]
        for j,x in enumerate(seqs): put('mus',t+j*B/2,piano(ch[x]+(12 if lead and x==3 else 0),1.7,.75),.95,pan=-.18,rv=.3)
        if q==0:
            for x in ch[:3]: put('mus',t,piano(x-12,2.6,.5),.55,pan=-.1,rv=.2)
            put('mus',t,pad([x for x in ch[:3]],min(B*4,max(.3,t1-t)),.3,700 if not lead else 1200),.3,rv=.25)
        if lead: put('mus',t+[0,B/2,0,B/2][q],bell([76,79,81,79,77,76,72,74][(b)%8],.8),.8,pan=.3,rv=.5)
        b+=1
f=lambda i:F[i]['ini']-.1
# intro
put('mus',0,pad([33,40,45],f('p1a')+.4,.5,420),.95,rv=.3); put('fx',0,boom(1.8,40,.7)); put('fx',.5,whoosh(.35,True,.5))
for k in np.arange(.15,f('p1a')-.3,1.12): put('fx',k,heart(.95))
for k,m in((.0,76),(1.45,75),(f('nombre'),72),(f('nombre')+1.4,71)): put('mus',k,piano(m,3,.6),.8,pan=.3,rv=.8)
t=tt(f('p1a')-f('nombre')); put('fx',f('nombre'),fade(np.sign(np.sin(2*np.pi*100*t))*.012+np.sin(2*np.pi*200*t)*.012,.02,.05)); put('fx',f('nombre')+.25,scratch(1.1),.5)
for i in range(6): put('fx',wt('nombre','seis')+i*.075,tick(.55),pan=-.5+i*.2)
# pista 1
a,b=f('p1a'),f('p2a'); put('fx',a-.32,whoosh(.4,True,.9)); q=0
while a+q*B/2<b-.1:
    r,ch=CH[(q//8)%4+(1 if (q//8)%4==0 else 0)] if False else CH[[1,2,3,2][(q//8)%4]]; put('mus',a+q*B/2,piano(ch[[0,1,2,3,2,1,3,2][q%8]]+12,1.6,.6),.8,pan=.15,rv=.4)
    if q%8==0: put('mus',a+q*B/2,pad(ch[:3],min(B*4,b-a-q*B/2),.4,1000),.42,rv=.2); put('mus',a+q*B/2,bass(r,B*3),.55)
    q+=1
put('fx',wt('p1a','mil'),boom(.8,60,.45)); [put('fx',f('p1b')+.1+i*.16,bell(m,.9),pan=.4,rv=.4) for i,m in enumerate((88,91,88,84,88,91))]; put('fx',wt('p1b','mama')+.1,scratch(.5),.7)
# pista 2
a,m_,b=f('p2a'),wt('p2a','muere'),f('p2b'); put('mus',a,pad([45,52,57,60],b-a+.5,.3,600),.8,rv=.4); [put('mus',a+i*.52,piano(m,3,.55),.85,rv=.7) for i,m in enumerate((72,71,69,64))]
put('fx',m_,boom(2.2,36,.55)); [put('fx',m_+.05+i*.085,bell(96-[0,3,5,8,12,15,17,20,24,27][i],.35),pan=(-1)**i*.6,rv=.9) for i in range(10)]
a,q_,b=f('p2b'),wt('p2b','quitan'),f('p3a'); put('mus',a,pad([41,48,53,57],b-a+.4,.4,620),.9,rv=.4); [put('mus',a+i*.6,piano(m,3,.5),.85,rv=.7) for i,m in enumerate((69,72,65))]; put('fx',q_-.4,whoosh(.4,True,.6)); put('fx',q_,boom(2.6,33,.95),rv=.3); put('fx',q_+.62,kick(.3))
# pista 3-5
a,e=f('p3a'),wt('p3a','escribes')-.05; put('mus',a,pad([33,45],e-a+.1,.2,380),.9); put('fx',a+.1,heart(.8)); put('fx',e-.45,whoosh(.45,True,1)); put('fx',e,boom(1.4,42,.6)); put('fx',e,scratch(f('p3b')-e+.2),1.2)
p6=f('p6a'); loop(e,p6-.05); put('mus',e,filt(rng.standard_normal(int((p6-e)*R)),'highpass',2500)*(rng.random(int((p6-e)*R))>.9993)*.9,.5)
for i in('p4','p5'): put('fx',f(i)-.25,whoosh(.3,True,.6))
put('fx',wt('p4','nunca'),boom(.9,55,.7)); put('fx',wt('p5','vida'),boom(1.2,50,.5)); [put('fx',wt('p5','vida'),bell(m,.8),rv=.7) for m in(72,76,79,84)]; put('fx',wt('p5','muerte'),boom(2.4,31,1),rv=.3)
# pista 6
a,b,q=p6,f('p6b'),f('q'); x1,x3=wt('p6a','perro'),wt('p6a','tres'); put('mus',a,pad([28,33,34],q-a+.3,.5,330),1.25,rv=.3); put('fx',x1,boom(1.6,40,.6)); put('fx',x1+.1,growl(1.5,.5)); put('fx',x3,boom(1.2,38,.75)); put('fx',x3+.2,boom(1.2,36,.75)); put('fx',x3+.32,growl(1.6,1),rv=.4)
t=tt(1.5); put('fx',x3+.32,filt(rng.standard_normal(len(t)),'lowpass',2600)*np.exp(-t*3.4)*(.6+.4*np.sin(t*37))*.8,rv=.4)
for k in np.arange(b,q-.1,B/2): put('drm',k,boom(.7,52,.42)); K.append(round(float(k),3))
put('mus',b,pad([45,48,52,57],q-b+.2,.25,1100),.8,rv=.6); put('fx',b+.9,growl(1.1,.6))
# cuenta regresiva
a,r=q,f('rev'); fin=F['q']['fin']+.15; put('mus',a,pad([33,39],r-a,.3,420),1,rv=.2)
for k in np.arange(fin,r-.02,(r-fin)/12): put('fx',k,tick(1 if abs(((k-fin)/((r-fin)/12))%4)<.01 else .5),pan=.2)
k=a+.2; g=.95
while k<r-.3: put('fx',k,heart(1)); k+=g; g=max(.48,g*.86)
t=tt(1.6); put('fx',r-1.6,fade(np.sin(2*np.pi*(180*t+190*t**2))*(t/1.6)**2*.16+filt(rng.standard_normal(len(t)),'highpass',2500)*(t/1.6)**3*.3,.05,.01),rv=.2)
# revelación y final
c_=wt('rev','canserbero')-.03; put('fx',r,boom(1.8,44,.8),rv=.4); [put('mus',r,piano(m,2.6,.9),1,rv=.6) for m in(45,57,60,64,69)]; put('mus',r,pad([45,52,57,60],c_-r,.05,1400),.7,rv=.3); put('fx',c_-.35,whoosh(.35,True,1)); put('fx',c_,boom(3,30,1.15),rv=.5)
f1,f2,ap,vz=f('f1'),f('f2'),wt('f3','apago'),wt('f3','voz'); loop(c_,f1,True,True)
put('mus',f1,pad([41,48,53,57],f2-f1+.2,.2,800),.85,rv=.4); [put('mus',f1+i*.55,piano(m,3,.65),.9,rv=.7) for i,m in enumerate((69,72,76,72,65))]; put('fx',f2-.4,whoosh(.4,True,.8))
nb=np.ceil((f2-c_)/B); s2=c_+nb*B; put('fx',f2,crowd(ap-f2,1),rv=.2); loop(s2,ap-.02,True,True); put('fx',wt('f2','numero'),boom(1.8,40,.8))
put('fx',ap,boom(1.4,34,.6)); put('fx',ap+.3,heart(.7)); put('fx',vz-.3,whoosh(.3,True,.9)); put('fx',vz,boom(2,38,.9)); loop(vz,T-.45,True,True); put('fx',vz,crowd(min(3,T-vz-.4),.8),rv=.2); put('fx',T-.5,whoosh(.45,False,.8))
ir=rng.standard_normal((int(2.3*R),2))*np.exp(-np.arange(int(2.3*R))/R*2.9)[:,None]; ir=np.stack([filt(ir[:,k],'bandpass',[220,5200]) for k in(0,1)],1); ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([fftconvolve(M['rev'][:,k],ir[:,k])[:n] for k in(0,1)],1)
mix=M['mus']*.8+M['drm']*.62+M['fx']*.72+wet*.5; mix=np.tanh(mix*.8)[:int(T*R)]; mix[-int(.12*R):]*=np.linspace(1,0,int(.12*R))[:,None]
sf.write(sys.argv[1],mix.astype(np.float32),R); D['kicks']=sorted(set(K)); json.dump(D,open(here+'/tiempos.json','w'),ensure_ascii=False)
print('duración',T,'| golpes',len(K),'| pico',round(float(np.abs(mix).max()),2),'rms',round(float(np.sqrt((mix**2).mean())),3))
