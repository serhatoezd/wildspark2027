"""Macht aus einem gemalten Blatt mit 3x2 Figuren (stehend, laufend; vorne, hinten, Seite nach links) das Laufblatt des Helden.
Geschnitten wird entlang der gemalten Punkte, nichts wird verkleinert oder gemischt.
Aufruf im Hauptordner: python3 werkzeug/schrittblatt.py  (monster/welt/kael-klein.png -> welt/pixel/held2.webp)"""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
MASS=9.07 # so breit ist ein gemalter Punkt im Bild
def schnitte(k,zahl,zug=.3):  # genau zahl Punkte: Schnittlinien möglichst auf Kanten, Abstände möglichst gleich
    n=len(k)-1;mass=n/zahl;k=np.minimum(k/np.sort(k)[-zahl:].mean(),1.2);lo,hi=max(2,int(mass*.55)),int(np.ceil(mass*1.5));B=np.full((zahl+1,n+1),-1e9);V=np.zeros((zahl+1,n+1),int);B[0,0]=0
    for z in range(1,zahl+1):
        for i in range(lo,n+1):
            for d in range(lo,min(hi,i)+1):
                w=B[z-1,i-d]+k[i]-zug*((d-mass)/mass*3)**2
                if w>B[z,i]:B[z,i]=w;V[z,i]=i-d
    L=[n]
    for z in range(zahl,0,-1):L.append(V[z,L[-1]])
    return L[::-1]
def figuren(blatt,farben=20):
    a=np.array(Image.open(blatt).convert('RGBA')).astype(int);v=a[...,3]>200;l,k=nd.label(v);g=nd.sum(v,l,range(1,k+1));K=[(o[0].start//300,o[1].start,j+1,o) for j,o in enumerate(nd.find_objects(l)) if g[j]>9000];assert len(K)==6;roh=[]
    for _,_,j,o in sorted(K,key=lambda t:t[:2]):
        t=a[o][...,:3];m=l[o]==j;h,w=m.shape;p=np.pad(np.where(m[...,None],t,[255,0,255]),((1,1),(1,1),(0,0)));p[0]=p[-1]=p[:,0]=p[:,-1]=[255,0,255]
        X=schnitte(np.abs(np.diff(p[1:-1],axis=1)).sum(2).sum(0).astype(float),round(w/MASS));Y=schnitte(np.abs(np.diff(p[:,1:-1],axis=0)).sum(2).sum(1).astype(float),round(h/MASS));b=np.zeros((len(Y)-1,len(X)-1,4),'uint8')
        for y in range(len(Y)-1):
            for x in range(len(X)-1):
                q=np.s_[Y[y]+2:Y[y+1]-2,X[x]+2:X[x+1]-2]
                if m[q].mean()>=.5:b[y,x,:3]=np.median(t[q][m[q]],0);b[y,x,3]=255
        l2,k2=nd.label(b[...,3]>0,np.ones((3,3)));b[l2!=1+np.argmax(nd.sum(l2>0,l2,range(1,k2+1)))]=0
        roh.append(b);print('Figur',b.shape[1],'x',b.shape[0])
    al=np.concatenate([b[b[...,3]>0][:,:3] for b in roh]);T=np.array(Image.fromarray(al[None]).quantize(farben,method=Image.MEDIANCUT,dither=0,kmeans=8).getpalette()[:farben*3]).reshape(-1,3)
    for b in roh:
        f=b[...,3]>0;b[f,:3]=T[((b[f][:,None,:3].astype(int)-T[None])**2).sum(2).argmin(1)]
        rand=f&~nd.binary_erosion(np.pad(f,1))[1:-1,1:-1];b[rand,:3]=T[T.sum(1).argmin()]
    return [Image.fromarray(b) for b in roh]
if __name__=='__main__':
    F=figuren('monster/welt/kael-klein.png');s=lambda i:i.transpose(Image.FLIP_LEFT_RIGHT);Q=[F[:3],F[3:],[s(F[3]),s(F[4]),F[5]]];o=Image.new('RGBA',(144,144))
    for r in range(3):
        for c in range(3):
            i=Q[r][c];xs=np.where((np.array(i)[:16,:,3]>0).any(0))[0];x=24-round((xs[0]+xs[-1]+1)/2);o.alpha_composite(i,(c*48+x,r*48+44-i.height))
    o.save('welt/pixel/held2.webp',lossless=True)
