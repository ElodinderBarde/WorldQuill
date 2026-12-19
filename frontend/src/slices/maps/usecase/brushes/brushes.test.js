import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { deflateSync, inflateSync } from 'node:zlib';

import { readBrushFile } from './brushImport.js';
import { generatedTip, isEmptyMask, maskFromRgba, tipToRgba } from './brushTip.js';
import { parseGbr, parseGih } from './gimpBrushes.js';
import { parseKpp } from './kritaBrushes.js';
import { parseAbr } from './photoshopBrushes.js';
import { procreateShapes } from './procreateBrushes.js';

// Writer for synthetic test files (big endian).
class Writer {
    constructor() {
        this.bytes = [];
    }

    u8(value) { this.bytes.push(value & 0xff); return this; }
    u16(value) { return this.u8(value >> 8).u8(value); }
    u32(value) { return this.u16(value >>> 16).u16(value & 0xffff); }
    ascii(text) { [...text].forEach((char) => this.u8(char.charCodeAt(0))); return this; }
    raw(values) { values.forEach((value) => this.u8(value)); return this; }
    result() { return Uint8Array.from(this.bytes); }
}

function gbr({ name = 'Tupfer', width = 2, height = 2, bytesPerPixel = 1, pixels = [0, 128, 255, 64], spacing = 25 } = {}) {
    const nameBytes = [...new TextEncoder().encode(name), 0];
    return new Writer().u32(28 + nameBytes.length).u32(2).u32(width).u32(height).u32(bytesPerPixel)
        .ascii('GIMP').u32(spacing).raw(nameBytes).raw(pixels).result();
}

const services = { inflate: async (bytes) => inflateSync(bytes), unzip: async () => [] };

test('GBR v2 grey: mask, name and spacing', () => {
    const [tip] = parseGbr(gbr());
    assert.equal(tip.name, 'Tupfer');
    assert.deepEqual([...tip.mask], [0, 128, 255, 64]);
    assert.equal(tip.spacing, 0.25);
});

test('GBR v2 colour: the alpha channel is the mask', () => {
    const [tip] = parseGbr(gbr({ width: 1, height: 2, bytesPerPixel: 4, pixels: [10, 20, 30, 200, 1, 2, 3, 0] }));
    assert.deepEqual([...tip.mask], [200, 0]);
});

test('GBR with wrong magic or cut file is refused', () => {
    const broken = gbr();
    broken[20] = 'X'.charCodeAt(0);
    assert.throws(() => parseGbr(broken), /GIMP/);
    assert.throws(() => parseGbr(gbr().subarray(0, 30)), /endet zu früh/);
});

test('GIH: several tips after two text lines', () => {
    const header = new TextEncoder().encode('Blätter\n2 ncells:2 cellwidth:2\n');
    const file = Uint8Array.from([...header, ...gbr({ name: 'a' }), ...gbr({ name: 'b', pixels: [1, 1, 1, 1] })]);
    const tips = parseGih(file);
    assert.deepEqual(tips.map((tip) => tip.name), ['Blätter 1', 'Blätter 2']);
    assert.deepEqual([...tips[1].mask], [1, 1, 1, 1]);
});

function abrSample(writer, { width, height, compressed, rows }) {
    writer.u32(0).u32(0).u32(height).u32(width).u16(8).u8(compressed ? 1 : 0);
    if (!compressed) return writer.raw(rows.flat());
    rows.forEach((row) => writer.u16(row.length));
    rows.forEach((row) => writer.raw(row));
    return writer;
}

