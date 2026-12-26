"""Schneidet ein feines Kampfblatt aus (oben von hinten, unten von vorn, durchsichtiger Grund) und macht daraus die Kampfbilder.
Aufruf im Hauptordner: python3 werkzeug/kampffein.py tidrake   liest monster/kampf/fein/<id>.png, schreibt welt/pixel/<id>.webp und <id>-hinten.webp"""
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
def staerke(k,s):n=np.arange(len(k));z=(k*np.exp(-2j*np.pi*(n+1)/s)).sum();return abs(z),(-np.angle(z)/(2*np.pi)*s)%s
def bau(n,farben=28):
    a=np.array(Image.open(f'monster/kampf/fein/{n}.png').convert('RGBA')).astype(int);l,k=nd.label(a[...,3]>127,np.ones((3,3)));gr=nd.sum(l>0,l,range(1,k+1));zwei=sorted(1+np.argsort(gr)[-2:],key=lambda i:nd.center_of_mass(l==i)[0]);teile=[]
    for i in zwei:
        m=l==i;c=a[...,:3];kx=(np.abs(np.diff(c,axis=1)).sum(2)*(m[:,1:]&m[:,:-1])).sum(0).astype(float);ky=(np.abs(np.diff(c,axis=0)).sum(2)*(m[1:]&m[:-1])).sum(1).astype(float);teile.append((m,c,kx,ky))
    S=max(np.arange(3.5,7,.005),key=lambda s:sum(staerke(k,s)[0] for t in teile for k in t[2:]));print(n,'Punktgröße',round(S,3));bilder=[]
    for m,c,kx,ky in teile:
        ox,oy=staerke(kx,S)[1]-S,staerke(ky,S)[1]-S;h,w=int((m.shape[0]-oy)/S),int((m.shape[1]-ox)/S);o=np.zeros((h,w,4),'uint8')
        for y in range(h):
            for x in range(w):
                y0,x0=oy+y*S,ox+x*S;q=np.s_[max(0,round(y0+S*.22)):max(0,round(y0+S*.8)),max(0,round(x0+S*.22)):max(0,round(x0+S*.8))]
                if m[q].size and m[q].mean()>=.5:o[y,x]=(*np.median(c[q][m[q]],0),255)
        bilder.append(np.array(Image.fromarray(o).crop(Image.fromarray(o).getbbox())))
    P=Image.fromarray(np.concatenate([o[o[...,3]>0][:,:3] for o in bilder])[None]).quantize(farben,method=Image.MEDIANCUT,dither=0,kmeans=8);T=np.array(P.getpalette()[:farben*3]).reshape(-1,3);T=T[T.sum(1).argsort()]
    for su,o in zip(('-hinten',''),bilder):
        f=o[...,3]>0;al=o[f][:,:3].astype(int);o[f,:3]=T[((al[:,None]-T[None])**2).sum(2).argmin(1)];o=np.pad(o,((1,1),(1,1),(0,0)));f=np.pad(f,1)
        rand=np.median(al[al.sum(1)<200],0);offen=f&(o[...,:3].astype(int).sum(2)>230);neu=nd.binary_dilation(offen)&~f;o[neu]=(*rand,255);print(su or 'vorn','Lücken im Umriss geschlossen:',neu.sum())
        i=Image.fromarray(o);i=i.crop(i.getbbox());print(i.size);i.save(f'welt/pixel/{n}{su}.webp',lossless=True)
if __name__=='__main__':
    for n in sys.argv[1:]:bau(n)
