"""Malt die Häuser als Pixelbilder: vorne die Wand, darüber das Dach schräg von oben. 32 Punkte sind ein Feld."""
import numpy as np, random
from PIL import Image
F=32
def f(h,k=0):
    c=np.array([int(h[i:i+2],16) for i in (1,3,5)],float);c=c+(255-c)*k if k>0 else c*(1+k);return tuple(int(round(x)) for x in c)
class Bild:
    def __init__(s,w,h):s.w,s.h=w,h;s.a=np.zeros((h,w,4),'uint8');s.l=np.zeros((h,w,4),'uint8');s.z=random.Random(5)
    def r(s,x,y,w,h,q,ziel=None):
        x,y,w,h=map(round,(x,y,w,h));(s.a if ziel is None else ziel)[max(0,y):max(0,y+h),max(0,x):max(0,x+w)]=(*(f(q) if isinstance(q,str) else q),255)
    def p(s,x,y,q):
        if 0<=x<s.w and 0<=y<s.h:s.a[y,x]=(*(f(q) if isinstance(q,str) else q),255)
    def bild(s,im,x,y):
        i=Image.fromarray(s.a);i.paste(im,(round(x),round(y)),im);s.a=np.array(i)
    def fertig(s):
        from scipy import ndimage as nd
        v=s.a[...,3]>0;e=v&~nd.binary_erosion(v);s.a[e,:3]=(s.a[e,:3]*.35+np.array([22,18,32])*.65).astype('uint8');return Image.fromarray(s.a),Image.fromarray(s.l)
