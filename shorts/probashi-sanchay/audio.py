"""No-voice mix: original tune + synthesised cartoon sounds + a few kit SFX. -14 LUFS / -1 dBTP."""
import numpy as np, soundfile as sf, sys, subprocess, json, pyloudnorm as pyln
from scipy.signal import butter, sosfilt
sys.path.insert(0, r"C:\Meftahul Amin\sfx-kit"); from sfxkit import load_sfx, place, SR
import os; T=25.0; N=int(T*SR); rng=np.random.default_rng(3); mus=np.zeros((N,2)); fx=np.zeros((N,2)); W=r"C:\Meftahul Amin\shorts\probashi-sanchay\work"
os.makedirs(W,exist_ok=True)
def add(tr,x,t,g=1,pan=0):
    i=int(t*SR); x=x[:max(0,N-i)]; tr[i:i+len(x)]+=np.stack([x*(1-pan)**.5,x*(1+pan)**.5],1)*g
tt=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
def bp(x,a,b): return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def mar(m,d=.7): t=tt(d);f=hz(m);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*4*f*t)*np.exp(-t*22))*np.exp(-t*6.5)*np.minimum(1,t/.003)
def pluck(m,d=1.0): t=tt(d);f=hz(m);return sum(np.sin(2*np.pi*f*k*t)/k**1.6*np.exp(-t*(3+k*1.6)) for k in range(1,6))*np.minimum(1,t/.004)
def bass(m,d=.45): t=tt(d);f=hz(m);return (np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t))*np.exp(-t*5)*np.minimum(1,t/.006)
def shk(): t=tt(.06);return bp(rng.normal(0,1,len(t)),5000,11000)*np.exp(-t*70)
# tune, 120 bpm eighths (.25 s): minor+plodding -> bouncy major -> full; quiet hush at 20.2 before the idea
Am,F,C,G=(57,60,64),(53,57,60),(60,64,67),(55,59,62)
prog=[Am,F,Am,F,Am,G,C]          # year 1: 7 bars of 1 s
prog+=[C,G,Am,F,C,G,F]           # year 3
prog+=[C,G,Am,F,C,G]             # year 5
prog+=[None,F,G,C,C]             # hush, idea, ending
mel=[7,4,2,4, 9,7,4,2, 7,9,12,9, 11,7,4,7]
for b,ch in enumerate(prog):
    if ch is None: add(mus,pluck(72,1.4),b+.1,.12); continue
    y3,y5=b>=7,b>=14; e=.75 if b<7 else 1
    add(mus,bass(ch[0]-12),b,.5*e)
    if y3: add(mus,bass(ch[2]-24+12-12+12),b+.5,.28)
    for k in range(4):
        if b<5 and k%2: continue
        add(mus,pluck(ch[k%3]+(12 if y3 else 0)),b+k*.25,.17*e,pan=(-.3,.3,-.1,.2)[k])
    if y3 and b<24:
        for k in range(4):
            if (b+k)%3!=2 or y5: add(mus,mar(72+[0,2,4,5,7,9,11,12][[7,4,2,4,5,7,4,2,7,5,4,2][(b*4+k)%12]] if ch in(C,F) else ch[k%3]+12),b+k*.25,.13,pan=.15)
    if y5:
        for k in range(4): add(mus,shk(),b+k*.25+.125,.10,pan=.35)
for m in(60,64,67,72,76): add(mus,pluck(m,2),24.0-.25+m*.002,.13)
# cartoon sounds
def pop(f=520): t=tt(.13);return np.sin(2*np.pi*(f*t+f*3*t*t))*np.exp(-t*30)
def coin(): t=tt(.5);return (np.sin(2*np.pi*1568*t)*(t<.07)+np.sin(2*np.pi*2093*t)*(t>=.07))*np.exp(-np.maximum(0,t-.07)*9)
def thud(): t=tt(.35);return np.sin(2*np.pi*(95*t-60*t*t))*np.exp(-t*14)+.5*bp(rng.normal(0,1,len(t)),300,2500)*np.exp(-t*40)
def step(): t=tt(.05);return bp(rng.normal(0,1,len(t)),400,1800)*np.exp(-t*80)
def grumble(d,p=125,seed=0):   # wordless boss mumble (no real speech)
    r=np.random.default_rng(seed);t=tt(d);f=p*(1+.25*np.interp(t,np.linspace(0,d,9),r.uniform(-1,1,9)));s=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.5
    return (bp(s,350,900)+.6*bp(s,1100,2100))*(.35+.65*np.abs(np.sin(2*np.pi*4.6*t)))*np.minimum(1,np.minimum(t/.03,(d-t)/.08))
