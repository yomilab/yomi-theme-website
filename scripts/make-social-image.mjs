import { mkdir } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ogOutput = join(root, 'public/images/og/yomi-theme-og.png');
const touchIconOutput = join(root, 'public/apple-touch-icon.png');

// 1. Generate 180x180 Apple Touch Icon (opaque pure black canvas with safe padding)
const touchIconSvg = Buffer.from(`<svg width="180" height="180" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="180" height="180" fill="#000000"/>
  <g transform="translate(34, 34) scale(3.5)">
    <rect x="3.5" y="4.5" width="25" height="23" rx="5" stroke="#F2F4F5" stroke-width="2.2"/>
    <path fill="#F2F4F5" d="M8.5 5.6H12V26.4H8.5C6.35 26.4 4.6 24.65 4.6 22.5V9.5C4.6 7.35 6.35 5.6 8.5 5.6Z"/>
    <line x1="16" y1="12" x2="24" y2="12" stroke="#F2F4F5" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="16" y1="16.5" x2="24" y2="16.5" stroke="#F2F4F5" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="16" y1="21" x2="21.5" y2="21" stroke="#F2F4F5" stroke-width="2.2" stroke-linecap="round"/>
  </g>
</svg>`);

await sharp(touchIconSvg)
  .removeAlpha()
  .png({ compressionLevel: 9 })
  .toFile(touchIconOutput);
console.log(`Wrote ${relative(root, touchIconOutput)}`);

// 2. Generate 1200x630 Open Graph / Twitter social preview card
const width = 1200;
const height = 630;
const canvas = '#0a0b0e';
const ink = '#f2f4f5';
const inkSoft = '#9aa4b0';
const shotLeft = 488;
const shotWidth = 656;
const corner = 12;

const capture = await sharp(join(root, 'src/assets/shots/yomi-reading-dark.png'))
  .resize({ width: shotWidth })
  .png()
  .toBuffer({ resolveWithObject: true });

const shotHeight = capture.info.height;
const shotTop = Math.round((height - shotHeight) / 2);

const mask = Buffer.from(`<svg width="${shotWidth}" height="${shotHeight}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${shotWidth}" height="${shotHeight}" rx="${corner}" fill="white"/>
</svg>`);

const shot = await sharp(capture.data)
  .ensureAlpha()
  .composite([{ input: mask, blend: 'dest-in' }])
  .png()
  .toBuffer();

const artwork = Buffer.from(`<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="glow" cx="14%" cy="22%" r="72%">
      <stop offset="0%" stop-color="#1e2436" stop-opacity="0.72"/>
      <stop offset="55%" stop-color="#0f1117" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${canvas}" stop-opacity="0"/>
    </radialGradient>
    <filter id="shadow" x="-12%" y="-15%" width="124%" height="136%">
      <feGaussianBlur stdDeviation="16"/>
    </filter>
  </defs>
  <rect width="${width}" height="${height}" fill="${canvas}"/>
  <rect width="${width}" height="${height}" fill="url(#glow)"/>
  <rect x="${shotLeft}" y="${shotTop + 10}" width="${shotWidth}" height="${shotHeight}" rx="${corner}"
    fill="#000000" fill-opacity="0.65" filter="url(#shadow)"/>
  <g transform="translate(64, 152) scale(1.75)">
    <rect x="3.5" y="4.5" width="25" height="23" rx="5" stroke="${ink}" stroke-width="2.2" fill="none"/>
    <path fill="${ink}" d="M8.5 5.6H12V26.4H8.5C6.35 26.4 4.6 24.65 4.6 22.5V9.5C4.6 7.35 6.35 5.6 8.5 5.6Z"/>
    <line x1="16" y1="12" x2="24" y2="12" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="16" y1="16.5" x2="24" y2="16.5" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="16" y1="21" x2="21.5" y2="21" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>
  </g>
  <text x="64" y="280" font-family="Georgia, 'Iowan Old Style', serif" font-size="48" font-weight="600" fill="${ink}">Yomi Theme</text>
  <text x="64" y="334" font-family="'Helvetica Neue', Arial, sans-serif" font-size="24" font-weight="500" fill="${ink}">Yomi Reading for Obsidian</text>
  <g font-family="'Helvetica Neue', Arial, sans-serif" font-size="20" fill="${inkSoft}">
    <text x="64" y="382">Pure white and true black canvases.</text>
    <text x="64" y="414">Frosted sidebar. Narrow reading layout.</text>
    <text x="64" y="486" font-size="17" letter-spacing="0.06em">THEME.YOMILAB.APP</text>
  </g>
</svg>`);

await mkdir(dirname(ogOutput), { recursive: true });
await sharp({ create: { width, height, channels: 3, background: canvas } })
  .composite([
    { input: artwork, top: 0, left: 0 },
    { input: shot, top: shotTop, left: shotLeft },
  ])
  .removeAlpha()
  .png({ compressionLevel: 9 })
  .toFile(ogOutput);
console.log(`Wrote ${relative(root, ogOutput)}`);
