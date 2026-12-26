# Baut die Bilder der Welt aus monster/welt/: python3 werkzeug/weltbau.py im Hauptordner. Schreibt welt/pixel/gruen, schnee, flaeche, flaeche-schnee und welt/teile.js.
import numpy as np, json, re
from PIL import Image
from scipy import ndimage as nd
W='welt/pixel/'
D=np.array(Image.open('monster/welt/dinge.webp').convert('RGBA'));L=np.array(Image.open('monster/welt/land.webp').convert('RGB'))
def klein(rgba,w,h,farben=16,rand=True):
    farben=250 if farben==24 else farben+8 if farben in(16,18) else farben
    a=rgba.astype(float);al=(a[...,3:]>127).astype(float);p=np.concatenate([a[...,:3]*al,al*255],2).clip(0,255).astype('uint8')
    s=np.array(Image.fromarray(p,'RGBA').convert('RGBA').resize((w,h),Image.BOX)).astype(float) if False else np.stack([np.array(Image.fromarray(p[...,i]).resize((w,h),Image.BOX),float) for i in range(4)],2)
    k=s[...,3]/255;m=k>.5;c=np.where(k[...,None]>0,s[...,:3]/np.maximum(k[...,None],.01),0).clip(0,255)
    # etwas mehr Kontrast, damit nichts verwaschen wirkt
    mi=nd.uniform_filter(c,(3,3,1));c=(c+(c-mi)*.7).clip(0,255)
    q=np.array(Image.fromarray(c.astype('uint8')).quantize(farben,dither=0).convert('RGB')).astype(float)
    if rand:
        r=m&~nd.binary_erosion(m,border_value=0);q[r]=q[r]*.0+np.array([24,34,40])*.6+q[r]*.22
    return np.dstack([q.clip(0,255),m*255]).astype('uint8')
m=D[...,3]>200;lab,n=nd.label(nd.binary_dilation(m,iterations=3));ob=[o for o in nd.find_objects(lab) if (o[0].stop-o[0].start)*(o[1].stop-o[1].start)>900]
ob=[(o[0].start+3,o[0].stop-3,o[1].start+3,o[1].stop-3) for o in ob]
reihen=[sorted([o for o in ob if a<=o[1]<b],key=lambda o:o[2]) for a,b in((300,350),(500,540),(640,700))];print([len(r) for r in reihen])
def ding(r,i,b=None,h=None,**k):
    y0,y1,x0,x1=reihen[r][i];c=D[y0:y1,x0:x1]
    f=b/(x1-x0) if b else h/(y1-y0);return klein(c,max(1,round((x1-x0)*f)),max(1,round((y1-y0)*f)),**k)
T={'tanne':ding(0,0,38),'tanne2':ding(0,1,37),'baum':ding(0,2,38),'apfel':ding(0,3,38),'jung':ding(1,0,21),'busch':ding(1,1,21),'stumpf':ding(1,2,21),'fels':ding(1,3,28),'stein':ding(1,4,17),'schild':ding(1,5,16),'zaun':ding(1,6,32),
 'weiss':ding(2,0,15),'gelb':ding(2,1,15),'rot':ding(2,2,15),'halm':ding(2,3,12,rand=False)}
T['eiche']=T['baum'];T['birke']=T['baum']
# Hohes Gras: eine Pflanze je Feld
g=L[88:88+56,937:937+68] if False else None
G=L[90:90+56*4,937:937+68*4].astype(float);G=np.mean([[G[56*j:56*j+56,68*i:68*i+68] for i in range(4)] for j in range(3)][1][1:2],0)
def raster(c,w,h,f):return klein(np.dstack([c,np.full(c.shape[:2],255)]).astype('uint8'),w,h,f,False)
gr=raster(G,16,16,8);gr[...,:3]=(gr[...,:3]*[1.05,1.12,1.12]).clip(0,255);T['gras']=gr
pf=D[590:676,1088:1176];v=klein(pf,16,14,8,False);v[...,:3]=(v[...,:3]*[1.05,1.12,1.12]).clip(0,255);T['grasvorn']=v[-9:]
# Felsen: Wiese wegschneiden (gruen), Rest behalten
def ohneWiese(c):
    c=c.astype(int);g=(c[...,1]>c[...,0]+8);a=~g;l,n=nd.label(a);s=nd.sum(a,l,range(1,n+1));a=np.isin(l,1+np.where(s>400)[0]);a=nd.binary_fill_holes(a)
    return np.dstack([c,a*255]).astype('uint8')
