"""Schneidet einen Spark für Welt und Menüs aus dem Blatt von ElevenLabs (monster/lauf/<id>.png, durchsichtiger Grund):
oben rechts (oder allein) die ruhige Ansicht, darunter 3x3 Laufbilder (Spalten vorne, hinten, Seite nach links; Zeilen stehen, Schritt, anderer Schritt).
Es wird nur entlang der gemalten Punkte geschnitten, nichts gemalt. Kopf und Rücken kommen in allen Schritten aus dem stehenden Bild, dann wackelt nichts.
Aufruf im Hauptordner: python3 -B werkzeug/sparkbild.py tidrake lunignis   -> welt/pixel/<id>-lauf.webp und <id>-ruhig.webp"""
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
import leutebild as lb
from feinfiguren import tafel
from kampffein import palette,GRAU
from schrittblatt import schnitte
MENUE,LAUF=6/1.4,11/1.4  # Bildpunkte je gemaltem Punkt, wie in der Vorlage
# kopf: bis zu dieser Zeile von oben bleibt beim Laufen das stehende Bild (vorne, hinten, Seite); rand: Farbe des Umrisses; mund: Lage im Menübild (Anteil der Breite von, bis, Anteil der Höhe von, bis)
D={'tidrake':dict(kopf=(16,18,13),rand=(10,24,40)),'lunignis':dict(kopf=(18,20,15),rand=(28,8,12),mund=(.37,.62,.56,.62)),
  'noxtempest':dict(kopf=(32,25,32),rand=(8,8,12),menue=5,lauf=4.4)}  # menue, lauf: eigene Punktgröße, weil der große Drache auf seinem Blatt feiner gemalt ist
def teile(n):
    a=np.array(Image.open(f'monster/lauf/{n}.png').convert('RGBA')).astype(int);l,k=nd.label(a[...,3]>127,np.ones((3,3)));T=[]
    for j,o in enumerate(nd.find_objects(l)):
        m=l[o]==j+1
        if m.sum()>5000:T.append((o[0].start,o[1].start,a[o][...,:3],m))
    o=len(T)-9;assert o in(1,3),len(T);T.sort(key=lambda t:t[0]);R=[sorted(z,key=lambda t:t[1]) for z in(T[:o],T[o:o+3],T[o+3:o+6],T[o+6:])];return R[0][-1][2:],[[R[r+1][s][2:] for r in range(3)] for s in range(3)]
def aus(t,m,M,P,d,mund=None):
    """Schnittlinien auf die gemalten Kanten legen, dann je Punkt die häufigste Farbe. Dünne dunkle Linien zählen etwas mehr, am Mund deutlich mehr, sonst gingen sie verloren."""
    h,w=m.shape;p=np.pad(np.where(m[...,None],t,[255,0,255]),((1,1),(1,1),(0,0)));p[0]=p[-1]=p[:,0]=p[:,-1]=[255,0,255]
    X=schnitte(np.abs(np.diff(p[1:-1],axis=1)).sum(2).sum(0).astype(float),round(w/M));Y=schnitte(np.abs(np.diff(p[:,1:-1],axis=0)).sum(2).sum(1).astype(float),round(h/M))
    I=((t[:,:,None]-P)**2).sum(3).argmin(2);dunkel=P.sum(1)<200;r=np.zeros((len(Y)-1,len(X)-1,4),'uint8')
    for y in range(len(Y)-1):
        for x in range(len(X)-1):
            q=np.s_[Y[y]:Y[y+1],X[x]:X[x+1]]
            if m[q].mean()<.5:continue
            cx,cy=(X[x]+X[x+1])/2/w,(Y[y]+Y[y+1])/2/h;g=2 if mund and mund[0]<cx<mund[1] and mund[2]<cy<mund[3] else 1.15
            r[y,x]=(*P[(np.bincount(I[q][m[q]],minlength=len(P))*np.where(dunkel,g,1)).argmax()],255)
    f=r[...,3]>0;q,k=nd.label(f,np.ones((3,3)));r[q!=1+np.argmax(nd.sum(f,q,range(1,k+1)))]=0;r=r[r[...,3].any(1)][:,r[...,3].any(0)]
    f=r[...,3]>0;r[(f&~nd.binary_erosion(np.pad(f,1))[1:-1,1:-1])|(f&(r[...,:3].sum(2)<75))]=(*d,255);return r
def farben(S,n,grau=0):
    if grau:return palette(np.concatenate([t[m] for t,m in S]),n,grau).astype(float)
    return tafel([lb.innen(t,m) for t,m in S],n).astype(float)
def bau(n):
    ruhig,L=teile(n);K,d=D[n]['kopf'],D[n]['rand'];i=Image.fromarray(aus(*ruhig,D[n].get('menue',MENUE),farben([ruhig],40,GRAU.get(n,0)),d,D[n].get('mund')));print(n,'ruhig',i.size);assert i.width<=54 and i.height<=66
    z=Image.new('RGBA',(54,66));z.paste(i,((54-i.width)//2,66-i.height));z.save(f'welt/pixel/{n}-ruhig.webp',lossless=True)
    F=farben([q for s in L for q in s],36,GRAU.get(n,0));b=[[aus(*q,D[n].get('lauf',LAUF),F,d) for q in L[s]] for s in range(3)];print(' Laufbilder',[[q.shape[:2] for q in s] for s in b])
    H=max(q.shape[0] for s in b for q in s)+1;B=max(q.shape[1] for s in b for q in s)+6;B+=B%2;blatt=np.zeros((H*3,B*3,4),'uint8')
    for s in range(3):
        def setz(o,x,y):z=np.zeros((H,B,4),'uint8');ys,xs=np.where(o[...,3]>0);Y,X=ys+y,xs+x;g=(Y>=0)&(Y<H)&(X>=0)&(X<B);z[Y[g],X[g]]=o[ys[g],xs[g]];return z
        o=b[s][0];x0,y0=(B-o.shape[1])//2,H-o.shape[0];st=setz(o,x0,y0);k=y0+K[s];blatt[:H,s*B:s*B+B]=st
        for r in (1,2):  # Füße am Boden, Körper waagerecht auf das stehende Bild legen
            o=b[s][r];z=min((setz(o,x0+dx,H-o.shape[0]) for dx in range(-5,6)),key=lambda z:np.abs(z[y0:k].astype(int)-st[y0:k]).sum());z[:k]=st[:k];blatt[r*H:r*H+H,s*B:s*B+B]=z
    Image.fromarray(blatt).save(f'welt/pixel/{n}-lauf.webp',lossless=True);print(' Zelle',B,H)
if __name__=='__main__':
    for n in sys.argv[1:]:bau(n)
