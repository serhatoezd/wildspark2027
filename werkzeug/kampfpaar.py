"""Schneidet ein Blatt mit 2x2 Sparks aus (oben von hinten, unten von vorn) und macht daraus die Kampfbilder.
Aufruf im Hauptordner: python3 werkzeug/kampfpaar.py monster/kampf/neu/kampfbereit.png tidrake chompetal"""
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
def raster(k):
    n=np.arange(len(k));s=max((abs((k*np.exp(2j*np.pi*n/s)).sum()),s) for s in np.arange(4.4,5.9,.01))[1]
    return s,(-np.angle((k*np.exp(-2j*np.pi*(n+1)/s)).sum())/(2*np.pi)*s)%s
def bau(blatt,ids):
    a=np.array(Image.open(blatt).convert('RGB')).astype(int);H,W=a.shape[0]//2,a.shape[1]//2;roh={}
    for r,su in enumerate(('-hinten','')):
        for i,n in enumerate(ids):
            t=a[r*H:(r+1)*H,i*W:(i+1)*W];rosa=np.minimum(t[...,0],t[...,2])-t[...,1];v=rosa<110;l,k=nd.label(v,np.ones((3,3)));m=l==1+np.argmax(nd.sum(v,l,range(1,k+1)))
            S,ox=raster((np.abs(np.diff(t,axis=1)).sum(2)*m[:,1:]).sum(0).astype(float));T,oy=raster((np.abs(np.diff(t,axis=0)).sum(2)*m[1:]).sum(1).astype(float))
            h,w=int((H-oy)/T),int((W-ox)/S);o=np.zeros((h,w,4),'uint8')
            for y in range(h):
                for x in range(w):
                    y0,x0=oy+y*T,ox+x*S
                    if m[round(y0):round(y0+T),round(x0):round(x0+S)].mean()>=.5:
                        q=np.s_[round(y0+T*.25):round(y0+T*.8),round(x0+S*.25):round(x0+S*.8)];o[y,x,:3]=np.median(t[q].reshape(-1,3),0);o[y,x,3]=255
            c=o[...,:3].astype(int);o[(np.minimum(c[...,0],c[...,2])-c[...,1]>75)&(abs(c[...,0]-c[...,2])<60)]=0
            l,k=nd.label(o[...,3]>0,np.ones((3,3)));o[l!=1+np.argmax(nd.sum(l>0,l,range(1,k+1)))]=0;o=np.array(Image.fromarray(o).crop(Image.fromarray(o).getbbox()));roh[n+su]=o;print(n+su,o.shape[1],o.shape[0],round(S,2),round(T,2))
    for n in ids:  # eine gemeinsame Farbtafel für vorn und hinten
        paar=[roh[n],roh[n+'-hinten']];al=np.concatenate([o[o[...,3]>0][:,:3] for o in paar]);P=Image.fromarray(al[None]).quantize(20,method=Image.MEDIANCUT,dither=0,kmeans=6);T=np.array(P.getpalette()[:60]).reshape(-1,3)
        for su,o in zip(('','-hinten'),paar):
            f=o[...,3]>0;alt=o[f][:,:3].astype(int);d=np.abs(alt[:,None]-T[None]).sum(2);neu=T[d.argmin(1)];weit=d.min(1)>70;neu[weit]=alt[weit]//24*24+12;o[f,:3]=neu
            c=o[...,:3].astype(int);D=c[(c.sum(2)<150)&f];rand=np.median(D,0) if len(D) else np.array([20,24,40]);o=np.pad(o,((1,1),(1,1),(0,0)));f=np.pad(f,1);c=o[...,:3].astype(int)
            innen=nd.binary_erosion(f);o[f&~innen&(np.minimum(c[...,0],c[...,2])-c[...,1]>14)&(c.sum(2)<480),:3]=rand  # rosa Schimmer am Rand
            c=o[...,:3].astype(int);offen=f&(c.sum(2)>190);neb=nd.binary_dilation(offen)&~f;o[neb,:3]=rand;o[neb,3]=255  # Lücken im Umriss schließen
            o=np.array(Image.fromarray(o).crop(Image.fromarray(o).getbbox()))
            Image.fromarray(o).save(f'welt/pixel/{n}{su}.webp',lossless=True)
if __name__=='__main__':bau(sys.argv[1],sys.argv[2:])
