// GIMP brushes: .gbr (one tip) and .gih (image hose: several tips in a row).
// Format: https://developer.gimp.org/core/standards/gbr/ and .../gih/

import { BrushFormatError, ByteReader, zeroTerminatedText } from './byteReader.js';
import { createTip } from './brushTip.js';

const GIMP_MAGIC = 'GIMP';
const V1_HEADER = 20;
const V2_HEADER = 28;
const GRAY = 1;
const RGBA = 4;
const PERCENT = 100;
const MAX_SIDE = 8192;

/** Reads one .gbr brush at the position of the reader and moves the reader behind it. */
export function readGbr(reader) {
    const start = reader.offset;
    const headerSize = reader.u32();
    const version = reader.u32();
    const width = reader.u32();
    const height = reader.u32();
    const bytesPerPixel = reader.u32();
    if (version !== 1 && version !== 2) throw new BrushFormatError(`Unbekannte GBR-Version ${version}.`);
    if (width < 1 || height < 1 || width > MAX_SIDE || height > MAX_SIDE) throw new BrushFormatError('Ungültige Grösse der Pinselspitze.');
    if (bytesPerPixel !== GRAY && bytesPerPixel !== RGBA) throw new BrushFormatError('Die GBR-Datei hat ein unbekanntes Pixelformat.');
    let spacing = null;
    if (version === 2) {
        if (reader.ascii(4) !== GIMP_MAGIC) throw new BrushFormatError('Die Datei ist keine GIMP-Pinseldatei.');
        spacing = reader.u32() / PERCENT;
    }
    const fixedHeader = version === 2 ? V2_HEADER : V1_HEADER;
    if (headerSize < fixedHeader) throw new BrushFormatError('Der GBR-Kopf ist beschädigt.');
    const name = zeroTerminatedText(reader.take(headerSize - (reader.offset - start)));
    const pixels = reader.take(width * height * bytesPerPixel);
    const mask = new Uint8Array(width * height);
    if (bytesPerPixel === GRAY) {
        mask.set(pixels);
    } else {
        // Coloured brush (pixmap): the alpha channel decides where it paints; the editor colours it anyway.
        for (let i = 0; i < width * height; ++i) mask[i] = pixels[i * RGBA + 3];
    }
    return createTip(name, width, height, mask, spacing);
}

export function parseGbr(bytes) {
    return [readGbr(new ByteReader(bytes))];
}

/** .gih: line 1 = name, line 2 = "<count> <parameters>", then <count> .gbr brushes. */
export function parseGih(bytes) {
    const reader = new ByteReader(bytes);
    const readLine = () => {
        const end = reader.bytes.indexOf(0x0a, reader.offset);
        if (end < 0) throw new BrushFormatError('Der GIH-Kopf ist beschädigt.');
        const line = new TextDecoder('utf-8').decode(reader.bytes.subarray(reader.offset, end));
        reader.offset = end + 1;
        return line.trim();
    };
    const name = readLine();
    const count = Number.parseInt(readLine().split(/\s+/)[0], 10);
    if (!Number.isInteger(count) || count < 1) throw new BrushFormatError('Die GIH-Datei enthält keine Spitzen.');
    return Array.from({ length: count }, (_, index) => {
        const tip = readGbr(reader);
        return { ...tip, name: `${name || tip.name} ${index + 1}` };
    });
}
