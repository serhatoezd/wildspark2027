"""Personen für die Welt: kleiner Körper, großer Kopf, klares Gesicht. Ein Feld sind 16 Punkte, eine Zelle ist 32×32."""
import colorsys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from pixel import pixel
Z=32
def hell(q,k):return tuple(int(max(0,min(255,round(c+(255-c)*k if k>0 else c*(1+k))))) for c in q)
def hautmaske(im):
    a=np.asarray(im.convert('RGBA')).astype(float)/255;r,g,b=a[...,0],a[...,1],a[...,2];s=(r-b)/np.maximum(r,.01)
    return (a[...,3]>.8)&(r>.72)&(r>g)&(g>b)&(s>.13)&(s<.5)&((r-g)<.34)&((g-b)<(r-g)*1.9+.03)
def auge(o,x,y,farbe,h=3):
    o[y,x]=(26,20,30,255);o[y+1,x]=(*hell(farbe,-.25),255)
    if h>2:o[y+2,x]=(*hell(farbe,.3),255)
def kopf(c,k,ho,breit,sicht,augen,farben,dx=0):
    """Kopf aus dem gemalten Bild, darauf ein neues, sauberes Gesicht"""
    o=c.crop((0,0,c.width,k));bb=o.getbbox();o=o.crop((bb[0],0,bb[2],k));w=round(o.width*ho/k*breit);p=np.array(pixel(o,ho,farben,True,.55,0,breite=w))
    if sicht==1:return p,w/2
    m=hautmaske(o);m[:int(k*.38)]=False;f=np.asarray(Image.fromarray(m.astype('f')).resize((w,ho),Image.BOX));l,n=nd.label(f>.34)
    if n:
        g=max(range(1,n+1),key=lambda i:f[l==i].sum());g=nd.binary_fill_holes(nd.binary_closing(np.pad(l==g,2),np.ones((2,3)))[2:-2,2:-2])
        ton=np.median(np.asarray(o)[m][:,:3],0);ys,xs=np.nonzero(g);u=ys.max();H=tuple(int(v) for v in ton);g&=p[...,3]>0
        p[g]=(*H,255)
        for x in range(w):
            z=np.nonzero(g[:,x])[0]
            if len(z):p[z.min(),x]=(*hell(H,-.2),255);p[z.max(),x]=(*hell(H,-.14),255)
        y=u-4
        if sicht==0:
            mi=(xs.min()+xs.max())/2+dx
            for s in (-1,1):
                x=int(round(mi+s*2.5+(-.01 if s<0 else .01)));auge(p,x,y,augen);p[y+1,x-s]=(250,250,255,255);p[y+3,min(w-1,max(0,x+s))]=(*hell(H,-.05)[:1],max(0,H[1]-38),max(0,H[2]-34),255)
        else:
            x=xs.min()+2+dx;auge(p,x,y,augen);p[y+1,x+1]=(250,250,255,255)
    return p,w/2
def person(zeilen,sicht,H=25,anteil=.44,gross=.6,breit=1.0,koerper=1.5,augen=(60,40,40),dx=0,farben=11):
    """zeilen: die Bilder stehen, linker, rechter Schritt. Der Kopf ist in allen gleich, nur der Körper bewegt sich."""
    c0=zeilen[0];b=c0.getbbox();k=round((b[3]-b[1])*anteil);K=c0.crop((b[0],b[1],b[2],b[3]));ho=round(H*gross);hu=H-ho;kp,m=kopf(K,k,ho,breit,sicht,augen,farben,dx);R=[]
    kb=K.crop((0,0,K.width,k)).getbbox();km=b[0]+(kb[0]+kb[2])/2;kd=K.crop((0,int(k*.95),K.width,K.height)).getbbox();mitte=b[0]+(kd[0]+kd[2])/2
    for i,c in enumerate(zeilen):
        bb=c.getbbox();u=c.crop((0,b[1]+k-2,c.width,bb[3]));q=hu/(b[3]-b[1]-k);w=round(u.width*q*koerper);h=round(u.height*q)+1;p=pixel(u,h,9,True,.6,0,breite=w)
        z=Image.new('RGBA',(Z,Z));fuss=Z-3;z.alpha_composite(p,(round(Z/2-mitte*q*koerper),fuss-h));hoch=1 if i else 0
        kx=round(Z/2-m+(km-mitte)*ho/k*.6);z.alpha_composite(Image.fromarray(kp),(max(0,min(Z-kp.shape[1],kx)),fuss-H+hoch));R.append(z)
    return kontur(R)
def kontur(R):
    """Fast schwarze Außenlinie wie bei alten Handspielen"""
    for i,z in enumerate(R):
        a=np.array(z);v=a[...,3]>0;e=v&~nd.binary_erosion(v,border_value=0);a[e,:3]=(a[e,:3]*.45+np.array([14,10,20])*.55).astype('uint8');R[i]=Image.fromarray(a)
    return R
