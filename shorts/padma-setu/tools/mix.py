"""Voice + synthesised music/water/hammer + a few licensed sfx-kit accents -> out/mix.wav (timed from timing.json). Run from the project folder."""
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
tense=np.interp(T,[S(7),at(7,'হঠাৎ'),S(8),S(8)+1],[1,.35,.35,1]); mu*=.4*tense[:,None]
# water bed, louder in river shots
fx=np.zeros((N,2)); w=flt(rng.standard_normal((N,2)),[250,1600],'band'); riv=np.full(N,.004)
for a,b in((0,S(3)),(at(9,'আর'),at(10,'কিন্তু'))): riv[int(a*SR):int(b*SR)]=.012
riv=flt(riv,3,'low',1); fx+=w*riv[:,None]*(1+.4*np.sin(2*np.pi*T/3.1))[:,None]
def kit(n):
    x=dec([p for p in glob.glob('../../sfx-kit/**/*',recursive=True) if os.path.basename(p).startswith(n+'.')][0]); return x/np.abs(x).max()
def peak(x,a,g): put(fx,x,a-np.argmax(np.abs(x).max(1))/SR,g)
def clang(a,g):
    t=np.arange(int(1.4*SR))/SR; x=sum(np.sin(2*np.pi*f*t)*q*np.exp(-t*d) for f,q,d in((212,.7,4),(547,.5,6),(983,.35,9),(1610,.25,13),(2740,.15,20)))+1.4*np.sin(2*np.pi*np.cumsum(70*np.exp(-t*8)+38)/SR)*np.exp(-t*7)+rng.standard_normal(len(t))*np.exp(-t*70)*.7
    put(fx,x*np.clip(t/.001,0,1),a,g)
def pop(a,g=.05):
    t=np.arange(int(.12*SR))/SR; put(fx,np.sin(2*np.pi*np.cumsum(420+900*t/.12)/SR)*np.exp(-t*38)*np.clip(t/.002,0,1),a,g)
sw,air=kit('trans_small_sweep'),kit('trans_air_woosh')
for a in(S(2),S(4),at(5,'আনা'),S(6),S(8),S(9),S(11)): peak(sw,a+.05,.07)
peak(air,at(1,'পিলার',1)+.5,.10); peak(air,at(10,'কিন্তু')+.5,.09); peak(air,at(3,'মানে')+.5,.09)
for n in range(3): clang(at(5,'ধাম',n),.20)
a=at(5,'একটু')+.42
while a<S(6)-.5: clang(a,.045); a+=.42
t6b,t6c=at(6,'তাই'),at(6,'ঠিক'); st=(t6c-t6b-.3)/6.6
for n in range(6): clang(t6b+.1+n*st+st*1.5,.06)
t=np.arange(int(1.6*SR))/SR; put(fx,flt(rng.standard_normal(len(t)),90,'low')*np.sin(np.pi*t/1.6),at(6,'পাশ')-.2,.9)
peak(kit('acc_short_bass_hit'),at(7,'কাদামাটির'),.20)
for a in(at(3,'নাম'),at(3,'তিন'),at(3,'একশ'),at(4,'বাষট্টি'),at(4,'ভার')+.2,at(7,'বাইশটা'),at(8,'মাঝখানে')+.2,at(8,'সিমেন্টের'),at(9,'দেড়শ'),at(11,'টিউবওয়েলে'),at(11,'ষাট')): pop(a)
ta,tb=at(9,'আর')+.35,S(10)-.35
for i in range(10): clang(ta+(tb-.6-ta)*i/9+.55,.03)
env=np.sqrt(np.maximum(flt((vo**2).mean(1),5,'low',1),0)); duck=1-.45*np.clip(env/.06,0,1)
out=vo+mu*duck[:,None]+fx*(1-.25*np.clip(env/.06,0,1))[:,None]; out*=np.interp(T,[0,.05,DUR-.7,DUR],[0,1,1,0])[:,None]
print('music under voice dB',round(20*np.log10(rms(vo)/np.sqrt(np.mean((mu*duck[:,None])**2))),1))
wavfile.write('out/mix.wav',SR,(out/np.abs(out).max()*.9*32767).astype('int16'))
