import re, json, sys
sil=[l.split(': ') for l in open('sil.txt')]; st=[float(v) for k,v in sil if k=='silence_start']; en=[float(v) for k,v in sil if k=='silence_end']
TOT=285.884
segs=[]; cur=0.0
for s,e in zip(st,en):
    if s-cur>0.05: segs.append((cur,s))
    cur=e
if TOT-cur>0.1: segs.append((cur,TOT))
txt=open('../script.txt',encoding='utf-8').read()
ph=[p.strip() for p in re.findall(r'[^।?,]+[।?,]?', txt.replace('\n',' ')) if p.strip()]
L=lambda p: len(re.sub(r'[\s"।?,]','',p))
rate=sum(b-a for a,b in segs)/sum(L(p) for p in ph)
N,M=len(ph),len(segs); INF=1e18
import functools
cost=[[INF]*(M+1) for _ in range(N+1)]; back={}
cost[0][0]=0
for i in range(1,N+1):
  for j in range(1,M+1):
    best=INF
    for a in range(max(0,i-4),i):
      c=sum(L(p) for p in ph[a:i])*rate
      for b in range(max(0,j-4),j):
        if cost[a][b]>=INF: continue
        if i-a>1 and j-b>1: continue
        d=sum(e-s for s,e in segs[b:j])
        v=cost[a][b]+(d-c)**2/(c+0.5)+0.3
        if v<best: best=v; back[i,j]=(a,b)
    cost[i][j]=best
i,j=N,M; out=[]
while i>0:
  a,b=back[i,j]; out.append([round(segs[b][0],2),round(segs[j-1][1],2),' '.join(ph[a:i])]); i,j=a,b
out.reverse(); json.dump(out,open('pieces.json','w',encoding='utf-8'),ensure_ascii=False)
print(N,M,len(out))
for o in out: print(o)
