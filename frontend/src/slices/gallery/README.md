# Galerie (Slice `gallery`)

## Zweck

Bilder zu einer Entität: Monster, Innenansichten eines Shops, Clanwappen und Ortskarten. Der Slice hat keine eigene
Seite. Andere Seiten binden die Komponenten ein.

## Aufbau

- `framework/api/galleryGateway.js`: `IMAGE_SUBJECT`, Laden, Hochladen, Reihenfolge, Umbenennen, Bilddaten (Blob), Löschen.
- `usecase/useGalleryImages.js`: Bilder einer Entität mit Hochladen, Verschieben (`move`), Umbenennen (`rename`) und Löschen. `progress` beschreibt den laufenden Upload, `loaded` ist nach der ersten Antwort wahr.
- `usecase/galleryOrder.js`: `movedImageIds` (neue Reihenfolge nach einem Schritt nach oben oder unten, rein).
- `usecase/galleryUploadRules.js`: Grenze 10 MB pro Bild (wie `GalleryImageController`). Der Browser schickt grössere Dateien nicht ab und nennt sie in der Meldung. Grund: Ein Proxy (nginx, Vite) bricht die Verbindung eines zu grossen Uploads ab, und der Browser meldet dann nur einen Netzwerkfehler.
- `adapter/uploadProgressView.js`: Text des Fortschrittsbalkens.
- `usecase/useGalleryImageUrl.js`: Object-URL eines Bildes (die Bilddaten brauchen den Login-Header).
- `ui/ImageGallery.jsx`: Vorschaubilder mit Zoom, Bildtext und Löschen; `single` zeigt nur ein Bild (Wappen).
- `ui/ImageUploadButton.jsx`: Dateiauswahl (PNG, JPEG, WebP).
- `ui/UploadProgress.jsx`: Fortschrittsbalken. Beim Senden mit Prozent ("Bild 2 von 3 wird hochgeladen: 45 %"), danach ohne Wert ("wird gespeichert …"), bis der Server antwortet. Die Galerie und die Karte (Ortskarte, Weltkarte, Stockwerke eines Interieurs) zeigen ihn.

Der Upload läuft über `apiClient.upload` (XMLHttpRequest), weil `fetch` keinen Upload-Fortschritt meldet.

## Verwendung

| Seite | Thema | Hinweis |
|---|---|---|
| Monster-Detail | `MONSTER` | unter der Beschreibung |
| Shop-Detailseite | `SHOP_INTERIOR` | Panel "Interieur": Stockwerke als Liste (`shop/ui/detail/ShopInteriorList.jsx`), nicht `ImageGallery` |
| Clan-Seite | `CLAN_CREST` | ein Bild, ersetzt das alte |
| Karte (Startseite) | `LOCATION_MAP` | Vorrang vor `location.location_map` |

Backend: `slices/gallery` (siehe `docs/API.md`, Abschnitt "Bilder (Galerie)").
