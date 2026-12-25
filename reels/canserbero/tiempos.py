"""Une guion + transcripción y genera tiempos.json. Uso: tiempos.py narr.json asr.json"""
import json,sys,re,unicodedata,difflib,os
nz=lambda s:re.sub(r'[^a-z0-9ñ]','',''.join(ch for ch in unicodedata.normalize('NFD',s.lower()) if unicodedata.category(ch)!='Mn'))
N,A=json.load(open(sys.argv[1])),json.load(open(sys.argv[2])); P=[]
for f in N:
    x=f['t'].replace('mil novecientos ochenta y ocho','1988')
    for w in x.split(): P.append(dict(w=w,n='mil' if nz(w)=='1988' else nz(w),id=f['id'],k='1988' if nz(w)=='1988' else {'veintiseis':'26','canserbero':'cancerbero'}.get(nz(w),nz(w))))
sm=difflib.SequenceMatcher(a=[p['k'] for p in P],b=[nz(a[0]).replace('canserbero','cancerbero') for a in A],autojunk=False); ok=0
for m in sm.get_matching_blocks():
    for i in range(m.size): P[m.a+i].update(ini=A[m.b+i][1],fin=A[m.b+i][2]); ok+=1
F={f['id']:f for f in N}
for f in N:
    q=[p for p in P if p['id']==f['id']]; L=sum(len(p['w'])+1 for p in q); a=0
    for p in q:
        b=a+len(p['w'])+1
        if 'ini' not in p: p['ini']=f['ini']+(f['fin']-f['ini'])*a/L; p['fin']=f['ini']+(f['fin']-f['ini'])*b/L
        p['ini']=round(min(max(p['ini'],f['ini']),f['fin']-.08),3); p['fin']=round(min(max(p['fin'],p['ini']+.08),f['fin']+.05),3); a=b
    q[0]['ini']=f['ini']
G=[]; cur=[]
def cierra():
    global cur
    if cur: G.append(dict(id=cur[0]['id'],ini=cur[0]['ini'],fin=cur[-1]['fin'],pal=[dict(w=p['w'],ini=p['ini'],fin=p['fin']) for p in cur])); cur=[]
def reparte(q):
    global cur
    L=lambda a:sum(len(x['w'])+1 for x in a)-1; k=max(1,-(-L(q)//26)); mejor=None
    from itertools import combinations
    for cortes in combinations(range(1,len(q)),k-1):
        b=[0,*cortes,len(q)]; partes=[q[b[i]:b[i+1]] for i in range(k)]; m=max(map(L,partes))+(3 if any(len(x[-1]['w'])<4 for x in partes[:-1]) else 0)
        if mejor is None or m<mejor[0]: mejor=(m,partes)
    for x in mejor[1]: cur=x; cierra()
cl=[]
for i,p in enumerate(P):
    cl.append(p)
    if re.search(r'[.…?,]$',p['w']) or i+1==len(P) or P[i+1]['id']!=p['id']: reparte(cl); cl=[]
print('palabras alineadas',ok,'de',len(P),'| grupos',len(G))
json.dump(dict(frases=[dict(id=f['id'],ini=f['ini'],fin=f['fin']) for f in N],palabras=P,grupos=G,total=round(N[-1]['fin']+2.4,2),kicks=[]),open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'tiempos.json'),'w'),ensure_ascii=False)
