const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    const byte = buf[i];
    crc ^= byte;
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function createPng(size) {
  const width = size;
  const height = size;
  const rawRows = [];

  for (let y = 0; y < height; y++) {
    const row = Buffer.alloc(1 + width * 4);
    row[0] = 0; // Filter: None

    for (let x = 0; x < width; x++) {
      const offset = 1 + x * 4;
      const nx = (x / width) * 2 - 1;
      const ny = (y / height) * 2 - 1;
      const r = Math.sqrt(nx * nx + ny * ny);

      // Rounded rectangle mask
      const cornerRadius = 0.28;
      const dx = Math.max(0, Math.abs(nx) - (1 - cornerRadius));
      const dy = Math.max(0, Math.abs(ny) - (1 - cornerRadius));
      const outsideCorner = Math.sqrt(dx * dx + dy * dy);

      if (outsideCorner > cornerRadius) {
        // Transparent outside rounded corner
        row[offset] = 0;
        row[offset + 1] = 0;
        row[offset + 2] = 0;
        row[offset + 3] = 0;
        continue;
      }

      // Sleek Chrome blue / violet gradient
      const grad = (y / height);
      const bgR = Math.round(33 + grad * (25 - 33));
      const bgG = Math.round(150 + grad * (118 - 150));
      const bgB = Math.round(243 + grad * (210 - 243));

      // Draw "1/" glyph stylized
      // "1": vertical stroke at x ~ 0.35..0.45, y ~ 0.25..0.75
      // "/": diagonal stroke from (0.68, 0.25) to (0.52, 0.75)
      const u = x / width;
      const v = y / height;

      const isOneStem = u >= 0.32 && u <= 0.44 && v >= 0.25 && v <= 0.75;
      const isOneSerif = u >= 0.24 && u <= 0.36 && v >= 0.25 && v <= 0.38 && (0.38 - v) >= (0.36 - u) * 0.8;
      const isOneBase = u >= 0.24 && u <= 0.52 && v >= 0.67 && v <= 0.75;

      // Slash line equation: approx (u - 0.52) / (0.68 - 0.52) approx (0.75 - v) / (0.75 - 0.25)
      const targetU = 0.68 - (v - 0.25) * 0.32;
      const isSlash = v >= 0.22 && v <= 0.78 && Math.abs(u - targetU) <= 0.055;

      if (isOneStem || isOneSerif || isOneBase || isSlash) {
        // White foreground
        row[offset] = 255;
        row[offset + 1] = 255;
        row[offset + 2] = 255;
        row[offset + 3] = 255;
      } else {
        // Background gradient
        row[offset] = bgR;
        row[offset + 1] = bgG;
        row[offset + 2] = bgB;
        row[offset + 3] = 255;
      }
    }
    rawRows.push(row);
  }

  const rawBuffer = Buffer.concat(rawRows);
  const compressed = zlib.deflateSync(rawBuffer);

  const header = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // 8 bit
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const ihdrChunk = makeChunk('IHDR', ihdr);
  const idatChunk = makeChunk('IDAT', compressed);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([header, ihdrChunk, idatChunk, iendChunk]);
}

const sizes = [16, 32, 48, 128];
const iconsDir = path.join(__dirname, '..', 'icons');
if (!fs.existsSync(iconsDir)) fs.mkdirSync(iconsDir, { recursive: true });

sizes.forEach((size) => {
  const png = createPng(size);
  const filePath = path.join(iconsDir, `icon${size}.png`);
  fs.writeFileSync(filePath, png);
  console.log(`Generated ${filePath} (${png.length} bytes)`);
});
