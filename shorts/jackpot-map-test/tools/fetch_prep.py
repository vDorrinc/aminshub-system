"""Map data for the Jackpot test. Elevation: AWS Terrain Tiles. Imagery: EOX Sentinel-2 cloudless 2016 (CC BY 4.0).
Writes assets/{world,region,bengal}.jpg, assets/{region,bengal}_h.bin, assets/meta.json; logs URLs in raw/manifest.jsonl"""
import sys,os,io,json,math,time,datetime,urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
from scipy import ndimage as ni
Image.MAX_IMAGE_PIXELS=None
D=sys.argv[1]; RAW=D+'/raw'; OUT=D+'/assets'
LOG=open(RAW+'/manifest.jsonl','a')
S2='https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'
TE='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
def get(u):
    for k in range(5):
        try:
            b=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'map-film/1.0'}),timeout=90).read()
            LOG.write(json.dumps({'url':u,'bytes':len(b),'date':datetime.date.today().isoformat()})+'\n'); return b
        except Exception:
            if k==4: raise
            time.sleep(2+3*k)
def txy(lon,lat,z):
    n=2**z; return (lon+180)/360*n,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
def mosaic(name,t,z,box,ext):
    """exact crop to box, in Web Mercator"""
    f=f'{RAW}/{name}.{ext}'
    if os.path.exists(f): return Image.open(f).convert('RGB')
    W,S,E,N=box; x0,y0=txy(W,N,z); x1,y1=txy(E,S,z); a,b,c,d=int(x0),int(y0),min(int(x1),2**z-1),min(int(y1),2**z-1)
    im=Image.new('RGB',((c-a+1)*256,(d-b+1)*256)); jobs=[(x,y) for y in range(b,d+1) for x in range(a,c+1)]
    with ThreadPoolExecutor(8) as ex:
        for (x,y),r in ex.map(lambda j:(j,get(t.format(z=z,x=j[0],y=j[1]))),jobs):
            im.paste(Image.open(io.BytesIO(r)).convert('RGB'),((x-a)*256,(y-b)*256))
    im=im.crop(tuple(round(v*256) for v in (x0-a,y0-b,x1-a,y1-b))); im.save(f,**({'quality':94} if ext=='jpg' else {}))
    print(name,im.size,len(jobs),'tiles',flush=True); return im
def height(im):
    a=np.asarray(im,np.float32); return a[...,0]*256+a[...,1]+a[...,2]/256-32768
def shade(h,kmpx,ex):
    h=ni.gaussian_filter(np.maximum(h,0),.7)/1000*ex; gy,gx=np.gradient(h,kmpx)
    n=1/np.sqrt(gx*gx+gy*gy+1); az,al=math.radians(315),math.radians(32)
    l=np.array([math.sin(az)*math.cos(al),math.cos(az)*math.cos(al),math.sin(al)])
    return np.clip((-gx*l[0]+gy*l[1]+l[2])*n,0,None)/l[2]
def run(name,box,zi,zt,grid,maxpx,ex):
    im=mosaic(name+'_s2',S2,zi,box,'jpg'); te=mosaic(name+'_te',TE,zt,box,'png'); h=height(te)
    if max(im.size)>maxpx: im.thumbnail((maxpx,maxpx),Image.LANCZOS)
    kmpx=40075*math.cos(math.radians((box[1]+box[3])/2))/(2**zt*256)
    sh=Image.fromarray(np.clip(shade(h,kmpx,ex)*110,0,255).astype('uint8')).resize(im.size,Image.BICUBIC)
    a=np.asarray(im,np.float32)*(np.asarray(sh,np.float32)[...,None]/110)**.8
    Image.fromarray(np.clip(a,0,255).astype('uint8')).save(f'{OUT}/{name}.jpg',quality=92)
    gw,gh=grid; g=np.asarray(Image.fromarray(h).resize((gw,gh),Image.BOX),np.float32); g.tofile(f'{OUT}/{name}_h.bin')
    return {'box':box,'gw':gw,'gh':gh}
meta={}
W=mosaic('world_s2',S2,4,(-180,-85.05,179.999,85.05),'jpg'); W.save(OUT+'/world.jpg',quality=92)
meta['region']=run('region',(-14,4,102,60),6,5,(420,260),6000,9)
meta['bengal']=run('bengal',(86.4,20.8,93.4,26.4),10,9,(560,480),4096,6)
json.dump(meta,open(OUT+'/meta.json','w')); print(meta)