INK='#33262e'
def ziegel(b,farbe,art,u,v,licht,z):
    """Farbe eines Dachpunkts. u läuft an der Traufe entlang, v vom First nach unten"""
    if art=='stroh':
        k=((u*7+v//5*13)%11)/11;c=-.16 if v%9==8 else .16 if v%9==0 else (k-.5)*.22;return f(farbe,max(-.6,min(.6,c+licht)))
    R=8;reihe=v//R;t=v%R;q=(u+(reihe%2)*5)%10;ton=[-.07,0,0,.07,0][(u+(reihe%2)*5)//10*7%5 if True else 0]
    c=ton+(.26 if t==0 else -.34 if t==R-1 else -.14 if t==R-2 else 0)+(-.2 if q==9 and t>0 else .1 if q==0 and t<R-2 else 0);return f(farbe,max(-.7,min(.7,c+licht)))
def schnee_ueber(b,x,y,tiefe):return y<tiefe
def walm(b,x0,x1,y0,y1,dach,art='ziegel',k=None,schnee=0):
    """Walmdach: x0..x1 an der Traufe (y1), First bei y0"""
    H=y1-y0;k=k or int(H*.55);n=[b.z.randint(0,3) for _ in range(b.w)]
    for y in range(y0,y1):
        v=y-y0;a=k*(1-v/H);l,r=x0+round(a),x1-round(a)
        for x in range(x0,x1):
            hl=x-x0;hr=x1-1-x
            if x<l-0 and hl<k and v<H*(1-hl/k)*1 : continue
            if x>=r and hr<k and v<H*(1-hr/k): continue
            b.p(x,y,ziegel(b,dach,art,x-x0,v,.05 if v<3 else 0,None))
    for y in range(y0,y1): # Seitenflächen: schmale Dreiecke links hell, rechts dunkel
        v=y-y0;g=int(k*(1-v/H))
        for s in (0,1):
            for i in range(0,max(0,int(k*.5*v/H))+1):
                x=x0+g+i if s==0 else x1-1-g-i;b.p(x,y,ziegel(b,dach,art,y-y0,int(k*.5)+i,.1 if s==0 else -.16,None))
        gx=int(k*.5*v/H)+1
        for x in (x0+g+gx,x1-1-g-gx):
            b.p(x,y,f(dach,.3));b.p(x+(1 if x<(x0+x1)/2 else -1),y,f(dach,-.35))
    b.r(x0+k-2,y0-2,x1-x0-2*k+4,4,f(dach,.32));b.r(x0+k-2,y0+2,x1-x0-2*k+4,1,f(dach,-.4))
    for x in range(x0+k,x1-k,8):b.r(x,y0-2,1,4,f(dach,-.15))
    if schnee:decke(b,x0,x1,y0,y1,schnee)
    b.r(x0,y1-1,x1-x0,2,f(dach,.12));b.r(x0,y1+1,x1-x0,3,f(dach,-.45))
def decke(b,x0,x1,y0,y1,anteil):
    for x in range(x0,x1):
        g=y0+(y1-y0)*anteil+4*np.sin(x*.21)+3*np.sin(x*.53+1)+((x//3*5)%3)
        for y in range(y0-4,y1):
            if b.a[y,x,3] and y<g:
                d=g-y;b.p(x,y,'#8fb0dc' if d<2 else '#c5d9f2' if d<4 or (x*3+y*5)%47==0 else '#eef5ff' if (x+y*2)%23 else '#dbe8f8')
def wand(b,x0,x1,y0,y1,art):
    A={'putz':'#efe3c8','weiss':'#f2eee8','stein':'#b3b0be','holz':'#a5714a','brett':'#dfeaf0','balken':'#8d5c3c'}[art];b.r(x0,y0,x1-x0,y1-y0,A);w,h=x1-x0,y1-y0
    if art in('holz','brett'):
        for y in range(y0,y1,6):b.r(x0,y,w,1,f(A,.25));b.r(x0,y+5,w,1,f(A,-.24))
        for _ in range(w*h//130):b.r(b.z.randint(x0,x1-7),y0+6*b.z.randint(0,h//6-1)+b.z.randint(2,3),b.z.randint(3,6),1,f(A,-.1))
    elif art=='balken':
        for y in range(y0,y1,8):b.r(x0,y,w,2,f(A,.3));b.r(x0,y+6,w,1,f(A,-.25));b.r(x0,y+7,w,1,f(A,-.5))
        for y in range(y0,y1,8):
            for x in (x0,x1-6):b.r(x,y+1,6,5,'#d3a678');b.r(x+2,y+2,2,3,'#a5714a')
    elif art=='stein':
        for i,y in enumerate(range(y0,y1,8)):
            for x in range(x0-(i%2)*7,x1,14):
                xx=max(x0,x);b.r(xx,y,min(x1,x+13)-xx,7,f(A,b.z.choice([0,0,.1,-.07])));b.r(xx,y,min(x1,x+13)-xx,1,f(A,.35))
                if x0<=x+13<x1:b.r(x+13,y,1,8,f(A,-.28))
            b.r(x0,y+7,w,1,f(A,-.28))
    else:
        for _ in range(w*h//70):b.r(b.z.randint(x0,x1-3),b.z.randint(y0,y1-2),2,1,f(A,b.z.choice([-.1,.4])))
    b.a[b.a[...,3]<0]=0
    b.r(x0,y0,w,3,f(A,-.42));b.r(x0,y0+3,w,3,f(A,-.24)) # Schatten unter dem Dach
    S='#8f8c9a';b.r(x0,y1-7,w,7,S);b.r(x0,y1-7,w,1,f(S,.45))
    for x in range(x0+9,x1,11):b.r(x,y1-6,1,6,f(S,-.35))
    b.r(x0,y0,2,h,f(A,-.28));b.r(x1-2,y0,2,h,f(A,-.28))
def pfosten(b,x0,x1,y0,y1,xs,q='#86583a'):
    for x in xs:b.r(x,y0,5,y1-y0,q);b.r(x,y0,1,y1-y0,f(q,.35));b.r(x+4,y0,1,y1-y0,f(q,-.35))
def fenster(b,x,y,w,h,rahmen='#f6ead2',kasten=None,laden=None):
    if laden:
        for s in (x-8,x+w+2):b.r(s-1,y-2,8,h+4,INK);b.r(s,y-1,6,h+2,laden);[b.r(s+1,j,4,1,f(laden,-.3)) for j in range(y+1,y+h,3)];b.r(s,y-1,6,1,f(laden,.35))
    b.r(x-3,y-3,w+6,h+6,INK);b.r(x-2,y-2,w+4,h+4,rahmen);b.r(x-2,y+h+1,w+4,1,f(rahmen,-.3));b.r(x,y,w,h,'#4f94cc');b.r(x,y,w,2,'#2f6699')
    for i in range(h-3):
        for d in (3,4,8):
            if d+h-3-i<w:b.p(x+d+(h-3-i),y+2+i,'#a9dcf5' if d<8 else '#7fc0e8')
    n=max(2,round(w/11));m=[round(x+w*i/n) for i in range(1,n)]
    for q in m:b.r(q,y,1,h,rahmen)
    b.r(x,y+h//2,w,1,rahmen);L=b.l;b.r(x,y,w,h,'#ffbe5a',L);b.r(x+1,y+h//2+1,w-2,h//2-1,'#ffd98a',L)
    for q in m:b.r(q,y,1,h,'#b06a30',L)
    b.r(x,y+h//2,w,1,'#b06a30',L);b.r(x-4,y+h+3,w+8,3,f(rahmen,-.1));b.r(x-4,y+h+5,w+8,1,f(rahmen,-.4))
    if kasten:
        b.r(x-4,y+h+2,w+8,6,'#3f7a3c');b.r(x-4,y+h+7,w+8,3,'#8a5a38')
        for i,q in enumerate(range(x-3,x+w+2,5)):b.r(q,y+h+1+(i%2)*2,3,3,kasten[i%len(kasten)]);b.p(q+1,y+h+2+(i%2)*2,'#fff3b0')
def tuer(b,x,y1,w=24,h=36,q='#9a4a2c',glas=True,doppel=False):
    y=y1-h;b.r(x-4,y-4,w+8,h+4,INK);b.r(x-3,y-3,w+6,h+3,'#d8bd92');b.r(x-3,y-3,w+6,1,'#f5e2bd');b.r(x,y,w,h,q);b.r(x,y,w,2,f(q,-.4));L=b.l
    teile=[(x,w//2),(x+w//2,w-w//2)] if doppel else [(x,w)]
    for a,c in teile:
        b.r(a,y+2,1,h-2,f(q,.3));b.r(a+c-1,y+2,1,h-2,f(q,-.35))
        if glas:b.r(a+3,y+5,c-6,h//2-3 if not doppel else h-12,'#8fd0ee');b.r(a+3,y+5,c-6,1,'#3f7fa8');b.r(a+4,y+7,2,4,'#e6f8ff');b.r(a+3,y+5,c-6,h//2-3 if not doppel else h-12,'#ffd078',L)
        if not doppel:b.r(a+4,y+h//2+4,c-8,h//2-9,f(q,-.2));b.r(a+4,y+h//2+4,c-8,1,f(q,-.45))
    if doppel:b.r(x+w//2-3,y+h//2,2,5,'#ffd86b');b.r(x+w//2+1,y+h//2,2,5,'#ffd86b')
    else:b.r(x+w-6,y+h//2+1,3,3,'#ffd86b')
    b.r(x-6,y1-3,w+12,3,'#c9c6d0');b.r(x-6,y1-3,w+12,1,'#efedf2')
def schornstein(b,x,y,h=20,w=13,q='#a8604a',schnee=False):
    b.r(x-1,y-1,w+2,h+1,INK);b.r(x,y+5,w,h-5,q)
    for i,j in enumerate(range(y+8,y+h,4)):b.r(x,j,w,1,f(q,-.3));b.r(x+(4 if i%2 else 8),j-3,1,3,f(q,-.3))
    b.r(x,y,w,5,f(q,.35) if not schnee else '#eef5ff');b.r(x+3,y+1,w-6,3,'#3a2a2c');b.r(x+w-2,y+5,2,h-5,f(q,-.25))
def giebel(b,x0,x1,yw,tief,steil,dach,art='ziegel',schnee=0,gw='holz'):
    """Dach mit Giebel nach vorne. yw: Oberkante der Wand. Der First läuft nach hinten"""
    c=(x0+x1-1)/2;halb=(x1-x0)/2;g=lambda x:yw-round((1-abs(x-c)/halb)*steil)
    W={'holz':'#a5714a','putz':'#efe3c8','balken':'#8d5c3c'}[gw]
    for x in range(x0+7,x1-7):
        for y in range(g(x),yw):b.p(x,y,f(W,-.4 if y<g(x)+6 else .2 if (y-yw)%6==0 else -.2 if (y-yw)%6==5 else 0))
    for x in range(x0,x1):
        for y in range(max(0,g(x)-tief),g(x)+1):
            v=int(abs(x-c));u=y-g(x)+tief;b.p(x,y,ziegel(b,dach,art,u,v,.06 if x<c else -.18,None))
    if schnee:
        for x in range(x0,x1):
            for y in range(max(0,g(x)-tief),g(x)-1):
                if abs(x-c)<halb*schnee+4*np.sin(y*.3)+2*np.sin(y*.8):b.p(x,y,('#eef5ff' if (x*3+y)%19 else '#dbe8f8') if x<c else ('#cfdff3' if (x+y*3)%17 else '#bcd0ea'))
    for x in range(x0,x1): # Ortgang
        o=g(x)
        for i,q in enumerate((.45,.25,.1,-.1,-.45)):b.p(x,o-1+i,f(dach,q) if not schnee else ('#ffffff','#e6effb','#c5d9f2',f(dach,.1),f(dach,-.45))[i])
        b.p(x,o+4,INK)
    for y in range(g(int(c))-tief,g(int(c))):b.r(c-1,y,3,1,f(dach,.38 if not schnee else 0) if not schnee else '#ffffff')
def haus(n,stuecke):
    h=stuecke.get('herz');k=stuecke.get('ball')
    if n in('zuhause','huette'):
        s=n=='huette';W=176;b=Bild(W,166);y1=164;yw=y1-54;wand(b,12,W-12,yw,y1,'balken' if s else 'putz')
        if not s:pfosten(b,12,W-12,yw+3,y1-7,(12,58,113,W-17));b.r(12,yw+4,W-24,3,'#86583a')
        fenster(b,28,yw+17,22,15,laden='#4f8f5a' if not s else None,kasten=None if s else ['#ff7a6a','#ffffff']);fenster(b,W-50,yw+17,22,15,laden='#4f8f5a' if not s else None,kasten=None if s else ['#ffffff','#ff7a6a'])
        tuer(b,W//2-12,y1,q='#9a4a2c' if not s else '#6f4630');giebel(b,2,W-2,yw+4,50,52,'#e07a3c' if not s else '#8a6a5c',schnee=.8 if s else 0,gw='putz' if not s else 'balken')
        x=W//2-14;fenster(b,x,yw-24,28,12);schornstein(b,W-52,14,28,schnee=s);return b
    if n=='labor':
        W=202;b=Bild(W,170);y1=168;yw=y1-56;wand(b,10,W-10,yw,y1,'weiss');b.r(10,yw+6,W-20,3,'#4c7fae')
        for x in (24,W-24-46):fenster(b,x,yw+16,46,17,rahmen='#d5dbe4')
        tuer(b,W//2-14,y1,28,37,'#4b6684',doppel=True);walm(b,2,W-2,38,yw+2,'#5e8fb8')
        c=W//2;y=66;b.r(c-29,y,58,12,INK);b.r(c-28,y+1,56,10,'#8d93a6');b.r(c-28,y+1,56,2,'#d5d9e6')
        for j in range(-31,1):
            q=int((27**2*max(0,1-(j/31)**2))**.5)
            for i in range(-q,q+1):
                d=(i+9)**2/300+(j+18)**2/420;r=abs(i)>q-1 or j==-31;b.p(c+i,y+j,'#24506f' if r else '#f2fdff' if d<.12 else '#b5ecfb' if d<.55 else '#74cdee' if d<1.7 else '#4a9fd0' if d<3.2 else '#3a7fb4');r or b.p
                b.l[y+j,c+i]=(*f('#8fe6ff' if d<1.7 else '#4fb4e6'),255)
        schornstein(b,W-52,24,34,12,'#9a9cab');return b
    if n in('heil','heilSchnee','ball'):
        rot=n!='ball';q='#e3202f' if rot else '#1f5fe6';W=182;b=Bild(W,184);y1=182;yw=y1-62;wand(b,9,W-9,yw,y1,'weiss');b.r(9,yw+6,W-18,6,q);b.r(9,yw+12,W-18,1,f(q,-.4));b.r(9,y1-12,W-18,5,q);b.r(9,y1-12,W-18,1,f(q,.35))
        for x in (20,W-20-40):fenster(b,x,yw+20,40,19,rahmen='#ffffff')
        c=W//2;tuer(b,c-17,y1,34,40,f'#{"b81a28" if rot else "1c48b0"}',doppel=True);walm(b,1,W-1,32,yw+2,q,schnee=.5 if n=='heilSchnee' else 0)
        for i in range(56): # Vordach
            for j in range(9):b.p(c-28+i,yw+7+j,('#ffffff' if (i//8)%2 else q) if j<7 else f('#ffffff' if (i//8)%2 else q,-.35))
        s=60;y=yw-57;b.r(c-s//2-2,y-2,s+4,57,INK);b.r(c-s//2,y,s,53,'#fffaf2');b.r(c-s//2,y,s,5,'#ffffff');b.r(c-s//2,y+48,s,5,'#cfc4c0');b.r(c-s//2+3,y+3,s-6,1,q);b.r(c-s//2+3,y+48,s-6,1,q)
        im=h if rot else k;b.bild(im,c-im.width/2,y+26-im.height/2);a=np.array(im);yy,xx=round(y+26-im.height/2),round(c-im.width/2);t=a[...,3]>0;b.l[yy:yy+im.height,xx:xx+im.width][t]=a[t];return b
    if n in('strohhaus','fischerhaus'):
        s=n=='strohhaus';W=176;b=Bild(W,164);y1=162;yw=y1-54;wand(b,12,W-12,yw,y1,'putz' if s else 'brett')
        if s:pfosten(b,12,W-12,yw+3,y1-7,(12,W-17,57,114),'#8a5c38')
        for x in (26,W-48):fenster(b,x,yw+17,22,15,laden='#4f9a4a' if s else '#3f86c8',kasten=['#ffd23c','#ffffff'] if s else None)
        tuer(b,W//2-12,y1,q='#4a9a48' if s else '#2f6fc0');walm(b,2,W-2,30,yw+2,'#e8bb45' if s else '#2fb4c4','stroh' if s else 'ziegel');schornstein(b,W-58,16,28,q='#a3a1ae')
        c=W//2 # Gaube
        for i in range(-24,25):
            for j in range(24-abs(i)//1 if abs(i)<24 else 0):b.p(c+i,yw-8-j,'#efe3c8' if s else '#f4f8fa')
            o=yw-34+abs(i)
            for t,q in enumerate((.35,.1,-.1,-.4,-.7)):b.p(c+i,o+t,f('#e8bb45' if s else '#2fb4c4',q))
        fenster(b,c-6,yw-20,12,9)
        b.r(c-24,yw-8,49,2,'#7a4f34');return b
HERZ=['..11111..11111..','.1333331.1333331.','13322223133222231','13222222322222231','13222222222222221','13222222222222221','.132222222222221.','..1322222222221..','...13222222221...','....132222221....','.....1322221.....','......13221......','.......131.......','........1........']
def herz():
    a=np.zeros((14,17,4),'uint8')
    for y,s in enumerate(HERZ):
        for x,c in enumerate(s):
            if c!='.':a[y,x]=(*f({'1':'#7d1630','2':'#f0283e','3':'#ff9aa2'}[c]),255)
    return Image.fromarray(a).resize((34,28),0)
