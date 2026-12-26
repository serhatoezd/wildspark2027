"""Macht aus einem Blatt von ElevenLabs (5x3 Figuren auf Magenta, Spalte 1 ist Kael als Muster) ein Leuteblatt fürs Spiel.
Es wird nur entlang der gemalten Punkte geschnitten, nichts von Hand gemalt. Zeilen: vorne, hinten, Seite nach links.
Aufruf im Hauptordner (monster/leute/leute1.png -> welt/pixel/leute.webp und so weiter):
  python3 werkzeug/leutebild.py leute1 leute
  python3 werkzeug/leutebild.py leute2 leute2
  python3 werkzeug/leutebild.py leute3 leute3"""
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
from schrittblatt import schnitte
from feinfiguren import klein,tafel
def mass(a):  # Breite eines gemalten Punktes: Abstand, bei dem sich die Farbkanten am besten wiederholen
    e=np.abs(np.diff(a[...,:3].astype(float),axis=1)).sum(2).sum(0);n=len(e);x=np.arange(n);return max(np.arange(6,9,.005),key=lambda m:abs((e*np.exp(2j*np.pi*x/m)).sum()))
def punkte(t,m,M):
    h,w=m.shape;p=np.pad(np.where(m[...,None],t,[255,0,255]),((1,1),(1,1),(0,0)),constant_values=0);p[0]=p[-1]=p[:,0]=p[:,-1]=[255,0,255]
    X=schnitte(np.abs(np.diff(p[1:-1],axis=1)).sum(2).sum(0).astype(float),round(w/M));Y=schnitte(np.abs(np.diff(p[:,1:-1],axis=0)).sum(2).sum(1).astype(float),round(h/M));b=np.zeros((len(Y)-1,len(X)-1,4),'uint8')
    for y in range(len(Y)-1):
        for x in range(len(X)-1):
            r=lambda A,i:slice(A[i]+(2 if A[i+1]-A[i]>5 else 1),A[i+1]-(2 if A[i+1]-A[i]>5 else 1));q=(r(Y,y),r(X,x))
            if m[q].size and m[q].mean()>=.5:b[y,x,:3]=np.median(t[q][m[q]],0);b[y,x,3]=255
    l,k=nd.label(b[...,3]>0,np.ones((3,3)));b[l!=1+np.argmax(nd.sum(l>0,l,range(1,k+1)))]=0;return b
