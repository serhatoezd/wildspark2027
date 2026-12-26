"""Schneidet Chompetal für Welt und Menüs aus dem Blatt von ElevenLabs (monster/lauf/chompetal.png): oben rechts die ruhige Ansicht, darunter 3x3 Laufbilder.
Es wird nur geschnitten und verkleinert, nichts gemalt. Kopf und Rücken kommen in allen Schritten aus dem stehenden Bild, dann wackelt nichts.
Aufruf im Hauptordner: python3 -B werkzeug/chompetalbild.py"""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import leutebild as lb
from feinfiguren import tafel
HOCH=28;B,H=36,29
BEIN,LINKS,RECHTS=(25,25),(14,13),(23,22)  # Beine von vorne und hinten im Laufbild
KOPF=[19,18,18]  # bis zu dieser Zeile sind Kopf und Mähne in allen Bildern gleich (vorne, hinten, Seite)
a=np.array(Image.open('monster/lauf/chompetal.png').convert('RGBA')).astype(int);l,k=nd.label(a[...,3]>127,np.ones((3,3)));T=[]
for j,o in enumerate(nd.find_objects(l)):
    m=l[o]==j+1
    if m.sum()>5000:T.append((o[0].start,o[1].start,a[o][...,:3],m))
T.sort(key=lambda t:t[1]);ruhig=[t for t in T if t[0]<300][-1];L=[[t for t in sorted(T,key=lambda t:t[0]) if t[0]>300 and s*240<=t[1]<s*240+240] for s in range(3)];assert all(len(s)==3 for s in L)
def aus(t,m,X,Y,P):  # häufigste Farbe je Punkt entlang fester Schnittlinien
    I=((t[:,:,None]-P)**2).sum(3).argmin(2);I[~m]=-1;o,_=lb.zellen(I,X,Y,len(P));r=np.zeros((*o.shape,4),'uint8');f=o>=0;r[f,:3]=P[o[f]];r[f,3]=255;q,k=nd.label(r[...,3]>0,np.ones((3,3)));r[q!=1+np.argmax(nd.sum(q>0,q,range(1,k+1)))]=0;return r
def rand(b,d):f=b[...,3]>0;b[f&~nd.binary_erosion(np.pad(f,1))[1:-1,1:-1],:3]=d;return b
def farben(S,n):T=tafel([lb.innen(t,m) for t,m in S],n).astype(float);return T,(18,44,30)  # Umriss dunkelgrün wie im Kampf
MUND=(.295,.445,.518,.552)  # wo der gemalte Mund liegt (Anteil der Breite von, bis, Anteil der Höhe von, bis)
def menue(t,m,M):  # Der gemalte Mund ist nur einen halben Punkt dick: dort zählt Dunkles mehr, sonst ginge er beim Verkleinern verloren
    lb.raster_genau(t,m,M,(.155,.55,.36,.56));X,Y=lb.raster_genau.linien;P,d=farben([(t,m)],36);r=aus(t,m,X,Y,P);I=((t[:,:,None]-P)**2).sum(3).argmin(2);h,w=m.shape
    for y in range(len(Y)-1):
        for x in range(len(X)-1):
            if MUND[0]*w<(X[x]+X[x+1])/2<MUND[1]*w and MUND[2]*h<(Y[y]+Y[y+1])/2<MUND[3]*h:
                q=I[round(Y[y]):round(Y[y+1]),round(X[x]):round(X[x+1])].ravel();g=q[P[q].sum(1)<330]
                if g.size>=.3*q.size:r[y,x,:3]=P[g[P[g].sum(1).argmin()]]
    i=Image.fromarray(rand(r,d));return i.crop(i.getbbox())
if __name__=='__main__':
    # Ruhige Ansicht für Team und Menüs, im gemalten Raster
    _,_,t,m=ruhig;i=menue(t,m,4.32);print(' ruhig',i.size)
    z=Image.new('RGBA',(54,66));z.paste(i,((54-i.width)//2,66-i.height));z.save('welt/pixel/chompetal-ruhig.webp',lossless=True)
    # Laufbilder
    P,d=farben([(t,m) for s in L for _,_,t,m in s],36);M=L[0][0][2].shape[0]/HOCH;blatt=np.zeros((H*3,B*3,4),'uint8')
    for s,auge in enumerate(((.175,.585,.335,.52),None,(.14,.30,.335,.51))):
        t,m=L[s][0][2:];h,w=m.shape
        if auge:lb.passend(t,m,M,auge,s==0);X,Y=lb.passend.linien
        else:X=np.arange(0,w+M,M);Y=np.arange(0,h+M,M)
        bilder=[rand(aus(t,m,X,Y,P),d) for _,_,t,m in L[s]];n=max(q.shape[0] for q in bilder);oben=int(np.where(bilder[0][...,3].any(1))[0][0]);q=bilder[0]
        fuss=np.where(q[...,3].any(1))[0][-1];xs=np.where(q[fuss-1:fuss+1,:,3].any(0))[0];x0=B//2-round((xs[0]+xs[-1]+1)/2);print(' Spalte',s,'hoch',fuss-oben+1,'x0',x0,'breit',q.shape[1])
        for r,q in enumerate(bilder):
            z=np.zeros((H,B,4),'uint8');ys,xx=np.where(q[...,3]>0);Yz=ys+H-1-fuss;ok=(Yz>=0)&(Yz<H)&(xx+x0>=0)&(xx+x0<B);assert (xx+x0<B).all() and (xx+x0>=0).all(),s;z[Yz[ok],xx[ok]+x0]=q[ys[ok],xx[ok]]
            if r:z[:KOPF[s]]=blatt[:KOPF[s],s*B:s*B+B]
            if s<2 and r==2:z=blatt[H:2*H,s*B:s*B+B].copy();q=z[BEIN[s]:,LINKS[s]:RECHTS[s]];q[:]=q[:,::-1].copy()  # zweiter Schritt: dieselben Beine gespiegelt, damit sie sich abwechseln
            blatt[r*H:r*H+H,s*B:s*B+B]=z
    Image.fromarray(blatt).save('welt/pixel/chompetal-lauf.webp',lossless=True)
