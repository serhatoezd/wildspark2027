# welt/drei.js neu bauen

`welt/drei.js` ist three.js 0.188.0 (MIT-Lizenz), verkleinert auf das, was `welt/kampf3d.js` braucht. Neue Klassen in `drei-ein.js` eintragen, dann in einem leeren Ordner:

    npm i three@0.188.0 esbuild
    npx esbuild drei-ein.js --bundle --minify --format=iife --global-name=THREE --outfile=drei.js
