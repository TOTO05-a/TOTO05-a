"""Música y efectos originales del episodio 2. Uso: musica.py salida.wav tiempos.json"""
import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../comun'))
from sonidos import *
B=60/108; f=lambda i:F[i]['ini']-.1
CH=[(36,[60,64,67]),(45,[57,60,64]),(38,[57,62,65]),(43,[59,62,67])]; MEL=[76,None,79,77,76,None,72,74, 77,76,74,None,71,74,79,None]
def paseo(t0,t1,bat=1,mel=0,oct_=0): # bajo y acorde, como banda de barrio
    b=0
    while t0+b*B<t1-.1:
        t=t0+b*B; r,ch=CH[(b//4)%4]; q=b%4
        if q in(0,2): put('mus',t,tuba(r if q==0 else r+(7 if r<43 else -5),.42),1); put('drm',t,kick(.62*bat)); K.append(round(t,3))
        else:
            for x in ch: put('mus',t,pluck(x,.35,.8),.85,pan=.2,rv=.12)
            put('drm',t,escobilla(bat),pan=-.1,rv=.08)
        if t+B/2<t1: put('drm',t+B/2,madera(1050 if b%2 else 820,.32*bat),pan=.4)
        for j in(0,1):
            m=MEL[(b*2+j)%16]
            if mel and m and t+j*B/2<t1: put('mus',t+j*B/2,silbido(m+oct_,B*.62,mel),.8,pan=-.2,rv=.35); put('mus',t+j*B/2,bell(m+oct_,.4*mel),.6,pan=.25,rv=.4)
        b+=1
# intro: el sello de la serie (latidos y colchón oscuro)
put('mus',0,pad([33,40,45],f('p1a')+.4,.5,420),.95,rv=.3); put('fx',0,boom(1.8,40,.7)); put('fx',.5,whoosh(.35,True,.5))
for k in np.arange(.15,f('p1a')-.3,1.12): put('fx',k,heart(.95))
for k,m in((.0,76),(1.45,75),(f('nombre'),72),(f('nombre')+1.4,71)): put('mus',k,piano(m,3,.6),.8,pan=.3,rv=.8)
put('fx',f('nombre')+.25,scratch(1.1),.5)
for i in range(6): put('fx',wt('nombre','seis')+i*.075,tick(.55),pan=-.5+i*.2)
# pista 1: ciudad, pintor y pérdida
a,b=f('p1a'),f('p1c'); put('fx',a-.32,whoosh(.4,True,.9)); q=0
while a+q*B/2<b-.05: r,ch=CH[[0,2,3,0][(q//8)%4]]; put('mus',a+q*B/2,pluck([*ch,ch[0]+12][[0,1,2,3,2,1,2,1][q%8]]+12,.7,.9),.9,pan=.15,rv=.35); q%4==0 and put('mus',a+q*B/2,tuba(r,.4,.7),.7); q+=1
for k in(a+.45,a+.62,a+1.75,a+1.92): put('fx',k,bell(91,.75),pan=.5,rv=.3)
put('fx',wt('p1a','mil'),boom(.8,60,.45)); put('fx',f('p1b')+.1,scratch(1.35),.75)
c0,lo,pi=f('p1c'),wt('p1c','lo'),wt('p1c','pierdes'); put('mus',c0,pad([45,52,57,60],f('p2a')-c0,.2,620),.95,rv=.4); [put('mus',c0+i*.5,piano(m,3,.6),.9,rv=.7) for i,m in enumerate((72,71,69,64,60))]
put('fx',lo-.2,whoosh(.9,False,.4)); [put('fx',lo+i*.09,bell(96-[0,3,5,8,12,15,17,20,24,27][i],.35),pan=(-1)**i*.6,rv=.9) for i in range(10)]; put('fx',pi,boom(1.4,36,.6))
# pista 2: ring y papel
a,e=f('p2a'),f('p3a'); px=wt('p2a','boxear')+.09; [put('fx',a+.04+i*.17,bell(84,1.1),rv=.3) for i in range(3)]; paseo(a,e,.9); put('fx',a,crowd(px-a+.9,.8)); put('fx',px-.2,whoosh(.2,True,.8)); put('fx',px,golpe(1.05),rv=.15); put('fx',px+.12,bell(96,.5),rv=.5)
nu=wt('p2b','nunca'); put('fx',f('p2b')+.05,scratch(.9),.7); put('fx',nu-.15,scratch(.4),1.3); put('fx',nu+.2,whoosh(.9,False,.7),pan=.3); put('fx',nu+.25,resbala(.8,520,1250,.32),rv=.4)
# pista 3: máquina de escribir y Shakespeare
a,b,e=f('p3a'),f('p3b'),f('p4')
for i in range(int((b-a-.25)*13)): put('fx',a+.05+i/13,tecla(.5+.3*rng.random()),pan=-.3+.6*rng.random())
put('fx',b-.16,bell(93,1.2),rv=.4); paseo(a,e,.8); sh=wt('p3b','shake'); pe=wt('p3b','pequeno'); put('fx',pe-.3,whoosh(.3,True,.8)); put('mus',pe,metales([60,64,67],.28,.8),.9,rv=.4); put('mus',sh,metales([64,67,72,76],1.0,.95),1,rv=.5); put('fx',sh,boom(1.2,46,.6))
# pista 4: de 42 a 8
a,e=f('p4'),f('p5'); ni=wt('p4','nino'); paseo(a,ni-.35,.8); put('fx',ni-.42,resbala(.34,1150,420,.6),rv=.3); put('fx',ni-.1,poof(1)); put('fx',ni-.02,corcho(.8)); [put('fx',ni+.02+i*.05,bell(m,.55),pan=.3,rv=.6) for i,m in enumerate((84,88,91,96))]; paseo(ni+.12,e,1,.85)
# pista 5: el héroe
a,e=f('p5'),f('p6'); to,mi,si,va=wt('p5','torpe'),wt('p5','miedoso'),wt('p5','siempre'),wt('p5','va')
[put('mus',a+k*B/2,metales(ms,d,.9),.9,rv=.35) for k,ms,d in((0,[55,60,64],.22),(1,[55,60,64],.2),(2,[60,64,67],.7),(4,[62,65,71],.4))]; [put('drm',a+k*B/2,kick(.6)) for k in(0,2,4)]
put('fx',to-.12,resbala(.8,1100,240,.8),rv=.3); put('fx',to+.12,metal(1),pan=.4,rv=.3); put('fx',to+.5,metal(.6),pan=.6,rv=.3)
for i in range(int((si-mi)/.075)): put('fx',mi-.1+i*.075,madera(1500 if i%2 else 1250,.42),pan=(-1)**i*.35)
put('mus',mi-.1,pad([45,48,51],si-mi,.1,800),.7,rv=.3); put('fx',si-.35,whoosh(.55,True,1.1)); put('mus',si,metales([60,64,67],.3,1),1,rv=.4); put('mus',va-.05,metales([64,67,72,76],e-va+.3,1.05),1.05,rv=.5); put('fx',va-.05,boom(1.2,48,.7)); put('drm',va-.05,snare(.8),rv=.3); K.append(round(va-.05,3))
# pista 6: de puntitas hacia el barril
a,e=f('p6'),f('q'); ba=wt('p6','barril'); k=0
while a+k*B/2<ba-.15: put('mus',a+k*B/2,pluck([45,48,52,51,50,48,47,44][k%8],.4,1.1),1.1,rv=.3); k%2==0 and put('drm',a+k*B/2,madera(620,.3)); k+=1
for i in range(9): put('fx',a+.5+i*.14,madera(230,.55),pan=(-1)**i*.12)
put('fx',ba-.1,corcho(1.2),rv=.3); put('fx',ba+.02,resbala(.4,330,990,.55),rv=.4); [put('fx',ba+.35+i*.12,madera(1300,.5)) for i in range(2)]; put('mus',ba,pad([48,55,60,64],e-ba+.2,.1,1300),.7,rv=.5)
# cuenta regresiva: igual que en el episodio 1
a,r=f('q'),f('rev'); fin=F['q']['fin']+.15; put('mus',a,pad([33,39],r-a,.3,420),1,rv=.2)
for k in np.arange(fin,r-.02,(r-fin)/12): put('fx',k,tick(1 if abs(((k-fin)/((r-fin)/12))%4)<.01 else .5),pan=.2)
k=a+.2; g=.95
while k<r-.3: put('fx',k,heart(1)); k+=g; g=max(.48,g*.86)
t=tt(1.6); put('fx',r-1.6,fade(np.sin(2*np.pi*(180*t+190*t**2))*(t/1.6)**2*.16+filt(rng.standard_normal(len(t)),'highpass',2500)*(t/1.6)**3*.3,.05,.01),rv=.2)
# revelación
ch_=wt('rev','chespirito')-.03; put('fx',r,boom(1.6,46,.75),rv=.4); [put('mus',r,piano(m,2.6,.9),1,rv=.6) for m in(48,55,60,64,67)]; put('mus',r,pad([48,55,60,64],ch_-r,.05,1500),.7,rv=.3); put('fx',ch_-.35,whoosh(.35,True,1)); put('fx',ch_,boom(2,40,1),rv=.4); put('mus',ch_,metales([60,64,67,72],1.1,1),1,rv=.5); put('fx',ch_,crowd(f('f1')-ch_+.5,1.15),rv=.2); put('drm',ch_,snare(.8),rv=.3); paseo(ch_,f('f1'),1.1,1)
# despedida, casa y risa
f1,f2,f3=f('f1'),f('f2'),f('f3'); put('mus',f1,pad([41,48,53,57],f2-f1+.2,.2,900),.9,rv=.4); [put('mus',f1+i*.52,piano(m,3,.68),.95,rv=.7) for i,m in enumerate((69,72,77,76,72,69))]; put('fx',f1,crowd(f2-f1,.45),rv=.4); put('fx',f1+.15,aleteo(1.7,.9),pan=-.2,rv=.4); put('fx',f1+.5,aleteo(1.5,.6),pan=.4,rv=.4)
pr=wt('f2','prende'); put('mus',f2,pad([43,50,55,59],pr-f2+.1,.3,520),.8,rv=.4); [put('mus',f2+.1+i*.6,bell(m,.5),.8,rv=.7) for i,m in enumerate((74,71,67))]; put('fx',pr-.02,tecla(1.3)); t=tt(1.0); put('fx',pr,fade(filt(rng.standard_normal(len(t)),'highpass',3000)*np.exp(-t*4)*.2+np.sin(2*np.pi*120*t)*.02,.01,.1)); put('mus',pr+.05,pad([48,55,60,64],f3-pr+.2,.15,1500),.8,rv=.4)
sq,qe=wt('f3','sin'),f('cta'); [put('mus',f3+i*B/2,bell(m,.95),.95,pan=.15,rv=.5) for i,m in enumerate((72,76,79,84))]; paseo(f3,sq-.05,.8); [put('mus',t0,pluck(m,.5,1.1),1.1,rv=.4) for t0,m in((sq,67),(wt('f3','querer'),71),(wt('f3','queriendo'),74),(wt('f3','queriendo')+.3,72))]; put('mus',wt('f3','queriendo')+.3,pad([48,55,60,64],qe-wt('f3','queriendo'),.1,1300),.8,rv=.5)
paseo(qe,T-.5,1.1,1); put('fx',qe-.3,whoosh(.3,True,.8)); [put('fx',qe+.3+i*.07,corcho(.32),pan=-.4+i*.16) for i in range(6)]; put('fx',qe+.9,corcho(.8)); put('fx',T-.5,whoosh(.45,False,.8)); put('mus',T-.5,pluck(72,.45,1.2),1.1,rv=.3); put('mus',T-.5,tuba(36,.4,1),1)
cierra()
