"""Voice + synthesised music/wind/steel + a few licensed sfx-kit accents -> out/mix.wav (timed from timing.json). Run from the project folder."""
import json,glob,os,subprocess,unicodedata,numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
SR=48000; J=json.load(open('timing.json',encoding='utf-8')); DUR=J['dur']; L=J['lines']; N=int(SR*DUR); T=np.arange(N)/SR; rng=np.random.default_rng(7)
flt=lambda x,f,k,o=2:sosfilt(butter(o,f,k,fs=SR,output='sos'),x,axis=0)
hz=lambda m:440*2**((m-69)/12)
def dec(f):
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,2).astype(float)
def put(bus,x,at,g=1):
    if x.ndim==1:x=np.stack([x,x],1)
    i=int(at*SR); j=max(0,-i); i=max(i,0); n=min(len(x)-j,N-i)
    if n>0: bus[i:i+n]+=x[j:j+n]*g
nf=lambda s:unicodedata.normalize('NFC',s).strip('।?!,')
def at(i,q,n=0):
    w=L[i-1]['w']; m=[a for a in w if nf(a[0])==nf(q)]
    if len(m)<=n: m=[a for a in w if nf(a[0]).startswith(nf(q))]
    return m[n][1]
S=lambda i:L[i-1]['s']
rms=lambda x:np.sqrt(np.mean(x[np.abs(x).max(1)>.01]**2))
# voice, every line at the same level
vo=np.zeros((N,2))
for i,l in enumerate(L,1):
    f=f'voice/l{i}.mp3'
    if os.path.exists(f): x=dec(f)[:int((l['e']-l['s'])*SR)]; x=x*(.1/rms(x)); x[-400:]*=np.linspace(1,0,400)[:,None]; put(vo,x,l['s'])
vo=flt(vo,75,'high')
# music: warm pad + light marimba pulse, about 22 dB under the voice, ducked
mu=np.zeros((N,2)); bar=60/92*4; CH=[[50,57,62,66],[47,54,62,66],[43,50,59,62],[45,52,61,64]]
def pad(ns,a,d):
    n=int((d+1.2)*SR); t=np.arange(n)/SR; e=np.clip(t/.9,0,1)*np.clip((n/SR-t)/1.2,0,1)
    x=sum(np.sin(2*np.pi*hz(m+dt)*h*t+rng.random()*6)/h**2 for m in ns for dt in(-.04,.04) for h in range(1,5)); put(mu,x*e,a,.010)
def mar(m,a,g):
    t=np.arange(int(.6*SR))/SR; put(mu,(np.sin(2*np.pi*hz(m)*t)*np.exp(-t/.16)+.3*np.sin(2*np.pi*hz(m)*3.9*t)*np.exp(-t/.04))*np.clip(t/.003,0,1),a,g)
k=0
while k*bar<DUR:
    c=CH[k%4]; pad(c,k*bar,bar)
    for s,n in enumerate((0,2,1,3,2,1,3,2)): mar(c[n]+12,k*bar+s*bar/8,.055 if s%4==0 else .034)
    k+=1
tense=np.interp(T,[S(11)-.2,S(11)+.4,at(11,'তাই'),S(12)],[1,.45,.45,1]); mu*=.4*tense[:,None]
fx=np.zeros((N,2))
# outdoor bed + storm wind where the picture is a storm
w=flt(rng.standard_normal((N,2)),[300,2500],'band'); fx+=w*.003*(1+.5*np.sin(2*np.pi*T/5.3))[:,None]
def gust(a,b,g):
    e=np.interp(T,[a-.3,a+.3,b-.3,b+.3],[0,1,1,0])*(1+.55*np.sin(2*np.pi*T/1.9)); fx[:]+=.013*(flt(w,900,'low')*3+flt(w,[500,900],'band')*1.2)*(e*g)[:,None]
def kit(n):
    x=dec([p for p in glob.glob('../../sfx-kit/**/*',recursive=True) if os.path.basename(p).startswith(n+'.')][0]); return x/np.abs(x).max()
