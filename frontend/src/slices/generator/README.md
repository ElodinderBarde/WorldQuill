# NPC-Generator (`/generator`)

Verwandte Dokumente: [API](../../../../docs/API.md) (Abschnitt "NPC-Generator"), [Architektur](../../../../ARCHITEKTUR.md) (Abschnitt "NPC-Generator und Stammbaum"), [Datenbank](../../../../docs/DATENBANK.md).

## Zweck

Der Generator erzeugt einen zufälligen NPC. Der Spielleiter legt einzelne Werte fest, alle leeren Felder füllt der Generator zufällig. Auf Wunsch erzeugt der Generator eine Familie mit Stammbaum. Erst "Speichern" schreibt den NPC und seine Verwandten in die Datenbank.

## User Stories

| ID | User Story | Status |
|---|---|---|
| GEN-1 | Als Spielleiter möchte ich mit einem Klick einen vollständigen NPC erzeugen, damit ich im Spiel spontan eine Figur habe. | umgesetzt |
| GEN-2 | Als Spielleiter möchte ich einzelne Werte festlegen und den Rest zufällig erzeugen, damit der NPC zu meiner Szene passt. | umgesetzt |
| GEN-3 | Als Spielleiter möchte ich, dass Namen, Kleidung und Alter zu Volk und Geschlecht passen, damit der NPC stimmig ist. | umgesetzt |
| GEN-4 | Als Spielleiter möchte ich eine Familie mit Rollen und Stammbaum erzeugen, damit ich Verwandte für Geschichten habe. | umgesetzt |
| GEN-5 | Als Spielleiter möchte ich den Stammbaum als SVG speichern, damit ich ihn ausserhalb der Anwendung nutzen kann. | umgesetzt |
| GEN-6 | Als Spielleiter möchte ich den NPC mit allen Verwandten in einem Schritt speichern, damit keine halben Familien entstehen. | umgesetzt |
| GEN-7 | Als Spielleiter möchte ich ein Porträt mit KI erzeugen, damit der NPC ein Bild hat. | teilweise |
| GEN-8 | Als Spielleiter möchte ich das erzeugte Porträt mit dem NPC speichern, damit das Bild erhalten bleibt. | offen |

## Bedienung

- Formular (oben links, "NPC-Generator"):
  - Gruppe "Person": Volk, Geschlecht, Vorname, Nachname, Alter.
  - Gruppe "Klasse und Werte": Kontrollkästchen "Mit Klasse" (Standard an), Klasse, Subklasse (erst nach Klasse aktiv), Stufe, sechs Attributwerte (Platzhalter "W" = gewürfelt).
    Ohne "Mit Klasse" sind Klasse und Subklasse leer und gesperrt; der NPC erhält keine Klasse.
  - Gruppe "Zugehörigkeit und Familie": Clan, Clanrolle, Symbol, Kontrollkästchen "Hat Familie", Anzahl "Mitglieder" (Standard 4),
    Kontrollkästchen "Familie mit Klasse" (Standard aus: die Verwandten erhalten keine Klasse).
  - Gruppen "Persönlichkeit" und "Aussehen": Textfelder mit Schaltfläche "…".
  - Leeres Feld zeigt "zufällig". Ein ausgefülltes Feld trägt die Markierung "fest" und bleibt bei jeder neuen Erzeugung gleich.
  - Schaltfläche "…" öffnet die Vorlagen-Tabelle mit Suchfeld (gleiches Fenster wie auf `/npc/create`). Klick auf eine Zeile übernimmt den Eintrag.
  - Freier Text in einem Vorlagenfeld ist ein neuer Eintrag. Der Generator legt ihn erst beim Speichern an (Tooltip "Neuer Eintrag: wird beim Speichern angelegt").
  - Schaltflächen "Generieren" und "Alle Felder leeren".
