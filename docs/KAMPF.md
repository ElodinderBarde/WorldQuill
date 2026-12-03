# Kampfmodus (Startseite)

Die Startseite hat zwei Modi: **Rollenspiel** (Ort, Shops, NPCs, Quests) und **Kampf**. Die Knöpfe in der Navigation
(links vom Zahnrad, nur auf der Startseite) wechseln den Modus. Der Modus und der laufende Kampf bleiben nach dem Neuladen erhalten.

## Ablauf

1. **Spieler:** Party wählen (dieselbe Auswahl wie im Rollenspiel-Modus) und **Übernehmen** drücken.
2. **Monster:** Name, Anzahl und optional RK, TP und Initiative-Bonus eingeben, **Hinzufügen** drücken.
   - TP: eine Zahl (`11`) oder Würfelnotation (`2d8+4`, auch `2w8+4`). Bei Würfelnotation würfelt jedes Monster
     seine eigenen TP. Das Formular zeigt den Durchschnitt. Die Liste zeigt die Notation hinter den TP.
   - Oder **Begegnungen …**: eine vorbereitete Begegnung wählen und eine Welle **In den Kampf** schicken
     (siehe unten).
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

## Begegnungen

Vorbereitete Kämpfe. Aufbau: Kategorie > Begegnung > Wellen > Gruppen. Kategorie, Quest und mehrere Wellen sind
optional. Mit nur einer Welle sieht das Formular wie eine Liste von Gruppen aus.

- **Begegnungen …** (Monster-Panel) öffnet die Bibliothek. Links: Filter nach Kategorie und Quest, Liste,
  neue Kategorie. Rechts: die gewählte Begegnung oder das Formular.
- **Gruppe:** Monster (Vorschlag aus der Monsterliste oder frei), Anzahl (1 bis 30), TP (Zahl oder Würfel),
  RK, Initiative-Bonus (meist der GE-Modifikator).
- **In den Kampf:** Die Gruppen der Welle kommen als Monster in den laufenden Kampf. Jedes Monster würfelt
  seine TP. Die Initiative würfelt danach **Fehlende Initiative würfeln** (W20 + Bonus). Spieler würfeln selbst
  und der Spielleiter trägt das Ergebnis ein.
- Eine gelöschte Kategorie behält ihre Begegnungen (ohne Kategorie). Eine gelöschte Quest löst nur die
  Verknüpfung.

## Technik

- Frontend-Slice `combat`. Die Regeln stehen als reine Funktionen in `usecase/combat.js`
  (Reihenfolge, Züge, Runden, Nummern, TP der Monster).
- Speicher: `localStorage` (Schlüssel `combat.state`, Modus `home.mode`). Der Kampf gilt nur auf diesem
  Gerät und in diesem Browser. Das Backend speichert nur die TP der Spieler.
- Würfelnotation: `usecase/diceNotation.js` (Frontend) und `combat/entity/DiceNotation.java` (Backend) mit
  denselben Regeln: 1 bis 100 Würfel, 2 bis 100 Seiten, Modifikator bis ±9999, mindestens 1 TP. Das Backend
  speichert die Normalform (`2w6` wird `2d6`).
- Begegnungen: Backend-Slice `combat`, Tabellen `encounter_category` und `encounter` (V32). Die Wellen liegen
  als JSON in `encounter.waves`, weil eine Begegnung immer als Ganzes gelesen und geschrieben wird.
  `EncounterWaveRules` prüft Wellen und Gruppen (1 bis 10 Wellen, 1 bis 20 Gruppen je Welle).
  Endpunkte: `GET/POST /api/encounters`, `PUT/DELETE /api/encounters/{id}`, `GET/POST /api/encounter-categories`,
  `PUT/DELETE /api/encounter-categories/{id}`.