F=ohneWiese(L[440:620,24:408]);ys=np.where((F[...,3]>0).any(1))[0];F=F[ys[0]:ys[-1]+1];print('kante',F.shape)
T['felsH']=klein(F,96,30,14)
V=ohneWiese(L[375:695,560:720]);xs=np.where((V[...,3]>0).any(0))[0];V=V[:,xs[0]:xs[-1]+1];print('grat',V.shape)
T['felsV']=klein(V,33,80,14)
S=ohneWiese(L[425:612,936:1182]);T['treppe']=klein(S,53,40,14)
for k in('felsH','felsV'):   # Raender links/rechts bzw. oben/unten ohne Umriss, damit man sie aneinandersetzen kann
    a=T[k];o=klein(F,96,30,14,False) if k=='felsH' else klein(V,33,80,14,False)
    if k=='felsH':a[:,[0,-1]]=o[:,[0,-1]]
    else:a[[0,-1]]=o[[0,-1]]
def ton(n,f):
    x=T[n].astype(float);x[...,:3]=f(x[...,:3]).clip(0,255);T[n]=x.astype('uint8')
def grau(k,mal):
    def f(c):
        g=c.mean(2,keepdims=True);return (g+(c-g)*k)*np.array(mal)
    return f
for k in('gras','grasvorn'):ton(k,lambda c:np.array([52,150,108])+(c-np.array([36,120,80]))*.62)
for k in('felsH','felsV','fels'):ton(k,grau(.74,[1.06,1.03,.98]))
ton('halm',lambda c:np.where(c.sum(2,keepdims=True)>150,[90,196,150],[62,164,126]))

from colorsys import rgb_to_hsv
alt=json.loads((lambda z:z[z.index('{'):z.rindex('}')+1])(open('welt/teile.js').read()))
def lade(n,reihen,weg=None):
    m=np.array(Image.open(f'monster/welt/{n}.webp').convert('RGBA')).astype(int)
    if n=='sn':m[...,3]=np.where((m[...,0]>m[...,1]+60)&(m[...,2]>m[...,1]+60)&(np.abs(m[...,0]-m[...,2])<90),0,255)
    a=m[...,3]>200
    if weg:a[weg:]=False
    l,k=nd.label(nd.binary_dilation(a,iterations=4));ob=[(o[0].start+4,o[0].stop-4,o[1].start+4,o[1].stop-4) for o in nd.find_objects(l) if (o[0].stop-o[0].start)*(o[1].stop-o[1].start)>1500]
    r=[sorted([o for o in ob if x<=o[1]<y],key=lambda o:o[2]) for x,y in reihen];print(n,[len(q) for q in r]);m[~a]=0;return m.astype('uint8'),r
def nimm(q,r,i,b,f=20,h=None,**k):
    y0,y1,x0,x1=q[1][r][i];c=q[0][y0:y1,x0:x1];return klein(c,b,h or round((y1-y0)*b/(x1-x0)),f,**k)
def leucht(a,ab,bis=1.,modus='fenster',extra=None):
    h,w=a.shape[:2];o=np.zeros_like(a);c=a.astype(int);lum=c[...,:3].sum(2)
    blau=(c[...,2]>c[...,0]+28)&(c[...,3]>0)&(lum>230);z=np.zeros((h,w),bool);z[int(h*ab):int(h*bis)]=True;m=blau&z
    if modus=='fenster':
        o[m]=np.where((lum[m]>np.median(lum[m]) if m.any() else lum[m]>0)[:,None],[255,216,130,255],[255,178,84,255])
    else:o[m]=a[m]
    if extra is not None:o[extra]=a[extra]
    return o
A1=lade('h1',[(300,345),(630,670)]);A2=lade('h2',[(500,560)]);A3=lade('d2',[(230,270),(420,450)],480);A4=lade('sn',[(290,340),(500,530),(670,715)])
g=alt['gruen'];w=lambda n:g[n][2]
def haus(n,a,ab,**k):T[n]=a;T[n+'~']=leucht(a,ab,**k)
def licht(a,box,rs):
    o=np.zeros_like(a);h,w=a.shape[:2];X0,Y0,X1,Y1=box;c=a.astype(int)
    for x0,y0,x1,y1 in rs:
        z=np.zeros((h,w),bool);z[round((y0-Y0)/(Y1-Y0)*h):round((y1-Y0)/(Y1-Y0)*h),round((x0-X0)/(X1-X0)*w):round((x1-X0)/(X1-X0)*w)]=True
        m=z&(c[...,2]>c[...,0]+12)&(c[...,3]>0)&(c[...,1]<c[...,2]+25);l=c[...,:3].sum(2)
        if m.any():o[m]=np.where((l[m]>np.percentile(l[m],60))[:,None],[255,216,130,255],[255,178,84,255])
    return o
