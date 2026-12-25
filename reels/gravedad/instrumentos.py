"""Instrumentos y ritmos de la serie "En este pueblo". Los usa el musica.py de cada episodio: salida.wav tiempos.json marcas.json"""
import sys,os,json; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','comun'))
from sonidos import *
import sonidos as so
from scipy.signal import resample_poly
X=json.load(open(sys.argv[3])); P=X['planos']; G=os.path.join(os.path.dirname(os.path.abspath(__file__)),'voces'); I=lambda i:F[i]['ini']; Z=lambda i:F[i]['fin']
def bucle(a,b,neg,fn):
    k=0
    while a+k*neg<b-.02: fn(k,a+k*neg); k+=1
def env(s,p): t=np.linspace(0,1,len(s)); return s*np.interp(t,[x for x,_ in p],[y for _,y in p])
# --- instrumentos nuevos
def acord(m,d,v=1):
    t=tt(d); s=0
    for dt,g in((-.06,1),(.06,1),(12.02,.5)): p=nt(m+dt)*t*(1+.0015*np.sin(2*np.pi*5.5*t)); s=s+g*((2*(p%1)-1)*.5+.5*np.sign(np.sin(2*np.pi*p)))
    return fade(filt(s,'lowpass',3000)*(.85+.15*np.sin(2*np.pi*5.5*t)),.018,.05)*.115*v
def guira(v=1,larga=False): d=.17 if larga else .055; t=tt(d); return fade(filt(rng.standard_normal(len(t)),'bandpass',[4200,11000])*(1+.6*np.sign(np.sin(2*np.pi*95*t))),.012 if larga else .002,.04)*.13*v
def conga(f=210,v=1): t=tt(.22); return (np.sin(2*np.pi*np.cumsum(f*(1+.35*np.exp(-t*60)))/R)*np.exp(-t*19)+.2*filt(rng.standard_normal(len(t)),'bandpass',[800,3000])*np.exp(-t*90))*.42*v
def cencerro(v=1): t=tt(.16); return filt(np.sign(np.sin(2*np.pi*562*t))+np.sign(np.sin(2*np.pi*845*t)),'bandpass',[500,3200])*np.exp(-t*24)*.13*v
def trompeta(ms,d,v=1): return metales(ms,max(d,.17),v)
def paloma(v=1):
    o=[]
    for f,d in((390,.13),(470,.2),(430,.26)): t=tt(d); o.append(fade(np.sin(2*np.pi*np.cumsum(f+28*np.sin(2*np.pi*26*t))/R+.6*np.sin(2*np.pi*f*t))*np.sin(np.pi*t/d),.02,.04)); o.append(np.zeros(int(.035*R)))
    return np.concatenate(o)*.3*v
def ladra(v=1): t=tt(.13); f=620*np.exp(-t*5)+240; p=2*np.pi*np.cumsum(f)/R; return fade(np.tanh(3*(np.sin(p)+.5*np.sin(2*p)+.3*filt(rng.standard_normal(len(t)),'bandpass',[700,3500])))*np.exp(-t*12),.006,.03)*.3*v
def caja_r(v=1): t=tt(1.1); a=sum(np.sin(2*np.pi*f*t)*np.exp(-t*q) for f,q in((2093,5),(2637,4.4),(3136,4),(5274,7)))*.12; c=np.zeros(len(t)); k=madera(1500,.9); c[:len(k)]+=k; n=filt(rng.standard_normal(int(.09*R)),'highpass',3000)*.25; c[int(.06*R):int(.06*R)+len(n)]+=n; o=np.zeros(len(t)+int(.13*R)); o[:len(c)]+=c; o[int(.13*R):]+=a; return o*v
def crunch(v=1): o=np.zeros(int(.3*R)); [o.__setitem__(slice(i,i+len(q)),o[i:i+len(q)]+q) for i,q in((int(x*R),filt(rng.standard_normal(int(.03*R)),'bandpass',[1500,8000])*np.exp(-np.arange(int(.03*R))/R*120)*(.5+rng.random())) for x in np.sort(rng.random(9)*.2))]; return o*.6*v
def tris(v=1): t=tt(.35); return (filt(rng.standard_normal(len(t)),'highpass',2500)*np.exp(-t*70)*1.3+np.sin(2*np.pi*np.cumsum(900*np.exp(-t*6)+200)/R)*np.exp(-t*11)*.7)*.8*v
def aspira(d,v=1): t=tt(d); f=118+4*np.sin(2*np.pi*.7*t); p=np.cumsum(f)/R; return (filt(rng.standard_normal(len(t)),'bandpass',[250,2600])*.5+.3*np.tanh(2.2*np.sin(2*np.pi*p))+.16*np.sin(2*np.pi*p*4.02)+.1*np.sin(2*np.pi*p*9.01))*.42*v
def grillo(v=1): t=tt(.42); return np.sin(2*np.pi*4300*t)*np.clip(np.sin(2*np.pi*31*t),0,1)*np.clip(np.sin(2*np.pi*t/.21),0,1)**.5*.1*v
def grito(nombre,r0,r1,d,v=1):
    a,sr=sf.read(f'{G}/grito_{nombre}.wav'); a=resample_poly(a,R,sr); a=a[np.where(np.abs(a)>.02)[0][0]:]; k=int(d*R); i=np.cumsum(np.linspace(r0,r1,k)); n=int(.12*R)
    if i[-1]>len(a)-2: a=np.concatenate([a[:-n],a[-n:]*np.linspace(1,0,n)+a[::-1][:n]*np.linspace(0,1,n),a[::-1][n:]])     # solo si no alcanza: sigue de regreso, con la unión fundida
    i=i[i<len(a)-2]; s=np.interp(i,np.arange(len(a)),a); return fade(s/np.max(np.abs(s))*.55*v,.03,.12)
