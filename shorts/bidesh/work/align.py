import re, math, json, sys
sys.stdout.reconfigure(encoding='utf-8')
sil=[float(x) for x in open(sys.argv[1]+'/work/sil.txt').read().split()]
DUR=float(sys.argv[2])
st=[0.0]+sil[1::2]; en=sil[0::2]
if len(en)<len(st): en.append(DUR)
segs=[(a,b) for a,b in zip(st,en) if b-a>0.12]
text=open(sys.argv[1]+'/script.txt',encoding='utf-8').read()
pieces=[p.strip() for p in re.split(r'(?<=[।?!,])\s+', text.replace('\n',' ')) if p.strip()]
def syl(w):
    vs=len(re.findall(r"[অ-ঔা-ৌ]",w)); cons=len(re.findall(r"[ক-হৎড়ঢ়য়]",w)); signs=len(re.findall(r"[া-ৌ]",w)); has=w.count("্")
    lat=len(re.findall(r"[A-Za-z]+",w))
    dig=len(re.findall(r"[০-৯0-9]",w))*1.5
    return max(1, vs+(max(0,cons-has-signs)+1)//2)+lat+dig
ps=[sum(syl(w) for w in p.split()) for p in pieces]
speech=sum(b-a for a,b in segs); rate=sum(ps)/speech
S,P=len(segs),len(pieces)
INF=1e18; dp=[[INF]*(P+1) for _ in range(S+1)]; bk=[[None]*(P+1) for _ in range(S+1)]
dp[0][0]=0
for i in range(S+1):
    for j in range(P+1):
        if dp[i][j]>=INF: continue
        for a in range(1,4):
            if i+a>S: break
            d=segs[i+a-1][1]-segs[i][0]
            for b in range(1,5):
                if j+b>P: break
                e=sum(ps[j:j+b])/rate
                c=abs(math.log(d/e))*(1+0.2*(a-1)+0.15*(b-1))+0.3*(a-1)+0.05*(b-1)
                if dp[i][j]+c<dp[i+a][j+b]: dp[i+a][j+b]=dp[i][j]+c; bk[i+a][j+b]=(a,b)
i,j=S,P; out=[]
while i>0:
    a,b=bk[i][j]; out.append((round(segs[i-a][0],2),round(segs[i-1][1],2),' '.join(pieces[j-b:j]))); i-=a; j-=b
out.reverse()
json.dump(out,open(sys.argv[1]+'/work/pieces.json','w',encoding='utf-8'),ensure_ascii=False)
print(S,P,len(out),round(dp[S][P],2))
for o in out: print(o[0],o[1],o[2][:60])
