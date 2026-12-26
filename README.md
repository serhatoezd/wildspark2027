# Wildspark

Monster-Abenteuer für den Browser (im Aufbau): eine Insel als Rundweg mit acht Städten und elf Routen: Dorf Lichtenau, Goldhain, Perlhafen, Blütental, Winterquell, Glutstein, Sonnenbucht und Sandrose in der Wüste, dazu Kristallhöhle, Blumenhain, Alte Mine und Muschelinsel. Kristallhöhle, Alte Mine und Sonnentempel kann man betreten, überall gibt es versteckte Schatzkisten.

- **Spielen:** https://serhatoezd.github.io/wildspark2027/welt/
- **Testmodus:** https://serhatoezd.github.io/wildspark2027/welt/#test (alle Sparks, Start vor dem Waldtor, speichert nichts)
- **Tests:** `node --test`
- `welt/karte.js` Karte, Leute und Texte, `welt/osten.js` der östliche Teil aller Gebiete und die beiden Höhlen, `welt/malen.js` Landschaft aus Pixelbildern und Tageszeit, `welt/figuren.js` Personen, `welt/weltkarte.js` Weltkarte mit der gemalten Insel, `welt/partner.js` Spark, der mitläuft, `welt/regeln.js` Kampfregeln, `welt/kampf.js` Kampfbildschirm, `welt/szenen.js` Kampfplätze (Farbstreifen mit runden Plattformen), `welt/effekte.js` Animationen der Attacken, `welt/welt.js` Ablauf
- Steuerung: Pfeiltasten oder WASD, Umschalt zum Rennen, Leertaste zum Reden, am Handy antippen, irgendwo ziehen oder Steuerkreuz

Reihenfolge: 1. Monsterbilder (fertig), 2. Welt (fertig), 3. Starter wählen (fertig), 4. Kämpfe (fertig), 5. Fangen und Team (fertig), 6. Tore zwischen den Gebieten (fertig), 7. Entwicklungen (fertig), 8. Zurzeit drei Sparks ohne Entwicklung: Tidrake, Chompetal und Lunignis (die früheren 54 anderen stehen in der Git-Geschichte), 9. Flüsterwald und Stadt Goldhain (Karte fertig), 10. Uferweg und Hafenstadt Perlhafen (Karte fertig), 11. Frostgipfel hinter Perlhafen (Karte fertig), 12. Neue Sparks (offen)

Bilder: Das Spiel zeigt nur die Pixelbilder in `welt/pixel/`. Die Welt selbst (Boden, Bäume, Felsen, Häuser) baut `python3 werkzeug/weltbau.py` aus `monster/welt/`. Die Wüstensachen baut `python3 werkzeug/wuestenbau.py`. `python3 werkzeug/pixelbau.py` rechnet sie aus den gemalten Vorlagen in `welt/bilder/` und schreibt `welt/teile.js`. Kampfbilder der eigenen Sparks: `werkzeug/kampfbild.py` aus `monster/kampf/`, Häuser: `werkzeug/pixelhaus.py`, Bäume und Blumen: `werkzeug/pixelwelt.py`, Personen: `werkzeug/pixelfigur.py`, Weltkarte: `werkzeug/pixelkarte.py`. In `monster/` liegen die gemalten Originale der Sparks. Schrift: Jersey 15 (SIL Open Font License 1.1). Helden, Leute und laufende Sparks sind eineinhalbmal so fein und kommen aus `python3 werkzeug/feinfiguren.py`, Kael aus `python3 werkzeug/schrittblatt.py`.
