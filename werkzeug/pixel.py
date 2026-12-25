import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.cluster.vq import kmeans2
def lab(c):
    c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);l=c@np.array([[.4122,.2119,.0883],[.5363,.6807,.2817],[.0514,.1074,.6300]]);l=np.cbrt(np.clip(l,0,None))
    return l@np.array([[.2105,1.9780,.0259],[.7936,-2.4286,.7828],[-.0041,.4506,-.8087]])
def pixel(im,hoehe,farben=32,rand=True,schaerfe=.9,dunkel=.05,breite=None,stufen=1):
    """Bild -> echtes Pixelbild mit Zielhoehe, eigener kleiner Palette und dunkler Kontur"""
    im=im.convert('RGBA');w,h=im.size;s=hoehe/h;W=breite or max(1,round(w*s));H=hoehe
    a=np.asarray(im).astype(float)/255;p=a.copy();p[...,:3]*=a[...,3:]
    f=lambda x,r:np.stack([np.asarray(Image.fromarray(x[...,i].astype('f')).resize((W,H),r)) for i in range(4)],-1)
    b=f(p,Image.BOX);al=np.clip(b[...,3],0,1);c=b[...,:3]/np.maximum(al,1e-3)[...,None]
    # dunkle Linien (Augen, Mund, Kleiderkanten) retten: dunkelster Anteil je Zelle
    lum=(p[...,:3].sum(-1)+(1-a[...,3])*3);k=max(1,int(round(1/s)));lo=nd.percentile_filter(lum,18,size=k);dl=np.asarray(Image.fromarray(lo.astype('f')).resize((W,H),Image.BOX));
    cl=c.sum(-1);m=np.clip((cl-dl)/np.maximum(cl,1e-3),0,1)*dunkel;m[al<.95]=0;c=c*(1-m[...,None])
    # schaerfen innerhalb der Figur
    g=lambda x:nd.gaussian_filter(x,.8);n=np.maximum(g(al),1e-3);wch=np.stack([g(c[...,i]*al)/n for i in range(3)],-1);c=np.clip(c+(c-wch)*schaerfe,0,1)
    v=al>(.5 if stufen==1 else .12);l,z=nd.label(v,np.ones((3,3)))
    for i in range(1,z+1):
        if (l==i).sum()<3:v[l==i]=False
    q=c[v];Q=lab(q);np.random.seed(3);u=min(farben,len(q));z,_=kmeans2(Q*[1,1.6,1.6],u,minit='++',iter=30,seed=3);idx=((Q*[1,1.6,1.6])[:,None]-z[None]).__pow__(2).sum(-1).argmin(1)
    pal=np.array([np.median(q[idx==i],0) if (idx==i).any() else [0,0,0] for i in range(u)]);out=np.zeros((H,W,4));out[v,:3]=pal[idx];out[v,3]=1 if stufen==1 else np.ceil(al[v]*stufen-.02)/stufen
    if rand: # Randpunkte abdunkeln, in der Farbe der Figur
        e=v&~nd.binary_erosion(v,border_value=0);d=out[...,:3];d[e]=d[e]*.42+np.array([.05,.04,.09])*.58
    return Image.fromarray((out*255).round().astype('uint8'))
