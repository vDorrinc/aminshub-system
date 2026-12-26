"""Voice + synthesised music/water/steel + a few licensed sfx-kit accents -> out/mix.wav (timed from timing.json). Run from the project folder."""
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
def noise(a,b,lo,hi,g,fi=.3,fo=.4):
    n=int((b-a)*SR); t=np.arange(n)/SR; put(fx,flt(rng.standard_normal((n,2)),[lo,hi],'band')*(np.clip(t/fi,0,1)*np.clip((n/SR-t)/fo,0,1))[:,None],a,g)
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
def bub(a,b,g,rate=9):
    k=a
    while k<b: 
        t=np.arange(int(.09*SR))/SR; f=300+500*rng.random(); put(fx,np.sin(2*np.pi*np.cumsum(f+f*1.6*t/.09)/SR)*np.exp(-t*45)*np.clip(t/.003,0,1),k,g*(.4+.6*rng.random())); k+=rng.exponential(1/rate)
def splash(a,g): noise(a,a+.9,500,6000,g,.01,.85); thud(a,g*1.4)
sw_=lambda t:1+.45*np.sin(2*np.pi*t/4.7)
bed=flt(rng.standard_normal((N,2)),[150,900],'band'); fx+=bed*.0035*sw_(T)[:,None]
aEnd=DUR-1.25
# 1 bottle pushed down, shoots up; room breaks the surface
bub(.4,2.4,.02); r=at(1,'ছেড়ে')+.55; bub(r+.1,r+.6,.04,25); splash(r+.42,.05); splash(at(1,'সেটাও')+.75,.07)
# 2 heavy, sand pours, sinks
thud(at(2,'ভারী'),.14); pour(at(2,'পেটে')-.1,at(2,'বালি')+.4,.022); bub(at(2,'আরও'),S(3)+.2,.03,14)
# 3 current, piles, concrete
noise(S(3),at(3,'তাই')+.3,120,700,.045); 
for i in range(4): thud(at(3,'পুঁতলেন')+.45+i*.45,.12); clank(at(3,'পুঁতলেন')+.45+i*.45,.02)
for i in range(4): thud(at(3,'কংক্রিট')+.1+i*.22,.07)
# 4 pressure creak, elephant, crack, burst
def groan(a,b,g,f=70):
    n=int((b-a)*SR); t=np.arange(n)/SR; put(fx,np.sin(2*np.pi*np.cumsum(f+14*np.sin(2*np.pi*t*.9))/SR)*np.sin(np.pi*t/t[-1])*(1+.6*np.sin(2*np.pi*t*17)),a,g)
groan(at(4,'প্রতি'),at(4,'টন'),.03); e=at(4,'হাতি'); thud(e-.1,.2)
def crack(a,g):
    t=np.arange(int(.12*SR))/SR; put(fx,flt(rng.standard_normal(len(t)),1800,'high')*np.exp(-t*60),a,g)
