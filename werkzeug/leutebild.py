"""Macht aus einem Blatt von ElevenLabs (5x3 Figuren auf Magenta, Spalte 1 ist Kael als Muster) ein Leuteblatt fürs Spiel.
Es wird nur entlang der gemalten Punkte geschnitten, nichts von Hand gemalt. Zeilen: vorne, hinten, Seite nach links.
Aufruf im Hauptordner (monster/leute/leute1.png -> welt/pixel/leute.webp und so weiter):
  python3 werkzeug/leutebild.py leute1 leute
  python3 werkzeug/leutebild.py leute2 leute2 kksskkskkskk
  python3 werkzeug/leutebild.py leute3 leute3 skkkkkkkkskk"""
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
def blatt(quelle,ziel,ART='sssssssss'*2):
    # ART: je Person drei Buchstaben (vorne, hinten, Seite). s schneidet an den gemalten Punkten, k nimmt die häufigste Farbe je Punkt
    F=lies(quelle);o=Image.new('RGBA',(192,144))
    for c in range(1,5):
        S=[F[r][c][0] for r in range(3)];h=S[0].shape[0]
        for r in range(3):
            if ART[(c-1)*3+r]=='k':t,m=F[r][c][1:3];i=np.dstack([t,m*255]).astype('uint8');S[r]=klein(i,round(i.shape[0]/F[r][c][3]),tafel([i],40),[14,14,24])
        h=S[0].shape[0]
        for r in (1,2):  # eine Ansicht zu groß gemalt: auf die Größe von vorne verkleinern
            if S[r].shape[0]>h+3:
                t,m=F[r][c][1:3];S[r]=klein(np.dstack([t,m*255]).astype('uint8'),h,tafel([np.dstack([t,m*255]).astype('uint8')],18),[14,14,24])
        T=tafel(S,56);dunkel=T[T.sum(1).argmin()]
        for r,b in enumerate(S):
            f=b[...,3]>0;b=b.copy();b[f,:3]=T[((b[f][:,None,:3].astype(int)-T[None])**2).sum(2).argmin(1)];b[f&~nd.binary_erosion(np.pad(f,1))[1:-1,1:-1],:3]=dunkel
            fuss=np.where(b[-6:,:,3].any(0))[0];x=24-round((fuss[0]+fuss[-1]+1)/2);x=max(0,min(48-b.shape[1],x));assert b.shape[1]<=48
            o.alpha_composite(Image.fromarray(b),((c-1)*48+x,r*48+44-b.shape[0]));print(c,r,b.shape[1],'x',b.shape[0],end=' | ')
        print()
    print('Kael',[F[r][0][0].shape[:2] for r in range(3)]);o.save(f'welt/pixel/{ziel}.webp',lossless=True)
if __name__=='__main__':blatt(*sys.argv[1:])
