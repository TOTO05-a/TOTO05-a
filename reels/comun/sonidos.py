"""Sonidos sintetizados desde cero, compartidos por los episodios. Los usa musica.py salida.wav tiempos.json"""
import json,sys,os,numpy as np,soundfile as sf
from scipy.signal import fftconvolve,butter,sosfilt
R=48000; TJ=sys.argv[2]; D=json.load(open(TJ)); F={f['id']:f for f in D['frases']}; T=D['total']; n=int(T*R)+R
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
def pluck(m,d=.5,v=1): # pizzicato
    t=tt(d); f=nt(m); s=sum(np.sin(2*np.pi*f*k*t+k*.7)*np.exp(-t*(6+2.6*k))/k**1.15 for k in range(1,9)); return fade(s+.12*filt(rng.standard_normal(len(t)),'bandpass',[900,3200])*np.exp(-t*90),.001,.04)*.34*v
def tuba(m,d=.4,v=1): t=tt(d); f=nt(m); s=sum(np.sin(2*np.pi*f*k*t)*a for k,a in((1,1),(2,.55),(3,.3),(4,.14))); return fade(np.tanh(1.3*s)*np.exp(-t*2.6),.014,.07)*.42*v
def silbido(m,d=.4,v=1): t=tt(d); f=nt(m); p=2*np.pi*(f*t+f*.006/(2*np.pi*5.6)*(1-np.cos(2*np.pi*5.6*t))*np.clip(t*6,0,1)); return fade((np.sin(p)+.12*np.sin(2*p)+.03*filt(rng.standard_normal(len(t)),'bandpass',[1200,5000]))*.2*v,.025,.07)
def resbala(d,f0,f1,v=1): t=tt(d); k=t/d; f=f0*(f1/f0)**k; p=2*np.pi*np.cumsum(f)/R; return fade(np.sin(p+.5*np.sin(2*np.pi*7*t))*.24*v,.02,.06)
def escobilla(v=1): t=tt(.2); return filt(rng.standard_normal(len(t)),'bandpass',[1800,8200])*np.exp(-t*17)*.42*v
def madera(f=900,v=1): t=tt(.09); return np.sin(2*np.pi*f*t)*np.exp(-t*62)*.5*v
def golpe(v=1): t=tt(.5); return (np.tanh(3*np.sin(2*np.pi*(62*t+3.2*(1-np.exp(-t*40))))*np.exp(-t*13))*.9+filt(rng.standard_normal(len(t)),'bandpass',[300,3400])*np.exp(-t*42)*1.1)*v
def poof(v=1): t=tt(.6); return fade(filt(rng.standard_normal(len(t)),'bandpass',[220,2600])*np.exp(-t*8)*(1-np.exp(-t*90)),.002,.05)*.95*v
def tecla(v=1): t=tt(.05); return (filt(rng.standard_normal(len(t)),'bandpass',[1500,6500])*np.exp(-t*130)+.5*np.sin(2*np.pi*420*t)*np.exp(-t*110))*.55*v
def corcho(v=1): t=tt(.16); return np.sin(2*np.pi*np.cumsum(260+900*(1-np.exp(-t*28)))/R)*np.exp(-t*24)*.85*v
def metal(v=1): t=tt(.7); return sum(np.sin(2*np.pi*f*t)*np.exp(-t*a) for f,a in((523,9),(1187,12),(1911,15),(2740,19)))*.17*v
def aleteo(d,v=1): t=tt(d); return fade(filt(rng.standard_normal(len(t)),'bandpass',[500,3000])*np.clip(np.sin(2*np.pi*11*t+1.4*np.sin(t*5)),0,1)**2*(1-t/d),.02,.1)*.34*v
def metales(ms,d,v=1): # fanfarria
    t=tt(d); s=0
    for m in ms: f=nt(m); s=s+sum(np.sin(2*np.pi*f*k*t+.3*k)*np.exp(-((k-3)/4)**2)/k**.6 for k in range(1,11))
    return fade(np.tanh(filt(s/len(ms),'lowpass',3600)*.9)*np.exp(-t*.9),.03,.12)*.34*v
K=[]
def cierra():
    ir=rng.standard_normal((int(2.3*R),2))*np.exp(-np.arange(int(2.3*R))/R*2.9)[:,None]; ir=np.stack([filt(ir[:,k],'bandpass',[220,5200]) for k in(0,1)],1); ir/=np.sqrt((ir**2).sum(0))
    wet=np.stack([fftconvolve(M['rev'][:,k],ir[:,k])[:n] for k in(0,1)],1)
    mix=M['mus']*.8+M['drm']*.62+M['fx']*.72+wet*.5; mix=np.tanh(mix*.8)[:int(T*R)]; mix[-int(.12*R):]*=np.linspace(1,0,int(.12*R))[:,None]
    sf.write(sys.argv[1],mix.astype(np.float32),R); D['kicks']=sorted(set(K)); json.dump(D,open(TJ,'w'),ensure_ascii=False)
    print('duración',T,'| golpes',len(K),'| pico',round(float(np.abs(mix).max()),2),'rms',round(float(np.sqrt((mix**2).mean())),3))
