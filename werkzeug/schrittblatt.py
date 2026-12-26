"""Baut das Laufblatt der Spielfigur welt/pixel/held3.webp: Spalten vorne, hinten, Seite nach links; Zeilen stehen, Schritt, anderer Schritt.
Vorlagen: monster/welt/held-stehen.webp (obere Zeile, fertig ausgeschnitten) und monster/welt/held-laufen.jpg (untere Zeile, gemalt in Punkten von 7,44 Bildpunkten).
Dreimal so fein wie die Welt. Aufruf im Hauptordner: python3 werkzeug/schrittblatt.py"""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
Z=96;MASS=5*2048/1376;FUSS=88
steht=np.array(Image.open('monster/welt/held-stehen.webp').convert('RGBA'))[:Z];t=np.array(Image.open('monster/welt/held-laufen.jpg').convert('RGB')).astype(int)
farben=np.unique(steht[steht[...,3]>0][:,:3],axis=0).astype(int)
def lies(c):  # ein laufendes Bild, Punkt für Punkt
    x0=c*458;b=np.zeros((78,92,4),'uint8')
    for y in range(78):
        for x in range(92):
            u=(396+(y-1)*5)*MASS/5;v=((230+x0)%5+x0-x0%5+(x+.0)*5)*MASS/5;q=t[int(u+2.5):int(u+5.5),int(v+2.5):int(v+5.5)].reshape(-1,3)
            if len(q):
                m=np.median(q,0)
                if min(m[0],m[2])-m[1]<90:b[y,x]=(*farben[((farben-m)**2).sum(1).argmin()],255)
    l,k=nd.label(b[...,3]>0,np.ones((3,3)));b[l!=1+np.argmax(nd.sum(l>0,l,range(1,k+1)))]=0
    f=np.pad(b[...,3]>0,1);r=f[1:-1,1:-1]&~(f[:-2,1:-1]&f[2:,1:-1]&f[1:-1,:-2]&f[1:-1,2:]);b[r&(b[...,:3].astype(int).sum(2)>110)]=(14,14,24,255);return b
def zelle(b,muster,kopf=20):  # so in die Zelle schieben, dass der Kopf genau auf dem stehenden Kopf liegt
    gut=None
    for dy in range(8,24):
        for dx in range(-20,20):
            o=np.zeros((Z,Z,4),'uint8');ys,xs=np.where(b[...,3]>0);Y,X=ys+dy,xs+dx;m=(Y<Z)&(X>=0)&(X<Z);o[Y[m],X[m]]=b[ys[m],xs[m]];d=np.abs(o[16:16+kopf].astype(int)-muster[16:16+kopf]).sum()
            if gut is None or d<gut[0]:gut=(d,o,dx,dy)
    print('Kopf passt, Rest',gut[0]//255,'Versatz',gut[2:]);return gut[1]
if __name__=='__main__':
    o=np.zeros((Z*3,Z*3,4),'uint8')
    for c in range(3):
        A=steht[:,c*Z:c*Z+Z];B=zelle(lies(c),A);hals=37;B[:hals]=A[:hals];C=B.copy()
        if c<2:  # anderer Schritt: Arme und Beine gespiegelt, Kopf und Mitte der Jacke bleiben
            f=np.where((A[hals:60,:,3]>0).any(0))[0];s=f[0]+f[-1];M=np.zeros_like(B)
            for x in range(Z):
                if 0<=s-x<Z:M[:,x]=B[:,s-x]
            C[hals:]=M[hals:];w=6 if c==0 else 9;m=s//2;C[hals:59 if c==0 else 61,m-w+1:m+w]=A[hals:59 if c==0 else 61,m-w+1:m+w]
            if c==0:C[54:61,53:58]=B[54:61,53:58];C[54:61,37:44]=B[54:61,37:44]  # Gürteltasche bleibt auf ihrer Seite
        for r,b in enumerate((A,B,C)):o[r*Z:r*Z+Z,c*Z:c*Z+Z]=b
    Image.fromarray(o).save('welt/pixel/held3.webp',lossless=True)
