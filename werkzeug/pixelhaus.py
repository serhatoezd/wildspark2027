"""Baut die Häuser als kleine 3D-Körper und malt sie schräg von oben, 16 Punkte je Feld.
Achsen in Punkten: x nach rechts, h nach oben, t nach hinten. Türen liegen in der Mitte der Vorderseite."""
import numpy as np, random
from PIL import Image, ImageDraw
f=lambda h,k=0:tuple(int(round(c+(255-c)*k if k>0 else c*(1+k))) for c in (int(h[i:i+2],16) for i in (1,3,5)))
HOCH=.86;KIPP=-.13 # wie stark Höhe im Bild zählt und wie weit sich Häuser nach links neigen (dadurch sieht man rechts die Seitenwand)
class Tex:
    """Kleine Fläche zum Bemalen, l ist das Licht am Abend"""
    def __init__(s,w,h,q='#ffffff'):s.w,s.h=int(round(w)),int(round(h));s.a=np.zeros((s.h,s.w,4),'uint8');s.l=np.zeros((s.h,s.w,4),'uint8');s.r(0,0,s.w,s.h,q)
    def r(s,x,y,w,h,q,l=None):
        x,y,w,h=(int(round(v)) for v in (x,y,w,h));z=(slice(max(0,y),max(0,y+h)),slice(max(0,x),max(0,x+w)));s.a[z]=(*(f(q) if isinstance(q,str) else q),255)
        if l:s.l[z]=(*f(l),255)
    def bild(s,im,x,y):
        i=Image.fromarray(s.a);i.alpha_composite(im,(int(x),int(y)));s.a=np.array(i);m=np.asarray(im)[...,3]>0;s.l[int(y):int(y)+im.height,int(x):int(x)+im.width][m]=np.asarray(im)[m]
class Szene:
    def __init__(s,w,h,x0,y0):s.a=np.zeros((h,w,4),'uint8');s.l=np.zeros((h,w,4),'uint8');s.x0,s.y0,s.kipp=x0,y0,KIPP
    def ort(s,x,h,t):return np.array([s.x0+x+h*s.kipp,s.y0-t-h*HOCH])
    def flaeche(s,A,B,C,tex,licht=0,maske=None):
        """Rechteck: A oben links, B oben rechts, C unten links (je x,h,t)"""
        P,U,V=s.ort(*A),s.ort(*B)-s.ort(*A),s.ort(*C)-s.ort(*A);D=U[0]*V[1]-U[1]*V[0]
        if abs(D)<1:return
        Y,X=np.mgrid[0:s.a.shape[0],0:s.a.shape[1]];X=X+.5-P[0];Y=Y+.5-P[1];u=(X*V[1]-Y*V[0])/D;v=(Y*U[0]-X*U[1])/D
        m=(u>=0)&(u<1)&(v>=0)&(v<1)
        if maske:m&=maske(u,v)
        i,j=(v[m]*tex.h).astype(int),(u[m]*tex.w).astype(int);q=tex.a[i,j].astype(float);q[:,:3]=q[:,:3]+(255-q[:,:3])*licht if licht>0 else q[:,:3]*(1+licht)
        ok=q[:,3]>0;ys,xs=np.nonzero(m);s.a[ys[ok],xs[ok]]=q[ok].round().astype('uint8');s.l[ys[ok],xs[ok]]=tex.l[i[ok],j[ok]]
    def fertig(s):
        from scipy import ndimage as nd
        v=s.a[...,3]>0;e=v&~nd.binary_erosion(v);s.a[e,:3]=(s.a[e,:3]*.42+np.array([40,34,48])*.4).astype('uint8');return Image.fromarray(s.a),Image.fromarray(s.l)
def ziegel(w,h,q,art='ziegel',seed=3):
    t=Tex(w,h,q);z=random.Random(seed)
    if art=='brett':
        for x in range(0,t.w,6):t.r(x,0,5,t.h,f(q,z.choice([0,.06,-.05])));t.r(x+5,0,1,t.h,f(q,-.2));t.r(x,0,1,t.h,f(q,.2))
    elif art=='stroh':
        for y in range(t.h):
            for x in range(t.w):t.r(x,y,1,1,f(q,(-.22 if y%7==6 else 0)+z.choice([0,0,.12,-.1])))
    else:
        for i,y in enumerate(range(0,t.h,5)):
            for x in range(-3,t.w,8):
                x+=(i%2)*4;k=z.choice([0,0,.07,-.07]);t.r(x,y,8,5,f(q,k)) if x>=0 else t.r(0,y,8+x,5,f(q,k));t.r(max(0,x+1),y+4,6 if x>=0 else 5,1,f(q,-.2));x+7>=0 and t.r(x+7,y+1,1,3,f(q,-.2))
    t.r(0,0,t.w,1,f(q,.35));return t