test('ABR version 6: raw and PackBits compressed tips in section samp', () => {
    const raw = abrSample(new Writer().raw(new Array(47).fill(0)), { width: 2, height: 2, compressed: false, rows: [[1, 2], [3, 4]] }).result();
    // Row 1: literal run of 3 bytes; row 2: value 9 repeated 3 times.
    const packed = abrSample(new Writer().raw(new Array(47).fill(0)), {
        width: 3, height: 2, compressed: true, rows: [[2, 5, 6, 7], [0xfe, 9]],
    }).result();
    const samples = new Writer();
    [raw, packed].forEach((brush) => {
        samples.u32(brush.length).raw([...brush]);
        while (samples.bytes.length % 4 !== 0) samples.u8(0);
    });
    const body = samples.result();
    const file = new Writer().u16(6).u16(1).ascii('8BIM').ascii('desc').u32(2).u16(0)
        .ascii('8BIM').ascii('samp').u32(body.length).raw([...body]).result();

    const tips = parseAbr(file);
    assert.equal(tips.length, 2);
    assert.deepEqual([...tips[0].mask], [1, 2, 3, 4]);
    assert.deepEqual([...tips[1].mask], [5, 6, 7, 9, 9, 9]);
});

test('ABR version 2: sampled tip with Unicode name and spacing', () => {
    const brush = new Writer().u32(0).u16(30).u32(3).u16(0x4b).u16(0x6c).u16(0).u8(1).raw(new Array(8).fill(0));
    abrSample(brush, { width: 1, height: 2, compressed: false, rows: [[100], [200]] });
    const body = brush.result();
    const computed = new Writer().u16(1).u32(4).u32(0).result();
    const file = new Writer().u16(2).u16(2).raw([...computed]).u16(2).u32(body.length).raw([...body]).result();

    const [tip] = parseAbr(file);
    assert.equal(tip.name, 'Kl');
    assert.equal(tip.spacing, 0.3);
    assert.deepEqual([...tip.mask], [100, 200]);
});