a=nimm(A1,0,0,108,24);haus('zuhause',a,.5)
a=nimm(A1,0,1,114,24);haus('labor',a,.6);yy,xx=np.mgrid[:a.shape[0],:a.shape[1]];km=(yy<a.shape[0]*.27)&(xx>a.shape[1]*.34)&(xx<a.shape[1]*.64)&(a[...,2]>200)&(a[...,3]>0);T['labor~'][km]=a[km]
haus('strohhaus',nimm(A1,1,0,104,24),.6);haus('fischerhaus',nimm(A1,1,1,104,24),.6)
for i,n in((0,'heil'),(1,'ball')):
    a=nimm(A2,0,i,102,24);h,wi_=a.shape[:2];yy,xx=np.mgrid[:h,:wi_];e=((xx-wi_/2+.5)/14)**2+((yy-h*.62)/13)**2<1;haus(n,a,.66,extra=e&(a[...,3]>0))
# kein gelber Ring ums Kreuz
a=T['heil'];c=a.astype(int);yy,xx=np.mgrid[:a.shape[0],:a.shape[1]];ring=((xx-a.shape[1]/2+.5)/17)**2+((yy-a.shape[0]*.62)/16)**2<1
a[ring&(c[...,3]>0)&(c[...,1]>40)&(c[...,1]-c[...,2]>10),:3]=[140,16,22]
T['heilhaus']=T['heil'];haus('muehle',nimm(A2,0,2,88,24),.7)
a=nimm(A2,0,3,42,24);T['leuchtturm']=a;o=np.zeros_like(a);m=(a[...,0]>210)&(a[...,1]>170)&(a[...,2]<190);o[m]=a[m];T['leuchtturm~']=o
for i,n in enumerate(('brunnen','laterne2','stand','tor','boot','anker')):T[n]=nimm(A3,0,i,w(n),18)
for i,n in enumerate(('faesser','bank','schilf','pilze')):T[n]=nimm(A3,1,i,w(n),16)
T['rose']=nimm(A3,1,4,15,12)
def warm(a,y):o=np.zeros_like(a);m=(a[...,0]>200)&(a[...,1]>140)&(a[...,2]<210)&(a[...,3]>0);m[int(len(a)*y):]=False;o[m]=a[m];return o
T['laterne2~']=warm(T['laterne2'],.5)
# Winter
Z={};ws=lambda n:alt['schnee'][n][2]
a=nimm(A4,0,0,108,24);Z['huette']=a;Z['huette~']=leucht(a,.45);Z['huette~'][:int(len(a)*.42)]=0
hh=Z['huette~'];yy,xx=np.mgrid[:a.shape[0],:a.shape[1]]
a=nimm(A4,0,1,101,24);Z['hoehle']=a;Z['hoehle~']=leucht(a,.3,modus='selbst');Z['hoehle~'][(a[...,1]>205)&(a[...,0]>190)]=0
Z['zuhause']=Z['huette']
def schneeauf(a):
    a=a.copy();h,wb=a.shape[:2]
    for x in range(wb):
        y=np.where(a[:,x,3]>0)[0]
        if len(y) and y[0]<h*.5:
            t=y[0];d=4+[0,1,2,1,0,1][x//3%6]
            for k in range(1,d):a[min(t+k,h-1),x,:3]=[255,255,255] if k<d-2 else [214,228,246] if k<d-1 else [168,192,222]
    return a
Z['heilSchnee']=schneeauf(T['heil']);Z['heilhaus']=Z['heilSchnee'];Z['heilSchnee~']=T['heil~'];Z['ball']=schneeauf(T['ball']);Z['ball~']=T['ball~']
for i,(n,b) in enumerate((('tanne',38),('baum',38),('jung',21),('busch',21),('schneemann',24),('laterne',16),('stein',19))):Z[n]=nimm(A4,1,i,b,16)
Z['apfel']=Z['baum'];Z['tanne2']=Z['tanne'];Z['laterne~']=warm(Z['laterne'],.8)
q=A4;y0,y1,x0,x1=q[1][2][0];c=q[0][y0:y1,x0+20:x1-20];Z['felsH']=klein(c,120,26,14,False)
Z['schild']=nimm(q,2,2,17,14);Z['zaun']=nimm(q,2,3,32,14);Z['halm']=nimm(q,2,1,12,8,rand=False)
def eis(a):
    a=a.copy();l=a[...,:3].astype(float).mean(2,keepdims=True);t=((l-60)/110).clip(0,1);a[...,:3]=np.array([112,152,190])*(1-t)+np.array([236,246,255])*t;return a
Z['gras']=eis(T['gras']);Z['grasvorn']=eis(T['grasvorn'])
# Boden
def flaeche(c,wx,h,ziel,farben,st=1.):
    q=raster(c,wx,h,farben)[...,:3].astype(float);u,n=np.unique(q.reshape(-1,3),axis=0,return_counts=True);b=u[n.argmax()]
    r=1+(q/b-1)*st;nah=np.abs(q-b).sum(2)<14;z=np.where(nah[...,None],1,r)
    l,n=nd.label(~nah,np.ones((3,3)));e=set(np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]])))-{0};z[np.isin(l,list(e))]=1
    return (z*np.array(ziel)).clip(0,255)
