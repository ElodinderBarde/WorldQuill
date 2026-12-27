# Refactoring: Vorschläge (Stand 2026-11-27, nach Schritt 23)

Nach CLAUDE.md setze ich Refactorings nur auf Anweisung um. Umgesetzt habe ich nur eine Doppelung, die ich am
selben Tag selbst eingebaut hatte: Die neue Shop-Zuordnung eines NPC war doppelt; jetzt liegt sie in der Klasse
`world/usecase/NpcWorkplace`. Alle anderen Punkte sind Vorschläge, nach Nutzen geordnet.

## 1. Sicherheit: Entities direkt als Request-Body (hoch)

`LookupController.create(@RequestBody T entity)`, `ClanController.createClan(@RequestBody Clan)`,
`CampaignController.create/update(@RequestBody Campaign)` binden das JSON direkt an die JPA-Entity.

- **Risiko:** Ein Client kann jedes Feld setzen (Mass Assignment), zum Beispiel eine fremde ID, eine Relation oder
  `noteId`. Der Mandant (`@TenantId`) schützt `owner_id`, aber nicht die übrigen Felder.
- **Vorschlag:** Je Endpunkt ein Write-DTO (Record) mit Validierung (`@NotBlank`, `@Size`) und ein Mapper. Für die
  Nachschlagetabellen reicht ein generisches `LookupWriteDTO(name, raceId, genderId …)` je Tabellenart.
- **Aufwand:** mittel (etwa 25 Nachschlagetabellen, ein gemeinsames Muster).

## 2. Fehlerbehandlung in Controllern (mittel)

`AuthController`, `NpcController`, `ShopController` und `ShopItemController` fangen `Exception` selbst ab und bauen
eigene Antworten. Damit gehen die einheitlichen Fehlerantworten des `GlobalExceptionHandler` verloren, und ein
Programmierfehler wird als 400 gemeldet.

- **Vorschlag:** Die try/catch-Blöcke entfernen. Fachliche Fehler als `IllegalArgumentException` oder
  `NotFoundException` werfen, den Rest dem Handler überlassen.

## 3. Ein Muster für asynchrone Aktionen im Frontend (mittel)

Sieben Hooks (`usePlayerCharacters`, `useParties`, `useInventory`, `useOwnNotes`, `useWorldEntries`,
`useNpcGenerator`, `useReputation`) enthalten fast dieselbe Funktion `run(action)`: busy setzen, Fehler als Text
merken, danach neu laden.

- **Vorschlag:** Ein Kern-Hook `core/adapter/hooks/useAsyncAction.js` mit `{ run, busy, message, error }`.
- **Nutzen:** weniger Code, einheitliche Fehlertexte, ein Ort für ein späteres Toast-System.

## 4. Browser-Dialoge `confirm`, `prompt` und `alert` (mittel)

33 Aufrufe. Sie blockieren die Seite, lassen sich nicht gestalten und sind schwer zu testen.

- **Vorschlag:** `core/ui/modal/ConfirmDialog` und `PromptDialog` auf Basis von `Modal`, dazu ein Hook
  `useConfirm()` mit Promise-API. So bleibt der Ablauf im Code gleich (`if (!(await confirm(...))) return;`).

## 5. Altnamen im NPC-Modell (niedrig, aber gross)

`Npc` und `Quest` haben Feldnamen aus der Zeit vor dem Refactoring (`shop_relations_ID`, `npc_age`,
`clan_position`, `QuestName`; `price_gold` ist seit V95 `rewardCopper`). Das betrifft 20 Getter-Aufrufe im neuen Code und das JSON des Frontends.

- **Vorschlag:** In Java sprechende Namen (`shopRelation`, `age`, `clanPosition`) mit `@Column(name = ...)`. Die
  Spaltennamen bleiben, sodass keine Migration nötig ist. Das JSON bleibt über die DTOs gleich.
- **Hinweis:** Nur zusammen mit dem Frontend testen (NPC-Seiten, Generator, Welt).

## 6. Einheitliche Erzeugung der Use Cases (niedrig)

30 Klassen mit `@Service`, 5 Konfigurationsklassen mit `@Bean` (Generator, Spieler, Ruf, Papierkorb, Theme).

- **Vorschlag:** Neue Slices weiter mit `@Configuration`/`@Bean`, sodass die Use-Case-Klassen frei von Spring bleiben.
  Bestehende `@Service` nur beim Anfassen umstellen.

## 7. Grosse Klassen (niedrig)

- `NpcGeneratorInteractor` (321 Zeilen): die Namenswahl (`setIdentity`, `setFreeName`, `shuffled`) als eigene
  Klasse `NpcNameChooser`. Diese Klasse liesse sich dann allein testen.
- `EntitySummaryInteractor` (266 Zeilen): je Typ eine kleine Klasse `NpcSummary`, `ShopSummary` …
  hinter einer Schnittstelle `SummaryDefinition` (get und set).
- `CreateOptions.jsx` (200 Zeilen): in Spalten-Komponenten teilen wie im Generator.

## 8. Inline-Styles (niedrig)

51 `style={{ ... }}` in JSX, vor allem auf der Startseite und auf den Detailseiten. Sie umgehen die Theme-Variablen
nicht, sind aber verstreut. Vorschlag: beim nächsten Umbau der Startseite in CSS-Klassen überführen.

## Kein Handlungsbedarf

- SQL-Injection: Alle Abfragen sind parametrisiert (JPQL, Spring Data). Es gibt kein zusammengesetztes SQL.
- Architektur der neuen Slices (Welt, Papierkorb, Partys, Themes): Use Cases ohne Spring-Web, Ports für
  Persistenz und JSON, reine Frontend-Logik in testbaren Modulen.
