"""Schneidet ein feines Kampfblatt aus (oben von hinten, unten von vorn, durchsichtiger Grund) und macht daraus die Kampfbilder.
Aufruf im Hauptordner: python3 werkzeug/kampffein.py tidrake chompetal lunignis=5.2   (=Zahl: Punktgröße fest, wenn das Blatt kein gleichmäßiges Raster hat)
  liest monster/kampf/fein/<id>.png, schreibt welt/pixel/<id>.webp und <id>-hinten.webp"""
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
def staerke(k,s):n=np.arange(len(k));z=(k*np.exp(-2j*np.pi*(n+1)/s)).sum();return abs(z),(-np.angle(z)/(2*np.pi)*s)%s
def palette(p,farben,grau=0):
    """Farbtafel. grau: so viele Töne bekommt das Schwarz eines dunklen Sparks. Sonst nimmt es kleinen bunten Stellen wie dem Maul die Farben weg und wirkt körnig."""
    q=lambda x,n:np.array(Image.fromarray(x[None].astype('uint8')).quantize(n,method=Image.MEDIANCUT,dither=0,kmeans=8).getpalette()[:n*3]).reshape(-1,3)
    if not grau:return q(p,farben)
    bunt=np.ptp(p,1)>34;rot=bunt&(p[:,0]>p[:,2]+12);hell=~bunt&(p.min(1)>110);return np.concatenate([q(p[w],k) for w,k in((~bunt&~hell,grau),(bunt&~rot,8),(rot,6),(hell,3)) if w.sum()>40])
def naechste(p,T):return ((p[:,None].astype(int)-T[None])**2).sum(2).argmin(1)
GRAU={'noxtempest':5}
def grob(m,c,S,farben,grau=0):  # Bild ohne festes Raster: erst wenige Farben, dann gewinnt je Punkt die häufigste (Umriss zählt etwas mehr)
    T=palette(c[m],farben,grau);farben=len(T);idx=np.zeros(m.shape,int);idx[m]=naechste(c[m],T)
    if grau:  # Rot gibt es nur im Maul, sonst sind es Kanten, die rötlich geraten sind
        R=(T[:,0]>T[:,2]+12)&(np.ptp(T,1)>20);l,k=nd.label(R[idx]&m,np.ones((3,3)))
        if k:w=(l>0)&(l!=1+np.argmax(nd.sum(l>0,l,range(1,k+1))));idx[w]=np.where(~R)[0][naechste(c[w],T[~R])]
    gew=np.where(T.sum(1)<130,1.35,1.)
    ys,xs=np.where(m);y0,x0=ys.min(),xs.min();h,w=int(np.ceil((ys.max()+1-y0)/S)),int(np.ceil((xs.max()+1-x0)/S));o=np.zeros((h,w,4),'uint8')
    for y in range(h):
        for x in range(w):
            q=np.s_[round(y0+y*S):round(y0+y*S+S),round(x0+x*S):round(x0+x*S+S)]
            if m[q].size and m[q].mean()>=.5:o[y,x]=(*T[(np.bincount(idx[q][m[q]],minlength=farben)*gew).argmax()],255)
    l,k=nd.label(o[...,3]>0,np.ones((3,3)));o[l!=1+np.argmax(nd.sum(l>0,l,range(1,k+1)))]=0;return o
def bau(n,fest=0,farben=28):
    a=np.array(Image.open(f'monster/kampf/fein/{n}.png').convert('RGBA')).astype(int);l,k=nd.label(a[...,3]>127,np.ones((3,3)));gr=nd.sum(l>0,l,range(1,k+1));zwei=sorted(1+np.argsort(gr)[-2:],key=lambda i:nd.center_of_mass(l==i)[0]);teile=[]
    for i in zwei:
        m=l==i;c=a[...,:3];kx=(np.abs(np.diff(c,axis=1)).sum(2)*(m[:,1:]&m[:,:-1])).sum(0).astype(float);ky=(np.abs(np.diff(c,axis=0)).sum(2)*(m[1:]&m[:-1])).sum(1).astype(float);teile.append((m,c,kx,ky))
    S=max(np.arange(3.5,7,.005),key=lambda s:sum(staerke(k,s)[0] for t in teile for k in t[2:]));print(n,'Punktgröße',round(S,3));bilder=[]
    for m,c,kx,ky in teile:
        if fest:farben=48;bilder.append(grob(m,c,fest,farben,GRAU.get(n,0)));continue
        ox,oy=staerke(kx,S)[1]-S,staerke(ky,S)[1]-S;h,w=int((m.shape[0]-oy)/S),int((m.shape[1]-ox)/S);o=np.zeros((h,w,4),'uint8')
        for y in range(h):
            for x in range(w):
                y0,x0=oy+y*S,ox+x*S;q=np.s_[max(0,round(y0+S*.22)):max(0,round(y0+S*.8)),max(0,round(x0+S*.22)):max(0,round(x0+S*.8))]
                if m[q].size and m[q].mean()>=.5:o[y,x]=(*np.median(c[q][m[q]],0),255)
        bilder.append(np.array(Image.fromarray(o).crop(Image.fromarray(o).getbbox())))
    alle=np.concatenate([o[o[...,3]>0][:,:3] for o in bilder]);T=np.unique(alle,axis=0).astype(int) if n in GRAU else palette(alle,farben);T=T[T.sum(1).argsort()]
    for su,o in zip(('-hinten',''),bilder):
        f=o[...,3]>0;al=o[f][:,:3].astype(int);o[f,:3]=T[((al[:,None]-T[None])**2).sum(2).argmin(1)];o=np.pad(o,((1,1),(1,1),(0,0)));f=np.pad(f,1)
        rand=np.median(al[al.sum(1)<200],0);offen=f&(o[...,:3].astype(int).sum(2)>230);neu=nd.binary_dilation(offen)&~f;o[neu]=(*rand,255);print(su or 'vorn','Lücken im Umriss geschlossen:',neu.sum())
        c=o[...,:3].astype(int);lila=(o[...,3]>0)&(np.minimum(c[...,0],c[...,2])-c[...,1]>25)&(c[...,2]>c[...,0]+15);l,k=nd.label(lila,np.ones((3,3)))
        for j in range(1,k+1):
            if (l==j).sum()<25 and n=='lunignis':o[l==j,:3]=(176,146,112)  # Riss in der Maske, der lila geraten ist; der Edelstein bleibt
        i=Image.fromarray(o);i=i.crop(i.getbbox());print(i.size);i.save(f'welt/pixel/{n}{su}.webp',lossless=True)
if __name__=='__main__':
    for n in sys.argv[1:]:n,_,f=n.partition('=');bau(n,float(f or 0))
