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
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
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

function fillEllipseRot(buf, w, h, cx, cy, rx, ry, deg, color) {
  const rad = (deg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const bound = Math.max(rx, ry) + 3;
  const minX = Math.max(0, Math.floor(cx - bound));
  const maxX = Math.min(w - 1, Math.ceil(cx + bound));
  const minY = Math.max(0, Math.floor(cy - bound));
  const maxY = Math.min(h - 1, Math.ceil(cy + bound));
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const lx = dx * cos + dy * sin;
      const ly = -dx * sin + dy * cos;
      const d = Math.hypot(lx / rx, ly / ry);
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

function drawSmileArc(buf, w, h, cx, cy, r, thickness, color) {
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

  const ink = [71, 34, 51, 255]; // #472233
  const earOuter = [253, 231, 239, 255]; // #fde7ef
  const earInner = [245, 179, 203, 255]; // #f5b3cb
  const cream = [255, 253, 249, 255]; // #fffdf9
  const berry = [217, 107, 150, 255]; // #d96b96
  const stroke = 3.2 * s;

  // Sakura background tile (#fbdbe7) + soft inner paper circle
  fillRoundedRect(buf, size, size, 0, 0, size, size, 34 * s, [251, 219, 231, 255]);
  fillCircle(buf, size, size, 64 * s, 64 * s, 54 * s, [252, 243, 246, 170]);

  // Offset sticker shadow under cloud-bunny
  fillEllipseRot(buf, size, size, 67 * s, 80 * s, 45 * s, 35 * s, 0, [242, 190, 210, 230]);

  // Bunny ears (ink outline + fill + blush inner)
  fillEllipseRot(buf, size, size, 44 * s, 36 * s, 11.5 * s + stroke, 22 * s + stroke, -13, ink);
  fillEllipseRot(buf, size, size, 84 * s, 36 * s, 11.5 * s + stroke, 22 * s + stroke, 14, ink);
  fillEllipseRot(buf, size, size, 44 * s, 36 * s, 11.5 * s, 22 * s, -13, earOuter);
  fillEllipseRot(buf, size, size, 84 * s, 36 * s, 11.5 * s, 22 * s, 14, earOuter);
  fillEllipseRot(buf, size, size, 44.6 * s, 39 * s, 5 * s, 13.5 * s, -13, earInner);
  fillEllipseRot(buf, size, size, 83.4 * s, 39 * s, 5 * s, 13.5 * s, 14, earInner);

  // Chubby mochi-cloud head/body
  fillEllipseRot(buf, size, size, 64 * s, 77 * s, 45 * s + stroke, 35.5 * s + stroke, 0, ink);
  fillEllipseRot(buf, size, size, 64 * s, 77 * s, 45 * s, 35.5 * s, 0, cream);

  // Rosy cheeks
  fillEllipseRot(buf, size, size, 35 * s, 82 * s, 7.8 * s, 4.6 * s, 0, [245, 179, 203, 235]);
  fillEllipseRot(buf, size, size, 93 * s, 82 * s, 7.8 * s, 4.6 * s, 0, [245, 179, 203, 235]);

  // Glossy oval eyes + dual catchlights
  fillEllipseRot(buf, size, size, 49 * s, 71 * s, 5.8 * s, 6.8 * s, 0, ink);
  fillEllipseRot(buf, size, size, 79 * s, 71 * s, 5.8 * s, 6.8 * s, 0, ink);
  fillCircle(buf, size, size, 51.2 * s, 68.2 * s, 2.3 * s, [255, 255, 255, 255]);
  fillCircle(buf, size, size, 81.2 * s, 68.2 * s, 2.3 * s, [255, 255, 255, 255]);
  fillCircle(buf, size, size, 47 * s, 74.4 * s, 1.1 * s, [255, 255, 255, 255]);
  fillCircle(buf, size, size, 77 * s, 74.4 * s, 1.1 * s, [255, 255, 255, 255]);

  // Tiny pink nose + bunny smile
  fillCircle(buf, size, size, 64 * s, 77.5 * s, 2.6 * s, berry);
  drawSmileArc(buf, size, size, 60.8 * s, 80.5 * s, 3.6 * s, 2.4 * s, ink);
  drawSmileArc(buf, size, size, 67.2 * s, 80.5 * s, 3.6 * s, 2.4 * s, ink);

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
