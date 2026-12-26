"""Macht aus einem gemalten Blatt mit 3x2 Figuren (stehend, laufend; vorne, hinten, Seite nach links) das kleine Laufblatt eines Helden.
Die gemalten Punkte sind nicht ganz gleich breit: Es wird entlang der echten Kanten geschnitten, nichts wird verkleinert oder gemischt.
Aufruf im Hauptordner: python3 werkzeug/schrittblatt.py monster/welt/jaro-klein.png held1"""
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
JARO='0f1220 1a2748 2c4170 fcd50c c4861c d0252c 8c1e24 fad494 dda06a f8f6f2 b4b8c8'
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
def figuren(blatt,hoehe=27,farben=JARO):
    a=np.array(Image.open(blatt).convert('RGB')).astype(int);H,W=a.shape[0]//2,a.shape[1]/3;roh=[];mass=None
    for r in(0,1):
        for c in range(3):
            t=a[r*H:(r+1)*H,round(c*W):round((c+1)*W)];v=np.minimum(t[...,0],t[...,2])-t[...,1]<110;l,k=nd.label(v,np.ones((3,3)));v=l==1+np.argmax(nd.sum(v,l,range(1,k+1)));ys,xs=np.where(v);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
            mass=mass or (y1-y0)/hoehe;t,v=t[y0:y1,x0:x1],v[y0:y1,x0:x1];p=np.pad(np.where(v[...,None],t,[255,0,255]),((1,1),(1,1),(0,0)),constant_values=0);p[0]=p[-1]=[255,0,255];p[:,0]=p[:,-1]=[255,0,255]
            X=schnitte(np.abs(np.diff(p[1:-1],axis=1)).sum(2).sum(0).astype(float),round((x1-x0)/mass));Y=schnitte(np.abs(np.diff(p[:,1:-1],axis=0)).sum(2).sum(1).astype(float),round((y1-y0)/mass));o=np.zeros((len(Y)-1,len(X)-1,4),'uint8')
            for y in range(len(Y)-1):
                for x in range(len(X)-1):
                    q=np.s_[Y[y]+2:max(Y[y]+3,Y[y+1]-2),X[x]+2:max(X[x]+3,X[x+1]-2)]
                    if v[q].mean()>=.5:o[y,x,:3]=np.median(t[q][v[q]],0);o[y,x,3]=255
            roh.append(o);print('Figur',r,c,o.shape[1],'x',o.shape[0])
    T=np.array([[int(h[i:i+2],16) for i in(0,2,4)] for h in farben.split()])
    for n,o in enumerate(roh):
        f=o[...,3]>0;I=np.full(f.shape,-1);I[f]=((o[f][:,None,:3].astype(int)-T[None])**2).sum(2).argmin(1);K=I.copy()
        for y in range(1,f.shape[0]-1):  # einzelne Fremdpunkte an die Umgebung angleichen
            for x in range(1,f.shape[1]-1):
                u=np.delete(I[y-1:y+2,x-1:x+2].ravel(),4)
                if I[y,x]>0 and not(u==I[y,x]).any() and (u>=0).all():K[y,x]=np.bincount(u).argmax()
        rand=f&~nd.binary_erosion(np.pad(f,1))[1:-1,1:-1];K[rand]=0;o[f,:3]=T[K[f]]
    return [Image.fromarray(o) for o in roh]
def bau(blatt,name,hoehe=27):
    F=figuren(blatt,hoehe);s=lambda i:i.transpose(Image.FLIP_LEFT_RIGHT);Q=[F[:3],F[3:],[s(F[3]),s(F[4]),F[5]]];o=Image.new('RGBA',(96,96))
    for r in range(3):
        for c in range(3):
            i=Q[r][c];a=np.array(i)[:int(i.height*.5),:,3]>0;xs=np.where(a.any(0))[0];x=16-int(round((xs[0]+xs[-1]+1)/2));o.alpha_composite(i,(c*32+max(0,min(32-i.width,x)),r*32+29-i.height))
    o.save(f'welt/pixel/{name}.webp',lossless=True)
# Jaros Körper von Hand gesetzt: Kopf aus dem gemalten Blatt, darunter diese Punkte ab Zeile 18, Spalte 9
F=dict(zip('kdnyorRsxwg',JARO.split()))
VORN=['...kkkkkkkk...','..ksrynnyrsk..','.kssrynnyrssk.','.knnrynnyrnnk.','.kndkyyyykdnk.','.ksskwwwyyssk.','.kkkwwwwwyykk.']
HINTEN=['...kkkkkkkk...','..ksrrrrrrsk..','.kssrrrrrrssk.','.knnRrrrrRnnk.','.kndkyyyykdnk.','.ksskwwwyyssk.','.kkkwwwwwyykk.']
STAND=['...kwgkkgwyk..','...kRRkkRRkk..','...kyykkyyk...','...kkkkkkkk...']
SCHRITT=['...kwgkwwwyk..','...kRRkRRRkk..','...kkkkyyyk...','......kkkkk...']
def jaro_nachsetzen():
    o=np.array(Image.open('welt/pixel/held1.webp').convert('RGBA'));B=[SCHRITT,[z[::-1] for z in SCHRITT]]
    farbe=lambda f:[int(F[f][i:i+2],16) for i in(0,2,4)]+[255]
    for c,koerper in enumerate((VORN,HINTEN)):
        kopf=o[:18,c*32:c*32+32].copy()
        for r,beine in enumerate([STAND]+B):
            z=o[r*32:r*32+32,c*32:c*32+32];z[:]=0;z[:18]=kopf
            for y,zeile in enumerate(koerper+beine):
                for x,f in enumerate(zeile):
                    if f!='.':z[18+y,9+x]=farbe(f)
    o[15,10:12]=farbe('d');o[47,10:12]=farbe('d');o[79,10:12]=farbe('d')
    for y in(16,49,81):o[y,64+11]=farbe('k')
    Image.fromarray(o).save('welt/pixel/held1.webp',lossless=True)
if __name__=='__main__':
    bau(*sys.argv[1:3],*map(int,sys.argv[3:4]))
    if sys.argv[2]=='held1':jaro_nachsetzen()

