"""Kleine Figuren für die Welt, eineinhalbmal so fein wie die Umgebung (24 statt 16 Punkte je Feld): Held, Leute und Laufbilder der Sparks.
Vorlagen: welt/bilder/*.webp, für Tidrake monster/welt/figuren-klein.png. Ergebnis: welt/pixel/*.webp.
Aufruf im Hauptordner: python3 werkzeug/feinfiguren.py"""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
def tafel(L,n):
    a=np.concatenate([np.array(i).reshape(-1,4) for i in L]);c=a[a[:,3]>200][::5,:3];return np.array(Image.fromarray(c[None]).quantize(n,method=Image.MEDIANCUT,dither=0,kmeans=6).getpalette()[:n*3]).reshape(-1,3)
def klein(A,h,P,rand):  # häufigste Farbe je Bildpunkt statt Mischen, dunkle Linien zählen etwas mehr
    A=np.array(A);w=A[...,3]>128;c=A[...,:3].astype(float);I=np.stack([((c-p)**2*[1,1.25,.9]).sum(2) for p in P],2).argmin(2);n=len(P);gew=np.where(P.sum(1)<240,1.5,1)
    s=A.shape[0]/h;W=int(np.ceil(A.shape[1]/s));o=np.zeros((h,W,4),'uint8')
    for y in range(h):
        for x in range(W):
            q=np.s_[round(y*s):round((y+1)*s),round(x*s):round((x+1)*s)]
            if w[q].size and w[q].mean()>=.5:o[y,x,:3]=P[(np.bincount(I[q][w[q]],minlength=n)*gew).argmax()];o[y,x,3]=255
    l,k=nd.label(o[...,3]>0,np.ones((3,3)));o[l!=1+np.argmax(nd.sum(l>0,l,range(1,k+1)))]=0;f=o[...,3]>0;o[f&~nd.binary_erosion(np.pad(f,1))[1:-1,1:-1],:3]=rand;return o
def eng(i):a=np.array(i.convert('RGBA'));l,k=nd.label(a[...,3]>128,np.ones((3,3)));a[l!=1+np.argmax(nd.sum(l>0,l,range(1,k+1)))]=0;i=Image.fromarray(a);return i.crop(i.getbbox())
def raster(n,sp):i=Image.open(f'welt/bilder/{n}.webp');w,h=i.width//sp,i.height//3;return [[eng(i.crop((c*w,r*h,c*w+w,r*h+h))) for c in range(sp)] for r in range(3)]
def reihe(oben):  # vorne, vorne Schritt, hinten, hinten Schritt, Seite, Seite Schritt
    a=np.array(Image.open('monster/welt/figuren-klein.png').convert('RGBA'));l,k=nd.label(a[...,3]>128,np.ones((3,3)));F=[]
    for j in range(1,k+1):
        ys,xs=np.where(l==j)
        if len(ys)>3000 and (ys.min()<300)==oben:F.append((xs.min(),eng(Image.fromarray(np.where((l==j)[...,None],a,0).astype('uint8')))))
    F=[f for _,f in sorted(F,key=lambda t:t[0])];s=lambda i:i.transpose(Image.FLIP_LEFT_RIGHT);return [[F[0],F[2],F[4]],[F[1],F[3],F[5]],[s(F[1]),s(F[3]),F[5]]]
def kopf(o):m=o[:max(1,int(o.shape[0]*.4)),:,3]>0;return round(np.where(m)[1].mean())
def blatt(n,Q,zw,zh,boden,hoehe,mitte=None,rand=None,einzeln=False):
    o=Image.new('RGBA',(zw*len(Q[0]),zh*3));T=[tafel([r[c] for r in Q],18) for c in range(len(Q[0]))] if einzeln else [tafel([i for r in Q for i in r],18)]*len(Q[0])
    for c in range(len(Q[0])):
        s=hoehe[c]/Q[0][c].height
        for r in range(3):
            k=klein(Q[r][c],round(Q[r][c].height*s),T[c],rand or [22,19,30]);x=(mitte[c]-k.shape[1]//2) if mitte else zw//2-kopf(k);x=max(0,min(zw-k.shape[1],x));assert k.shape[1]<=zw,(n,k.shape)
            o.alpha_composite(Image.fromarray(k),(c*zw+x,r*zh+boden-k.shape[0]))
    o.save(f'welt/pixel/{n}.webp',lossless=True);print(n,o.size)
def ruhig(n,zw,zh,kopfhoch,flamme=0):  # vorn in jedem Schritt derselbe Kopf wie im Stehen; flamme: bis zu dieser Zeile wird Lila zu Gelb
    p=f'welt/pixel/{n}.webp';o=np.array(Image.open(p).convert('RGBA'));c=o.astype(int);lila=(o[...,3]>0)&(c[...,2]>c[...,0]+15)&(c[...,2]>c[...,1]+60)&(np.arange(o.shape[0])[:,None]%zh<flamme);o[lila]=(255,214,96,255)
    A=o[:zh,:zw].copy();t=np.where(A[...,3].any(1))[0][0];k=A[t:t+kopfhoch]
    for r in (1,2):
        z=o[r*zh:r*zh+zh,:zw];u=np.where(z[...,3].any(1))[0][0];dx=min(range(-3,4),key=lambda d:np.abs(np.roll(k,d,1).astype(int)-z[u:u+kopfhoch]).sum());z[u:u+kopfhoch]=np.roll(k,dx,1)
    Image.fromarray(o).save(p,lossless=True)
if __name__=='__main__':
    for n,h in(('leute',[35,33,35,36]),('leute2',[36,35,32,35]),('leute3',[36,35,30,36])):blatt(n,raster(n,4),48,48,44,h,einzeln=True)
    # Erste Entwicklungen sind klein (25 bis 28 Punkte, Kael 35). Tidrake kommt aus werkzeug/lauffein.py.
    # Breite und Höhe der Zellen und die Mitte je Ansicht bestimmen, wie nah der Spark am Helden läuft
    blatt('chompetal-lauf',raster('chompetal-lauf',3),32,29,29,[25]*3,[19,19,18],[18,44,30]);blatt('lunignis-lauf',raster('lunignis-lauf',3),44,34,32,[28]*3,[22,22,22],[40,10,20])
    ruhig('chompetal-lauf',32,29,15);ruhig('lunignis-lauf',44,34,16,flamme=10)