- Vorschau (rechts):
  - Name, Alter, Volk, Geschlecht, Clan, Hintergrund, Klasse, Persönlichkeit, Sprechweise, Aussehen, Tabelle der Werte (STR bis CHA, AC, Stufe).
  - Aufklappbereich "Bild-Prompt" zeigt den Text für die Bild-KI.
  - Schaltfläche "KI-Porträt": nur aktiv, wenn das Backend einen Bildgenerator hat. Sonst nennt der Tooltip `PORTRAIT_PROVIDER`.
  - Schaltfläche "Regenerieren" erzeugt einen neuen NPC mit denselben festen Werten.
  - Schaltfläche "Speichern" (oder "Speichern (mit n Verwandten)"). Nach dem Speichern zeigt sie "Gespeichert" und ist gesperrt.
  - Eine Statuszeile zeigt Erfolg oder Fehler.
- Familie (unten links):
  - Erscheint nur mit "Hat Familie" und nach "Generieren".
  - Tabellen je Rolle (Partner, Eltern, Geschwister, Kinder, Grosseltern, Enkel, Schwiegereltern, Schwäger, Schwiegerkinder) mit Name, Alter und Werten.
  - Gezeichneter Stammbaum (SVG). Schaltfläche "Als SVG speichern" lädt die Datei herunter.
  - Hinweis, wenn weniger Verwandte entstehen als verlangt (keine freien Namen oder keine passende Rolle).
  - Schaltfläche "Familie neu generieren" (nur vor dem Speichern).
- Das Raster ist statisch, ohne Drag and Drop. Tastenkürzel und Kontextmenüs gibt es nicht.

## Aufbau im Frontend

| Datei | Schicht | Aufgabe |
|---|---|---|
| `ui/GeneratorPage.jsx` | UI | Seite, Raster mit Formular, Vorschau und Familie |
| `ui/GeneratorOptions.jsx` | UI | Formular mit festen und zufälligen Feldern |
| `ui/GeneratedNpcPreview.jsx` | UI | Vorschau, Porträt, Speichern |
| `ui/FamilyView.jsx` | UI | Verwandte nach Rolle |
| `ui/FamilyTreeDiagram.jsx` | UI | Stammbaum als SVG, Export als SVG-Datei; auch auf der NPC-Seite (Styles in `ui/FamilyTree.css`) |
| `usecase/useNpcGenerator.js` | Use Case | Zustand: Erzeugen, Familie, Speichern, Porträt |
| `usecase/generatorForm.js` | Use Case | Formularregeln (rein): feste Werte, offene Texte, Anzahl Verwandte |
| `usecase/familyTreeLayout.js` | Use Case | Layout des Stammbaums (rein): Generationen als Zeilen, Kanten |
| `usecase/useGeneratorLookups.js` | Use Case | Listen (nutzt `useNpcCreateLookups` aus dem Slice `npc`) plus Clans, Stufen, Subklassen |
| `adapter/relationLabels.js` | Adapter | Texte der Rollen, Gruppierung, voller Name |
| `framework/api/generatorGateway.js` | Framework | `/api/npc-generator/...` |
| `framework/api/generatorLookupGateway.js` | Framework | `/api/levels` |

Der Slice nutzt Teile des Slices `npc`: `PresetModal`, `presetFieldConfig`, `resolveOrCreateId`, `presetText`, `npcLookupGateway`.

## Backend und API