for i in range(9): crack(e+.15+i*.27+rng.random()*.1,.03+.004*i)
x=at(4,'টিকবে'); crack(x,.12); splash(x+.03,.08)
k=x
while k<x+.7: t=np.arange(int(.2*SR))/SR; f=2200+2600*rng.random(); put(fx,np.sin(2*np.pi*f*t)*np.exp(-t*30),k,.012); k+=.05
# 5 bends, elephant lands again, holds
groan(at(5,'সোজা'),at(5,'বাঁকানো')+.3,.03,90); thud(at(5,'চাপ')+.25,.16)
# 6 waves; map trip
noise(S(6),at(6,'পুরোটা'),250,2200,.018); thud(at(6,'সিঙ্গাপুরে')+.4,.10); noise(at(6,'তারপর'),S(7),200,1500,.016)
# 7 door and flood, then stairs and air
d0=at(7,'দরজা'); clank(d0,.03); noise(d0+.1,at(7,'তাই'),180,4500,.035,.2,.25); bub(d0+.3,at(7,'তাই'),.03,16)
k=at(7,'বন্ধ')
while k<at(7,'নিচে',1)+.3: thud(k,.03); k+=.33
noise(at(7,'নলে'),S(8),700,3500,.012)
# 8 rust crackle, zinc clamps
k=at(8,'পানি')
while k<at(8,'তাই'): crack(k,.012); k+=.09
for i in range(3): clank(at(8,'লাগালেন')+.25+i*.3,.045)
bub(at(8,'দস্তা',1),S(9),.012,8)
# 9 sea, calendar ticks, tsunami
noise(S(9),at(9,'ইথা'),200,1500,.022); a0=at(9,'মাত্র')-.2;a1_=at(9,'দিন')+.1
for i in range(18): pop(a0+(a1_-a0)*i/18,.018)
noise(at(9,'দুই'),at(9,'থামল')+.7,45,260,.10,.8,1.0); noise(at(9,'দুই'),at(9,'থামল')+.5,300,2600,.022,.8,.8)
# 10 room lowered, shark
splash(at(10,'পরে')+1.35,.05); bub(at(10,'আস্ত'),at(10,'মুরাকা'),.02); groan(at(10,'মাথার'),at(10,'যাচ্ছে')+.3,.04,46)
# 11 tremble, bottle again
q=at(11,'ভেসে'); 
for i in range(5): thud(q-.05+i*.24,.08*.8**i)
splash(aEnd+.38,.06)
for a in(S(1)+5,S(2),S(4),S(5),S(6),at(6,'পুরোটা'),S(7),at(7,'তাই'),S(8),at(8,'তাই'),S(9),S(10),at(10,'শুয়ে'),S(11)): peak(sw,a+.05,.06)
for a in(at(7,'তাই'),at(10,'মুরাকা')): peak(air,a+.05,.07)
for a in(at(4,'হাতি'),at(9,'সুনামি')): peak(hit,a,.16)
for q in((1,'লাফিয়ে'),(1,'এভাবে'),(2,'ভীষণ'),(2,'একশ'),(2,'তবু'),(2,'আরও'),(3,'স্রোত'),(3,'চারটা'),(3,'আটকে'),(4,'জানালা'),(4,'মিটার'),(4,'বর্গমিটারে'),(4,'পাঁচ',1),(5,'অ্যাক্রিলিক'),(5,'চার-পাঁচ'),(5,'খিলানের'),(5,'বাঁক'),(6,'মাঝখানে'),(6,'বানাবেনই'),(6,'সিঙ্গাপুরে'),(7,'ঢুকবেন'),(7,'রাখলেন'),(7,'ঘোরানো'),(7,'থেকেই'),(8,'নোনা'),(8,'খেয়ে'),(8,'ক্ষয়ে'),(8,'বেঁচে'),(9,'যদি'),(9,'থামল'),(9,'এক'),(10,'বেঁচে'),(10,'আস্ত'),(10,'হাঙর'),(10,'এক'),(10,'পঞ্চাশ'),(11,'থাকবেন'),(11,'ভেসে')): pop(at(*q))
env=np.sqrt(np.maximum(flt((vo**2).mean(1),5,'low',1),0)); duck=1-.45*np.clip(env/.06,0,1)
out=vo+mu*duck[:,None]+fx*(1-.25*np.clip(env/.06,0,1))[:,None]; out*=np.interp(T,[0,.05,DUR-.7,DUR],[0,1,1,0])[:,None]
print('fx under voice dB',round(20*np.log10(rms(vo)/np.sqrt(np.mean(fx**2))),1),'fx peak/voice peak',round(np.abs(fx).max()/np.abs(vo).max(),2))
for i,l in enumerate(L,1):
    a,b=int(l['s']*SR),int(l['e']*SR); r=lambda x:np.sqrt(np.mean(x[a:b]**2)); print('line',i,'fx under voice',round(20*np.log10(r(vo)/r(fx)),1),'fx peak/voice peak',round(np.abs(fx[a:b]).max()/np.abs(vo[a:b]).max(),2))
print('music under voice dB',round(20*np.log10(rms(vo)/np.sqrt(np.mean((mu*duck[:,None])**2))),1))
wavfile.write('out/mix.wav',SR,(out/np.abs(out).max()*.9*32767).astype('int16'))
