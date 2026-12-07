import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = join(__dirname, '..', 'public');

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter None
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }

  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

function blendPixel(buf, width, height, x, y, r, g, b, a) {
  if (x < 0 || y < 0 || x >= width || y >= height || a <= 0) return;
  const idx = (y * width + x) * 4;
  const srcA = a / 255;
  const dstA = buf[idx + 3] / 255;
  const outA = srcA + dstA * (1 - srcA);
  if (outA <= 0) return;
  buf[idx] = Math.round((r * srcA + buf[idx] * dstA * (1 - srcA)) / outA);
  buf[idx + 1] = Math.round((g * srcA + buf[idx + 1] * dstA * (1 - srcA)) / outA);
  buf[idx + 2] = Math.round((b * srcA + buf[idx + 2] * dstA * (1 - srcA)) / outA);
  buf[idx + 3] = Math.round(outA * 255);
}

function fillCircle(buf, w, h, cx, cy, radius, color) {
  const minX = Math.max(0, Math.floor(cx - radius - 2));
  const maxX = Math.min(w - 1, Math.ceil(cx + radius + 2));
  const minY = Math.max(0, Math.floor(cy - radius - 2));
  const maxY = Math.min(h - 1, Math.ceil(cy + radius + 2));
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const dist = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      const cov = Math.max(0, Math.min(1, radius + 0.5 - dist));
      if (cov > 0) {
        blendPixel(buf, w, h, x, y, color[0], color[1], color[2], Math.round(color[3] * cov));
      }
    }
  }
}

function fillEllipse(buf, w, h, cx, cy, rx, ry, color) {
  const minX = Math.max(0, Math.floor(cx - rx - 2));
  const maxX = Math.min(w - 1, Math.ceil(cx + rx + 2));
  const minY = Math.max(0, Math.floor(cy - ry - 2));
  const maxY = Math.min(h - 1, Math.ceil(cy + ry + 2));
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const nx = (x + 0.5 - cx) / rx;
      const ny = (y + 0.5 - cy) / ry;
      const d = Math.hypot(nx, ny);
      const scale = Math.min(rx, ry);
      const cov = Math.max(0, Math.min(1, (1 - d) * scale + 0.5));
      if (cov > 0) {
        blendPixel(buf, w, h, x, y, color[0], color[1], color[2], Math.round(color[3] * cov));
      }
    }
  }
}

function fillRoundedRect(buf, w, h, x0, y0, rw, rh, rad, color) {
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const dx = Math.max(x0 + rad - px, 0, px - (x0 + rw - rad));
      const dy = Math.max(y0 + rad - py, 0, py - (y0 + rh - rad));
      const dist = Math.hypot(dx, dy);
      const cov = Math.max(0, Math.min(1, rad + 0.5 - dist));
      if (cov > 0) {
        blendPixel(buf, w, h, x, y, color[0], color[1], color[2], Math.round(color[3] * cov));
      }
    }
  }
}

function drawSmile(buf, w, h, cx, cy, r, thickness, color) {
  const minX = Math.max(0, Math.floor(cx - r - thickness - 2));
  const maxX = Math.min(w - 1, Math.ceil(cx + r + thickness + 2));
  const minY = Math.max(0, Math.floor(cy - 2));
  const maxY = Math.min(h - 1, Math.ceil(cy + r + thickness + 2));
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      if (dy < 0) continue;
      const angle = Math.atan2(dy, dx);
      if (angle < 0.35 || angle > Math.PI - 0.35) continue;
      const dist = Math.abs(Math.hypot(dx, dy) - r);
      const cov = Math.max(0, Math.min(1, thickness * 0.5 + 0.5 - dist));
      if (cov > 0) {
        blendPixel(buf, w, h, x, y, color[0], color[1], color[2], Math.round(color[3] * cov));
      }
    }
  }
}

function renderAwanisIcon(size) {
  const buf = Buffer.alloc(size * size * 4);
  const s = size / 128;

  // Background blush-pink rounded tile
  fillRoundedRect(buf, size, size, 0, 0, size, size, 32 * s, [255, 232, 241, 255]);
  // Soft inner glow circle
  fillCircle(buf, size, size, 64 * s, 64 * s, 54 * s, [255, 245, 249, 170]);

  // Cute pastel sun peeking top-right
  fillCircle(buf, size, size, 94 * s, 35 * s, 14 * s, [255, 209, 102, 255]);

  // Cocoa outline behind cloud body
  const cocoa = [93, 58, 71, 255];
  const stroke = 3.2 * s;
  const puffs = [
    [40 * s, 72 * s, 18 * s],
    [62 * s, 56 * s, 25 * s],
    [86 * s, 70 * s, 19 * s]
  ];
  for (const [cx, cy, r] of puffs) {
    fillCircle(buf, size, size, cx, cy, r + stroke, cocoa);
  }
  fillRoundedRect(buf, size, size, 36 * s - stroke, 68 * s, 54 * s + stroke * 2, 22 * s + stroke, 11 * s, cocoa);

  // White cloud fill
  const white = [255, 255, 255, 255];
  for (const [cx, cy, r] of puffs) {
    fillCircle(buf, size, size, cx, cy, r, white);
  }
  fillRoundedRect(buf, size, size, 36 * s, 68 * s, 54 * s, 22 * s, 10 * s, white);

  // Soft blush belly shadow
  fillEllipse(buf, size, size, 64 * s, 84 * s, 24 * s, 4.2 * s, [252, 227, 236, 255]);

  // Rosy cheeks
  const blush = [255, 166, 193, 235];
  fillEllipse(buf, size, size, 47 * s, 73 * s, 5.5 * s, 3.2 * s, blush);
  fillEllipse(buf, size, size, 81 * s, 73 * s, 5.5 * s, 3.2 * s, blush);

  // Eyes + sparkle catchlight
  fillCircle(buf, size, size, 53 * s, 65 * s, 3.4 * s, cocoa);
  fillCircle(buf, size, size, 75 * s, 65 * s, 3.4 * s, cocoa);
  fillCircle(buf, size, size, 54.2 * s, 63.7 * s, 1.15 * s, white);
  fillCircle(buf, size, size, 76.2 * s, 63.7 * s, 1.15 * s, white);

  // Smile
  drawSmile(buf, size, size, 64 * s, 67 * s, 5.8 * s, 2.5 * s, cocoa);

  // Tiny berry bow on top-right puff
  const berry = [232, 99, 143, 255];
  fillEllipse(buf, size, size, 76 * s, 40 * s, 4.5 * s, 3.2 * s, berry);
  fillEllipse(buf, size, size, 84 * s, 44 * s, 4.5 * s, 3.2 * s, berry);
  fillCircle(buf, size, size, 80 * s, 42 * s, 2.4 * s, [201, 70, 115, 255]);

  return encodePng(size, size, buf);
}

mkdirSync(publicDir, { recursive: true });
const targets = [
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['apple-touch-icon.png', 180]
];

for (const [filename, size] of targets) {
  const png = renderAwanisIcon(size);
  writeFileSync(join(publicDir, filename), png);
  console.log(`Generated ${filename} (${size}x${size}, ${png.length} bytes)`);
}