def lies(blatt):
    a=np.array(Image.open(f'monster/leute/{blatt}.png').convert('RGB')).astype(int);R,G,B=a[...,0],a[...,1],a[...,2]
    v=~((R>150)&(B>150)&(G<110)&(abs(R-B)<90));l,k=nd.label(v,np.ones((3,3)));g=nd.sum(v,l,range(1,k+1));K=[(o[0].stop*3//(a.shape[0]+9),o[1].start,j+1,o) for j,o in enumerate(nd.find_objects(l)) if g[j]>6000];assert len(K)==15,len(K)
    kael=nd.find_objects(l)[sorted(K,key=lambda t:t[:2])[0][2]-1][0];M=(kael.stop-kael.start)/35;g=mass(a);M=g if abs(g-M)<.2 else M;print('gemalt',round(g,2),'im Spiel',round(M,2))  # Kael ist im Spiel 35 Punkte hoch, danach richtet sich alles
    return [[(lambda t,m:(punkte(t,m,M),t,m,M))(a[o],l[o]==j) for _,_,j,o in sorted(K,key=lambda t:t[:2])[r*5:r*5+5]] for r in range(3)]
# Wo die Augen im gemalten Bild liegen (Anteil der Breite von, bis, Anteil der Höhe von, bis): je Person vorne und Seite
AUGEN=dict(
leute1=[((.27,.72,.36,.49),(.17,.34,.31,.48)),((.33,.69,.31,.44),(.18,.36,.27,.43)),((.32,.66,.27,.41),(.22,.40,.25,.39)),((.19,.58,.34,.49),(.17,.33,.32,.48))],
leute2=[((.30,.70,.32,.47),(.20,.37,.30,.47)),((.32,.70,.32,.46),(.22,.39,.31,.46)),((.26,.66,.35,.49),(.31,.49,.27,.43)),((.32,.70,.32,.47),(.17,.33,.32,.46))],
leute3=[((.28,.70,.32,.46),(.22,.40,.28,.43)),((.34,.77,.33,.48),(.22,.39,.29,.46)),((.30,.68,.32,.47),(.19,.38,.28,.44)),((.28,.72,.34,.50),(.14,.36,.28,.46))])
def innen(t,m):e=nd.binary_erosion(m,iterations=4);return np.dstack([t,e*255]).astype('uint8')
# Wo die Augen nicht im Raster liegen: Schnittlinien von Hand auf die gemalten Kanten gelegt (in gemalten Bildpunkten)
KANTEN={('leute1',4,0):[x*7.11/22 for x in(113,137,156,175,197,219,241,263,275,287,325)],('leute1',4,2):[x*7.11/22 for x in(113,137,163)]}
def linien(a0,M,p,l,n):  # Schnittlinien: ab a0 zur Mitte hin l Punkte im Abstand p, davor und dahinter im Abstand M
    v=np.arange(a0,-M,-M)[::-1][:-1];m=a0+p*np.arange(l+1);h=np.arange(m[-1]+M,n+M,M);return np.concatenate([v,m,h])
def zellen(I,X,Y,n):  # häufigste Farbe je Punkt, dazu der Anteil dieser Farbe
    h,w=I.shape;o=np.full((len(Y)-1,len(X)-1),-1);voll=np.median(np.diff(X))*np.median(np.diff(Y));g=np.zeros(o.shape)
    X=np.clip(np.round(X).astype(int),0,w);Y=np.clip(np.round(Y).astype(int),0,h)
    for y in range(len(Y)-1):
        for x in range(len(X)-1):
            q=I[Y[y]:Y[y+1],X[x]:X[x+1]].ravel()
            if q.size and (q>=0).sum()>=.5*voll:b=np.bincount(q[q>=0],minlength=n);o[y,x]=b.argmax();g[y,x]=b.max()/q.size
    return o,g
def passend(t,m,M,auge,vorne):
    """Verkleinert auf Punktgröße M. Die Schnittlinien werden so gesucht, dass die Augen sauber getroffen sind und vorne beide gleich aussehen."""
    i=np.dstack([t,m*255]).astype('uint8');P=tafel([innen(t,m)],40).astype(float);I=((t[:,:,None]-P)**2).sum(3).argmin(2);I[~m]=-1;h,w=m.shape;n=len(P);D=np.sqrt(((P[:,None]-P[None])**2).sum(2))
    x0,x1,y0,y1=auge[0]*w,auge[1]*w,auge[2]*h,auge[3]*h;best=(1e9,);hell=P.min(1)>205;tief=P.sum(1)<230;A=I[int(y0):int(y1),int(x0):int(x1)];A=A[A>=0];wh,wt=hell[A].mean(),tief[A].mean()
    lx=round((x1-x0)/M);ly=round((y1-y0)/M)
    def fehler(X,Y):  # Abstand jedes gemalten Bildpunktes von der Farbe seines Punktes
        o,_=zellen(I[:, :],X,Y,n);e=0
        for y in range(len(Y)-1):
            for x in range(len(X)-1):
                q=I[int(round(Y[y])):int(round(Y[y+1])),int(round(X[x])):int(round(X[x+1]))];q=q[q>=0]
                if o[y,x]>=0 and q.size:e+=D[o[y,x]][q].mean()
        return e/o.size,o
    for nx in ({lx-1,lx,lx+1} if vorne else {lx}):
        for px in np.linspace(.9,1.1,9)*M:
            for ax in np.arange(0,M,M/8):
                X=x0-M/2+ax+px*np.arange(nx+1)
                for py in np.linspace(.9,1.1,5)*M:
                    for ay in np.arange(0,M,M/7):
                        Y=y0-M/2+ay+py*np.arange(ly+1)
                        if Y[-1]<y1-M*.6 or X[-1]<x1-M*.6:continue
                        e,o=fehler(X,Y)
                        if vorne:e+=.9*D[o,o[:,::-1]].mean()
                        e+=350*abs(hell[o].mean()*o.size*M*M/A.size-wh)+120*abs(tief[o].mean()*o.size*M*M/A.size-wt)  # so viel Weiß und Dunkel wie gemalt
                        if e<best[0]:best=(e,X[0],px,nx,Y[0],py,ly)
    e,a,px,nx,b,py,ly=best;print(' Fehler',round(e,1),end='')
    # Weiter oben und unten geht es mit der normalen Punktgröße weiter
    passend.linien=linien(a,M,px,nx,w),linien(b,M,py,ly,h);o,_=zellen(I,*passend.linien,n);r=np.zeros((*o.shape,4),'uint8');f=o>=0;r[f,:3]=P[o[f]];r[f,3]=255
    l,k=nd.label(r[...,3]>0,np.ones((3,3)));r[l!=1+np.argmax(nd.sum(l>0,l,range(1,k+1)))]=0;r=r[r[...,3].any(1)][:,r[...,3].any(0)];return r
def raster_genau(t,m,M,auge,kanten=None):
    """Für ein gleichmäßig gemaltes Bild: Lage und Weite des Rasters im Gesicht messen und genau dort schneiden."""
    i=np.dstack([t,m*255]).astype('uint8');P=tafel([innen(t,m)],40).astype(float);I=((t[:,:,None]-P)**2).sum(3).argmin(2);I[~m]=-1;h,w=m.shape
    a,b,c,d=[int(v) for v in(auge[0]*w-2*M,auge[1]*w+2*M,auge[2]*h-3*M,auge[3]*h+2*M)];a,c=max(0,a),max(0,c);q=t[c:d,a:b].astype(float);L=[]
    for ax,o in((1,a),(0,c)):
        e=np.abs(np.diff(q,axis=ax)).sum(2).sum(1-ax);x=np.arange(len(e))+1+o;z={p:(e*np.exp(2j*np.pi*x/p)).sum() for p in np.arange(M*.975,M*1.025,.01)};p=max(z,key=lambda k:abs(z[k]));L.append((p,np.angle(z[p])*p/2/np.pi%p))
    (px,ax),(py,ay)=L;X=np.arange(ax-px,w+px,px)
    if kanten:X=np.concatenate([np.arange(kanten[0]-px,-px,-px)[::-1],kanten,np.arange(kanten[-1]+px,w+px,px)])
    raster_genau.linien=X,np.arange(ay-py,h+py,py);o,_=zellen(I,*raster_genau.linien,len(P));r=np.zeros((*o.shape,4),'uint8');f=o>=0;r[f,:3]=P[o[f]];r[f,3]=255
    l,k=nd.label(r[...,3]>0,np.ones((3,3)));r[l!=1+np.argmax(nd.sum(l>0,l,range(1,k+1)))]=0;return r[r[...,3].any(1)][:,r[...,3].any(0)]
def blatt(quelle,ziel):
    F=lies(quelle);o=Image.new('RGBA',(192,144))
    for c in range(1,5):
        S=[]
        for r in range(3):
            b,t,m,M=F[r][c]
            if r==2:M*=max(1,t.shape[0]/F[0][c][1].shape[0]) if t.shape[0]>F[0][c][1].shape[0]*1.12 else 1  # Seite zu groß gemalt
            if r==1:
                if quelle!='leute1':i=np.dstack([t,m*255]).astype('uint8');b=klein(i,round(i.shape[0]/M),tafel([i],40),[14,14,24])
            elif quelle=='leute1' and M<7.2:b=raster_genau(t,m,M,AUGEN[quelle][c-1][r//2],KANTEN.get((quelle,c,r)))
            else:b=passend(t,m,M,AUGEN[quelle][c-1][r//2],r==0)
            S.append(b)
        T=tafel(S,56);dunkel=T[T.sum(1).argmin()]
        for r,b in enumerate(S):
            f=b[...,3]>0;b=b.copy();b[f,:3]=T[((b[f][:,None,:3].astype(int)-T[None])**2).sum(2).argmin(1)];b[f&~nd.binary_erosion(np.pad(f,1))[1:-1,1:-1],:3]=dunkel
            fuss=np.where(b[-6:,:,3].any(0))[0];x=24-round((fuss[0]+fuss[-1]+1)/2);x=max(0,min(48-b.shape[1],x));assert b.shape[1]<=48 and b.shape[0]<=44
            o.alpha_composite(Image.fromarray(b),((c-1)*48+x,r*48+44-b.shape[0]));print(' |',c,r,b.shape[1],'x',b.shape[0],end='')
    print();o.save(f'welt/pixel/{ziel}.webp',lossless=True)
if __name__=='__main__':blatt(*sys.argv[1:3])
