# Kampfmodus (Startseite)

Die Startseite hat zwei Modi: **Rollenspiel** (Ort, Shops, NPCs, Quests) und **Kampf**. Die Knöpfe in der Navigation
(links vom Zahnrad, nur auf der Startseite) wechseln den Modus. Der Modus und der laufende Kampf bleiben nach dem Neuladen erhalten.

## Ablauf

1. **Spieler:** Party wählen (dieselbe Auswahl wie im Rollenspiel-Modus) und **Übernehmen** drücken.
2. **Monster:** Name, Anzahl und optional RK, TP und Initiative-Bonus eingeben, **Hinzufügen** drücken.
   - Namen aus der Monsterliste schlägt das Feld vor. Die Monsterliste hat keine RK und TP: Werte aus dem
     Werteblock eintragen.
   - Mehrere Monster derselben Art bekommen Nummern ("Goblin 1", "Goblin 2"). Spätere Monster zählen weiter.
3. **Initiative:** die gewürfelte Zahl eintragen (W20 plus Bonus). **Fehlende Initiative würfeln** würfelt
   für Monster ohne Wert.
4. **Kampf starten:** Die höchste Initiative beginnt. **Nächster Zug** und **Zurück** wechseln den Zug und
   zählen die Runden.
5. **Trefferpunkte:** Zahl eingeben, Enter oder **−** zieht Schaden ab, **+** heilt.
   - Spieler: Die TP gehen an den Charakter (Backend) und erscheinen auch auf der Spielerseite.
   - Monster: Die TP gelten nur im Kampf. Ein Monster mit 0 TP ist besiegt und verliert seinen Zug.
     Ein Spieler mit 0 TP behält seinen Zug (Todesrettungswürfe).
6. **Kampf beenden:** entfernt die Monster. Die Spieler bleiben ohne Initiative für den nächsten Kampf.

Bei gleicher Initiative entscheidet der Spielleiter: Die Pfeile ▲▼ erscheinen nur bei Gleichstand.

## Technik

- Frontend-Slice `combat`. Die Regeln stehen als reine Funktionen in `usecase/combat.js`
  (Reihenfolge, Züge, Runden, Nummern, TP der Monster).
- Speicher: `localStorage` (Schlüssel `combat.state`, Modus `home.mode`). Der Kampf gilt nur auf diesem
  Gerät und in diesem Browser. Das Backend speichert nur die TP der Spieler.