def tarola(t0,t1): bucle(t0,t1,.055,lambda k,t: put('drm',t,snare(.18+.5*(t-t0)/(t1-t0)),.7))
def disco(d=.5,v=1): t=tt(d); f=900*np.abs(np.sin(2*np.pi*3.3*t+.4)); return fade(filt(rng.standard_normal(len(t)),'bandpass',[700,6000])*.4*np.abs(np.sin(2*np.pi*3.3*t))+.3*np.sin(2*np.pi*np.cumsum(f)/R),.01,.05)*.6*v
def golpeB(ms,t,v=1): put('mus',t,trompeta(ms,1.1,1.1*v),1,0,.4); put('drm',t,kick(1)); put('drm',t,boom(1.6,44,.55*v))

B=60/124
# acordes de la comedia en Do: grado -> (bajo, acorde)
AC={'C':(36,[60,64,67]),'Am':(33,[60,64,69]),'F':(29,[60,65,69]),'G':(31,[59,62,67]),'E':(28,[59,64,68]),'Dm':(38,[62,65,69]),'A7':(33,[61,64,67])}
MEL=[(0,76),(.5,79),(1,76),(1.5,72),(2,74),(2.5,76),(3,74),(4,72),(4.5,76),(5,79),(5.5,81),(6,79),(7,76),(8,77),(8.5,81),(9,77),(9.5,74),(10,76),(10.5,77),(11,76),(12,74),(12.5,71),(13,74),(13.5,77),(14,76),(14.5,74),(15,72)]
def comedia(a,b,pr=('C','Am','F','G'),mel=True,v=1,inst='p',des=0):
    def c(k,t):
        ba,ch=AC[pr[(k//4)%len(pr)]]; q=k%4
        if q in(0,2): put('mus',t,tuba(ba+(7 if q==2 else 0)+12,.36,.95*v),1,-.1)
        else:
            for m in ch: put('mus',t,pluck(m,.3,.6*v),.9,.25,.1)
            put('drm',t,escobilla(.5*v),.8,.15)
        put('drm',t+B/2,hat(.5*v,.03),.9,.3)
        if q==0: put('drm',t,kick(.5*v))
    bucle(a,b,B,c)
    if mel:
        L=16*B; r=0
        while a+r*L<b:
            for x,m in MEL:
                t=a+r*L+x*B
                if t<b-.05: put('mus',t,(pluck(m,.45,.95*v) if inst=='p' else silbido(m+des,B*.62,.85*v)),1,.1 if inst=='p' else -.05,.18)
            r+=1
# cumbia en La menor, 104 BPM
Q=60/104
CU=['Am','G','F','E']; LEAD=[(0,76,.5),(.5,76,.25),(.75,77,.25),(1,76,.5),(1.5,72,.5),(2,69,.75),(3,72,.5),(3.5,74,.5),(4,74,.5),(4.5,74,.25),(4.75,76,.25),(5,74,.5),(5.5,71,.5),(6,67,.75),(7,71,.5),(7.5,72,.5),(8,72,.5),(8.5,72,.25),(8.75,74,.25),(9,72,.5),(9.5,69,.5),(10,65,.75),(11,69,.5),(11.5,72,.5),(12,71,.5),(12.5,74,.5),(13,77,.5),(13.5,74,.5),(14,71,.5),(14.5,68,.5),(15,71,.75)]
def cumbia(a,b,v=1,pr=CU,lead=LEAD,tr=0,gana=None):
    g=(lambda t:v) if gana is None else gana
    def c(k,t):
        ba,ch=AC[pr[(k//4)%4]]; q=k%4; w=g(t); so.K.append(round(t,3)) if hasattr(so,'K') else 0
        put('drm',t,kick(.95*w)); put('mus',t,bass(ba+12+tr,.42)*w,1.0) if q in(0,2) else None; put('mus',t,bass(ba+19+tr,.2)*w,.9) if q in(1,3) else None; put('mus',t+Q/2,bass(ba+(19 if q%2 else 24)+tr,.2)*w,.8) if q in(1,3) else None
        put('drm',t,guira(1.0*w,True),1,.35); put('drm',t+Q*.5,guira(.8*w),1,.35); put('drm',t+Q*.75,guira(.9*w),1,.35)
        put('drm',t+Q*.5,conga(300,.8*w),1,-.35); put('drm',t+Q*.75,conga(215,.7*w),1,-.35); put('drm',t,cencerro(.7*w),1,.1) if q%2==0 else None
        for m in ch: put('mus',t+Q/2,acord(m+tr,Q*.3,.5*w),1,.3,.05)
    bucle(a,b,Q,c)
    L=16*Q; r=0
    while a+r*L<b:
        for x,m,d in lead:
            t=a+r*L+x*Q
            if t<b-.05: put('mus',t,acord(m+tr,d*Q*.92,1.5*g(t)),1,-.15,.12)
        r+=1
