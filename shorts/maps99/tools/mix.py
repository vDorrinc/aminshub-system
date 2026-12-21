"""Voice + synthesised music/city sounds + a few licensed sfx-kit accents -> out/mix.wav (timed from timing.json). Run from the project folder."""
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
mu*=.4
fx=np.zeros((N,2))
# city bed: low traffic hum + soft wind; busier during the car lines (4-5), quieter on the empty street
busy=np.interp(T,[0,S(4)-.5,S(4)+.5,S(6)-.5,S(6)+.5,DUR],[.5,.5,1.6,1.6,.5,.5])
hum=flt(rng.standard_normal((N,2)),[60,500],'band'); fx+=hum*.010*busy[:,None]
w=flt(rng.standard_normal((N,2)),[300,2500],'band'); fx+=w*.0025*(1+.5*np.sin(2*np.pi*T/5.3))[:,None]
def kit(n):
    x=dec([p for p in glob.glob('../../sfx-kit/**/*',recursive=True) if os.path.basename(p).startswith(n+'.')][0]); return x/np.abs(x).max()
def peak(x,a,g): put(fx,x,a-np.argmax(np.abs(x).max(1))/SR,g)
def pop(a,g=.05):
    t=np.arange(int(.12*SR))/SR; put(fx,np.sin(2*np.pi*np.cumsum(420+900*t/.12)/SR)*np.exp(-t*38)*np.clip(t/.002,0,1),a,g)
def ping(a,g=.03,f=1320):
    t=np.arange(int(.35*SR))/SR; put(fx,(np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*1.5*t))*np.exp(-t*12)*np.clip(t/.002,0,1),a,g)
def step(a,g):
    t=np.arange(int(.09*SR))/SR; put(fx,flt(rng.standard_normal(len(t)),[150,1800],'band')*np.exp(-t*60),a,g)
def rattle(a,b,g):
    n=int((b-a)*SR); t=np.arange(n)/SR; x=flt(rng.standard_normal(n),[700,5000],'band')*(.5+.5*np.abs(np.sin(2*np.pi*6.5*t)))**3; e=np.clip(t/.3,0,1)*np.clip((b-a-t)/.3,0,1); put(fx,x*e,a,g)
def whoosh(a,g):
    n=int(1.6*SR); t=np.arange(n)/SR; x=flt(rng.standard_normal(n),[200,1500],'band')*np.exp(-((t-.8)/.32)**2); pan=np.clip((t-.2)/1.2,0,1); put(fx,np.stack([x*(1-pan),x*pan],1),a,g)
def idle(a,b,g):
    n=int((b-a)*SR); t=np.arange(n)/SR; x=(np.sin(2*np.pi*38*t)+.5*np.sin(2*np.pi*76*t))*(1+.2*np.sin(2*np.pi*3*t)); e=np.clip(t/.8,0,1)*np.clip((b-a-t)/.8,0,1); put(fx,flt(x,200,'low')*e,a,g)
def horn(a,g):
    t=np.arange(int(.35*SR))/SR; put(fx,np.sign(np.sin(2*np.pi*420*t))*.5*np.clip(t/.01,0,1)*np.clip((.35-t)/.05,0,1),a,g)
# walking: footsteps + cart wheel rattle (hook, then from the walk start; not in lines 4-5)
def walk(a,b):
    k=a
    while k<b: step(k,.05); k+=.475
    rattle(a,b,.010)
walk(0,S(2)-.2); walk(at(3,'হাঁটতে'),S(4)-.3); walk(S(6),S(8)); walk(S(8),at(8,'ঢাকায়'))
# phones: pop as they land, then a soft chime when the screens light
a=at(2,'নিরানব্বইটা')
while a<at(2,'ফোন')+.3: pop(a,.016); a+=.09
ping(at(2,'চালু'),.04,1568); ping(at(2,'চালু')+.12,.03,2093)
# line 4: passing cars, pins ping as phones report
for i in range(9): whoosh(S(4)+.4+i*1.35,.10)
for i in range(8): ping(at(4,'যাদের')+.25+i*.05,.018,1320+i*60)
# line 5: jam (idle engines, one horn)
idle(S(5)+1,S(6),.05); horn(at(5,'লম্বা')+.3,.018)
# line 6: 99 pins
for i in range(14): ping(at(6,'নিরানব্বইটা')+i*.06,.012,1200+i*40)
for i in range(10): pop(at(6,'নিরানব্বইটা',1)-.3+i*.07,.015)
# line 7: reroute
for i in range(4): whoosh(S(7)+.8+i*1.6,.07)
sw,air=kit('trans_small_sweep'),kit('trans_air_woosh')
for a in(S(2),S(3),S(4),S(5),S(6),S(7),S(8),S(9)): peak(sw,a+.05,.07)
for a in(at(1,'ফাঁকা')-.25,at(5,'রাস্তাটা')-.2,at(6,'ফাঁকা')-.2,at(7,'ফলে')-.2,at(8,'ঢাকায়')-.2): peak(air,a,.09)
bh=kit('acc_short_bass_hit'); peak(bh,at(1,'লাল'),.18); peak(bh,at(6,'নিরানব্বইটা',1),.16)
for a in(at(1,'নিরানব্বইটা'),at(1,'কীভাবে'),at(2,'দুই'),at(2,'জার্মানির'),at(2,'শিল্পী'),at(2,'আলাদা'),at(3,'লাল'),at(3,'ধীরে'),at(3,'ফাঁকা'),at(4,'গুগল'),at(4,'নাম-পরিচয়'),at(4,'কোথায়'),at(4,'জোরে'),at(5,'অনেকগুলো'),at(5,'ধীরে'),at(5,'লম্বা'),at(5,'সবুজ'),at(5,'হলুদ'),at(5,'লাল'),at(6,'হাঁটার'),at(6,'গুগলের'),at(6,'লাল'),at(7,'অন্য'),at(7,'আরও'),at(7,'গুগলের'),at(8,'রাগ'),at(8,'গাড়ি'),at(8,'ঠেলাগাড়ি'),at(8,'উট'),at(8,'নতুন'),at(8,'লাল'),at(9,'নদীতে'),at(9,'মাটির')): pop(a)
env=np.sqrt(np.maximum(flt((vo**2).mean(1),5,'low',1),0)); duck=1-.45*np.clip(env/.06,0,1)
out=vo+mu*duck[:,None]+fx*(1-.25*np.clip(env/.06,0,1))[:,None]; out*=np.interp(T,[0,.05,DUR-.7,DUR],[0,1,1,0])[:,None]
print('music under voice dB',round(20*np.log10(rms(vo)/np.sqrt(np.mean((mu*duck[:,None])**2))),1))
wavfile.write('out/mix.wav',SR,(out/np.abs(out).max()*.9*32767).astype('int16'))
