# Wildspark: feste Regeln

## Sparks im Kampf

- Die beiden Sparks schauen sich immer an: Der Gegner (`welt/anime/<id>.webp`) schaut nach links unten zum eigenen Spark, der eigene (`welt/anime/<id>-hinten.webp`) nach rechts oben zum Gegner. Kein Spark schaut nach vorn zum Spieler.
- Beide stehen kampfbereit: Beine breit, Körper leicht vorgebeugt, entschlossener Blick. Nicht nur freundlich dastehen.
- Die Kampfbilder haben feine Punkte, beim Gegner auf dem Bildschirm genauso groß wie beim eigenen Spark, und wenige, ruhige Farben. Ganz glatt und knallig wirkte dem Besitzer zu sehr nach KI. Vorlagen in `monster/kampf/anime/<id>.png`, ausgeschnitten und beruhigt mit `werkzeug/animebild.py`. Diesen Stil gibt es nur im Kampf; Welt und Menüs bleiben aus Pixeln.
- Von vorn und von hinten hat ein Spark dieselben Farben.
- Neue oder geänderte Kampfbilder immer in einem echten Kampf ansehen, bevor sie online gehen.

## Sparks in der Welt

- Laufbilder (`welt/pixel/<id>-lauf.webp`) haben genau die Schärfe von Kael (1,5 Bildpunkte je Weltpunkt), nicht feiner.
- Erste Entwicklungen sind in der Welt klein: 25 bis 28 Punkte hoch, Kael 35.
- In der Welt schauen Sparks ruhig. Kampfhaltung und Angriffsblick gibt es nur im Kampf.
- Team, Schild oben links, Starterwahl, Sammelliste, Weltkarte und Entwicklung zeigen `welt/pixel/<id>-ruhig.webp`, nie das Kampfbild.
- Beim Laufen bleiben Kopf und Rücken ruhig, und die Beine wechseln sich ab. `werkzeug/sparkbild.py` macht das von selbst.
- Alle Sparks haben am selben Platz gleich große Punkte: im Kampf über die gemeinsame Größe in `stelleAuf()`, in den Menüs über die gleich große Fläche (54×66) der `-ruhig`-Bilder.

## Animationen im Kampf

- Wie bei alten Handheld-Spielen: wenige kleine Teile aus `teile.webp` (über `werkzeug/fxteile.py` aus gemalten Bildern geschnitten), so grob wie die Welt, aber flüssig (volle Bildrate), schnell und mit Wucht: Anlauf, Rückstoß, kurzes Wackeln. Kein Leuchten, Abdunkeln, Heranzoomen, keine riesigen Explosionen.
- Sparks werden im Kampf nur verschoben, nie gedreht oder gedehnt. Wer getroffen wird, blinkt.
- Ein besiegter Spark ist sofort weg, ohne Animation.

## Zeichnen

- Sparks und Figuren nie selbst malen oder von Hand Punkte ändern. Neue oder geänderte Bilder macht ElevenLabs, der Preis wird vorher genannt. Erlaubt sind nur Zuschneiden, Verkleinern und Anordnen.
- Tidrake und Lunignis kommen für Welt und Menüs aus `monster/lauf/<id>.png` über `werkzeug/sparkbild.py`. Chompetal bleibt beim alten Bild, das wollte der Besitzer so.
- Noxtempest (Legende) wollte der Besitzer wieder aus dem Spiel haben. Nicht wieder einbauen, ohne dass er es sagt.
- Leute kommen aus `monster/leute/leute1.png` bis `leute3.png` über `werkzeug/leutebild.py`, im Stil und in der Punktgröße von Kael.
- Die Augen müssen so aussehen wie gemalt, von vorne beide gleich. Nach jedem Zuschnitt die Gesichter groß neben dem gemalten Bild ansehen.
