"""Schneidet die Kampfbilder aus: oben die Ansicht von hinten, unten die von vorn. Feine Punkte, wenige ruhige Farben.
Aufruf im Hauptordner: python3 werkzeug/animebild.py
  liest monster/kampf/anime/<id>.png, schreibt welt/anime/<id>.webp und <id>-hinten.webp
Der Gegner steht weiter hinten und ist kleiner. Damit seine Punkte auf dem Bildschirm trotzdem so groß sind wie die vom eigenen Spark,
bekommt er weniger: von hinten 2 Punkte je Kampfpunkt, von vorn 1,5. Gespeichert immer mit FEIN = 6 Bildpunkten je Kampfpunkt (gleiche Zahl wie FEIN in welt/effekte.js)."""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.cluster.vq import kmeans2
FEIN=6;MAL=(3,4) # Bildpunkte je feinem Punkt: hinten, vorn
def lab(c):
    c=c/255;c=np.where(c>.04045,((c+.055)/1.055)**2.4,c/12.92);l=np.cbrt(c@np.array([[.4122,.5363,.0515],[.2119,.6807,.1074],[.0883,.2817,.6300]]).T)
    return l@np.array([[.2105,.7936,-.0041],[1.978,-2.4286,.4506],[.0259,.7828,-.8087]]).T*[1,1.6,1.6]
def abstand(c,t): return ((lab(c)[:,None]-lab(t)[None])**2).sum(2)
def gruppen(q,k): z,i=kmeans2(lab(q),k,minit='++',seed=3,iter=25);return [np.median(q[i==j],0) for j in range(k) if (i==j).sum()>2]
def palette(q):
    """18 Farben für alles, dazu 7 für kleine Stellen, die sonst eine falsche Farbe bekämen (Auge, Stein, Maul)"""
    t=np.array(gruppen(q,18));r=q[abstand(q,t).min(1)>.0035];return np.array([*t,*gruppen(r,7)]) if len(r)>60 else t
def ruhig(c): g=c@np.array([.3,.59,.11]);return np.clip((g[:,None]+(c-g[:,None])*.8)*.95+np.array([5,2,0]),0,255).round() # weniger knallig
# Breite im Kampf in Kampfpunkten: hinten, vorn
BREIT={'tidrake':(123,121),'chompetal':(125,134),'lunignis':(130,128)}
os.makedirs('welt/anime',exist_ok=True)
for n,br in BREIT.items():
    a=np.array(Image.open(f'monster/kampf/anime/{n}.png').convert('RGBA')).astype(float)
    if (a[...,3]>200).mean()>.95: # einfarbiger Hintergrund: weich freistellen, Magenta nur am Rand herausrechnen
        c=a[...,:3];bg=np.median(c[:8].reshape(-1,3),0);hart=np.abs(c-bg).sum(2)<110;nah=nd.binary_dilation(hart,iterations=2)
        k=np.minimum(c[...,0],c[...,2])-c[...,1];al=np.ones(k.shape);al[nah]=np.clip(1-k[nah]/(min(bg[0],bg[2])-bg[1]),0,1);al[hart]=0
        s=np.maximum(al,.05)[...,None];a[...,:3]=np.clip((c-bg*(1-s))/s,0,255);a[...,3]=al*255
    l,z=nd.label(a[...,3]>128,np.ones((3,3)));g=nd.sum(l>0,l,range(1,z+1));o=nd.find_objects(l)
    gross=sorted(1+np.where(g>20000)[0],key=lambda i:o[i-1][0].start);assert len(gross)==2,(n,sorted(g)[-4:])
    fein=[];probe=[]
    for i,b,mal in zip(gross,br,MAL):
        q=a.copy();q[~nd.binary_dilation(l==i,iterations=2)]=0;y,x=o[i-1];q=q[y,x]
        # beim Verkleinern keine Farbe aus dem Durchsichtigen einmischen
        q[...,:3]*=q[...,3:]/255
        def klein(w,h):
            r=np.stack([np.array(Image.fromarray(q[...,j].astype('float32')).resize((w,h),Image.BOX)) for j in range(4)],-1)
            r[...,:3]=np.clip(r[...,:3]*255/np.maximum(r[...,3:],1),0,255);return r
        w=b*FEIN//mal;fein.append(klein(w,round(q.shape[0]*w/q.shape[1])));probe.append(klein(b*2,round(q.shape[0]*b/q.shape[1])*2))
    t=palette(np.concatenate([r[r[...,3]>200][:,:3] for r in probe]));t2=ruhig(t) # dieselben Farben von vorn und hinten
    for r,su,mal in zip(fein,('-hinten',''),MAL):
        m=r[...,3]>=128;z=np.zeros(r.shape,'uint8');z[m,:3]=t2[abstand(r[m][:,:3],t).argmin(1)];z[m,3]=255
        im=Image.fromarray(z);p=f'welt/anime/{n}{su}.webp';im.resize((im.width*mal,im.height*mal),0).save(p,lossless=True,quality=100,method=6);print(n+su,im.size,len(t),'Farben',os.path.getsize(p)//1024,'KB')