def ding(): t=tt(1.4);return (np.sin(2*np.pi*1319*t)+.6*np.sin(2*np.pi*1976*t))*np.exp(-t*4)
def ring(): t=tt(.42);return (np.sin(2*np.pi*880*t)+np.sin(2*np.pi*1108*t))*(np.sin(2*np.pi*22*t)>0)*np.minimum(1,(.42-t)/.03)*.5
def swish(d=.35): t=tt(d);return bp(rng.normal(0,1,len(t)),700,4200)*np.sin(np.pi*t/d)**2
PAY=[.35,2.6,5.0,7.6,9.2,10.8,12.4]; PAY_TOP=PAY+[14.8,16.3]
for q in PAY_TOP: add(fx,pop(600),q-.3,.30,.15); add(fx,swish(.45),q+.05,.22,.3)          # pay arrives, flies home
for q in PAY: add(fx,coin(),q+.77,.14,-.3)                                               # bottom: one coin into the clay bank
for q in(8.4,11.6): add(fx,pop(380),q,.35,-.3)                                           # new clay bank appears
for q in(1.9,2.9,9.9,17.9): add(fx,pop(520),q,.30)                                       # speech bubbles
add(fx,grumble(1.0,p=230,seed=4),2.95,.30,.3); add(fx,grumble(.8,p=320,seed=5),9.95,.26,.3)   # wordless family voices
add(fx,grumble(.9,p=150,seed=6),17.95,.28,-.1)
add(fx,ring(),9.75,.12,.4); add(fx,ring(),10.25,.09,.4)                                  # child's call
add(fx,swish(),13.87,.35); add(fx,pop(330),14.07,.5)                                     # back home: the shop
add(fx,thud(),14.35,.45,.3)                                                              # suitcase
add(fx,pop(280),17.1,.3,-.2)                                                             # empty wallet
for q in np.arange(17.5,20.2,.09): t=tt(.05); add(fx,bp(rng.normal(0,1,len(t)),900,2600)*np.sin(np.pi*t/.05),q,.05,-.2)   # moth flutter
for q in(14.9,15.7,16.6,17.4): add(fx,coin(),q,.11,-.1)
for q in np.arange(16.3,19.5,.39): add(fx,step(),q,.22)
add(fx,ding(),21.0,.2); add(fx,pop(400),21.6,.3); add(fx,coin(),22.65,.16)
V=-18
for n,q,l,m in(('amb_city_light_traffic',0,-27,14.2),):
    a=load_sfx(n,V,l,fade_in=.2,fade_out=.4,max_len=m); place(fx,a,q)
mt=pyln.Meter(SR); mus*=10**((-19-mt.integrated_loudness(mus))/20); mix=mus+fx
mix[-int(.5*SR):]*=np.linspace(1,0,int(.5*SR))[:,None]; mix[:240]*=np.linspace(0,1,240)[:,None]
g=10**((-14-mt.integrated_loudness(mix))/20); sf.write(W+r'\pre.wav',(mix*g).astype(np.float32),SR,subtype='FLOAT')
subprocess.run(['ffmpeg','-v','error','-y','-i',W+r'\pre.wav','-af','aresample=192000,alimiter=limit=0.84:attack=2:release=60:level=false,aresample=48000','-c:a','aac','-b:a','256k',W+r'\mix.m4a'],check=True)
e=subprocess.run(['ffmpeg','-nostats','-i',W+r'\mix.m4a','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr; print(e[e.rindex('Summary'):])
print('music vs fx LUFS',round(mt.integrated_loudness(mus),1),round(mt.integrated_loudness(fx),1))
