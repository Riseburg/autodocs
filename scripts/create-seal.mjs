#!/usr/bin/env node
import fs from 'node:fs';
import zlib from 'node:zlib';
import { processSealRgba } from '../src/utils/sealProcessor.ts';

function parseArgs(argv) {
  const args = {
    input: '',
    output: '',
    mode: 'stamp',
    ring: false,
    transparent: false,
    cropEmblem: true,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--input' || a === '-i') args.input = argv[++i] ?? '';
    else if (a === '--output' || a === '-o') args.output = argv[++i] ?? '';
    else if (a === '--mode' || a === '-m') args.mode = argv[++i] ?? 'stamp';
    else if (a === '--ring') args.ring = true;
    else if (a === '--transparent') args.transparent = true;
    else if (a === '--no-crop') args.cropEmblem = false;
  }
  return args;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePngRgba(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    const rowStart = y * (1 + width * 4);
    raw[rowStart] = 0; // filter None
    Buffer.from(rgba.buffer, rgba.byteOffset + y * width * 4, width * 4).copy(
      raw,
      rowStart + 1,
    );
  }
  const idat = zlib.deflateSync(raw);
  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', idat),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function decodePngRgba(buffer) {
  let offset = 8;
  let width = 0;
  let height = 0;
  let colorType = 6;
  const idatChunks = [];

  while (offset < buffer.length) {
    const len = buffer.readUInt32BE(offset);
    const type = buffer.toString('ascii', offset + 4, offset + 8);
    const data = buffer.subarray(offset + 8, offset + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      colorType = data[9];
    } else if (type === 'IDAT') {
      idatChunks.push(data);
    } else if (type === 'IEND') {
      break;
    }
    offset += 12 + len;
  }

  const bpp = colorType === 6 ? 4 : colorType === 2 ? 3 : 4;
  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const rgba = new Uint8ClampedArray(width * height * 4);
  const stride = width * bpp;

  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const rowIn = y * (stride + 1) + 1;
    for (let x = 0; x < width; x++) {
      const dst = (y * width + x) * 4;
      for (let c = 0; c < bpp; c++) {
        let val = raw[rowIn + x * bpp + c];
        if (filter === 1 && x > 0) {
          val = (val + rgba[dst - 4 + c]) & 0xff;
        } else if (filter === 2 && y > 0) {
          val = (val + rgba[((y - 1) * width + x) * 4 + c]) & 0xff;
        }
        rgba[dst + c] = val;
      }
      if (bpp === 3) rgba[dst + 3] = 255;
    }
  }
  return { width, height, data: rgba };
}

const args = parseArgs(process.argv.slice(2));
if (!args.input || !args.output) {
  console.error(
    'Usage: node scripts/create-seal.mjs --input <in.png> --output <out.png> [--mode stamp|outline] [--ring] [--transparent] [--no-crop]',
  );
  process.exit(1);
}

const inputBuf = fs.readFileSync(args.input);
const decoded = decodePngRgba(inputBuf);
const processed = processSealRgba(decoded, {
  mode: args.mode === 'outline' ? 'outline' : 'stamp',
  cropEmblem: args.cropEmblem,
  ring: args.ring,
  transparent: args.transparent,
});
const outBuf = encodePngRgba(processed.width, processed.height, processed.data);
fs.writeFileSync(args.output, outBuf);
console.log(
  `Created ${args.output} (${processed.width}x${processed.height}, mode=${args.mode}, ring=${args.ring}, transparent=${args.transparent})`,
);