d2=np.array(Image.open('monster/welt/d2.webp').convert('RGB'));WA=d2[500:678,68:424];SN=d2[500:678,858:1212];WI=L[26:346,24:408];WE=L[26:346,448:832]
def boden(n,w1,h1,z1,z2,z3,s1=1,s2=1,s3=1):
    t=lambda c,h,z,f,s:np.tile(flaeche(c,96,h,z,f,s),(240//h,1,1))
    Image.fromarray(np.concatenate([t(w1,h1,z1,7,s1),t(WE,80,z2,8,s2),t(WA,48,z3,6,s3)],1).astype('uint8')).save(W+n+'.webp',lossless=True)
boden('flaeche',WI,80,[115,222,173],[239,214,148],[99,172,236]);boden('flaeche-schnee',SN,48,[232,241,251],[203,216,236],[166,222,240],1,.6,.5)
T['zuhause~']=licht(T['zuhause'],(154,38,387,248),[(195,194,237,222),(304,194,348,222),(250,150,292,176)])
q_=T['labor~'].copy();q_[int(len(q_)*.3):]=0;l_=licht(T['labor'],(566,54,832,248),[(598,193,655,228),(743,193,800,228),(674,197,725,246)]);T['labor~']=np.where(l_[...,3:]>0,l_,q_)
T['strohhaus~']=licht(T['strohhaus'],(143,298,397,491),[(177,431,222,457),(319,431,365,457)])
T['fischerhaus~']=licht(T['fischerhaus'],(569,298,830,491),[(602,432,650,466),(750,432,797,466)])
T['muehle~']=licht(T['muehle'],(558,145,777,403),[(595,335,622,366),(715,335,740,366)])
for n in('heil','ball'):
    a=T[n];c=a.astype(int);h_,w_=a.shape[:2];yy,xx=np.mgrid[:h_,:w_];m=(yy>h_*.72)&(c[...,:3].sum(2)>400)&(c[...,2]>c[...,0]+45)&(c[...,3]>0);o=np.zeros_like(a);o[m]=np.where((c[...,:3].sum(2)[m]>610)[:,None],[255,232,170,255],[255,190,96,255]);e=((xx-w_/2+.5)/14)**2+((yy-h_*.62)/13)**2<1;o[e]=a[e];T[n+'~']=o
Z['heilSchnee~']=T['heil~'];Z['ball~']=T['ball~'];Z['heilhaus~']=T['heil~']
Z['huette~']=licht(Z['huette'],(1158,582,1402,771),[(1205,720,1243,746),(1316,720,1354,746),(1262,674,1298,698)])
a=Z['hoehle'];c=a.astype(int);m=(c[...,2]-c[...,0]>95)&(c[...,3]>0)&(c[...,2]>150);l,n_=nd.label(m);sz=nd.sum(m,l,range(1,n_+1));m=np.isin(l,1+np.where(sz>12)[0]);o=np.zeros_like(a);o[m]=a[m];Z['hoehle~']=o
def anhaengen(blatt,T,name):
    B0=np.array(Image.open('welt/pixel/'+blatt+'.webp').convert('RGBA'));H0=0;B=np.zeros((1200,512,4),'uint8');x=1;y=1;hz=0
    alles={k:B0[v[1]:v[1]+v[3],v[0]:v[0]+v[2]] for k,v in alt[blatt].items()};alles.update(T);ort={};j={}
    for k,a in sorted(alles.items(),key=lambda t:-t[1].shape[0]):
        if id(a) in ort:j[k]=ort[id(a)];continue
        h,wb=a.shape[:2]
        if x+wb+1>512:x=1;y+=hz+1;hz=0
        B[y:y+h,x:x+wb]=a;j[k]=ort[id(a)]=[x,y,wb,h];x+=wb+1;hz=max(hz,h)
    alles_halten.append(alles);Image.fromarray(B[:y+hz+1]).save(W+blatt+'.webp',lossless=True,exact=True);print(blatt,y+hz+1);return j
alles_halten=[]
J={'gruen':anhaengen('gruen',T,'g'),'schnee':anhaengen('schnee',Z,'s')}
s=open('welt/teile.js').read();open('welt/teile.js','w').write(s[:s.index('{')]+json.dumps(J)+s[s.rindex('}')+1:])
