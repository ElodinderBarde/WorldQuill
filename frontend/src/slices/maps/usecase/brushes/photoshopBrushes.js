// Photoshop brushes (.abr). Only sampled tips (pictures) are read; computed tips and all dynamics are lost.
// The format is not officially documented. The layout follows the ABR loader of GIMP (gimpbrush-load.c):
// versions 1 and 2 (old) and version 6 and later (sections "8BIM" with the tips in section "samp").

import { BrushFormatError, ByteReader } from './byteReader.js';
import { createTip } from './brushTip.js';

const SAMPLED = 2;
const SUBVERSION_1_SKIP = 47;
const SUBVERSION_2_SKIP = 301;
const SECTION_SIGNATURE = '8BIM';
const SAMPLES = 'samp';
const PERCENT = 100;
const MAX_SIDE = 8192;
const BITS_PER_BYTE = 8;

export function parseAbr(bytes) {
    const reader = new ByteReader(bytes);
    const version = reader.u16();
    if (version === 1 || version === 2) return readOldVersion(reader, version);
    if (version >= 6) return readNewVersion(reader);
    throw new BrushFormatError(`ABR-Version ${version} wird nicht unterstützt.`);
}

function readOldVersion(reader, version) {
    const count = reader.u16();
    const tips = [];
    for (let index = 0; index < count && reader.remaining > 0; ++index) {
        const type = reader.u16();
        const size = reader.u32();
        const next = reader.offset + size;
        if (type === SAMPLED) {
            reader.skip(4);
            const spacing = reader.u16() / PERCENT;
            const name = version === 2 ? readUnicode(reader) : '';
            reader.skip(1 + 4 * 2);
            tips.push(readSample(reader, name || `Photoshop ${tips.length + 1}`, spacing || null));
        }
        reader.offset = next;
    }
    return tips;
}

function readNewVersion(reader) {
    const subversion = reader.u16();
    const skip = subversion === 1 ? SUBVERSION_1_SKIP : SUBVERSION_2_SKIP;
    const tips = [];
    while (reader.remaining >= 12) {
        if (reader.ascii(4) !== SECTION_SIGNATURE) throw new BrushFormatError('Die ABR-Datei ist beschädigt.');
        const tag = reader.ascii(4);
        const size = reader.u32();
        const end = Math.min(reader.offset + size, reader.length);
        if (tag === SAMPLES) {
            while (reader.offset + 4 < end) {
                const brushSize = reader.u32();
                const next = reader.offset + brushSize + ((4 - (brushSize % 4)) % 4);
                reader.skip(skip);
                tips.push(readSample(reader, `Photoshop ${tips.length + 1}`, null));
                reader.offset = next;
            }
        }
        reader.offset = end;
    }
    return tips;
}

function readUnicode(reader) {
    const length = reader.u32();
    const chars = Array.from({ length }, () => reader.u16()).filter((code) => code !== 0);
    return String.fromCharCode(...chars).trim();
}

/** Bounds, depth, compression and pixels of one sampled tip. */
function readSample(reader, name, spacing) {
    const top = reader.i32();
    const left = reader.i32();
    const bottom = reader.i32();
    const right = reader.i32();
    const depth = reader.u16();
    const compressed = reader.u8() !== 0;
    const width = right - left;
    const height = bottom - top;
    if (width < 1 || height < 1 || width > MAX_SIDE || height > MAX_SIDE) throw new BrushFormatError('Ungültige Grösse der Pinselspitze.');
    const bytesPerPixel = Math.max(1, depth / BITS_PER_BYTE);
    const rowBytes = width * bytesPerPixel;
    const raw = compressed ? unpackRows(reader, height, rowBytes) : reader.take(rowBytes * height);
    const mask = new Uint8Array(width * height);
    // 16 bit tips: the high byte is enough for a mask.
    for (let i = 0; i < width * height; ++i) mask[i] = raw[i * bytesPerPixel];
    return createTip(name, width, height, mask, spacing);
}

/** PackBits per row; before the rows a table with the byte count of each row (16 bit). */
export function unpackRows(reader, height, rowBytes) {
    reader.skip(height * 2);
    const output = new Uint8Array(height * rowBytes);
    let position = 0;
    for (let row = 0; row < height; ++row) {
        const rowEnd = (row + 1) * rowBytes;
        while (position < rowEnd) {
            const header = reader.i8();
            if (header >= 0) {
                const run = reader.take(Math.min(header + 1, rowEnd - position));
                output.set(run, position);
                position += run.length;
                // Corrupt runs longer than the row: drop the rest.
                if (header + 1 > run.length) reader.skip(header + 1 - run.length);
            } else if (header > -128) {
                const value = reader.u8();
                const count = Math.min(1 - header, rowEnd - position);
                output.fill(value, position, position + count);
                position += count;
            }
        }
    }
    return output;
}
