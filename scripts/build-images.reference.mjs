// Build WebP derivatives for the site from _source/curated (+ room crops).
// Usage: node scripts/build-images.mjs
// - q80 by default, hero images q75 and capped at 1600w
// - srcset widths are filtered so they never exceed the source's native width
// - also writes og-image.jpg (1200x630), the grain tile and a manifest (assets/img/sizes.json)
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const CUR = path.join(ROOT, '_source/curated');
const OUT = path.join(ROOT, 'assets/img');
fs.mkdirSync(OUT, { recursive: true });

// Room crops: a clean single panel from each labelled collage (no red label text, no tilted borders).
// Coordinates were checked by eye against the 1920x1920 collages.
const ROOM_CROPS = {
  'room-deluxe-back-room':    { left: 70,  top: 1075, width: 1780, height: 775 },
  'room-standard-beachfront': { left: 665, top: 1000, width: 1160, height: 850 },
  'room-deluxe-beachfront':   { left: 205, top: 90,   width: 560,  height: 800 },
  'room-superior-beachfront': { left: 175, top: 255,  width: 620,  height: 440 },
};

// name: [widths, quality]
const JOBS = {
  'hero-1-beach-day':      [[640, 1024, 1600], 75],
  'hero-2-sunset':         [[640, 1024, 1280], 75],
  'hero-3-palm-view':      [[640, 1024, 1600], 75],
  'beach-palm-frame':      [[640, 1024, 1600]],
  'building-day':          [[640, 1024, 1600]],
  'building-dusk-1':       [[640, 1280]],
  'building-dusk-2':       [[640, 1280]],
  'building-from-sea':     [[480, 800]],
  'nipa-huts-small':       [[590]],
  'blue-roof-view-small':  [[590]],
  'sunset-1':              [[640, 1280]],
  'sunset-2':              [[640, 1024, 1280]],
  'sunset-3':              [[640, 1280]],
  'sunset-4':              [[640, 1280]],
  'resort-lights-night':   [[640, 1024, 1600]],
  'restaurant-1':          [[640, 1024, 1600]],
  'restaurant-2':          [[640, 1024, 1600]],
  'restaurant-view':       [[640, 1024, 1600]],
  'bar-night':             [[480, 800, 1200]],
  'seafood-spread':        [[640, 960]],
  'logo':                  [[320, 640]],
  'logo-steakhouse':       [[480, 960]],
  'room-deluxe-back-room':    [[640, 1024, 1600]],
  'room-standard-beachfront': [[640, 1160]],
  'room-deluxe-beachfront':   [[560]],
  'room-superior-beachfront': [[620]],
};

const sizes = {};
for (const [name, [widths, q = 80]] of Object.entries(JOBS)) {
  let base = sharp(path.join(CUR, name + '.jpg')).rotate();
  if (ROOM_CROPS[name]) base = sharp(await base.extract(ROOM_CROPS[name]).toBuffer());
  const meta = await base.metadata();
  const native = meta.width;
  const ws = [...new Set(widths.map(w => Math.min(w, native)))].sort((a, b) => a - b);
  sizes[name] = { native: [native, meta.height], widths: [] };
  for (const w of ws) {
    const file = `${name}-${w}.webp`;
    const info = await base.clone().resize({ width: w, withoutEnlargement: true }).webp({ quality: q, effort: 5 }).toFile(path.join(OUT, file));
    sizes[name].widths.push([w, info.height]);
  }
  console.log(name.padEnd(28), native + 'w ->', ws.join(', '));
}

// Open Graph image
await sharp(path.join(CUR, 'hero-1-beach-day.jpg')).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 78, mozjpeg: true }).toFile(path.join(ROOT, 'og-image.jpg'));

// Grain tile: 128px grey noise, used at ~4% opacity
const N = 128, px = Buffer.alloc(N * N);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < px.length; i++) px[i] = Math.round(rnd() * 255);
await sharp(px, { raw: { width: N, height: N, channels: 1 } }).webp({ quality: 60 }).toFile(path.join(OUT, 'grain.webp'));

fs.writeFileSync(path.join(OUT, 'sizes.json'), JSON.stringify(sizes, null, 1));
console.log('done');
