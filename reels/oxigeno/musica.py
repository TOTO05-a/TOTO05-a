"""musica.py salida.wav tiempos.json marcas.json : música y efectos originales de la parte 2, todo sintetizado aquí."""
import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','gravedad'))
from instrumentos import *
ruido=lambda d:rng.standard_normal(int(d*R))
# --- sonidos de aire
def trompetilla(d,f0=130,f1=62,v=1):      # globo que se desinfla
    t=tt(d); k=t/d; w=filt(rng.standard_normal(len(t)),'lowpass',14)*22; f=f0*(f1/f0)**k*(1+.22*np.clip(w,-1.4,1.4)); p=np.cumsum(f)/R
    s=np.tanh(3.2*(2*(p%1)-1))*(.55+.45*np.sign(np.sin(2*np.pi*(24+9*np.sin(t*7))*t))); return fade(filt(s,'bandpass',[130,2600])+.35*filt(rng.standard_normal(len(t)),'bandpass',[900,5000]),.015,.12)*.5*v
def soplo(d,a=700,b=4200,v=1,p=((0,0),(.25,1),(1,0))): return env(filt(ruido(d),'bandpass',[a,b]),p)*.42*v
def psst(d=.9,v=1): return env(filt(ruido(d),'highpass',3200),((0,0),(.02,1),(.5,.6),(1,0)))*.34*v
def ronquido(d,v=1): t=tt(d); p=t*33+.6*np.sin(t*3); return env(filt((np.tanh(4*np.sin(2*np.pi*p))+.6*rng.standard_normal(len(t)))*np.clip(np.sin(2*np.pi*p),0,1),'bandpass',[90,1100]),((0,0),(.35,.7),(.8,1),(1,0)))*.95*v
def bostezo(d,v=1): t=tt(d); f=np.interp(t/d,[0,.35,1],[210,330,130]); p=np.cumsum(f)/R; return env(filt(2*(p%1)-1,'bandpass',[250,1100])+.25*filt(rng.standard_normal(len(t)),'bandpass',[400,2500]),((0,0),(.3,1),(1,0)))*.32*v
def boing(v=1): t=tt(1.0); f=150+95*np.sin(2*np.pi*13*t)*np.exp(-t*3.4)+60*np.exp(-t*9); p=2*np.pi*np.cumsum(f)/R; return fade((np.sin(p)+.45*np.sin(2*p)+.2*np.sin(3*p))*np.exp(-t*3.2),.003,.1)*.55*v
def plastico(d,v=1): o=np.zeros(int(d*R)+4000); [o.__setitem__(slice(i,i+len(q)),o[i:i+len(q)]+q) for i,q in((int(x*R),filt(ruido(.02),'highpass',2600)*np.exp(-np.arange(int(.02*R))/R*220)*rng.random()**2) for x in np.sort(rng.random(int(d*55))*d))]; return o*.9*v
def olas(a,b,v=1): d=b-a; t=tt(d); put('fx',a,fade(filt(rng.standard_normal(len(t)),'bandpass',[220,2400])*(.35+.65*np.clip(np.sin(2*np.pi*t/3.6),0,1)**1.5),.4,.4)*.16*v,1,0,.1)
def viento(d,v=1): t=tt(d); return fade(filt(rng.standard_normal(len(t)),'bandpass',[250,900])*(.55+.45*np.sin(t*2.1)),min(.3,d/4),min(.3,d/4))*.2*v
def chorro(a,b,p,v=1): t=tt(b-a); put('fx',a,env(filt(rng.standard_normal(len(t)),'bandpass',[500,5200]),p)*.4*v,1,0,.1)
def pop(t,v=1,pan=0): put('fx',t,tris(1.2*v),1,pan,.2); put('fx',t,corcho(.8*v),1,pan)
def heroe(a,b,v=1):       # marcha corta en Re menor para la alianza
    q=.36; N=[(0,62,1),(1,69,1.5),(2.5,67,.5),(3,65,1),(4,64,.5),(4.5,65,.5),(5,69,1),(6,74,2),(8,72,1),(9,69,1),(10,76,2)]
    put('mus',a,pad([38,50,57,62],b-a,.3,900),1.5*v)
    for x,m,d in N:
        if a+x*q<b-.1: put('mus',a+x*q,trompeta([m-12,m],min(d*q*1.05,b-a-x*q),.8*v),1,0,.35)
    bucle(a,b,q,lambda k,t:(put('drm',t,kick(.9*v)) if k%2==0 else None,put('drm',t,snare(.35*v),.7),put('drm',t+q/2,snare(.2*v),.7),put('mus',t,tuba([38,38,45,45][k%4],.3,1.1*v))))
