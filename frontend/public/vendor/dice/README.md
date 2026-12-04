# 3D-Würfel (eingebundene Bibliothek)

Die Würfelanzeige der Navbar (Slice `dice`) nutzt diese Dateien. Das Frontend lädt sie erst beim ersten Öffnen
des Würfels (`slices/dice/framework/diceLibrary.js`). Sie sind nicht Teil des Vite-Bundles und ESLint prüft sie nicht.

| Datei | Herkunft | Lizenz | SHA-256 |
|---|---|---|---|
| `dice.js` | github.com/sarahRosannaBusch/dice, Commit 76fe0a8 (2024-08-22), geändert (siehe unten) | MIT, `LICENSE-dice.txt` | Original: f5074df37a8b5e1acc81cc64451dd73621857a28760a14f7d4a544567b38038a |
| `teal.js` | dasselbe Repository, `libs/teal.js`, unverändert | MIT, `LICENSE-dice.txt` | 8036138679a243e6ceec95c7c70e6b614abbeed67bbe7cab2a8cd180fc7e51c5 |
| `three.min.js` | github.com/mrdoob/three.js, Tag r73, `build/three.min.js` | MIT, `LICENSE-three.txt` | bd7a7dc2b5f582aed0339efae4d1ed034f1c138b7c8820c579257ba3b3d4adba |
| `cannon.min.js` | Würfel-Repository, `libs/cannon.min.js`, unverändert (Build von github.com/schteppe/cannon.js, siehe unten) | MIT, `LICENSE-cannon.txt` | 41dd2a99439017bb9defa08d296314fe1bd7dea6b716149fbfc3fe653554653e |

Die `three.min.js` des Würfel-Repositorys ist byte-gleich mit r73 (nur Zeilenenden CRLF).

Die `cannon.min.js` des Würfel-Repositorys passt zu keinem veröffentlichten Build (Entwicklungsstand zwischen
0.4.3 und 0.5.0). Die offiziellen Builds sind nicht verwendbar:
- v0.4.3: `new CANNON.Plane()` ohne Normale wirft einen TypeError, `dice.js` erzeugt den Boden so.
- v0.5.0: `ConvexPolyhedron.findSeparatingAxis` wirft einen Fehler, wenn zwei Würfel zusammenstossen.

Deshalb steht hier der Build des Würfel-Repositorys. Geprüft: keine Netzwerkzugriffe, kein `eval`, kein Zugriff auf
Cookies oder Speicher. Die Datei hat keinen Lizenzkopf; `LICENSE-cannon.txt` ist der MIT-Hinweis aus dem
offiziellen Build v0.4.3. Ein Fehler der Physik stoppt nur die Animation (`DiceBox3d.show` fängt ihn ab),
das Ergebnis des Wurfs bleibt gültig.

## Änderungen an `dice.js`
- Sound entfernt: Die Lizenz der Sounddatei (niconico commons) ist nicht klar, und der Pfad war relativ zur Seite.
- `shift_dice_faces`: W10 und W100 rechneten modulo 9 statt 10. Eine gewürfelte „0“ (= 10) lag dann nicht oben.
- `window.DICE = DICE`: Das Frontend ist ein ES-Modul und braucht den Namen als Eigenschaft von `window`.

Das Ergebnis eines Wurfs bestimmt nicht die Physik, sondern `slices/dice/usecase` (Zufall aus `crypto`). Die
Bibliothek dreht die Seiten der Würfel so, dass das bestimmte Ergebnis oben liegt.
