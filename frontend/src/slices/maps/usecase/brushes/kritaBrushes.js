// Krita brush presets (.kpp). A .kpp file is a PNG (the preview icon) with the preset as XML in a text chunk.
// Read in this order:
//   1. embedded brush files (<resource type="brushes">, base64, Krita 5): .gbr, .gih or a picture
//   2. generated "auto brush" (<MaskGenerator>): circle or rectangle with soft edge
//   3. otherwise the preview icon of the preset (with a note: the real tip is then not in the file)
// The XML layout is not officially documented; this follows files written by Krita 4 and 5. Unsure in details.

import { BrushFormatError, ByteReader } from './byteReader.js';
import { generatedTip } from './brushTip.js';
import { parseGbr, parseGih } from './gimpBrushes.js';

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const PRESET_KEYWORD = 'preset';
const CHUNK_TEXT = 'tEXt';
const CHUNK_COMPRESSED = 'zTXt';
const CHUNK_INTERNATIONAL = 'iTXt';
const CHUNK_END = 'IEND';
const DEFAULT_DIAMETER = 64;

export const isPng = (bytes) => PNG_SIGNATURE.every((value, i) => bytes[i] === value);

/** Text chunks of a PNG as { keyword: text }. inflate(bytes) -> Promise<Uint8Array> for compressed chunks. */
export async function pngTextChunks(bytes, inflate) {
    if (!isPng(bytes)) throw new BrushFormatError('Die Datei ist kein PNG.');
    const reader = new ByteReader(bytes, PNG_SIGNATURE.length);
    const texts = {};
    while (reader.remaining >= 12) {
        const length = reader.u32();
        const type = reader.ascii(4);
        const data = reader.take(length);
        reader.skip(4);
        if (type === CHUNK_END) break;
        const keywordEnd = data.indexOf(0);
        if (keywordEnd < 0) continue;
        const keyword = new TextDecoder('latin1').decode(data.subarray(0, keywordEnd));
        if (type === CHUNK_TEXT) texts[keyword] = new TextDecoder('latin1').decode(data.subarray(keywordEnd + 1));
        if (type === CHUNK_COMPRESSED) texts[keyword] = new TextDecoder('latin1').decode(await inflate(data.subarray(keywordEnd + 2)));
        if (type === CHUNK_INTERNATIONAL) texts[keyword] = await internationalText(data, keywordEnd, inflate);
    }
    return texts;
}

async function internationalText(data, keywordEnd, inflate) {
    const compressed = data[keywordEnd + 1] === 1;
    const languageEnd = data.indexOf(0, keywordEnd + 3);
    const translatedEnd = data.indexOf(0, languageEnd + 1);
    const text = data.subarray(translatedEnd + 1);
    return new TextDecoder('utf-8').decode(compressed ? await inflate(text) : text);
}

const decodeEntities = (text) => text
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

function attributes(tagText) {
    const result = {};
    for (const match of tagText.matchAll(/([\w:-]+)\s*=\s*"([^"]*)"/g)) result[match[1]] = match[2];
    return result;
}

function base64ToBytes(text) {
    const binary = atob(text.replace(/\s+/g, ''));
    return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

/**
 * Result: { tips, pictures, presetName, usedPreview }. pictures: embedded PNG/JPEG files that the framework decodes
 * ({ name, bytes }). usedPreview: no tip found, the preview icon is the tip.
 */
export async function parseKpp(bytes, inflate) {
    const texts = await pngTextChunks(bytes, inflate);
    const xml = decodeEntities(texts[PRESET_KEYWORD] ?? '');
    if (!xml) throw new BrushFormatError('Die KPP-Datei enthält kein Preset.');
    const presetName = attributes(/<Preset\b([^>]*)>/i.exec(xml)?.[1] ?? '').name ?? 'Krita';
    const tips = [];
    const pictures = [];
    for (const match of xml.matchAll(/<resource\b([^>]*)>([^<]*)<\/resource>/gi)) {
        const info = attributes(match[1]);
        if ((info.type ?? '').toLowerCase() !== 'brushes') continue;
        const content = base64ToBytes(match[2]);
        const fileName = (info.filename ?? info.name ?? '').toLowerCase();
        if (fileName.endsWith('.gih')) tips.push(...parseGih(content));
        else if (fileName.endsWith('.gbr')) tips.push(...parseGbr(content));
        else pictures.push({ name: info.name ?? presetName, bytes: content });
    }
    if (tips.length === 0 && pictures.length === 0) {
        const generator = /<MaskGenerator\b([^>]*)\/?>/i.exec(xml);
        if (generator) tips.push(autoBrush(presetName, attributes(generator[1])));
    }
    const usedPreview = tips.length === 0 && pictures.length === 0;
    if (usedPreview) pictures.push({ name: presetName, bytes });
    return { tips, pictures, presetName, usedPreview };
}

function autoBrush(name, settings) {
    const fade = (Number(settings.hfade ?? 0.5) + Number(settings.vfade ?? settings.hfade ?? 0.5)) / 2;
    return generatedTip(name, {
        diameter: Number(settings.diameter) || DEFAULT_DIAMETER,
        ratio: Number(settings.ratio) || 1,
        fade,
        shape: String(settings.id ?? settings.type ?? '').toLowerCase().includes('rect') ? 'rect' : 'circle',
    });
}
