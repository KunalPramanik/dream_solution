const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function decodePNG(buffer) {
  let offset = 8;
  let width, height, bitDepth, colorType;
  const idatChunks = [];

  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString('ascii', offset + 4, offset + 8);
    const data = buffer.slice(offset + 8, offset + 8 + length);
    offset += 12 + length;

    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === 'IDAT') {
      idatChunks.push(data);
    } else if (type === 'IEND') {
      break;
    }
  }

  const decompressed = zlib.inflateSync(Buffer.concat(idatChunks));
  // Standard RGBA format is 4 bytes per pixel, 1 byte filter per row
  const bpp = colorType === 6 ? 4 : (colorType === 2 ? 3 : 4);
  const stride = 1 + width * bpp;
  const pixels = Buffer.alloc(width * height * 4);

  let prevRow = Buffer.alloc(width * bpp);
  for (let y = 0; y < height; y++) {
    const filter = decompressed[y * stride];
    const row = Buffer.alloc(width * bpp);
    for (let x = 0; x < width * bpp; x++) {
      const raw = decompressed[y * stride + 1 + x];
      const left = x >= bpp ? row[x - bpp] : 0;
      const above = prevRow[x];
      const upperLeft = x >= bpp ? prevRow[x - bpp] : 0;

      let val = raw;
      if (filter === 1) val = (raw + left) & 0xff;
      else if (filter === 2) val = (raw + above) & 0xff;
      else if (filter === 3) val = (raw + Math.floor((left + above) / 2)) & 0xff;
      else if (filter === 4) {
        const p = left + above - upperLeft;
        const pa = Math.abs(p - left);
        const pb = Math.abs(p - above);
        const pc = Math.abs(p - upperLeft);
        const pr = (pa <= pb && pa <= pc) ? left : ((pb <= pc) ? above : upperLeft);
        val = (raw + pr) & 0xff;
      }
      row[x] = val;
    }

    for (let x = 0; x < width; x++) {
      const outIdx = (y * width + x) * 4;
      if (bpp === 4) {
        pixels[outIdx] = row[x * 4];
        pixels[outIdx + 1] = row[x * 4 + 1];
        pixels[outIdx + 2] = row[x * 4 + 2];
        pixels[outIdx + 3] = row[x * 4 + 3];
      } else {
        pixels[outIdx] = row[x * 3];
        pixels[outIdx + 1] = row[x * 3 + 1];
        pixels[outIdx + 2] = row[x * 3 + 2];
        pixels[outIdx + 3] = 255;
      }
    }
    prevRow = row;
  }

  return { width, height, pixels };
}

