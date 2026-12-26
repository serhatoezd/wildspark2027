"""Schneidet ein feines Laufblatt aus und macht daraus welt/pixel/<id>-lauf.webp (Spalten vorne, hinten, Seite nach links; Zeilen stehen, Schritt, anderer Schritt).
Aufruf im Hauptordner: python3 werkzeug/lauffein.py tidrake=10.8   (=Zahl: Bildpunkte je Punkt; größer macht die Figur kleiner, ohne Zahl gilt das Raster des Blatts)
  liest monster/lauf/<id>.png: oben die zwei Kampfbilder (werden übersprungen), darunter 3 mal 3 Laufbilder auf durchsichtigem Grund"""
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
from kampffein import staerke,grob
# In der Welt schauen die Sparks ruhig, der Angriffsblick bleibt dem Kampf vorbehalten. Von Hand gemalte Gesichter in Kaels Schärfe:
# (Zeile, Spalte, Punkte); vorn die linke Hälfte, sie wird an der Spalte mitte gespiegelt. Gilt für genau diese Größe. b blau, k dunkel, w weiß, a Auge, c creme
RUHIG={'tidrake':{'farben':{'b':(90,162,240),'k':(10,24,40),'w':(253,253,253),'a':(240,140,56),'c':(248,238,190)},
  'mitte':13,'hals':(17,20),'vorn':(11,8,['kbbbbb','kbkkbb','kwakbb','kwakbb','kcccbb','kkkcck']),'seite':(12,4,['kbkkbb','kbkawb','kbkawb'])}}
def lies(n):
    a=np.array(Image.open(f'monster/lauf/{n}.png').convert('RGBA')).astype(int);l,k=nd.label(a[...,3]>127,np.ones((3,3)));t=[]
    for i in range(1,k+1):
        m=l==i
        if m.sum()<5000:continue
        y,x=nd.center_of_mass(m)
        if y>a.shape[0]*.24:t.append((y,x,m))
    assert len(t)==9,len(t);t.sort(key=lambda q:q[0]);t=[q for r in range(3) for q in sorted(t[r*3:r*3+3],key=lambda q:q[1])]
    return a,[q[2] for q in t]
def bau(n,fest=0,farben=32,hals=.53):
    a,teile=lies(n);c=a[...,:3];kan=[]
    for m in teile:kan.append(((np.abs(np.diff(c,axis=1)).sum(2)*(m[:,1:]&m[:,:-1])).sum(0).astype(float),(np.abs(np.diff(c,axis=0)).sum(2)*(m[1:]&m[:-1])).sum(1).astype(float)))
    S=max(np.arange(3.4,5,.005),key=lambda s:sum(staerke(k,s)[0] for t in kan for k in t));print(n,'Punktgröße',round(S,3));b=[]
    for m,(kx,ky) in zip(teile,kan):
        if fest:b.append(grob(m,c,fest,40));continue
        ox,oy=staerke(kx,S)[1]-S,staerke(ky,S)[1]-S;h,w=int((m.shape[0]-oy)/S),int((m.shape[1]-ox)/S);o=np.zeros((h,w,4),'uint8')
        for y in range(h):
            for x in range(w):
                q=np.s_[max(0,round(oy+y*S+S*.22)):max(0,round(oy+y*S+S*.8)),max(0,round(ox+x*S+S*.22)):max(0,round(ox+x*S+S*.8))]
                if m[q].size and m[q].mean()>=.5:o[y,x]=(*np.median(c[q][m[q]],0),255)
        ys,xs=np.where(o[...,3]>0);b.append(o[ys.min():ys.max()+1,xs.min():xs.max()+1])
    P=Image.fromarray(np.concatenate([o[o[...,3]>0][:,:3] for o in b])[None]).quantize(farben,method=Image.MEDIANCUT,dither=0,kmeans=8);T=np.array(P.getpalette()[:farben*3]).reshape(-1,3);dunkel=T[T.sum(1).argmin()]
    for j,o in enumerate(b):  # wenige feste Farben, Umriss rundherum geschlossen
        f=o[...,3]>0;o[f,:3]=T[((o[f][:,None,:3].astype(int)-T[None])**2).sum(2).argmin(1)];o=np.pad(o,((1,1),(1,1),(0,0)));f=np.pad(f,1);rand=f&~nd.binary_erosion(f);hell=o[...,:3].astype(int).sum(2)
        o[rand&(hell<340)]=(*dunkel,255);o[nd.binary_dilation(f&(hell>=340))&~f]=(*dunkel,255);b[j]=o
    H=max(o.shape[0] for o in b)+2;B=max(o.shape[1] for o in b)+6;B+=B%2;blatt=np.zeros((H*3,B*3,4),'uint8')
    def setz(o,x,unten):z=np.zeros((H,B,4),'uint8');ys,xs=np.where(o[...,3]>0);Y,X=ys-ys.max()+H-1+unten,xs+x;g=(Y>=0)&(Y<H)&(X>=0)&(X<B);z[Y[g],X[g]]=o[ys[g],xs[g]];return z
    for s in range(3):
        o=b[s];x0=(B-o.shape[1])//2;fuss=setz(o,x0,0);k=int(np.where(fuss[...,3].any(1))[0][0]);kopf=k+int((H-k)*hals);blatt[:H,s*B:s*B+B]=fuss
        for r in (1,2):  # Kopf genau auf den stehenden Kopf legen, dann den stehenden Kopf übernehmen: so wackelt beim Laufen nichts
            z=min((setz(b[r*3+s],x0+dx,dy) for dx in range(-6,7) for dy in range(-3,1)),key=lambda z:np.abs(z[k:kopf].astype(int)-fuss[k:kopf]).sum());print('Spalte',s,'Zeile',r,'Rest am Kopf',int((np.abs(z[k:kopf].astype(int)-fuss[k:kopf]).sum(2)>60).sum()))
            z[:kopf]=fuss[:kopf];blatt[r*H:r*H+H,s*B:s*B+B]=z
    if n in RUHIG:
        R=RUHIG[n];y,x,Z=R['vorn'];u,v,Q=R['seite']
        for r in range(3):
            for j,z in enumerate(Z):
                for i,f in enumerate(z):blatt[r*H+y+j,[x+i,2*R['mitte']-x-i]]=(*R['farben'][f],255)
            for j,z in enumerate(Q):
                for i,f in enumerate(z):blatt[r*H+u+j,2*B+v+i]=(*R['farben'][f],255)
        m=R['mitte'];o,u=R['hals']
        for r in (1,2):blatt[r*H+o:r*H+u,m-2:m+3]=blatt[o:u,m-2:m+3]  # Hals ohne dunkle Störpunkte
        blatt[2*H:,2*B:]=blatt[H:2*H,2*B:]  # Seite: beide Schritte sind dieselbe Haltung, der erste ist sauberer gezeichnet
        f=blatt[...,3]>0;n4=nd.convolve(f.astype(int),np.array([[0,1,0],[1,0,1],[0,1,0]]),mode='constant');blatt[f&(n4<=1)]=0  # abstehende Einzelpunkte
    Image.fromarray(blatt).save(f'welt/pixel/{n}-lauf.webp',lossless=True);print('Zelle',B,H,'Figur',H-k,'hoch')
if __name__=='__main__':
    for n in sys.argv[1:]:n,_,f=n.partition('=');bau(n,float(f or 0))
