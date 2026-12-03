import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, '_source/img');
const out = path.join(root, 'assets/img');
fs.mkdirSync(out, { recursive: true });
const files = ['bicutan','erodriguez','carmona','bacoor','dasmarinas','gentrias','trece','naic','sanpedro','binan','southwoods','calamba','tanauan','bulacan','facility1'];
const manifest = {};
for (const name of files) {
  const input = path.join(source, `${name}.jpg`);
  const base = sharp(input).rotate();
  const meta = await base.metadata();
  const widths = [480,960,1600].filter(w => w <= meta.width);
  if (!widths.includes(meta.width) && meta.width < 480) widths.unshift(meta.width);
  manifest[name] = { native: [meta.width, meta.height], widths: [] };
  for (const width of widths) {
    let quality = 72;
    let image = await base.clone()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 6 })
      .toBuffer({ resolveWithObject: true });

    // Keep branch photos within the 90 KB target at the 960 px delivery size.
    while (width === 960 && image.data.length > 90_000 && quality > 56) {
      quality -= 2;
      image = await base.clone()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality, effort: 6 })
        .toBuffer({ resolveWithObject: true });
    }

    fs.writeFileSync(path.join(out, `${name}-${width}.webp`), image.data);
    const info = image.info;
    manifest[name].widths.push([width, info.height]);
  }
}
for (const name of ['bicutan','dasmarinas','carmona','facility1']) {
  const input=path.join(source,`${name}.jpg`),meta=await sharp(input).metadata();
  const widths=[480,960,1600].filter(w=>w<=meta.width);manifest[`hero-${name}`]={native:[meta.width,meta.height],widths:[]};
  for(const width of widths){const info=await sharp(input).rotate().resize(width,width,{fit:'cover',position:'attention',withoutEnlargement:true}).webp({quality:72,effort:6}).toFile(path.join(out,`hero-${name}-${width}.webp`));manifest[`hero-${name}`].widths.push([width,info.height])}
}
const logoPath = path.join(source, 'logo-hi.png');
const lm = await sharp(logoPath).metadata();
const width = Math.min(600, lm.width);
await sharp(logoPath).resize({ width, withoutEnlargement: true }).webp({ quality: 78, effort: 6 }).toFile(path.join(out, 'logo.webp'));
const { data, info } = await sharp(logoPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < data.length; i += info.channels) {
  if (data[i + 3] > 0) {
    data[i] = 255;
    data[i + 1] = 255;
    data[i + 2] = 255;
  }
}
await sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } })
  .resize({ width: 600, withoutEnlargement: true })
  .webp({ quality: 78, effort: 6 })
  .toFile(path.join(out, 'logo-white.webp'));
// Tooth mark is the leftmost logo symbol; retain its original blue fill.
const toothWidth = Math.round(lm.height * .69);
const tooth = sharp(logoPath).extract({ left: 0, top: 0, width: Math.min(toothWidth,lm.width), height: lm.height }).resize(128,128,{fit:'contain',background:{r:255,g:255,b:255,alpha:0}});
await tooth.png().toFile(path.join(out,'favicon.png'));
await sharp({create:{width:1200,height:630,channels:3,background:'#000060'}}).composite([{input:await sharp(path.join(out,'logo-white.webp')).resize({width:620}).webp({quality:78}).toBuffer(),gravity:'center'}]).jpeg({quality:84,mozjpeg:true}).toFile(path.join(root,'og-image.jpg'));
fs.writeFileSync(path.join(out,'sizes.json'), JSON.stringify(manifest,null,2));
console.log(`Built ${files.length} photo sets, logo variants, favicon and og-image.jpg`);
