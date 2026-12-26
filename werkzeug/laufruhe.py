"""Letzter Schritt nach feinfiguren.py, nur noch für Chompetal: macht das Laufen sauber. Tidrake und Lunignis kommen fertig aus sparkbild.py.
Kopf und Rücken sind in allen drei Bildern gleich, nur Beine und Schwanz bewegen sich, und die Beine wechseln sich ab.
Aufruf im Hauptordner: python3 werkzeug/laufruhe.py   (nur einmal auf ein frisch gebautes Laufbild anwenden)"""
import numpy as np
from PIL import Image
V,H,S=0,1,2  # vorn, hinten, Seite nach links
class Blatt:
    def __init__(s,n):s.p=f'welt/pixel/{n}-lauf.webp';s.a=np.array(Image.open(s.p).convert('RGBA'));s.h,s.w=s.a.shape[0]//3,s.a.shape[1]//3
    def z(s,r,c):return s.a[r*s.h:r*s.h+s.h,c*s.w:c*s.w+s.w]
    def kopf(s,c,unten,rechts=99,dx=0):  # oberer Teil des stehenden Bildes in beide Schritte
        k=s.z(0,c)[:unten,:rechts].copy()
        for r in (1,2):s.z(r,c)[:unten,:rechts]=np.roll(k,dx,1)
    def ab(s):Image.fromarray(s.a).save(s.p,lossless=True)
def chompetal():
    b=Blatt('chompetal');b.kopf(H,13);b.kopf(H,17,21);b.kopf(S,12);b.kopf(S,17,21)
    b.z(2,H)[:]=b.z(1,H);q=b.z(2,H)[26:,11:22];q[:]=q[:,::-1].copy();b.ab()
if __name__=='__main__':chompetal()
