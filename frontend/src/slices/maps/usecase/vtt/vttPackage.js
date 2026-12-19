// Export of a map for virtual tabletops: loads document, stamps and layer pictures, joins the pictures into one and
// builds both formats. Runs in the browser (canvas, JSZip).
import { getMap, getRenderedLayer, getRenderedLayers } from '../../framework/api/mapGateway.js';
import { getMapAssets } from '../../framework/api/mapAssetGateway.js';
import { buildVttScene } from './vttScene.js';
import { toFoundryScene } from './foundryScene.js';
import { toUniversalVtt } from './universalVtt.js';

const PICTURE_TYPE = 'image/webp';
const PICTURE_QUALITY = 0.9;
const PICTURE_KINDS = new Set(['TERRAIN', 'OBJECTS']);
/** Folder of the pictures on the Foundry server (below "Data"). */
export const FOUNDRY_PICTURE_FOLDER = 'realmquill';

/** File name without characters that Foundry or Windows reject. */
export const safeFileName = (name) => (name || 'karte').normalize('NFKD').replace(/[^\w.-]+/g, '-').replace(/^-+|-+$/g, '') || 'karte';

async function joinedPicture(mapId, level) {
    const layers = (await getRenderedLayers(mapId))
        .filter((layer) => (layer.level ?? 0) === level && !layer.hiddenByDefault && PICTURE_KINDS.has(layer.kind));
    if (layers.length === 0) throw new Error('Die Karte hat noch kein Bild. Bitte die Karte veröffentlichen oder einmal im Editor öffnen.');
    const bitmaps = await Promise.all(layers.map(async (layer) => createImageBitmap(await getRenderedLayer(mapId, layer.key))));
    const canvas = document.createElement('canvas');
    canvas.width = bitmaps[0].width;
    canvas.height = bitmaps[0].height;
    const context = canvas.getContext('2d');
    bitmaps.forEach((bitmap) => context.drawImage(bitmap, 0, 0, canvas.width, canvas.height));
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, PICTURE_TYPE, PICTURE_QUALITY));
    return { blob, width: canvas.width, height: canvas.height };
}

export const blobToBase64 = (blob) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
});

/**
 * Neutral scene and picture of a map (height level 0 by default).
 * @returns {Promise<{ mapId, fileBase, scene, picture: { blob, width, height }, foundryScene }>}
 */
export async function loadVttExport(mapId, level = 0) {
    const [map, assets, picture] = await Promise.all([getMap(mapId), getMapAssets(), joinedPicture(mapId, level)]);
    const name = map.summary?.name ?? `Karte ${mapId}`;
    const fileBase = safeFileName(name);
    const assetKeyById = new Map(assets.map((asset) => [asset.id, asset.key]));
    const scene = buildVttScene({ document: map.document, name, picture, assetKeyById, level });
    const foundryScene = toFoundryScene(scene, { backgroundPath: `${FOUNDRY_PICTURE_FOLDER}/${fileBase}.webp`, realmQuillMapId: mapId });
    return { mapId, fileBase, scene, picture, foundryScene };
}

const README = (fileBase) => `Export aus RealmQuill

Foundry VTT (Version 12):
1. Die Datei ${fileBase}.webp auf den Foundry-Server in den Ordner Data/${FOUNDRY_PICTURE_FOLDER}/ laden.
2. In Foundry eine neue Szene anlegen.
3. Rechtsklick auf die Szene > "Import Data" > ${fileBase}.foundry.json wählen.
Mauern, Türen, Fenster, Lichter, Raster und Fog of War sind gesetzt.

Universal VTT (${fileBase}.dd2vtt):
Das Bild ist in der Datei enthalten. Foundry liest die Datei mit dem Modul "Universal Battlemap Importer".
Andere virtuelle Spieltische haben eigene Importer für dieses Format.

Mit dem Modul "RealmQuill Bridge" und einer Verbindung überträgt RealmQuill die Karte direkt.
`;

/** ZIP with picture, Foundry scene, Universal VTT file and a short guide. */
export async function buildVttZip(exported) {
    const { default: JSZip } = await import('jszip');
    const zip = new JSZip();
    const { fileBase, picture, scene, foundryScene } = exported;
    zip.file(`${fileBase}.webp`, picture.blob);
    zip.file(`${fileBase}.foundry.json`, JSON.stringify(foundryScene, null, 2));
    zip.file(`${fileBase}.dd2vtt`, JSON.stringify(toUniversalVtt(scene, await blobToBase64(picture.blob))));
    zip.file('LIESMICH.txt', README(fileBase));
    return zip.generateAsync({ type: 'blob' });
}
