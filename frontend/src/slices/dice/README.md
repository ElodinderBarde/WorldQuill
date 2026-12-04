# Würfel

Verwandte Dokumente: [Bibliothek](../../../public/vendor/dice/README.md) (Herkunft, Lizenzen, Änderungen), [Spiel-Log](../gamelog/README.md).

## Zweck

Ein Würfel in der Navbar, auf jeder Seite nach dem Login. Er zeigt den Wurf mit 3D-Würfeln.

## User Stories

| ID | User Story | Status |
|---|---|---|
| DICE-1 | Als Spieler oder Spielleiter möchte ich auf jeder Seite schnell einen W4 bis W100 werfen, damit ich keine echten Würfel brauche. | umgesetzt |
| DICE-2 | Als Spieler möchte ich eine Notation wie `2W6+1W4+3`, `4W6kh3` oder Vorteil/Nachteil eingeben, damit auch zusammengesetzte Würfe gehen. | umgesetzt |
| DICE-3 | Als Spielleiter möchte ich einen Wurf ins Spiel-Log der aktiven Welt schreiben, damit wichtige Würfe festgehalten sind. | umgesetzt |

## Bedienung

- 🎲 in der Navbar öffnet das Fenster; ein Klick daneben oder Escape schliesst es. Die Würfe bleiben bis zum Neuladen der Seite.
- Knöpfe W4, W6, W8, W10, W12, W20, W100 werfen einen Würfel. „Vorteil“ und „Nachteil“ werfen 2W20 und nehmen den höheren bzw. tieferen.
- Notation: `W` oder `d`, Gross/Klein egal. Gruppen und Zahlen mit `+` oder `-`. `kh<n>` behält die höchsten n Würfel, `kl<n>` die tiefsten (ohne Zahl: einer). Höchstens 20 Würfel, Bonus höchstens 999. Nur W4, W6, W8, W10, W12, W20, W100.
- Das Ergebnis erscheint, wenn die Würfel liegen. Würfel, die nicht zählen, stehen in Klammern: `4W6kh3: 6, (2), 5, 4 = 15`.
- „Würfe ins Spiel-Log“ (nur mit aktiver Welt): jeder Wurf wird ein Eintrag der Art „Notiz“ mit dem Text „Würfelwurf …“.
- Ein Klick auf einen früheren Wurf wirft dieselbe Notation nochmals.

## Aufbau

- `usecase/diceExpression.js`: Notation lesen und schreiben (rein).
- `usecase/diceRoll.js`: Würfeln mit einer Zufallsquelle von aussen, Text des Ergebnisses (rein).
- `usecase/diceAnimation.js`: Wurf → Würfel der 3D-Ansicht. Ein W100 erscheint als Zehner- und Einerwürfel („00“ und „0“ = 100).
- `framework/cryptoRandom.js`: Zufall aus `crypto.getRandomValues`, jede Seite gleich wahrscheinlich.
- `framework/diceLibrary.js`: lädt die Bibliothek aus `public/vendor/dice` erst beim ersten Öffnen (rund 550 KB) und kapselt sie (`DiceBox3d`).
- Das Ergebnis bestimmt `diceRoll.js`, nicht die Physik. Die Bibliothek dreht die Seiten so, dass das Ergebnis oben liegt.
- Ohne WebGL zeigt das Fenster einen Hinweis; das Würfeln geht ohne Animation.

## Tests

`dice.test.mjs` im Sicherungsordner von Schritt 105 (`node --test`): Notation, Fehler, Behalten, W100-Abbildung, Zufallsquelle.
