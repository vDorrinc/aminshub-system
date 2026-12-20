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
tense=np.interp(T,[at(7,'নব্বইয়ের'),at(7,'অগভীর'),S(8),S(8)+1],[1,.35,.35,1]); mu*=.4*tense[:,None]
fx=np.zeros((N,2))
# outdoor bed: soft wind + a few synth birds
w=flt(rng.standard_normal((N,2)),[300,2500],'band'); fx+=w*.003*(1+.5*np.sin(2*np.pi*T/5.3))[:,None]
def bird(a,g=.012):
    t=np.arange(int(.16*SR))/SR; f=2600+900*np.sin(2*np.pi*14*t); put(fx,np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/.16)**2,a,g)
for a in np.arange(1.2,DUR-2,4.7)+rng.random(len(np.arange(1.2,DUR-2,4.7)))*2: bird(a); bird(a+.22,.009)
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
# pumping strokes: clank at the bottom of each stroke, water pouring
def strokes(a,b,per,ph=0):
    k=a
    while k<b: clank(k,.035); k+=per
strokes(at(1,'চাপ')+.55,S(2)-.2,1.1); pour(at(1,'চাপ')+.4,S(2),.02)
strokes(at(5,'চাপ')+.7,S(6)-.2,1.4); pour(at(5,'তোলে')+.2,S(6),.018)
strokes(at(6,'যত'),S(7)-.2,.55)
# drilling: thump on each down stroke, mud splashes
k=at(2,'ওঠানামা')
while k<S(4): thud(k,.12); k+=.9
k=at(2,'কাদাপানি')
while k<S(4): pour(k,k+.25,.012); k+=.9
# water level drains (dry season)
t=np.arange(int(2.2*SR))/SR; put(fx,flt(rng.standard_normal(len(t)),300,'low')*np.sin(np.pi*t/2.2)*(1-t/2.2),at(6,'শুকনো'),.5)
sw,air=kit('trans_small_sweep'),kit('trans_air_woosh')
for a in(S(2),S(4),S(5),S(6),S(8),S(9)): peak(sw,a+.05,.07)
for a in(at(1,'কিন্তু')+.4,S(7)+.5,at(7,'নব্বইয়ের')+.3,at(8,'গভীর')+.4): peak(air,a,.09)
peak(kit('acc_short_bass_hit'),at(7,'আর্সেনিক'),.20)
for a in(at(1,'হাতল'),at(2,'বাঁশের'),at(2,'হাত'),at(3,'বালির'),at(3,'পানি'),at(4,'বন্ধ'),at(4,'ছিদ্রওয়ালা'),at(4,'ঢোকে'),at(5,'পিস্টন'),at(5,'পাতলা'),at(5,'বাতাস',1),at(5,'ভাল্ভ'),at(6,'সাত'),at(6,'শুকনো'),at(7,'পুকুরের'),at(8,'লাল'),at(8,'সবুজ'),at(8,'গভীর'),at(8,'নিরাপদ'),at(9,'কাপ্তাই'),at(9,'ষাট')): pop(a)
a=at(7,'বসল')
while a<at(7,'কোটি'): pop(a,.018); a+=.12
env=np.sqrt(np.maximum(flt((vo**2).mean(1),5,'low',1),0)); duck=1-.45*np.clip(env/.06,0,1)
out=vo+mu*duck[:,None]+fx*(1-.25*np.clip(env/.06,0,1))[:,None]; out*=np.interp(T,[0,.05,DUR-.7,DUR],[0,1,1,0])[:,None]
print('music under voice dB',round(20*np.log10(rms(vo)/np.sqrt(np.mean((mu*duck[:,None])**2))),1))
wavfile.write('out/mix.wav',SR,(out/np.abs(out).max()*.9*32767).astype('int16'))
