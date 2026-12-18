"""Sound for the Jackpot map test: synthesised score + a few licensed Mixkit accents from sfx-kit. No recordings of the coded songs."""
import sys,os,subprocess,glob,numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
SR=48000; DUR=30.0; N=int(SR*DUR); D=sys.argv[1]; KIT=sys.argv[2]; rng=np.random.default_rng(1971)
out=np.zeros((N,2)); T=np.arange(N)/SR
flt=lambda x,f,k,o=2:sosfilt(butter(o,f,k,fs=SR,output='sos'),x,axis=0)
def put(x,at,g=1,pan=0):
    i=int(at*SR); x=x if x.ndim==2 else np.stack([x*(1-max(0,pan)),x*(1+min(0,pan))],1)
    j0=max(0,-i); n=min(len(x)-j0,N-max(i,0)); out[max(i,0):max(i,0)+n]+=x[j0:j0+n]*g
def kit(name):
    f=[p for p in glob.glob(KIT+'/**/*',recursive=True) if os.path.basename(p).startswith(name+'.')][0]
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    x=np.frombuffer(b,np.float32).reshape(-1,2).astype(float); return x/np.abs(x).max()
def curve(*k): return np.interp(T,[a for a,_ in k],[b for _,b in k])
hz=lambda m:440*2**((m-69)/12)
# pad: Dm → Bb → Gm → A, detuned saws, very soft
def pad(notes,a,b,g,cut):
    n=int((b-a+2.4)*SR); t=np.arange(n)/SR; e=np.clip(t/1.6,0,1)*np.clip((n/SR-t)/2.4,0,1); L=np.zeros((n,2))
    for m in notes:
        for c,det in enumerate((-.05,.05)):
            for h in range(1,9): L[:,c]+=np.sin(2*np.pi*hz(m+det)*h*t+rng.random()*6)/h**1.7
    put(flt(L,cut,'low')*e[:,None],a,g)
pad([38,50,57,62],0,5,.026,700); pad([34,50,58,65],5,11,.028,900); pad([31,50,55,62],11,18,.026,700); pad([38,45,53,57],18,23,.028,800); pad([38,50,57,62,69],23.1,29,.034,1300)
# pulse: muffled low pluck, 96 bpm, doubling before the strike; silent half-beat before 23.0
def pluck(m,g,tau=.22):
    t=np.arange(int(.9*SR))/SR; return (np.sin(2*np.pi*hz(m)*t)+.4*np.sin(4*np.pi*hz(m)*t)*np.exp(-t/.08))*np.exp(-t/tau)*np.clip(t/.004,0,1)*g
b=60/96; t=5.0
while t<22.4:
    step=b/2 if t>=20 else b; put(pluck(38 if t<5 or 11<t else 34,.09+.08*max(0,(t-18)/4.5)),t); t+=step
# air and water
wind=flt(rng.standard_normal((N,2)),[120,600],'band'); out+=wind*(curve((0,.02),(5,.02),(8,.05),(11,.03),(14,.012),(30,.01))[:,None])
lap=flt(rng.standard_normal((N,2)),[300,1800],'band'); s=(.5+.5*np.sin(2*np.pi*T/2.7))**3+.5*(.5+.5*np.sin(2*np.pi*T/3.9+1))**3
out+=lap*(s*curve((0,0),(12.8,0),(14,.022),(17.5,.018),(19,.03),(22.6,.03),(23,.01),(26,.03),(30,.02)))[:,None]
# radio tuning as midnight comes
n=int(2.6*SR); r=flt(rng.standard_normal(n),[900,2600],'band')*(.4+.6*(flt(rng.standard_normal(n),9,'low')>0)); tt=np.arange(n)/SR
r=r*.5+.16*np.sin(2*np.pi*np.cumsum(1150+500*np.sin(2*np.pi*.7*tt)+260*np.sin(2*np.pi*2.3*tt))/SR); put(r*np.clip(tt/.2,0,1)*np.clip((2.6-tt)/.9,0,1),18.4,.075)
put(kit('trans_air_woosh'),4.9,.17); put(kit('acc_suspense_swell'),0,.10)
def ping(m,at,g,pan=0):
    t=np.arange(int(2*SR))/SR; put(sum(np.sin(2*np.pi*hz(m)*k*t)*a*np.exp(-t*d) for k,a,d in((1,1,2.2),(2.76,.35,5),(5.4,.15,9)))*np.clip(t/.002,0,1),at,g,pan)
ping(74,.5,.05); ping(77,10.3,.05); ping(69,13.0,.055)
rs=kit('acc_riser_short'); pk=int(np.argmax(np.abs(rs).max(1))); put(rs,22.75-pk/SR,.20)
out[int(22.78*SR):int(22.99*SR)]*=.12                       # a breath before the strike
im=kit('acc_deep_impact'); pk=int(np.argmax(np.abs(im).max(1))); put(im[max(0,pk-int(.03*SR)):],22.97,.62)
t=np.arange(int(3.5*SR))/SR; put(np.sin(2*np.pi*np.cumsum(62*np.exp(-t*1.1)+27)/SR)*np.exp(-t*1.1),23.0,.42)
for i,(d,p) in enumerate(((.0,.5),(.13,-.3),(.27,.2),(.42,-.5))): x=flt(rng.standard_normal(int(1.8*SR)),220,'low')*np.exp(-np.arange(int(1.8*SR))/SR*2.6); put(x,23+d,.5,p)
ping(62,26.6,.06); ping(74,26.6,.035)
out*=curve((0,0),(.15,1),(28.6,1),(30,0))[:,None]; out/=np.abs(out).max()/.8
wavfile.write(D+'/out/mix.wav',SR,(out*32767).astype('int16')); print('mix ok')