def wand(w,h,art):
    q={'putz':'#efe2c4','weiss':'#eceae6','brett':'#d8e4ea','balken':'#a87450','stein':'#b4b2bc'}[art];t=Tex(w,h,q)
    if art=='brett' or art=='balken':
        for y in range(3,t.h,4):t.r(0,y,t.w,1,f(q,-.2))
    if art=='putz':
        for x,y in ((5,12),(t.w-14,17),(t.w//2+16,9)):t.r(x,y,4,1,f(q,-.1));t.r(x+2,y+1,3,1,f(q,-.1))
    t.r(0,0,t.w,3,f(q,-.3));t.r(0,t.h-4,t.w,4,'#918d98');t.r(0,t.h-4,t.w,1,'#c4c1c8');return t
def fenster(t,x,y,w,h,rahmen='#f7efdd',n=2,kasten=None):
    t.r(x-2,y-2,w+4,h+4,f(rahmen,-.5));t.r(x-1,y-1,w+2,h+2,rahmen);t.r(x,y,w,h,'#5b86d0','#ffb54f')
    for i in range(h):
        for d in (1,2,6):
            u=d+h-1-i
            if u<w:t.r(x+u,y+i,1,1,'#a9c8f4' if d<6 else '#7fa6e4','#ffd98a')
    for i in range(1,n):t.r(x+w*i//n,y,1,h,rahmen,'#a8602c')
    if kasten:
        t.r(x-2,y+h+1,w+4,3,'#3f8f4e')
        for i in range(x-1,x+w+1,3):t.r(i,y+h+(i%2),2,2,kasten[(i//3)%len(kasten)])
def tuer(t,mitte,q='#a8452c',w=13,h=19,glas=False):
    x,y=round(mitte-w/2),t.h-h;t.r(x-2,y-2,w+4,h+2,f(q,-.6));t.r(x-1,y-1,w+2,h+1,f(q,.45));t.r(x,y,w,h,q)
    if glas:
        t.r(x,y,w,h,'#7cc0ee','#ffd078');t.r(x,y,w,2,'#4a84c4')
        for i in range(h-4):
            for d in (2,3,8):
                u=d+(h-i)//2
                if u<w:t.r(x+u,y+3+i,1,1,'#c4e8fb','#fff0c0')
        t.r(x+w//2,y,1,h,f(q,-.2));t.r(x,y+h-3,w,1,q)
    else:t.r(x,y,w,1,f(q,-.35));t.r(x+2,y+3,w-4,6,f(q,-.22));t.r(x+2,y+11,w-4,5,f(q,-.22));t.r(x+w-4,y+9,2,2,'#ffd86b')
def koerper(s,b,H,T,vorne,art):
    s.flaeche((b,H,0),(b,H,T),(b,0,0),wand(T,H,art),-.3);s.flaeche((0,H,0),(b,H,0),(0,0,0),vorne)
def quer(s,b,H,T,R,q,art='ziegel',ueb=5,mitte=None):
    """Dach mit First von links nach rechts"""
    m=T/2;k=R/m;tief=H-ueb*k*.7;hin=ziegel(b+2*ueb,T/2+ueb+2,q,art,4);vor=ziegel(b+2*ueb,m+ueb+(H+R-tief)*HOCH,q,art)
    if mitte:mitte(vor)
    g=wand(T,R,'weiss') # Giebel rechts
    s.flaeche((b,H+R,0),(b,H+R,T),(b,H,0),g,-.35,lambda u,v:v>=abs(u-.5)*2)
    # Rückseite zuerst, dann Vorderseite
    s.flaeche((-ueb,tief,T+ueb),(b+ueb,tief,T+ueb),(-ueb,H+R,m),hin,-.2);s.flaeche((-ueb,H+R,m),(b+ueb,H+R,m),(-ueb,tief,-ueb),vor)
    first=Tex(b+2*ueb,2,f(q,.4));s.flaeche((-ueb,H+R+1.5,m),(b+ueb,H+R+1.5,m),(-ueb,H+R-1,m),first)
    kante=Tex(b+2*ueb,3,f(q,-.4));kante.r(0,0,kante.w,1,f(q,.25));s.flaeche((-ueb,tief,-ueb),(b+ueb,tief,-ueb),(-ueb,tief-3,-ueb),kante)
def laengs(s,b,H,T,R,q,art='ziegel',ueb=6,giebel=None):
    """Dach mit Giebel nach vorne"""
    m=b/2;k=R/m;t0=H-ueb*k;l=ziegel(T+2*ueb,(m+ueb),q,art);r=ziegel(T+2*ueb,(m+ueb),q,art,5);G=giebel or wand(b,R,'putz')
    s.flaeche((0,H+R,0),(b,H+R,0),(0,H,0),G,-.06,lambda u,v:v>=abs(u-.5)*2)
    s.flaeche((m,H+R,-ueb),(m,H+R,T),(b+ueb,t0,-ueb),r,-.2);s.flaeche((m,H+R,-ueb),(m,H+R,T),(-ueb,t0,-ueb),l,.04)
    for a,c,li in ((m,-ueb,.42),(m,b+ueb,.12)): # helle Dachkante vorne
        n=60
        for i in range(n*2):
            u=i/(n*2-1);x=a+(c-a)*u;h=H+R+(t0-H-R)*u;p=s.ort(x,h,-ueb)
            for d,w in enumerate((li,li-.05,-.5)):
                Y,X=int(p[1])+d,int(p[0])
                if 0<=Y<s.a.shape[0] and 0<=X<s.a.shape[1]:s.a[Y,X]=(*f(q,w),255);s.l[Y,X]=0
    fi=Tex(2,T,f(q,.4));s.flaeche((m-1,H+R+.5,T),(m+1,H+R+.5,T),(m-1,H+R+.5,-ueb),fi)
def kasten(s,x,h,t,b,H,T,q,oben=None,loch=False):
    v=Tex(b,H,q)
    for y in range(2,v.h,3):v.r(0,y,v.w,1,f(q,-.18))
    s.flaeche((x+b,h+H,t),(x+b,h+H,t+T),(x+b,h,t),v,-.3);s.flaeche((x,h+H,t),(x+b,h+H,t),(x,h,t),v);o=Tex(b,T,oben or f(q,.3))
    if loch:o.r(2,2,o.w-4,o.h-4,'#3a3038')
    s.flaeche((x,h+H,t+T),(x+b,h+H,t+T),(x,h+H,t),o)
def vieleck(s,P,q,l=None):
    m=Image.new('1',(s.a.shape[1],s.a.shape[0]));ImageDraw.Draw(m).polygon([tuple(np.round(s.ort(*p)).astype(int)) for p in P],fill=1);m=np.asarray(m);s.a[m]=(*(f(q) if isinstance(q,str) else q),255);s.l[m]=0;return m
def center(n,st):
    """Heilhaus und Ballladen: flaches Dach mit schrägen Ecken, in der Mitte ein farbiges Band, das vorne zum Eingang wird"""
    heil=n!='ball';q='#e8423c' if heil else '#3a72e0';d=f(q,-.42);b,T,H,c=88,48,27,11;s=Szene(b+14,96,7,88);s.kipp=0;m=b/2;grau='#e6e6ec'
    def wd(w,fen):
        v=Tex(w,H,grau);v.r(0,H-6,v.w,6,'#8c90a4');v.r(0,H-6,v.w,1,'#b9bccb');v.r(0,0,v.w,2,'#a9abbb')
        for x,g in fen:
            v.r(x-1,6,g+2,14,'#46506e');v.r(x,7,g,12,'#6fb4ee','#ffc05e');v.r(x,7,g,2,'#4a86cc','#ff9f45');v.r(x,13,g,1,'#dfe6f2','#b06a30')
            for i in range(9):
                for e in (2,3,9):
                    u=e+8-i
                    if u<g:v.r(x+u,9+i,1,1,'#c0e4fb','#ffe2a0')
        return v
    s.flaeche((0,H,c),(c,H,0),(0,0,c),wd(15,[(4,7)]),-.12);s.flaeche((b-c,H,0),(b,H,c),(b-c,0,c*0),wd(15,[(4,7)]),-.26);s.flaeche((c,H,0),(b-c,H,0),(c,0,0),wd(b-2*c,[(3,13),(b-2*c-16,13)]))
    for x,t in ((0,c),(b,c)):
        P,Q=s.ort(x-(1 if x else 0),H,t),s.ort(x,0,t)
        for y in range(int(P[1]),int(Q[1])):s.a[y,int(P[0])]=(*f('#6a6e84'),255)
    eck=lambda r,h:[(r,h,c+r*.4),(c+r*.4,h,r),(b-c-r*.4,h,r),(b-r,h,c+r*.4),(b-r,h,T-c-r*.4),(b-c-r*.4,h,T-r),(c+r*.4,h,T-r),(r,h,T-c-r*.4)]
    vieleck(s,eck(-3,H-1),d);vieleck(s,eck(-3,H+2),f(q,-.12));vieleck(s,eck(-2,H+5),q);vieleck(s,eck(0,H+6),f(q,.3));vieleck(s,eck(2,H+6),q);vieleck(s,eck(5,H+5),d);M=vieleck(s,eck(6,H+5),'#f1f1f6' if heil else '#bfe0f8')
    ys,xs=np.nonzero(M) # Dachplatten, beim Ballladen aus Glas
    for y,x in zip(ys,xs):
        u,v=(x-s.x0)%10,(y+3)%9;k='#c9cad8' if heil else '#5f9fe0'
        if u==0 or v==0:s.a[y,x]=(*f(k),255)
        elif not heil:s.a[y,x]=(*f('#e6f6ff' if (u+v)%9 in(2,3) else '#8cc6f2'),255)
        elif v==1:s.a[y,x]=(*f('#ffffff'),255)
        if n=='heilSchnee' and (v>1 or u%3) and y<s.y0-H*HOCH-T*.42+3*np.sin(x*.5):s.a[y,x]=(*f('#ffffff' if (x*5+y*3)%17 else '#d4e2f4'),255)
    B=15;h=H+10;vorn=-5 # Band und Eingang
    band=Tex(2*B,T+2-vorn,q)
    for x in range(2*B):
        k=(x-9)/2/B;band.r(x,0,1,band.h,f(q,.42 if 5<=x<=9 else .16 if x<14 else 0 if x<21 else -.16 if x<27 else -.32))
    for y in range(5,band.h,7):band.r(0,y,2*B,1,f(q,-.26))
    s.flaeche((m+B,h,vorn),(m+B,h,0),(m+B,0,vorn),Tex(6,h,q),-.4);s.flaeche((m-B,h,T-1),(m+B,h,T-1),(m-B,h,vorn),band)
    v=Tex(2*B,h,q);v.r(0,0,v.w,2,f(q,.4));v.r(0,2,3,v.h,f(q,.12));v.r(v.w-3,2,3,v.h,f(q,-.2));v.r(4,14,v.w-8,v.h,d);v.r(5,15,v.w-10,v.h,'#7cc4f2','#ffd078');v.r(5,15,v.w-10,2,'#4a8ad0','#ffb04a')
    for i in range(18):
        for e in (2,3,12,13):
            u=e+(18-i)//3
            if u<v.w-11:v.r(5+u,18+i,1,1,'#cdecfc','#fff0c0')
    v.r(B-1,15,2,v.h,'#eef4fa','#c07a34');v.r(5,v.h-2,v.w-10,2,'#9aa2b8');s.flaeche((m-B,h,vorn),(m+B,h,vorn),(m-B,0,vorn),v)
    y=int(s.ort(0,h,vorn)[1]);x=int(s.x0+m);im=st['herz' if heil else 'ball'] # Zeichen über der Tür
    for i in range(-13,14):
        for j in range(-11,12):
            e=(i/13.6)**2+(j/11.4)**2
            if e<=1:s.a[y-1+j,x+i]=(*(d if e>.86 else f('#ffd75e') if e>.7 else f('#fffdf6')),255);s.l[y-1+j,x+i]=(*f('#fff3c8'),255) if e<.7 else (0,0,0,0)
    if heil:im=im.resize((15,13),0) if False else im
    X,Y=x-im.width//2,y-1-im.height//2+(1 if heil else 0);k=Image.fromarray(s.a);k.alpha_composite(im,(X,Y));s.a=np.array(k);mm=np.asarray(im)[...,3]>0;s.l[Y:Y+im.height,X:X+im.width][mm]=np.asarray(im)[mm]
    return s
def haus(n,st):
    schnee=n in('huette','heilSchnee')
    if n in('zuhause','huette'):
        b,H,T,R=80,27,44,25;s=Szene(108,102,15,100);art='balken' if schnee else 'putz';v=wand(b,H,art)
        if not schnee:
            for x in (0,b-3):v.r(x,3,3,H-7,'#96623e')
        fenster(v,11,8,14,8,kasten=['#f4705c','#ffffff'] if not schnee else None);fenster(v,b-25,8,14,8,kasten=['#ffffff','#f4705c'] if not schnee else None);tuer(v,b/2,'#a8452c' if not schnee else '#6f4630')
        g=wand(b,R,art);g.r(0,0,g.w,g.h,'#efe2c4' if not schnee else '#a87450')
        for y in range(3,g.h,4):g.r(0,y,g.w,1,f('#efe2c4' if not schnee else '#a87450',-.16))
        g.r(0,g.h-2,g.w,2,'#96623e');fenster(g,b//2-7,13,14,7);koerper(s,b,H,T,v,art);laengs(s,b,H,T,R,'#e8824a' if not schnee else '#e4eefb','brett' if schnee else 'ziegel',giebel=g);kasten(s,b*.72,H+6,T*.5,8,16,7,'#b0705a',loch=True);return s
    if n=='labor':
        b,H,T=94,36,42;s=Szene(114,102,12,100);v=wand(b,H,'weiss');v.r(0,4,b,2,'#5c8fc4')
        for x in (9,b-31):fenster(v,x,14,22,10,'#dfe5ee',3)
        tuer(v,b/2,'#4f6f98',17,20,True);koerper(s,b,H,T,v,'weiss');quer(s,b,H,T,15,'#6c9cc8');kasten(s,b-24,H+9,T*.45,9,13,8,'#a9acb8',loch=True)
        cx,cy=s.ort(b/2,H+15,T/2);R=17
        for j in range(-R,8):
            for i in range(-R-1,R+2):
                d=(i/R)**2+(j/R if j<0 else j/7)**2
                if d<=1:
                    e=(i+6)**2+(j+9)**2;q='#2f5f88' if d>.88 else '#f4fdff' if e<8 else '#bfeafa' if e<50 else '#86cdf0' if e<190 else '#5ba6d8' if e<360 else '#4688bc';s.a[int(cy)+j,int(cx)+i]=(*f(q),255);s.l[int(cy)+j,int(cx)+i]=(*f('#8fe6ff' if e<190 else '#57b6e6'),255)
        return s
    if n in('heil','heilSchnee','ball'):return center(n,st)
    if n in('strohhaus','fischerhaus'):
        st_=n=='strohhaus';b,H,T=80,34,38;s=Szene(104,96,14,94);v=wand(b,H,'putz' if st_ else 'brett')
        if st_:
            for x in (0,b-3,25,b-28):v.r(x,3,3,H-7,'#96623e')
        for x in (7,b-20):fenster(v,x,14,13,9,kasten=['#ffd23c','#ffffff'] if st_ else None)
        tuer(v,b/2,'#4a9a48' if st_ else '#2f6fc0');koerper(s,b,H,T,v,'putz' if st_ else 'brett');quer(s,b,H,T,18,'#e2b64e' if st_ else '#3fb0c0','stroh' if st_ else 'ziegel');kasten(s,b*.7,H+8,T*.45,8,15,7,'#a9a4b0',loch=True);return s
HERZ=['..11111..11111..','.1333331.1333331.','13322223133222231','13222222322222231','13222222222222221','13222222222222221','.132222222222221.','..1322222222221..','...13222222221...','....132222221....','.....1322221.....','......13221......','.......131.......','........1........']
def herz():
    a=np.zeros((14,17,4),'uint8')
    for y,s in enumerate(HERZ):
        for x,c in enumerate(s):
            if c!='.':a[y,x]=(*f({'1':'#9c1c34','2':'#ee2f40','3':'#ff9aa2'}[c]),255)
    return Image.fromarray(a)