function png(chunks) {
    const writer = new Writer().raw([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    [...chunks, ['IEND', new Uint8Array()]].forEach(([type, data]) => writer.u32(data.length).ascii(type).raw([...data]).u32(0));
    return writer.result();
}

const latin1 = (text) => Uint8Array.from(text, (char) => char.charCodeAt(0));

test('KPP: auto brush from the MaskGenerator in a compressed text chunk', async () => {
    const xml = '<Preset name="Weich" paintopid="paintbrush"><param name="brush_definition" type="string">'
        + '&lt;Brush type="auto_brush"&gt;&lt;MaskGenerator diameter="20" ratio="0.5" hfade="0.4" vfade="0.4" id="default"/&gt;&lt;/Brush&gt;</param></Preset>';
    const chunk = Uint8Array.from([...latin1('preset'), 0, 0, ...deflateSync(latin1(xml))]);
    const result = await parseKpp(png([['zTXt', chunk]]), services.inflate);
    assert.equal(result.tips.length, 1);
    assert.equal(result.tips[0].width, 20);
    assert.equal(result.tips[0].height, 10);
    assert.equal(result.usedPreview, false);
});

test('KPP: embedded GBR resource wins; without tip the preview is used', async () => {
    const base64 = Buffer.from(gbr({ name: 'Eingebettet' })).toString('base64');
    const xml = `<Preset name="Mit Datei"><resources><resource type="brushes" name="x" filename="x.gbr">${base64}</resource></resources></Preset>`;
    const embedded = await parseKpp(png([['tEXt', Uint8Array.from([...latin1('preset'), 0, ...latin1(xml)])]]), services.inflate);
    assert.equal(embedded.tips[0].name, 'Eingebettet');

    const plain = png([['tEXt', Uint8Array.from([...latin1('preset'), 0, ...latin1('<Preset name="Leer"></Preset>')])]]);
    const preview = await parseKpp(plain, services.inflate);
    assert.equal(preview.usedPreview, true);
    assert.equal(preview.pictures.length, 1);
});

test('Procreate: one Shape.png per brush folder, macOS metadata ignored', () => {
    const entries = [
        { path: 'B-UUID/Shape.png', bytes: new Uint8Array([2]) },
        { path: 'A-UUID/Shape.png', bytes: new Uint8Array([1]) },
        { path: 'A-UUID/Grain.png', bytes: new Uint8Array([9]) },
        { path: '__MACOSX/A-UUID/._Shape.png', bytes: new Uint8Array([0]) },
    ];
    const shapes = procreateShapes(entries, 'Set');
    assert.deepEqual(shapes.map((shape) => [shape.name, shape.bytes[0]]), [['Set 1', 1], ['Set 2', 2]]);
});

test('import dispatches by extension and explains unsupported formats', async () => {
    const result = await readBrushFile('tupfer.gbr', gbr({ name: '' }), services);
    assert.equal(result.tips[0].name, 'tupfer');
    const picture = await readBrushFile('spitze.png', new Uint8Array([1]), services);
    assert.equal(picture.pictures[0].name, 'spitze');
    await assert.rejects(readBrushFile('x.sut', new Uint8Array([1, 2, 3]), services), /nicht unterstützt/);
    await assert.rejects(readBrushFile('x.brushset', new Uint8Array(), services), /Shape\.png/);
});

test('mask from pictures: alpha, or the side opposite to the border colour', () => {
    // Transparent picture: alpha is the mask.
    assert.deepEqual([...maskFromRgba(Uint8ClampedArray.from([0, 0, 0, 0, 0, 0, 0, 200]), 2, 1)], [0, 200]);
    // Opaque, white border: dark paints.
    const white = [255, 255, 255, 255];
    const black = [0, 0, 0, 255];
    const paper = Uint8ClampedArray.from([...white, ...white, ...white, ...white, ...black, ...white, ...white, ...white, ...white]);
    assert.equal(maskFromRgba(paper, 3, 3)[4], 255);
    assert.equal(maskFromRgba(paper, 3, 3)[0], 0);
    // Opaque, black border (Procreate shape): light paints.
    const shape = Uint8ClampedArray.from([...black, ...black, ...black, ...black, ...white, ...black, ...black, ...black, ...black]);
    assert.equal(maskFromRgba(shape, 3, 3)[4], 255);
});

test('generated tips and RGBA output', () => {
    const tip = generatedTip('Rund', { diameter: 9, fade: 0 });
    assert.equal(tip.mask[4 * 9 + 4], 255);
    assert.equal(tip.mask[0], 0);
    assert.equal(isEmptyMask(tip.mask), false);
    const rgba = tipToRgba(tip);
    assert.equal(rgba[(4 * 9 + 4) * 4 + 3], 255);
    assert.equal(rgba[0], 255);
});

test('MyPaint v3: round tip, spacing and pressure on size and opacity', async () => {
    const myb = JSON.stringify({
        version: 3,
        settings: {
            hardness: { base_value: 1, inputs: {} },
            dabs_per_actual_radius: { base_value: 2, inputs: {} },
            radius_logarithmic: { base_value: 2, inputs: { pressure: [[0, -1], [1, 0]] } },
            opaque_multiply: { base_value: 0, inputs: { pressure: [[0, 0], [1, 1]] } },
        },
    });
    const result = await readBrushFile('Kreide.myb', new TextEncoder().encode(myb), services);
    const [tip] = result.tips;
    assert.equal(tip.name, 'Kreide');
    assert.equal(tip.spacing, 0.25);
    assert.ok(Math.abs(tip.dynamics.pressureSize - Math.exp(-1)) < 1e-9);
    assert.equal(tip.dynamics.pressureOpacity, 0);
    assert.equal(tip.mask[Math.floor(tip.height / 2) * tip.width + Math.floor(tip.width / 2)], 255);
});

test('MyPaint v2 text and a brush without pressure', async () => {
    const text = '# mypaint brush file\nversion 2\nradius_logarithmic 1.5 | pressure (0.0 0.0), (1.0 0.7)\nopaque 1.0\n';
    const [tip] = (await readBrushFile('alt.myb', new TextEncoder().encode(text), services)).tips;
    assert.ok(Math.abs(tip.dynamics.pressureSize - Math.exp(-0.7)) < 1e-9);
    assert.equal(tip.dynamics.pressureOpacity, null);
});
