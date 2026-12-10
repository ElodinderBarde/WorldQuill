// Building flags of RealmQuill (world/adapter/mapMarkerView.js): the shop types of the map markers.
// A stamp may carry one of these keys (buildingFlag), so the generation finds a building for a shop type.
// At the merge this list comes from the world slice; the keys must stay the same.

export const BUILDING_FLAGS = [
    { key: 'arena', label: 'Spektakel / Arena' },
    { key: 'badehaus', label: 'Badehaus' },
    { key: 'bank', label: 'Bank' },
    { key: 'bogner', label: 'Bogner' },
    { key: 'buecherei', label: 'Bücherei' },
    { key: 'burg', label: 'Burg / Festung' },
    { key: 'clanhaus', label: 'Clanhaus' },
    { key: 'dorf', label: 'Dorf' },
    { key: 'einkauf_diverses', label: 'Einkauf (Diverses)' },
    { key: 'freudenhaus', label: 'Freudenhaus' },
    { key: 'friedhof', label: 'Friedhof' },
    { key: 'gefahr', label: 'Gefahr / Falle' },
    { key: 'hafen', label: 'Hafen / Schifffahrt' },
    { key: 'kaserne', label: 'Kaserne' },
    { key: 'kirche', label: 'Kirche' },
    { key: 'kraeuter', label: 'Kräuter' },
    { key: 'krankenhaus', label: 'Krankenhaus' },
    { key: 'lagerhaus', label: 'Lagerhaus' },
    { key: 'magische_gegenstaende', label: 'Magische Gegenstände' },
    { key: 'musikgeschaeft', label: 'Musikgeschäft' },
    { key: 'quest', label: 'Quest' },
    { key: 'rathaus', label: 'Rathaus' },
    { key: 'restaurant', label: 'Restaurant' },
    { key: 'ruestungen', label: 'Rüstungen' },
    { key: 'ruine', label: 'Ruine' },
    { key: 'schmiede', label: 'Schmiede' },
    { key: 'schneider', label: 'Schneider' },
    { key: 'spielhaus', label: 'Spielhaus' },
    { key: 'stadt', label: 'Stadt' },
    { key: 'stallung', label: 'Stallung' },
    { key: 'taverne', label: 'Taverne' },
    { key: 'theater', label: 'Theater' },
    { key: 'versteckter_gegenstand', label: 'Versteckter Gegenstand' },
    { key: 'versteckter_ort', label: 'Versteckter Ort' },
];

export const buildingFlagLabel = (key) => BUILDING_FLAGS.find((flag) => flag.key === key)?.label ?? key;
