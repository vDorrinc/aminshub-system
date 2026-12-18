"""River/water mask for the night grade: pale, locally bright pixels on flat ground (from the imagery itself)."""
import sys,json,numpy as np
from PIL import Image
from scipy import ndimage as ni
D=sys.argv[1]; m=json.load(open(D+'/assets/meta.json'))['bengal']
a=np.asarray(Image.open(D+'/raw/bengal_s2.jpg').convert('RGB').resize(Image.open(D+'/assets/bengal.jpg').size,Image.LANCZOS),np.float32)/255
H,W=a.shape[:2]; L=a.mean(-1); top=L-ni.median_filter(L[::8,::8],31).repeat(8,0).repeat(8,1)[:H,:W] if H%8==0 and W%8==0 else L-np.asarray(Image.fromarray(ni.median_filter(L[::8,::8],31)).resize((W,H),Image.BILINEAR))
h=np.fromfile(D+'/assets/bengal_h.bin',np.float32).reshape(m['gh'],m['gw']); h=np.asarray(Image.fromarray(h).resize((W,H),Image.BILINEAR))
blue=a[...,2]-a[...,0]
r=np.clip((top-.035)/.10,0,1)*np.clip((60-h)/30,0,1)
sea=np.clip((4-h)/4,0,1)*np.clip((blue+.02)/.10,0,1)
r=np.maximum(r*.95,ni.gaussian_filter(sea,2)*.12)
Image.fromarray((ni.gaussian_filter(r,.8)*255).astype('uint8')).save(D+'/assets/river.jpg',quality=90)