E_=lambda n:P[n]

# 1 gancho: se le acaba el aire
so_=X['solto']; comedia(0,so_-.12,('C','F'),True,.9); put('fx',0,soplo(.45,600,3800,1.2,((0,0),(.8,1),(1,0)))); put('fx',0,corcho(.8),1,0,.2)
bucle(.55,so_-.1,.52,lambda k,t:put('fx',t,resbala(.16,300+26*k,360+34*k,.35+.03*k),.7,.2)); put('fx',so_-1.0,resbala(1.0,420,1150,.55),1,-.1,.2); [put('fx',so_-x,heart(.7),1) for x in(1.7,1.15,.65,.3)]
put('fx',so_,corcho(1.4),1,0,.2); put('fx',so_+.02,trompetilla(1.0,170,95,1.35),1,.1,.25); put('fx',so_+.05,whoosh(.7,True,.8)); put('fx',so_+.08,env(grito('chepe',1.1,1.35,.9,.8),((0,.4),(.2,1),(1,.1))),1,.15,.4)
# 2-3 medidores y tarifas
m0=P['medidor']; comedia(m0,P['ronca']-.05,('C','Am','F','G'),True,1,'s'); put('fx',m0,whoosh(.3,True,.6)); bucle(m0+.1,P['tarifas'],1/7*2,lambda k,t:put('fx',t,tick(.8))); [put('fx',m0+.5+x,madera(720,.5)) for x in(0,.24,.48)]
su,bo=X['suspiro'],X['bostezo']; put('fx',su,soplo(.95,500,2600,1.0,((0,0),(.3,.5),(.42,.05),(.55,1),(1,0))),1,-.1); put('fx',su+.42,caja_r(.7),1,-.2,.2); put('fx',bo-.02,bostezo(1.0,.75),1,.15); put('fx',bo+.5,caja_r(.9),1,.2,.2)
# 4 ronca y se queda sin cama
r0=P['ronca']; em,cc=X['embargo'],X['caeChepe']; put('mus',r0,pad([45,52,57,60],em-r0,.4,600),1.1); [put('mus',r0+.05+k*.42,pluck([57,64,60,64][k%4],.35,.5),1,.1,.3) for k in range(int((em-r0)/.42))]
for x in X['ronca']: put('fx',x,ronquido(.62,.75),1,-.05); put('fx',x+.68,soplo(.45,1500,5000,.5))
bucle(X['ronca'][-1]+1.2,em-.2,1.16,lambda k,t:(put('fx',t,ronquido(.55,.4)),0)); [put('fx',r0+.3+k*.09,tick(.35+.01*k)) for k in range(int((em-r0-.5)/.09))]; put('fx',wt('r3','cama')-.02,golpe(1.0),1,0,.1); put('fx',wt('r3','cama')-.02,madera(230,.9))
put('fx',em,whoosh(.4,False,1.2),1,.4); put('fx',em,caja_r(1.0),1,.3,.2); put('fx',em+.1,resbala(.3,900,300,.8)); put('fx',cc,golpe(1.6),1,0,.3); put('fx',cc,boom(.9,50,.6)); put('fx',cc+.45,ronquido(.5,.7))
# 5 aire importado: vals y un yodel silbado
f0=P['facundo']; la=X['lata']; q=.27; bucle(f0,P['dinero']-.1,q,lambda k,t:put('mus',t,tuba([48,43][(k//3)%2],.3,.9)) if k%3==0 else [put('mus',t,pluck(m,.22,.6),.9,.2,.1) for m in([64,67,72] if (k//3)%2==0 else [62,65,71])]); put('fx',f0,whoosh(.3,True,.5))
put('fx',la,psst(1.2,1.2),1,.3,.2); put('fx',la,corcho(.6)); [put('fx',la+.15+k*.09,bell(91+[0,4,7,12,7,4,9,12][k%8],.35),1,(-1)**k*.5,.4) for k in range(12)]; [put('mus',Z('f1')+.05+x,silbido(m,d,1.2),1,0,.5) for x,m,d in((0,72,.12),(.12,81,.2),(.32,76,.12),(.44,84,.34))]
# 6-7 otra vez el dinero, otra vez las papitas
comedia(P['dinero'],P['papitas']-.05,('Am','F'),True,.85); put('fx',wt('b1','dio')-.1,aleteo(.2,1)); j0,j1=X['jala']; [put('fx',t,resbala(.14,260,330,.5)) for t in np.arange(wt('b1','dio')+.25,j1-.1,.28)]; put('fx',j1,corcho(.9)); put('fx',j1,aleteo(.3,1.2)); put('fx',wt('b1','otra')-.03,boom(1.0,48,.5)); put('mus',wt('b1','otra')-.03,tuba(41,.35,1.1))
ll=X['lluvia']; bucle(P['papitas'],ll,B/2,lambda k,t:put('mus',t,pluck([60,63][k%2],.15,.7),1,.1)); put('mus',ll,trompeta([60,64,67,72],.5,.9),1,0,.25); comedia(ll+.02,P['abre']-.05,('C','G'),True,.95); [put('fx',ll+x,aleteo(.12,1.1),1,p) for x,p in zip(np.sort(rng.random(26)*1.15),rng.random(26)*1.6-.8)]; [put('fx',ll+.35+k*.09,poof(.22),1,(-1)**k*.4) for k in range(10)]; put('fx',Z('b2')+.05,crunch(1.4))
# 8-9 la bolsa trae puro aire
a0,ab=P['abre'],X['abre']; bucle(a0,ab-.1,B/2,lambda k,t:put('mus',t,pluck([57,60,64,60][k%4]+k//4,.16,.75),1,.1)); [put('fx',a0+.15+k*.28,plastico(.2,.9)) for k in range(max(1,int((ab-a0-.2)/.28)))]
put('fx',ab,tris(1.0)); put('fx',ab,corcho(1.0)); chorro(ab,ab+1.5,((0,0),(.02,1),(.6,.7),(1,0)),1.3); put('fx',ab+.03,trompetilla(1.2,120,80,.5)); [put('fx',ab+.15+k*.16,plastico(.12,.8)) for k in range(7)]
for k,t in enumerate(X['papas']): put('fx',t+.05,corcho(.8),1,-.3+.3*k); put('mus',t+.05,pluck([67,71,74][k],.5,1),1,0,.2)
ho=X['hora']; put('mus',P['tres']+.7,pad([55,62,67,71],ho-P['tres']-.7,.4,1200),.9); put('mus',ho,trompeta([60,64,67,72],.9,1.0),1,0,.35); put('drm',ho,kick(1)); put('fx',ho,bell(96,1.2),1,0,.5); put('fx',ho+.12,bell(100,.9),1,.2,.5); [put('fx',ho+.1+k*.05,bell(84+k*2,.35),1,(-1)**k*.5,.3) for k in range(9)]
# 10 ricos
ri=P['ricos']; put('fx',ri,resbala(.25,300,900,.7)); [put('fx',ri+.3+k*.42,caja_r(.7),1,(-1)**k*.4,.15) for k in range(4)]; put('fx',ri,aleteo(1.6,1.2)); bucle(ri,X['puesto']-.3,B/2,lambda k,t:(put('mus',t,pluck([60,67,64,72][k%4],.2,.8),1,.1),put('mus',t,tuba([48,43][k%2],.2,.8)) if k%2==0 else None))
# 11-13 el puesto: cumbia
pu=X['puesto']; en=P['entera']; put('fx',pu-.42,resbala(.42,1500,300,.9),1,0,.2); put('fx',pu,golpe(1.7),1,0,.3); put('fx',pu,boom(1.1,46,.7)); [put('fx',pu+.05+k*.05,madera(500+70*k,.4)) for k in range(5)]; cumbia(pu+.1,en-.02,1)
put('fx',X['sabores'][0],corcho(.9),1,-.4); put('fx',X['sabores'][0]+.02,bell(88,.8),1,-.4,.3); put('fx',X['sabores'][1],corcho(.9),1,.4); put('fx',X['sabores'][1]+.02,bell(91,.8),1,.4,.3); qu=wt('n1','queso'); put('fx',qu,trompetilla(.5,95,70,.55),1,0,.1); put('mus',qu+.3,tuba(36,.6,1.1))
fi=P['fila']; put('fx',fi,crowd(en-fi+.2,3),1,0,.2); [put('fx',fi+k*.27,caja_r(.6),1,(-1)**k*.5,.15) for k in range(int((en-fi)/.27))]; put('fx',fi,aleteo(en-fi,1.0))
# 14 el alcalde
put('fx',en-.02,disco(.4,1.2)); co=X['contrabando']; bucle(en+.4,P['contrabando'],B,lambda k,t:put('fx',t,tick(.8))); t=tt(.5); put('fx',en+.45,fade(filt(rng.standard_normal(len(t)),'bandpass',[300,1500])*np.clip(np.sin(2*np.pi*26*t),0,1),.02,.05)*.5); put('mus',P['contrabando']-.75,trompeta([48,51,54],.6,.8),1,0,.3); put('drm',P['contrabando']-.75,kick(.9))
put('mus',P['contrabando'],pad([33,45,48,54],P['patas']-P['contrabando'],.1,900),1.4); put('fx',co,golpe(1.7),1,0,.3); golpeB([45,51,57,60],co,1.0); put('fx',co+.1,aleteo(.9,1.6)); golpeB([44,50,56,59],Z('m1')-.02,.7)
# 15-16 la inspectora: duelo del oeste
p0,pi_=P['patas'],P['inspectora']; fd=P['revienta']; put('mus',p0,pad([38,45,50],fd-p0,.3,420),1.5); put('fx',p0,viento(fd-p0,1.3)); [put('mus',p0+.1+x,silbido(m,d,1.1),1,0,.6) for x,m,d in((.0,74,.1),(.12,79,.1),(.24,74,.1),(.36,79,.1),(.48,74,.6))]
for t in X['pasosP']: put('fx',t,golpe(.7),1,0,.2); put('fx',t+.03,metal(.8),1,.2,.4)
put('fx',pi_,boom(1.6,44,.9),1,0,.3); [put('mus',pi_+.12+x,trompeta(m,d,.75),1,0,.6) for x,m,d in((0,[62,65],.2),(.22,[64,67],.2),(.44,[57,62],.75))]; put('fx',pi_+.95,paloma(1.2),1,0,.2); put('fx',P['ellaNo'],heart(1)); put('mus',P['ellaNo']+.05,tuba(38,.5,1)); [put('drm',wt('c4',w)-.02,boom(.8,48,.55)) for w in('no','otra','ella')]
# 17 las reventó todas
po=X['pops']; put('fx',fd,aleteo(1.0,1.5),1,-.4); bucle(fd,po[-1],.115,lambda k,t:put('mus',t,pluck([50,51,50,53,50,51,48,49][k%8]+12,.12,.55+.02*min(k,20)),1,.2)); tarola(po[1]+.2,po[2]-.03)
for k,t in enumerate(po): pop(t,1.15 if k<2 else .95,[-.4,.4][k%2] if k else -.3); put('fx',t+.03,trompetilla(.22,200,120,.35))
put('drm',po[-1]+.05,boom(1.4,44,.8)); put('fx',po[-1]+.45,grillo(.9),1,.4,.3); put('fx',po[-1]+.62,paloma(1.0),1,0,.2)
# 18 un minuto de aire
mo,to=P['morados'],P['torre']; t=mo+.05
while t<to-.05: put('fx',t,heart(1.0)); put('fx',t,tick(1.2)); t+=.46
[put('fx',mo+k*.31,resbala(.18,330+20*(k%3),420+30*(k%3),.35),1,(-1)**k*.5) for k in range(int((to-mo)/.31))]; put('mus',mo,pad([45,51,57],to-mo,.3,700),1.4)
# 19-21 la torre, el golpe y el plástico
bk=X['bonk']; N=int((bk-.35-to)/.1); es=[57,60,64,67,69,72,76,79,81,84,88,91]; [put('mus',to+k*.1,pluck(es[(k%8)]+(k//8)*2,.35,.45+.5*k/N),1,.35*np.sin(k*.7),.35) for k in range(N)]; put('mus',to,pad([45,52,57,60,64],bk-to,1.0,1300),1.0); bucle(to,P['choca'],np.pi/9,lambda k,t:put('fx',t,madera(260 if k%2 else 220,.4),1,.1)); put('fx',to,viento(bk-to,1))
put('fx',bk-.22,whoosh(.22,True,.7)); put('fx',bk,golpe(1.4),1,0,.4); put('fx',bk,boing(1.5),1,0,.4); put('fx',bk+.03,plastico(.5,1.3),1,0,.2); put('fx',bk+.75,viento(P['plastico']-bk-.6,.8)); pl_,re=P['plastico'],P['revela']; put('mus',pl_,pad([57,60,64,71],re-pl_,.3,900),.9); [put('fx',pl_+.05+k*.3,plastico(.2,1.0),1,.2*(-1)**k) for k in range(int((re-pl_)/.3))]; put('fx',pl_+.1,resbala(.3,700,560,.4)); [put('mus',wt('e4','plastico')+k*.13,bell(m,.7),1,.1*k,.5) for k,m in enumerate([76,79,83])]
# 22-23 la bolsa gigante
bo_=wt('e5','bolsa'); put('fx',re,whoosh(1.2,True,1.1)); put('mus',re,pad([36,48,55,60,64,67],P['pinza']-re,.9,1800),1.9); put('drm',re+.15,boom(2.2,40,.9)); golpeB([48,55,60,64,67],bo_-.02,1.1); golpeB([53,57,60,65,72],Z('e5')-.05,1.1); [put('fx',bo_+.05+k*.07,bell(84+[0,4,7,12,16,19][k%6],.4),1,(-1)**k*.6,.5) for k in range(14)]
pz=P['pinza']; comedia(pz,P['pico']-.05,('E','Am'),False,.9); [put('mus',pz+.05+k*B,trompeta([[52,56],[52,56],[57,60],[56,59]][k%4],.22,.6),1,-.1,.15) for k in range(int((P['pico']-pz)/B))]; put('fx',X['pinza'],metal(1.4),1,0,.2); put('fx',X['pinza']+.05,golpe(.8)); cb=wt('v1','cobrarnos'); [put('fx',cb+k*.33,caja_r(.7),1,(-1)**k*.5,.2) for k in range(3)]; put('fx',cb-.1,aleteo(1.6,1.0))
# 24-25 la alianza
pc,ll2,vu=P['pico'],X['llega2'],X['vuela']; bucle(pc,ll2-.4,B,lambda k,t:put('mus',t,pluck([57,60,64,60][k%4],.3,.7),1,.1,.2)); put('fx',pc,viento(P['aliados']-pc,.9)); put('fx',ll2-.6,aleteo(.65,1.7),1,.4); put('fx',ll2,corcho(.6)); put('fx',ll2+.15,paloma(.8),1,.3,.2); [put('fx',P[x],boom(1.0,48,.8),1,0,.3) for x in('mirada1','mirada2')]; [put('mus',P['mirada1']+.02+x,silbido(m,d,1.0),1,0,.6) for x,m,d in((0,74,.1),(.12,79,.1),(.24,74,.35))]
heroe(P['aliados'],X['picaCielo'][0]-.05,1); put('fx',vu,whoosh(.4,True,1.1)); put('fx',vu,aleteo(.45,1.8))
for t in X['picaCielo']: put('fx',t,madera(1500,1.1)); put('fx',t,madera(820,.9)); put('fx',t,plastico(.08,1.4))
pp=X['popCielo']; de=X['despega']; put('fx',pp-.02,tris(2.0),1,0,.5); put('fx',pp,corcho(1.4),1,0,.4); put('drm',pp,boom(1.2,46,.9)); chorro(pp,P['despega']+.3,((0,0),(.02,1),(.3,.55),(.8,.8),(1,1.2)),1.2)
# 26-27 se nos olvidó un detalle
dt_=P['detalle']; t=tt(P['despega']-dt_); put('fx',dt_,filt(rng.standard_normal(len(t)),'lowpass',160)*np.linspace(.2,1.6,len(t))**1.5,1); put('mus',dt_+.3,resbala(P['despega']-dt_-.35,130,520,.7),1,0,.2); [put('fx',dt_+.4+k*.17,plastico(.14,.5+.06*k),1,(-1)**k*.5) for k in range(int((P['despega']-dt_-.4)/.17))]; put('fx',Z('e8')+.1,corcho(.8))
# 28 sale volando
ds,ad,av,at_=P['despega'],P['adentro'],P['avion'],X['aterriza']; put('fx',ds,golpe(1.6),1,0,.4); put('fx',ds+.02,trompetilla(at_-ds-.3,185,120,1.3)*np.interp(np.arange(int((at_-ds-.3)*R)),[0,(ad-ds)*R,(ad-ds)*R+1,(av-ds)*R,(av-ds)*R+1,(at_-ds-.3)*R],[1,1,.45,.45,.8,.55])[:int((at_-ds-.3)*R)],1,.1,.2)
for k in range(6): r=.82+.12*k; put('fx',ds+.12+.05*k,env(grito(['todos','mujer','chepe'][k%3],r*1.05,r,min(av-ds-.1,1.9),.4),((0,0),(.05,1),(.7,.7),(1,0))),1,-.75+.3*k,.3)
bucle(ds,av,B/2,lambda k,t:(put('mus',t,pluck([72,76,79,76,74,77,81,77][k%8],.16,.85),1,.1,.1),put('mus',t,tuba([48,43][(k//2)%2],.16,.9)) if k%2==0 else put('drm',t,snare(.3),.7))); t=tt(at_-av); put('fx',av,fade(filt(rng.standard_normal(len(t)),'bandpass',[90,700]),.05,.1)*.4,1); put('fx',av+.12,bell(76,1.0),1,-.2,.4); put('fx',av+.32,bell(72,1.0),1,-.2,.4)
put('fx',at_-.5,resbala(.5,1800,300,1.0),1,0,.2); put('fx',at_,golpe(2.0),1,0,.4); put('fx',at_,boom(2.0,38,1.2),1,0,.2); put('fx',at_+.05,poof(1.6)); put('fx',at_+.2,trompetilla(.5,80,45,.5))
# 29-31 la playa
pl2,br,pa=P['playa'],P['brisa'],P['pan']; cumbia(pl2,pa-.02,1,gana=lambda t:1.0 if t<br else .5); put('fx',pl2,crowd(br-pl2+.3,3),1,0,.3); olas(pl2,P['reciboS'],1.0); put('fx',pl2+.1,metal(.6),1,0,.4); [put('fx',pl2+.5+k*.9,ladra(.4),1,.4) for k in range(3)]; put('fx',br,viento(pa-br,1.2)); put('fx',br+.5,paloma(.6),1,.4,.2)
put('fx',pa-.02,disco(.35,1.2)); put('fx',X['ups'],resbala(.2,330,180,.8)); put('fx',X['ups']+.05,corcho(.5)); put('mus',P['ups']+.1,tuba(40,.4,1))
# 32 el recibo de la sombra
ca,sb=P['cartera'],X['sobre']; [put('mus',ca+.1+k*B,pluck([60,64,67,64][k%4],.35,.6),1,.1,.2) for k in range(int((sb-ca)/B))]; put('fx',sb-.75,aleteo(.8,1.6),1,.4); put('fx',sb,corcho(.7)); [put('mus',sb+.1+k*.15,pluck(69-k,.2,.65),1,0,.2) for k in range(6)]
rs=P['reciboS']; put('fx',rs,whoosh(.3,True,.9)); golpeB([44,50,53,59],rs+.25,1.2); put('fx',rs+.62,golpe(1.2),1,0,.15); put('fx',rs+.62,madera(240,.9)); golpeB([44,50,53,59],wt('z2','sombra')+.2,.7)
# 33 final
fn,vs=P['final'],X['vuelaSombrilla']; comedia(fn,vs-.35,('Am','F','G','E'),False,.85); olas(fn,T-.1,.9)
for k,t in enumerate(X['opciones']): put('fx',t,corcho(.9),1,[-.4,.4,0][k]); put('mus',t+.02,trompeta([[57,60,64],[60,64,67],[62,65,71]][k],.3,.6),1,0,.2)
put('fx',vs-.12,whoosh(.55,True,1.3),1,.2); put('fx',vs,resbala(.5,300,1300,.9),1,.3,.2); put('fx',vs+.05,aleteo(.4,1.4),1,.3); put('fx',vs+.28,env(filt(ruido(.57),'highpass',2800),((0,0),(.1,1),(1,.7)))*.45,1); put('fx',vs+.3,env(grito('todos',1.1,1.3,.55,.6),((0,0),(.1,1),(1,.6))),1,0,.2)
cierra()
