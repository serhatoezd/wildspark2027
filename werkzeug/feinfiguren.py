"""Kleine Figuren für die Welt, rundlich mit großem Kopf und so grob wie die Umgebung (16 Punkte je Feld): Helden, Leute und Laufbilder der Sparks.
Vorlagen: welt/bilder/*.webp, für Jaro und Tidrake monster/welt/figuren-klein.png. Ergebnis: welt/pixel/*.webp.
Aufruf im Hauptordner: python3 werkzeug/feinfiguren.py"""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
def tafel(L,n):
    a=np.concatenate([np.array(i).reshape(-1,4) for i in L]);c=a[a[:,3]>200][::5,:3];return np.array(Image.fromarray(c[None]).quantize(n,method=Image.MEDIANCUT,dither=0,kmeans=6).getpalette()[:n*3]).reshape(-1,3)
def eng(i):a=np.array(i.convert('RGBA'));l,k=nd.label(a[...,3]>128,np.ones((3,3)));a[l!=1+np.argmax(nd.sum(l>0,l,range(1,k+1)))]=0;i=Image.fromarray(a);return i.crop(i.getbbox())
def raster(n,sp):i=Image.open(f'welt/bilder/{n}.webp');w,h=i.width//sp,i.height//3;return [[eng(i.crop((c*w,r*h,c*w+w,r*h+h))) for c in range(sp)] for r in range(3)]
def reihe(oben):  # vorne, vorne Schritt, hinten, hinten Schritt, Seite, Seite Schritt
    a=np.array(Image.open('monster/welt/figuren-klein.png').convert('RGBA'));l,k=nd.label(a[...,3]>128,np.ones((3,3)));F=[]
    for j in range(1,k+1):
        ys,xs=np.where(l==j)
        if len(ys)>3000 and (ys.min()<300)==oben:F.append((xs.min(),eng(Image.fromarray(np.where((l==j)[...,None],a,0).astype('uint8')))))
    F=[f for _,f in sorted(F,key=lambda t:t[0])];s=lambda i:i.transpose(Image.FLIP_LEFT_RIGHT);return [[F[0],F[2],F[4]],[F[1],F[3],F[5]],[s(F[1]),s(F[3]),F[5]]]
def rund(A,kinn,h1,h2,bk,bb,P,rand,mx=None,dunkel=.45):
    """A Vorlage, kinn: Anteil Kopf, h1/h2: Punkte Kopf/Körper, bk/bb: Breite der Teile im Verhältnis zur Höhe des Kopfmaßstabs"""
    A=np.array(A);H,W=A.shape[:2];w=A[...,3]>128;c=A[...,:3].astype(float);I=np.stack([((c-p)**2*[1,1.25,.9]).sum(2) for p in P],2).argmin(2);n=len(P);gew=np.where(P.sum(1)<190,dunkel,1)
    k=int(H*kinn);sy1=k/h1;sy2=(H-k)/h2;sx1=sy1/bk;sx2=sy1/bb
    if mx is None:mx=np.where(w[int(k*.15):k])[1];mx=(np.percentile(mx,3)+np.percentile(mx,97))/2
    B=26;o=np.zeros((h1+h2,B*2,4),'uint8')
    for y in range(h1+h2):
        ya,yb=(y*sy1,(y+1)*sy1) if y<h1 else (k+(y-h1)*sy2,k+(y-h1+1)*sy2);sx=sx1 if y<h1 else sx2
        for x in range(B*2):
            xa,xb=mx+(x-B)*sx,mx+(x-B+1)*sx
            if xb<=0 or xa>=W:continue
            q=np.s_[round(ya):max(round(ya)+1,round(yb)),max(0,round(xa)):max(1,round(xb))]
            if w[q].size and w[q].sum()/(sx*(yb-ya))>=.5:o[y,x,:3]=P[(np.bincount(I[q][w[q]],minlength=n)*gew).argmax()];o[y,x,3]=255
    l,z=nd.label(o[...,3]>0,np.ones((3,3)));o[l!=1+np.argmax(nd.sum(l>0,l,range(1,z+1)))]=0
    o=np.pad(o,((1,1),(1,1),(0,0)));f=o[...,3]>0;r=nd.binary_dilation(f)&~f;o[r,:3]=rand;o[r,3]=255;return o

