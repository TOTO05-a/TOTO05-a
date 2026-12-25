"""musica.py salida.wav tiempos.json marcas.json carpeta_de_gritos : música y efectos originales, todo sintetizado aquí."""
import sys,os,json; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','comun'))
from sonidos import *
import sonidos as so
X=json.load(open(sys.argv[3])); P=X['planos']; G=sys.argv[4]; I=lambda i:F[i]['ini']; Z=lambda i:F[i]['fin']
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
    a,_=sf.read(f'{G}/grav_grito_{nombre}.wav'); a=a[np.where(np.abs(a)>.02)[0][0]:]; k=int(d*R); i=np.cumsum(np.linspace(r0,r1,k)); n=int(.12*R)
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
# 1 gancho
adi=P['recibo']-1.0
from_adios=wt('h2','adios')
comedia(0,from_adios-.06,('C','F'),True,.95)
put('fx',0,corcho(.8),1,0,.2); put('fx',.42,corcho(.5)); bucle(.3,from_adios,.62,lambda k,t:put('fx',t,resbala(.12,300+60*(k%2),380,.3),.5,.3)); put('fx',1.0,whoosh(.4,False,.5),.7,.3); put('fx',1.75,madera(380,.6),.8,.2)
put('fx',from_adios+.08,resbala(1.0,320,1900,1.0),1,.1,.4); put('fx',from_adios+.08,whoosh(.6,True,.9),1); put('fx',from_adios+.12,grito('chepe',1.05,1.45,1.0,1.15)*np.linspace(1,.12,int(1.0*R)),1,.1,.5); put('fx',P['recibo']-.22,bell(96,1.1),1,.2,.6); put('fx',.6,ladra(.5),.6,.4); put('fx',2.5,ladra(.5),.6,.4); put('fx',2.72,ladra(.5),.6,.4)
# 2-4 planes
t0=P['recibo']; put('fx',t0,whoosh(.32,True,.7)); put('fx',t0+.3,aleteo(.35,1.2)); put('fx',t0+.34,golpe(.35)); put('fx',t0+1.1,golpe(.9),1,0,.15); put('fx',t0+1.1,madera(240,.9))
hoyo=X['hoyo']; comedia(t0+.02,P['premium']-.02,('C','Am','F','G'),True,1,'s')
for i,w in(('r2','plan'),('r3','pago'),('r4','premium'),('b1','beto'),('b1','abuela')): put('fx',wt(i,w)-.05,corcho(.75),1,0,.1)
bucle(P['basico'],P['minimo'],np.pi/7.6,lambda k,t:put('fx',t,madera(210 if k%2 else 185,.32),.8)); bucle(P['minimo'],P['premium'],2*np.pi/4.4,lambda k,t:put('fx',t+.1,whoosh(.45,k%2==0,.42),.8,.1))
# 5 premium: cada paso es un golpe
for k,t in enumerate(X['pasos']): put('fx',t,golpe(1.0),1,0,.15); put('fx',t,boom(.8,42,.6)); put('fx',t+.04,metal(.35),.6,.3); put('mus',t+.02,tuba(36+[0,0,3,3,5,7][k],.45,1.3),1); put('mus',t+.02,trompeta([[60,64,67],[60,64,67],[63,67,70],[63,67,70],[65,69,72],[67,71,74]][k],.4,.7),1,0,.2)
put('mus',X['pasos'][5]+.06,trompeta([60,67,72,76],.55,.95),1,0,.2); put('fx',wt('r4','premium'),caja_r(.8),1,.2,.2)
put('fx',hoyo-.12,tris(.8)); put('fx',hoyo-.1,golpe(1.2),1,0,.2); put('fx',hoyo-.05,poof(1)); [put('fx',hoyo+.02+i*.05,madera(300-i*22,.6),1,(-1)**i*.3) for i in range(6)]; put('fx',hoyo+.34,resbala(.85,1300,180,1.0),1,0,.35)
# 6-7 Beto
comedia(P['beto'],P['papitas']-.02,('Am','F','G','C'),True,.9); put('fx',wt('b1','dio')+.2,aleteo(.2,1)); put('fx',wt('b1','dio')+.22,corcho(.5))
comedia(P['papitas'],P['reloj']-.25,('E','Am'),False,.75); bucle(P['papitas']+.15,P['reloj']-.1,1/2.1*1.0,lambda k,t:put('fx',t,crunch(.75),1,.1)); put('fx',wt('b2','papitas')+.18,crunch(1.5),1); put('fx',P['papitas']+.55,whoosh(.8,True,.45)); put('mus',P['papitas']+.02,trompeta([57,60,63],.5,.5),1,0,.2)
# 8 medianoche: caja de música
n0=P['reloj']; [put('fx',n0+.02+k*.5-.0,tick(.8),1) for k in range(1)]; dg=X['doce']; put('fx',dg,bell(84,1.6),1,0,.6); put('fx',dg,bell(72,1.2),1,0,.6); put('mus',n0,pad([57,60,64],P['techo']-n0,.3,700),.6)
for k,m in enumerate([76,72,69,72,75,72,69,66,68,71,74,77]): put('mus',dg+.42+k*.19,bell(m,.55),1,.2,.4)
put('fx',wt('c1','cortaron')-.1,bell(79,.9),1); put('fx',wt('c1','cortaron')+.02,bell(74,.9),1); te=X['techo']; put('fx',P['flota']+.5,resbala(te-P['flota']-.5,180,980,.75),1,0,.2)
put('fx',te,golpe(1.5),1,0,.35); put('fx',te,boom(1.2,50,.7)); put('fx',te+.05,corcho(.7)); put('fx',P['techo']+.42,madera(500,.4)); put('mus',P['techo']+.35,tuba(43,.25,.9)); put('mus',P['techo']+.58,tuba(42,.3,.9))
# 9 globo: vals silbado
g0=P['globo']; BV=.4; PV=[('C',),('G',),('Am',),('F',)]
def vals(k,t):
    ba,ch=AC[['C','G','Am','F'][(k//3)%4]]
    if k%3==0: put('mus',t,tuba(ba+12,.36,.95),1,-.1); put('drm',t,kick(.4))
    else: [put('mus',t,pluck(m,.28,.62),.9,.25,.1) for m in ch]; put('drm',t,escobilla(.35),.8,.2)
bucle(g0,P['llegan'],BV,vals)
for x,m,d in((0,79,2),(2,76,1),(3,74,2),(5,71,1),(6,72,1),(7,76,1),(8,79,1),(9,81,3),(12,79,2),(14,84,1),(15,83,2),(17,79,1)):
    if g0+x*BV<P['llegan']-.1: put('mus',g0+x*BV,silbido(m,d*BV*.92,1.0),1,-.1,.3)
bucle(g0,P['nina'],np.pi/7.2,lambda k,t:put('fx',t,madera(250,.22),.6)); bucle(g0+.4,P['nina'],.9,lambda k,t:put('fx',t,resbala(.2,520,600,.16),.5,.3))
# 10 alcaldía
l0=P['llegan']; ci=X['cierra']; bucle(l0,ci-.1,B/1.0,lambda k,t:(put('mus',t,pluck([57,64,60,64][k%4],.3,.8),1,.1,.15),put('drm',t+B/2,hat(.6,.03)),put('fx',t,tick(.7)))); put('fx',wt('o1','cinco')-.1,scratch(.3),1.6); put('fx',wt('o1','cinco')+.12,corcho(.6)); put('fx',wt('o1','cinco')+.12,bell(67,.8),1,0,.4)
[put('fx',ci+i*.016,metal(.6),.9,.1) for i in range(8)]; put('fx',ci+.13,golpe(1.5),1,0,.3); put('fx',ci+.13,metal(1.3)); put('mus',ci+.5,tuba(46,.24,1)); put('mus',ci+.76,tuba(45,.24,1)); 
# 11 paloma: duelo del oeste
p0=P['llegaPaloma']; co=X['picos'][2]; put('mus',p0,pad([38,45,50],co-p0,.3,420),1.5); [put('mus',p0+x,silbido(m,d,1.15),1,0,.6) for x,m,d in((.18,74,.1),(.3,79,.1),(.42,74,.1),(.54,79,.1),(.66,74,.55))]; [put('mus',X['llega']+.25+x,trompeta(m,d,.55),1,0,.6) for x,m,d in((0,[65],.22),(.24,[67],.22),(.48,[62],.7))]
put('fx',X['llega']-.75,aleteo(.8,1.7),1,-.3); put('fx',X['llega'],resbala(.14,240,170,.6)); put('fx',X['llega']+.3,paloma(1.1),1,.05,.2); put('fx',P['miradaPaloma'],boom(1.2,48,.6)); put('fx',P['miradaPaloma']+.24,paloma(1.0),1); put('fx',P['betoNo'],heart(1)); [put('mus',P['miradaPaloma']+k*.09,pluck(62+(k%2),.12,.5+.03*k),1,.2) for k in range(int((co-P['miradaPaloma'])/.09))]
for q in X['picos'][:2]: put('fx',q,madera(1500,1.0)); put('fx',q,madera(820,.8)); put('fx',q,resbala(.1,420,520,.4))
put('fx',co,tris(1.6),1,0,.35); put('fx',co+.02,resbala(.3,300,900,.7)); u=[wt('p2',w) for w in('una','sola','paloma')]; [put('drm',x-.02,boom(1.1,46,.75),1,0,.2) for x in u]; put('drm',u[2]-.02,kick(1))
# 12 grito y pan
s1=P['grita']; put('fx',s1,whoosh(.7,True,.9)); put('fx',s1+.05,resbala(1.0,380,1500,.6),1,.1,.3); bucle(s1,P['sube1'],B/2,lambda k,t:put('mus',t,pluck([60,67,64,67,62,69,65,69][k%8]+(12 if k>7 else 0),.2,.85),1,.1,.1)); bucle(s1,P['sube1'],B,lambda k,t:put('mus',t,tuba([48,43][k%2],.25,.8)))
put('fx',Z('s2')+.08,corcho(.6))
# 13 subida: arpegio que crece hasta la revelación
b0=P['sube1']; re=X['revela']; esc_=[60,64,67,71,72,76,79,83,84,88,91,95]; N=int((re-.35-b0)/.09); [put('mus',b0+k*.09,pluck(esc_[k%12]-(0 if k<12 else 0)+(k//12)*2,.4,.5+.5*k/N),1,.4*np.sin(k*.7),.35) for k in range(N)]; put('mus',b0,pad([48,55,64,67],re-b0,1.2,1500),1.1)
for q in X['sube']: put('fx',q,whoosh(.5,False,1.0),1)
put('fx',X['sube'][1],filt(rng.standard_normal(int(.9*R)),'bandpass',[90,600])*np.hanning(int(.9*R))*1.1,1,.3); put('fx',P['asoma']+.12,poof(.9)); put('fx',P['asoma']+.14,corcho(.9)); put('fx',re-.5,whoosh(.5,True,1.1))
# 14 fiesta: cumbia en La menor, 104 BPM, arranca con la revelación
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
at=P['atras']; cumbia(re,P['aspiradora']+.5,1,gana=lambda t:1.0 if t<at else max(.0,.42-(t-at)*.28))
put('fx',re,crowd(P['sofa']-re+.5,2.4),1,0,.3); put('fx',re+.05,metal(.8),1,0,.5); put('drm',re,boom(1.4,46,.7)); [put('fx',re+.3+k*.77,silbido(88+k%3,.16,.5),1,(-1)**k*.6,.3) for k in range(9)]; put('fx',wt('u2','y')+.05,corcho(.7)); 
for w in('renta','tareas','jefe'): t=wt('u3',w); put('fx',t-.05,corcho(.7)); put('fx',t+.13,scratch(.2),2.4); put('fx',t+.13,whoosh(.16,True,.6))
# 15 aspiradora
a0=P['aspiradora']; sa=X['saca']; d=sa-at; put('fx',at,env(aspira(d,1),[(0,0),((a0-at)/d*.9,.16),((a0-at)/d,1),((a0+1.2-at)/d,.8),((a0+1.6-at)/d,.4),((P['gratis']-at)/d,.34),((P['alcalde']-at)/d-.004,.34),((P['alcalde']-at)/d,.0),((P['desconecta']-at)/d-.004,.0),((P['desconecta']-at)/d,.55),(1,.75)]),1,0,.12)
golpeB([45,52,57,60],a0+.02,1); put('mus',a0,pad([33,45,52,57],P['alcalde']-a0,.5,600),1.5); x=wt('v1','del') if wt('v1','del')>a0 else a0+2; golpeB([44,51,56,59],wt('v1','nombre')+.05,.9); golpeB([45,52,57,63],Z('v1')-.05,1)
bucle(P['gratis'],P['desconecta']-.05,B,lambda k,t:(put('mus',t,tuba([45,40,45,40,44,40,44,40][k%8],.3,.9)),[put('mus',t+B/2,pluck(m,.2,.65),1,.2,.1) for m in([57,60,64] if k%8<4 else [56,59,64])],put('drm',t+B/2,escobilla(.5)))); put('fx',wt('v2','gratis')-.02,corcho(.9)); put('fx',wt('v2','gratis')+.05,bell(88,1.0),1,.1,.4)
bucle(P['alcalde']+.1,I('m1')-.1,2*np.pi/9,lambda k,t:put('fx',t,tecla(1.1))); put('fx',I('m1')-.04,caja_r(1.3),1,.1,.25); put('fx',I('m1'),aleteo(1.1,2.0),1,.2); [put('fx',Z('m1')+.05+k*.11,trompeta([60-k],.19,.6)) for k in range(3)]
# 17 desconectar
dz=P['desconecta']; tarola(dz+.15,sa-.03); [put('fx',dz+.3+k*.27,resbala(.2,230,300+k*25,.5)) for k in range(4)]; put('fx',sa,corcho(1.6),1,0,.3); put('fx',sa,golpe(.8)); t=tt(1.15); put('fx',sa+.03,fade((np.tanh(2*np.sin(2*np.pi*np.cumsum(118*np.exp(-t*1.9))/R))*.4+filt(rng.standard_normal(len(t)),'bandpass',[200,1600])*.35)*np.exp(-t*1.6),.01,.2),.9,0,.2); [put('fx',sa+.05+k*.03,madera(700+90*k,.25)) for k in range(5)]; put('fx',sa+.42,golpe(.35))
# 18 silencio
si=P['silencio']; ca=X['caen']; [put('fx',si+.25+k*.95,grillo(1.0),1,.4,.3) for k in range(3)]; t=tt(ca-si); put('fx',si,fade(filt(rng.standard_normal(len(t)),'bandpass',[250,900])*(.5+.3*np.sin(t*1.8)),.3,.3)*.16,1); put('fx',P['abajo']+1.55,resbala(.22,300,210,.7)); put('fx',ca-.32,heart(1.1)); put('mus',P['abajo']+.75,tuba(40,.5,.8))
# 19 caída
go=X['golpe']; put('fx',ca+.24,resbala(1.3,1500,420,.7),1,.1,.3)
for k in range(8): r=.75+.13*k; put('fx',ca+.22+.03*k,env(grito(['chepe','todos','mujer'][k%3],r*1.1,r*.95,P['golpe']-ca-.15,.42),[(0,0),(.05,1),(.75,.8),(1,.0)]),1,-.8+.22*k,.35)
put('fx',ca+.4,whoosh(.8,True,1.0)); put('fx',P['caida'],env(filt(rng.standard_normal(int((P['golpe']-P['caida'])*R)),'bandpass',[300,2400]),[(0,.5),(1,.9)])*.4); bucle(P['golpe'],go-.75,B/2,lambda k,t:put('mus',t,pluck([72,76,79,76][k%4],.18,.8),1,.1,.1)); put('fx',P['golpe']+.1,caja_r(.6),.8,.2); put('fx',go-1.15,resbala(1.13,1700,330,1.0),1,0,.25); put('fx',go-.62,corcho(.6)); [put('fx',go-.5+.03*k,env(grito(['todos','chepe'][k%2],.8+.12*k,1.25+.12*k,.5,.4),[(0,.1),(1,1)]),1,-.6+.24*k,.2) for k in range(6)]
put('fx',go,golpe(2.2),1,0,.5); put('fx',go,boom(2.8,36,1.6),1,0,.3); put('fx',go,filt(rng.standard_normal(int(1.7*R)),'bandpass',[120,3800])*np.exp(-tt(1.7)*2.6)*1.0,1,0,.4); [put('fx',go+.1+.07*k+.05*rng.random(),(golpe(.5) if k%3 else metal(.9)),.8,rng.random()*1.6-.8,.2) for k in range(14)]; put('fx',go+.35,aleteo(1.6,1.6),1,-.2); put('fx',go+1.0,caja_r(.8),1,.3,.3)
# 20 billetes y pan
bi=P['billetes']; pn=P['pan2']; cumbia(bi,pn-.02,.92,('C','G','Am','F') if 0 else CU,LEAD); put('fx',bi,crowd(pn-bi,2.6),1,0,.3); put('fx',wt('w2','llena')-.15,poof(.8)); put('fx',wt('w2','llena')-.12,corcho(.7)); put('fx',bi+.1,aleteo(1.2,1.2),1,.3)
put('fx',pn-.02,disco(.42,1.3)); put('fx',pn+.25,boom(1.3,44,.6)); tg=P['trago']; put('mus',tg+.05,trompeta([48,51,54],.8,.9),1,0,.4); put('drm',tg+.05,kick(1)); put('fx',tg+.42,resbala(.18,330,180,.8)); put('fx',tg+.42,corcho(.5))
# 21 otro recibo
gy=P['gratisYa']; so_=P['sobre']; cumbia(gy,so_-.02,1); put('fx',gy,crowd(so_-gy,3),1,0,.3); put('fx',gy,metal(.8),1,0,.4); t=tt(.6); f=np.cumsum(330*np.exp(-t*3.2))/R; put('mus',so_-.05,fade((2*(f%1)-1)*np.exp(-t*2)*.35,.005,.1)); put('mus',so_+.3,pad([45,51,57],P['oxigeno']-so_-.3,.3,600),1.2); put('fx',so_+.1,aleteo(.7,.8)); put('fx',X['sobre'],corcho(.6)); [put('mus',X['sobre']+.1+k*.16,pluck([69,68,67,66,65,64][k%6],.2,.6),1,0,.2) for k in range(6)]
ox=P['oxigeno']; put('fx',ox,whoosh(.3,True,.9)); golpeB([44,50,53,59],ox+.28,1.25); golpeB([44,50,53,59],wt('e2','oxigeno')+.15,.8); put('fx',ox+.88,golpe(1.1),1,0,.15); put('fx',ox+.88,madera(240,.9))
# 22 final: respiración contenida
ag=P['aguanta']; fi=X['suelta']; ini=wt('e3','aguantas')-.35; put('fx',ini-.05,env(filt(rng.standard_normal(int(.55*R)),'bandpass',[900,5200]),[(0,.0),(.8,1),(1,0)])*.55,1,0,.1); t0=ini+.5; k=0; t=t0
while t<fi-.05: put('fx',t,heart(.75+.4*(t-t0)/(fi-t0))); put('fx',t,tick(1.1)); t+=max(.2,.62-.42*(t-t0)/(fi-t0))
tt_=tt(fi-t0); put('mus',t0,fade(np.sin(2*np.pi*np.cumsum(220+520*(tt_/(fi-t0))**1.6)/R)*.10*(tt_/(fi-t0))+filt(rng.standard_normal(len(tt_)),'bandpass',[2000,5000])*.05*(tt_/(fi-t0))**2,.1,.01)); put('fx',Z('e3')+.25,corcho(.8)); put('fx',Z('e3')+.42,corcho(.9)); put('fx',fi,filt(rng.standard_normal(int(.6*R)),'bandpass',[250,3200])*np.exp(-tt(.6)*5)*1.5,1,0,.3); put('fx',fi,resbala(.5,900,160,.9)); put('fx',fi,golpe(.5))
cierra()
