// Sequential reader over binary data, big endian (GIMP and Photoshop brush files use big endian).

export class BrushFormatError extends Error {
    constructor(message) {
        super(message);
        this.name = 'BrushFormatError';
    }
}

export class ByteReader {
    constructor(bytes, offset = 0) {
        this.bytes = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
        this.view = new DataView(this.bytes.buffer, this.bytes.byteOffset, this.bytes.byteLength);
        this.offset = offset;
    }

    get length() {
        return this.bytes.length;
    }

    get remaining() {
        return this.bytes.length - this.offset;
    }

    require(count) {
        if (count < 0 || this.offset + count > this.bytes.length) {
            throw new BrushFormatError('Die Datei endet zu früh.');
        }
    }

    u8() {
        this.require(1);
        return this.view.getUint8(this.offset++);
    }

    i8() {
        this.require(1);
        return this.view.getInt8(this.offset++);
    }

    u16() {
        this.require(2);
        const value = this.view.getUint16(this.offset);
        this.offset += 2;
        return value;
    }

    i16() {
        this.require(2);
        const value = this.view.getInt16(this.offset);
        this.offset += 2;
        return value;
    }

    u32() {
        this.require(4);
        const value = this.view.getUint32(this.offset);
        this.offset += 4;
        return value;
    }

    i32() {
        this.require(4);
        const value = this.view.getInt32(this.offset);
        this.offset += 4;
        return value;
    }

    take(count) {
        this.require(count);
        const slice = this.bytes.subarray(this.offset, this.offset + count);
        this.offset += count;
        return slice;
    }

    skip(count) {
        this.require(count);
        this.offset += count;
    }

    ascii(count) {
        return String.fromCharCode(...this.take(count));
    }
}

/** Text up to the first zero byte, as UTF-8. */
export function zeroTerminatedText(bytes) {
    const end = bytes.indexOf(0);
    return new TextDecoder('utf-8').decode(end >= 0 ? bytes.subarray(0, end) : bytes).trim();
}