def peak(x,a,g): put(fx,x,a-np.argmax(np.abs(x).max(1))/SR,g)
def clank(a,g):
    t=np.arange(int(.5*SR))/SR; x=sum(np.sin(2*np.pi*f*t)*q*np.exp(-t*d) for f,q,d in((330,.6,14),(880,.4,20),(1720,.25,30)))+rng.standard_normal(len(t))*np.exp(-t*90)*.5
    put(fx,x*np.clip(t/.001,0,1),a,g)
def thud(a,g):
    t=np.arange(int(.35*SR))/SR; put(fx,np.sin(2*np.pi*np.cumsum(110*np.exp(-t*10)+45)/SR)*np.exp(-t*12)+flt(rng.standard_normal(len(t)),400,'low')*np.exp(-t*25)*.6,a,g)
def pop(a,g=.05):
    t=np.arange(int(.12*SR))/SR; put(fx,np.sin(2*np.pi*np.cumsum(420+900*t/.12)/SR)*np.exp(-t*38)*np.clip(t/.002,0,1),a,g)
def pour(a,b,g):
    n=int((b-a)*SR); x=flt(rng.standard_normal((n,2)),[500,4000],'band')*(1+.5*np.sin(2*np.pi*np.arange(n)/SR*7))[:,None]; e=np.clip(np.arange(n)/SR/.3,0,1)*np.clip((n/SR-np.arange(n)/SR)/.4,0,1); put(fx,x*e[:,None],a,g)
sw,air,hit=kit('trans_small_sweep'),kit('trans_air_woosh'),kit('acc_short_bass_hit')
# 1 storeys stack up, faster and faster
k=.15; d=.42
while k<S(2)-.2: thud(k,.055); k+=d; d=max(.13,d*.93)
# 3 bricks fall, steel rises, glass clips on
for i in range(14): thud(S(3)+.7+i*.12+rng.random()*.06,.06+.05*rng.random())
k=at(3,'দাঁড়')-.3
while k<at(3,'কঙ্কাল')+.7: clank(k,.026); k+=.21
k=at(3,'কাচের')
while k<S(4)-.2: pop(k,.012); k+=.14
# 4 building sinks: low rumble
t=np.arange(int(2.2*SR))/SR; put(fx,flt(rng.standard_normal(len(t)),110,'low')*np.sin(np.pi*t/2.2),at(4,'বসে')-.1,.5)
# 5 piles driven
k=at(5,'তিনশ')-.1
while k<S(6)-.4: thud(k,.10); clank(k,.010); k+=.33
# wind and storm
for a,b,g in((S(6),S(7),1.0),(S(7)+.2,S(8),.35),(S(8),at(8,'চূড়ার'),1.2),(at(8,'চূড়ার'),S(9),.5),(at(12,'দুই'),at(12,'আর'),1.1)): gust(a,b,g)
# 8 damper: slow groan on every swing
k=at(8,'দালান')
while k<S(9)-.5:
    t=np.arange(int(1.1*SR))/SR; put(fx,np.sin(2*np.pi*np.cumsum(62+10*np.sin(np.pi*t/1.1))/SR)*np.sin(np.pi*t/1.1)**2,k,.05); k+=1.35
# 9 lift hum, axe, rope snap, brake
def hum(a,b,g):
    n=int((b-a)*SR); t=np.arange(n)/SR; put(fx,(np.sin(2*np.pi*98*t)+.4*np.sin(2*np.pi*196*t))*np.clip(t/.3,0,1)*np.clip((n/SR-t)/.2,0,1),a,g)
sn=at(9,'ছিঁড়লে',1); hum(at(9,'লিফটে'),at(9,'আঠারোশ'),.012); hum(at(9,'আজও'),sn,.012)
def snap(a,g):
    t=np.arange(int(.25*SR))/SR; put(fx,flt(rng.standard_normal(len(t)),900,'high')*np.exp(-t*45)+np.sin(2*np.pi*np.cumsum(900*np.exp(-t*14)+90)/SR)*np.exp(-t*16),a,g)