def nah(o,f,t):return (np.abs(o[...,:3].astype(int)-f).sum(2)<t)&(o[...,3]>0)
def gesicht(o,sicht,h1,haut,auge,z,ab=2,weiss=(250,250,250),seite=2):
    """Augen sauber setzen: zwei Punkte hoch, dunkel, außen ein heller Punkt. z: Zeile über dem Kinn"""
    if sicht==1:return o
    e=h1+1-z;haut=np.array(haut);m=nah(o,haut,70);m[:e-2]=0;m[h1+1:]=0;l,k=nd.label(m);
    if not k:return o
    xs=np.where(m)[1]
    if sicht==0:
        c=int(round((np.percentile(xs,5)+np.percentile(xs,95))/2));x1,x2=c-ab,c+ab
        o[e:h1+1,x1-1:x2+2][o[e:h1+1,x1-1:x2+2,3]>0,:3]=haut;o[e-1,x1:x2+1][nah(o,weiss,120)[e-1,x1:x2+1],:3]=haut
        for x,d in((x1,-1),(x2,1)):
            o[e:e+2,x,:3]=auge
            if weiss is not None:o[e:e+2,x+d,:3]=weiss
    else:
        x=xs.min()+seite;o[e:h1+1,xs.min():x+2][nah(o,haut,900)[e:h1+1,xs.min():x+2]&(o[e:h1+1,xs.min():x+2,:3].sum(2)>120),:3]=haut
        o[e:e+2,x,:3]=auge;o[e:e+2,x+1,:3]=weiss
    return o
def blatt(n,Q,zw,zh,boden,formen,rand=(24,20,32),leute=False,farben=13,dunkel=.45,mitte=None):
    """formen je Spalte: (Kopfanteil, Punkte Kopf, Punkte Körper, Breite Kopf, Breite Körper, Haut, Augen, Zeile der Augen, halber Augenabstand) oder ohne Gesicht"""
    o=Image.new('RGBA',(zw*len(Q[0]),zh*3));alle=tafel([i for r in Q for i in r],farben)
    for c in range(len(Q[0])):
        P=tafel([r[c] for r in Q],farben) if leute else alle;m=formen[c] if leute else formen[0]
        for r in range(3):
            sicht=r if leute else c;s=rund(Q[r][c],*m[:5],P,rand,dunkel=dunkel)
            if len(m)>5 and not(sicht==2 and m[9:]):s=gesicht(s,sicht,m[1],P[((P-np.array(m[5]))**2).sum(1).argmin()],m[6],m[7],ab=m[8])
            i=Image.fromarray(s);b=i.getbbox();i=i.crop(b);x=(mitte[c]-i.width//2) if mitte else zw//2-(27-b[0]);x=max(0,min(zw-i.width,x));assert i.width<=zw,(n,c,i.size)
            o.alpha_composite(i,(c*zw+x,r*zh+boden-i.height))
    o.save(f'welt/pixel/{n}.webp',lossless=True);print(n,o.size)
if __name__=='__main__':
    H=(250,208,170);D=(34,28,40)
    blatt('held1',reihe(True),32,32,29,[(.57,14,8,1,.95,H,(26,22,34),4,2)])
    for i,a in((2,(30,66,120)),(3,(40,66,34)),(4,(50,44,60)),(5,(110,62,24)),(6,(92,64,140))):blatt(f'held{i}',raster(f'held{i}',3),32,32,29,[(.49,14,8,.92,.9,H,a,4,2)])
    blatt('leute',raster('leute',4),32,32,29,[(.5,14,8,1,.95,H,D,5,2),(.53,13,6,.88,.9,H,(40,80,40),4,2),(.5,14,8,.85,.9,H,D,5,2),(.47,14,8,.92,.9,(205,135,90),D,4,2)],leute=True)
    blatt('leute2',raster('leute2',4),32,32,29,[(.52,14,8,.95,.9,H,D,5,2),(.52,14,8,.95,.95,H,D,5,2),(.55,13,6,.95,1,H,D,5,2),(.48,14,8,.95,.9,H,D,5,2)],leute=True)
    blatt('leute3',raster('leute3',4),32,32,29,[(.5,14,8,.95,.9,(150,92,56),D,5,2),(.5,14,8,.95,.9,(170,105,70),D,5,2),(.53,12,6,.95,.95,H,D,4,2),(.5,14,8,.95,.9,H,D,5,2)],leute=True)
    # Breite der Zellen und die Mitte je Ansicht bestimmen, wie nah der Spark am Helden läuft
    blatt('tidrake-lauf',reihe(False),25,26,26,[(.58,12,7,1,.95)],(20,28,66),farben=12,mitte=[13,12,12])
    blatt('chompetal-lauf',raster('chompetal-lauf',3),25,23,23,[(.5,11,8,1,.9,(222,230,96),(110,20,30),4,2,'nur vorne')],(18,44,30),farben=12,mitte=[13,13,13])
    blatt('lunignis-lauf',raster('lunignis-lauf',3),34,27,26,[(.6,13,7,1.12,1.0)],(40,10,20),farben=11,dunkel=1.6,mitte=[17,17,17])