function encodePNG(width, height, rgba) {
  const stride = 1 + width * 4;
  const rawData = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    rawData[y * stride] = 0; // Filter 0 (None)
    rgba.copy(rawData, y * stride + 1, y * width * 4, (y + 1) * width * 4);
  }

  const idat = zlib.deflateSync(rawData);

  const crcTable = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    crcTable[n] = c;
  }

  function crc32(buf) {
    let crc = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function makeChunk(type, data) {
    const len = data.length;
    const chunk = Buffer.alloc(12 + len);
    chunk.writeUInt32BE(len, 0);
    chunk.write(type, 4, 4, 'ascii');
    data.copy(chunk, 8);
    const typeAndData = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    chunk.writeUInt32BE(crc32(typeAndData), 8 + len);
    return chunk;
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // 8 bits per channel
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0; // Deflate
  ihdr[11] = 0; // Filter 0
  ihdr[12] = 0; // Non-interlaced

  const header = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrChunk = makeChunk('IHDR', ihdr);
  const idatChunk = makeChunk('IDAT', idat);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([header, ihdrChunk, idatChunk, iendChunk]);
}

function resizeAndCenter(src, targetSize, paddingPct = 0.15, bgColor = null) {
  const target = Buffer.alloc(targetSize * targetSize * 4);
  if (bgColor) {
    for (let i = 0; i < targetSize * targetSize; i++) {
      target[i * 4] = bgColor[0];
      target[i * 4 + 1] = bgColor[1];
      target[i * 4 + 2] = bgColor[2];
      target[i * 4 + 3] = bgColor[3];
    }
  }

  const availW = targetSize * (1 - 2 * paddingPct);
  const availH = targetSize * (1 - 2 * paddingPct);
  const scale = Math.min(availW / src.width, availH / src.height);

  const drawW = Math.round(src.width * scale);
  const drawH = Math.round(src.height * scale);
  const startX = Math.round((targetSize - drawW) / 2);
  const startY = Math.round((targetSize - drawH) / 2);

  for (let ty = 0; ty < drawH; ty++) {
    const sy = Math.min(src.height - 1, Math.floor(ty / scale));
    for (let tx = 0; tx < drawW; tx++) {
      const sx = Math.min(src.width - 1, Math.floor(tx / scale));
      const sIdx = (sy * src.width + sx) * 4;
      const tIdx = ((startY + ty) * targetSize + (startX + tx)) * 4;

      const alpha = src.pixels[sIdx + 3] / 255;
      if (alpha > 0) {
        if (!bgColor || bgColor[3] === 0) {
          target[tIdx] = src.pixels[sIdx];
          target[tIdx + 1] = src.pixels[sIdx + 1];
          target[tIdx + 2] = src.pixels[sIdx + 2];
          target[tIdx + 3] = src.pixels[sIdx + 3];
        } else {
          // alpha blend
          target[tIdx] = Math.round(src.pixels[sIdx] * alpha + bgColor[0] * (1 - alpha));
          target[tIdx + 1] = Math.round(src.pixels[sIdx + 1] * alpha + bgColor[1] * (1 - alpha));
          target[tIdx + 2] = Math.round(src.pixels[sIdx + 2] * alpha + bgColor[2] * (1 - alpha));
          target[tIdx + 3] = 255;
        }
      }
    }
  }

  return target;
}

const logoBuf = fs.readFileSync(path.join(__dirname, '../public/logo.png'));
const decoded = decodePNG(logoBuf);
console.log('Decoded logo:', decoded.width, 'x', decoded.height);

fs.mkdirSync(path.join(__dirname, '../public/icons'), { recursive: true });

// 1. icon-192.png
const p192 = resizeAndCenter(decoded, 192, 0.1, [4, 8, 12, 255]); // theme dark bg #04080c
fs.writeFileSync(path.join(__dirname, '../public/icons/icon-192.png'), encodePNG(192, 192, p192));

// 2. icon-512.png
const p512 = resizeAndCenter(decoded, 512, 0.1, [4, 8, 12, 255]);
fs.writeFileSync(path.join(__dirname, '../public/icons/icon-512.png'), encodePNG(512, 512, p512));

// 3. icon-maskable-512.png (more padding for safe circle area)
const pMask = resizeAndCenter(decoded, 512, 0.22, [4, 8, 12, 255]);
fs.writeFileSync(path.join(__dirname, '../public/icons/icon-maskable-512.png'), encodePNG(512, 512, pMask));

// 4. apple-touch-icon.png (180x180)
const pApple = resizeAndCenter(decoded, 180, 0.12, [4, 8, 12, 255]);
fs.writeFileSync(path.join(__dirname, '../public/icons/apple-touch-icon.png'), encodePNG(180, 180, pApple));
fs.writeFileSync(path.join(__dirname, '../public/apple-touch-icon.png'), encodePNG(180, 180, pApple));

// 5. favicon / icon.png (transparent)
const pIcon = resizeAndCenter(decoded, 64, 0.05, null);
fs.writeFileSync(path.join(__dirname, '../public/icon.png'), encodePNG(64, 64, pIcon));
fs.writeFileSync(path.join(__dirname, '../public/favicon.ico'), encodePNG(64, 64, pIcon));

console.log('All icons generated successfully!');
