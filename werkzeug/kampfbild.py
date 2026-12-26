"""Schneidet die drei Sparks eines gemalten Blattes aus und macht daraus die Kampfbilder (eigener Spark, fast von der Seite).
Aufruf im Hauptordner: python3 werkzeug/kampfbild.py chompetal snapthorn rexbloom   (Blatt: monster/kampf/chompetal.png)"""
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
def raster(k,achse):
    n=np.arange(len(k));s=max((abs((k*np.exp(2j*np.pi*n/s)).sum()),s) for s in np.arange(3.6,5.6,.01))[1]
    return s,(-np.angle((k*np.exp(-2j*np.pi*(n+1)/s)).sum())/(2*np.pi)*s)%s
def bau(ids):
    a=np.array(Image.open(f'monster/kampf/{ids[0]}.png').convert('RGB')).astype(int);bg=np.median(a[:12].reshape(-1,3),0);dist=np.abs(a-bg).sum(2)
    v0=dist<(60 if bg[0]>100 and bg[1]>150 else 130);l,k=nd.label(v0);g=nd.sum(v0,l,range(1,k+1));v=~np.isin(l,[i+1 for i in range(k) if g[i]>25])
    S,ox=raster((np.abs(np.diff(a,axis=1)).sum(2)*v[:,1:]).sum(0).astype(float),1);_,oy=raster((np.abs(np.diff(a,axis=0)).sum(2)*v[1:]).sum(1).astype(float),0)
    l,k=nd.label(v,np.ones((3,3)));g=nd.sum(v,l,range(1,k+1));top=sorted(np.argsort(g)[-3:]+1,key=lambda i:np.where(l==i)[1].min());h,w=int((a.shape[0]-oy)/S),int((a.shape[1]-ox)/S)
    for i,n in zip(top,ids):
        if n=='oraclyre':continue  # von Hand nachgebessert: eigenes Blatt oraclyre-neu.png, Flügel schmaler und länger
        m=l==i;ys,xs=np.where(m);gross=np.dstack([a,m*255]).astype('uint8')[ys.min():ys.max()+1,xs.min():xs.max()+1];Image.fromarray(gross).save(f'welt/bilder/{n}-hinten.webp',quality=90)
        o=np.zeros((h,w,4),'uint8')
        for y in range(h):
            for x in range(w):
                y0,x0=oy+y*S,ox+x*S
                if m[round(y0):round(y0+S),round(x0):round(x0+S)].mean()>=.5:
                    q=np.s_[round(y0+S*.25):round(y0+S*.8),round(x0+S*.25):round(x0+S*.8)];o[y,x,:3]=np.median(a[q].reshape(-1,3),0);o[y,x,3]=255
        t,z=nd.label(o[...,3]>0,np.ones((3,3)));o[t!=1+np.argmax(nd.sum(t>0,t,range(1,z+1)))]=0;f=o[...,3]>0
        if bg[1]<60:  # Reste vom rosa Hintergrund: auch von innen entfernen
            c=o[...,:3].astype(int);rosa=f&(np.minimum(c[...,0],c[...,2])-c[...,1]>75)&(abs(c[...,0]-c[...,2])<45);o[rosa]=0;f&=~rosa
        r=f&~nd.binary_erosion(f);alt=o[f][:,:3].astype(int);neu=np.array(Image.fromarray(o[f][:,:3][None]).quantize(22,method=Image.MEDIANCUT,dither=0,kmeans=4).convert('RGB'))[0]
        weit=np.abs(alt-neu).sum(1)>70;neu[weit]=alt[weit]//24*24+12;o[f,:3]=neu  # seltene Farben (Augen) behalten
        o[r,:3]=[28,28,34];im=Image.fromarray(o);im=im.crop(im.getbbox());im.save(f'welt/pixel/{n}-hinten.webp',lossless=True);print(n,im.size,round(S,2),f'Rand {xs.min()} {xs.max()} {ys.min()} {ys.max()}')
if __name__=='__main__':bau(sys.argv[1:])
