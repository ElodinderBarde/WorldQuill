// Import of brushes from drawing programs. Detects the format from the file name and the first bytes and returns
// tips (masks) and pictures that the framework still has to decode. Dependencies on browser functions come in as
// parameters (inflate, unzip), so the module stays testable with node --test.

import { BrushFormatError } from './byteReader.js';
import { parseGbr, parseGih } from './gimpBrushes.js';
import { isPng, parseKpp } from './kritaBrushes.js';
import { parseMyb } from './mypaintBrushes.js';
import { parseAbr } from './photoshopBrushes.js';
import { procreateShapes } from './procreateBrushes.js';

export const BRUSH_FORMATS = [
    { extension: 'png', label: 'PNG-Bild' },
    { extension: 'webp', label: 'WebP-Bild' },
    { extension: 'gbr', label: 'GIMP-Pinsel' },
    { extension: 'gih', label: 'GIMP-Bildschlauch' },
    { extension: 'abr', label: 'Photoshop-Pinsel (nur Bildspitzen)' },
    { extension: 'kpp', label: 'Krita-Preset' },
    { extension: 'brushset', label: 'Procreate-Pinselset' },
    { extension: 'brush', label: 'Procreate-Pinsel' },
    { extension: 'myb', label: 'MyPaint-Pinsel (mit Druck)' },
];

export const ACCEPTED_EXTENSIONS = BRUSH_FORMATS.map((format) => `.${format.extension}`).join(',');

const extensionOf = (fileName) => fileName.slice(fileName.lastIndexOf('.') + 1).toLowerCase();
const baseNameOf = (fileName) => fileName.replace(/\.[^.]+$/, '');

/**
 * Reads one file. Result: { tips: [mask tips], pictures: [{ name, bytes }], notes: [German hints] }.
 * services: { inflate(bytes) -> Promise<Uint8Array>, unzip(bytes) -> Promise<[{ path, bytes }]> }
 */
export async function readBrushFile(fileName, bytes, services) {
    const extension = extensionOf(fileName);
    const name = baseNameOf(fileName);
    const notes = [];
    switch (extension) {
        case 'png':
        case 'webp':
            return { tips: [], pictures: [{ name, bytes }], notes };
        case 'gbr':
            return { tips: parseGbr(bytes).map((tip) => ({ ...tip, name: tip.name || name })), pictures: [], notes };
        case 'gih':
            return { tips: parseGih(bytes), pictures: [], notes };
        case 'abr': {
            const tips = parseAbr(bytes);
            if (tips.length === 0) throw new BrushFormatError('Die ABR-Datei enthält keine Bildspitzen (nur berechnete Pinsel).');
            notes.push('Photoshop: Nur die Form der Spitzen wird übernommen, keine Dynamik.');
            return { tips: tips.map((tip, i) => ({ ...tip, name: tips.length === 1 ? name : `${name} ${i + 1}` })), pictures: [], notes };
        }
        case 'kpp': {
            const result = await parseKpp(bytes, services.inflate);
            if (result.usedPreview) notes.push('Krita: Das Preset enthält keine eingebettete Spitze. Das Vorschaubild dient als Spitze.');
            return { tips: result.tips, pictures: result.pictures, notes };
        }
        case 'brushset':
        case 'brush': {
            const pictures = procreateShapes(await services.unzip(bytes), name);
            if (pictures.length === 0) throw new BrushFormatError('Im Procreate-Archiv ist keine Shape.png.');
            notes.push('Procreate: Nur die Form (Shape) wird übernommen, keine Körnung und keine Dynamik.');
            return { tips: [], pictures, notes };
        }
        case 'myb':
            notes.push('MyPaint: Übernommen werden die runde Form mit Härte, der Abstand und der Stiftdruck auf Grösse und '
                + 'Deckkraft. Zittern, Verschmieren und Farbe nicht; die Farbe wählst du im Pinsel.');
            return { tips: [parseMyb(bytes, name)], pictures: [], notes };
        default:
            if (isPng(bytes)) return { tips: [], pictures: [{ name, bytes }], notes };
            throw new BrushFormatError(`Das Format .${extension} wird nicht unterstützt.`);
    }
}
