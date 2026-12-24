# Wildspark

Monster-Kampfspiel für den Browser: drei Monster wählen, fünf Gegner besiegen, Champion werden.

- **Spielen:** `index.html` im Browser öffnen
- **Tests:** `node --test`
- `logic.js` Regeln und Werte, `art.js` Zeichnungen, `game.js` Ablauf, `style.css` Aussehen
- Konzept: [docs/konzept.md](docs/konzept.md)

## Neue Welt (im Aufbau)

`welt/index.html` ist das neue Abenteuer zum Herumlaufen: Dorf Lichtenau, Raschelwiese, Silberbach.

- `welt/karte.js` Karte, Leute und Texte, `welt/malen.js` Landschaft, `welt/figuren.js` Personen, `welt/partner.js` Starter klein für die Welt, `welt/welt.js` Ablauf
- Steuerung: Pfeiltasten oder WASD, Umschalt zum Rennen, Leertaste zum Reden, am Handy Steuerkreuz und Knöpfe

Reihenfolge: 1. Monsterbilder (fertig), 2. Welt (fertig), 3. Starter wählen (fertig), 4. Kämpfe, 5. Fangen und Team, 6. Trainer und Arena