ax=at(9,'কাটিয়েছিলেন'); snap(ax+.03,.08); thud(ax+.27,.12); snap(sn,.08)
b0=sn+1.4; b1=at(9,'কামড়ে'); n=int((b1-b0+.2)*SR); t=np.arange(n)/SR
put(fx,(flt(rng.standard_normal(n),[2300,4200],'band')*.8+np.sin(2*np.pi*np.cumsum(1500-500*t/t[-1])/SR)*.18)*np.clip(t/.03,0,1)*(1-t/t[-1]),b0,.022); thud(b1,.12); clank(b1,.04)
hum(at(10,'তাই')+.3,at(10,'নেমে'),.010); hum(at(10,'বদলাতে'),S(11)-.1,.010)
# 11 fire crackle, stairwell air
n=int((S(12)-S(11)+.2)*SR); t=np.arange(n)/SR; e=np.interp(t,[0,.5,at(11,'তাই')-S(11),n/SR],[0,1,.6,0]); cr=flt((rng.random(n)<.0006)*rng.standard_normal(n)*9,1200,'high')+flt(rng.standard_normal(n),500,'low')*.25
put(fx,np.tanh(cr*.6)*e,S(11)-.2,.05)
k=at(11,'তখন')+.4
while k<at(11,'তাই'): pop(k,.012); k+=.33
pour(at(11,'বাতাস'),S(12),.014)
for a in(S(2),S(3),S(5),at(5,'তাইওয়ানের'),S(7),S(9),at(9,'আঠারোশ'),at(9,'আজও'),S(10),S(12)): peak(sw,a+.05,.07)
for a in(at(5,'তিনশ'),at(6,'দালানের'),at(8,'চূড়ার'),at(12,'দুই'),at(12,'আর')): peak(air,a+.05,.08)
for a in(at(2,'দেয়ালই'),at(8,'ছয়শ')): peak(hit,a,.18)
for q in((1,'একশ'),(2,'ষোলো'),(2,'ছয়'),(2,'ঘর'),(3,'ইস্পাতের'),(3,'ভার'),(4,'বিশ'),(5,'তাইপে'),(5,'তিনশ'),(5,'পাথর'),(6,'বাতাস'),(6,'ঘূর্ণি'),(7,'সিঁড়ির'),(7,'কমে'),(9,'আঠারোশ'),(9,'এলিশা'),(9,'পড়েনি'),(9,'ব্রেক'),(10,'ওজনেই'),(10,'মাঝপথে'),(11,'আগুন'),(11,'সিঁড়ি'),(12,'একশ'),(12,'দুলেছিল'),(12,'আজও'),(12,'দুলতে')): pop(at(*q))
env=np.sqrt(np.maximum(flt((vo**2).mean(1),5,'low',1),0)); duck=1-.45*np.clip(env/.06,0,1)
out=vo+mu*duck[:,None]+fx*(1-.25*np.clip(env/.06,0,1))[:,None]; out*=np.interp(T,[0,.05,DUR-.7,DUR],[0,1,1,0])[:,None]
print('fx under voice dB',round(20*np.log10(rms(vo)/np.sqrt(np.mean(fx**2))),1),'fx peak/voice peak',round(np.abs(fx).max()/np.abs(vo).max(),2))
for i,l in enumerate(L,1):
    a,b=int(l['s']*SR),int(l['e']*SR); r=lambda x:np.sqrt(np.mean(x[a:b]**2)); print('line',i,'fx under voice',round(20*np.log10(r(vo)/r(fx)),1),'fx peak/voice peak',round(np.abs(fx[a:b]).max()/np.abs(vo[a:b]).max(),2))
print('music under voice dB',round(20*np.log10(rms(vo)/np.sqrt(np.mean((mu*duck[:,None])**2))),1))
wavfile.write('out/mix.wav',SR,(out/np.abs(out).max()*.9*32767).astype('int16'))
