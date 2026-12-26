"""Ruhige Vorderansicht von Chompetal für alles außerhalb des Kampfes: welt/pixel/chompetal-ruhig.webp aus welt/bilder/chompetal-lauf.webp.
Tidrake und Lunignis kommen aus sparkbild.py. Aufruf im Hauptordner: python3 werkzeug/ruhigbild.py"""
from PIL import Image
from feinfiguren import raster,klein,tafel
if __name__=='__main__':  # Alle Sparks stehen auf einer gleich großen Fläche, damit ihre Punkte überall gleich groß erscheinen
    q=raster('chompetal-lauf',3)[0][0];i=Image.fromarray(klein(q,62,tafel([q],28),[18,44,30]));i=i.crop(i.getbbox());z=Image.new('RGBA',(54,66));z.paste(i,((54-i.width)//2,66-i.height));z.save('welt/pixel/chompetal-ruhig.webp',lossless=True);print(i.size)