| Methode | Pfad | Zweck |
|---|---|---|
| POST | `/api/npc-generator/previews?classGeneration=RANDOM\|NONE` | NPC erzeugen ohne Speichern. Body: feste Werte (`NpcWriteDTO`). `classGeneration` (Standard `RANDOM`) gilt nur ohne feste Klasse. Antwort `{ npc, draft, portraitPrompt }` |
| POST | `/api/npc-generator/family-previews` | Verwandte erzeugen ohne Speichern. Body `{ source, memberCount, relativeClasses }`; `relativeClasses` `RANDOM` oder `NONE` (fehlt: `RANDOM`) |
| POST | `/api/npc-generator/npcs` | NPC, Verwandte und beide Richtungen jeder Beziehung in einer Transaktion speichern |
| GET | `/api/npc-generator/portraits/config` | `{ available }`: Bildgenerator vorhanden |
| POST | `/api/npc-generator/portraits` | Porträt erzeugen. Antwort `{ imageDataUrl }`, 503 ohne Anbieter |
| GET, POST | `/api/{resource}` | Vorlagen laden, neue Vorlagen beim Speichern anlegen |
| GET | `/api/races`, `/api/genders`, `/api/npc-classes`, `/api/levels`, `/api/symbols`, `/api/clans`, `/api/subclasses/by-class/{classId}` | Listen |

Backend-Slices:

- `generator`: `NpcGeneratorController`, `GeneratedNpcSaveInteractor` (eine Transaktion), `PortraitInteractor`, `PortraitPromptBuilder` (nur sichtbare Merkmale, kein Name), Port `PortraitGenerator` mit Standard-Adapter `DisabledPortraitGenerator`.
- `npc`: `NpcGeneratorInteractor` (erzeugt ohne Speichern, feste Werte bleiben), `LookupCandidates` (freie Namenspaare), `AbilityScoreRoller` (4W6, die drei höchsten), `NpcDraftMapper`.
- `family`: `FamilyTreeInteractor` (`previewFamily`, `link`), `RelativeAgeRule` (Alter je Rolle).

Den Endpunkt `/api/families` nutzt das Frontend nicht. `/api/family-trees/{npcId}` nutzt das Slice `npc` (Stammbaum und Verwandtschaft der NPC-Seite).

## Daten

- `npc`, `npc_stats` (gespeicherter NPC und Verwandte).
- `npc_family_relation` (Spalten `source_npc_id`, `related_npc_id`, `relation_type`, `owner_id` seit V7).
- Nachschlagetabellen `npc_*` (neue Vorlagen aus freiem Text).
- Unique Key `uq_npc_owner_name` (V5): jedes Paar aus Vor- und Nachname gibt es je Benutzer nur einmal. Der Generator wählt nur freie Paare.

## Tests

- Backend Unit-Tests: `NpcGeneratorInteractorTest` (10 Tests: freie Namen, feste Werte, Vorname bestimmt Volk, Kleidung und Bart passend zum Geschlecht, Mindestalter, ungültige Ids), `RelativeAgeRuleTest` (7 Tests), `PortraitTest` (3 Tests: Prompt ohne Name, ohne Anbieter nicht verfügbar, leerer Prompt).
- Integrationstest: `backend/database/migration-test/run-generator-test.sh` (nach `run-migration-test.sh`, mit `generator-seed.sql`; nur einmal je frischer Testdatenbank lauffähig).
- Frontend: keine.

## Offene Punkte

- Das KI-Porträt wird nicht mit dem NPC gespeichert. Der Speicher-Request enthält kein Bild. Laut [ARCHITEKTUR.md](../../../../ARCHITEKTUR.md) fehlen ein Besitzer auf `npc_picture` und ein Bild-Endpunkt.
- Standard ist `app.portrait.provider=none`. Ohne eigenen Adapter in `generator/framework/ai` ist "KI-Porträt" immer gesperrt.
- Grenze für die Anzahl Verwandte: Code in Frontend und Backend erlaubt 1 bis 100. [API.md](../../../../docs/API.md) nennt 1 bis 20, und `run-generator-test.sh` erwartet für 21 den Status 400. Dokument und Testskript sind damit nicht aktuell.
- Ein Symbol setzt der Generator nie zufällig, nur ein festes Symbol des Benutzers.
- Verwandte übernehmen Volk und Nachname. Gibt es keine freien Namen, lässt der Generator Verwandte aus.
