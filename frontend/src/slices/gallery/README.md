# Galerie (Slice `gallery`)

## Zweck

Bilder zu einer Entität: Monster, Innenansichten eines Shops, Clanwappen und Ortskarten. Der Slice hat keine eigene
Seite. Andere Seiten binden die Komponenten ein.

## Aufbau

- `framework/api/galleryGateway.js`: `IMAGE_SUBJECT`, Laden, Hochladen, Bilddaten (Blob), Löschen.
- `usecase/useGalleryImages.js`: Bilder einer Entität mit Hochladen und Löschen.
- `usecase/useGalleryImageUrl.js`: Object-URL eines Bildes (die Bilddaten brauchen den Login-Header).
- `ui/ImageGallery.jsx`: Vorschaubilder mit Zoom, Bildtext und Löschen; `single` zeigt nur ein Bild (Wappen).
- `ui/ImageUploadButton.jsx`: Dateiauswahl (PNG, JPEG, WebP).

## Verwendung

| Seite | Thema | Hinweis |
|---|---|---|
| Monster-Detail | `MONSTER` | unter der Beschreibung |
| Shop-Detailseite | `SHOP_INTERIOR` | Panel "Interior" |
| Clan-Seite | `CLAN_CREST` | ein Bild, ersetzt das alte |
| Karte (Startseite) | `LOCATION_MAP` | Vorrang vor `location.location_map` |

Backend: `slices/gallery` (siehe `docs/API.md`, Abschnitt "Bilder (Galerie)").
