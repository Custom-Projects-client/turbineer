// Usage (needs the "sharp" package): node scripts/draw-illustrations.mjs <outDir> — then copy the .webp files to web/assets/images/sections/.
// Draws two flat illustrations (navy/orange, same style as the prototype) and saves WebP files.
import sharp from 'sharp';
import fs from 'fs';
const OUT = process.argv[2] || 'D:/tmp/illus';
const INK = '#0a1220', ORANGE = '#f28c28', STEEL = '#c9d3df';

// person: x,y = feet centre; s = scale; pose: 'point' | 'tablet' | 'stand' | 'clip'
function person(x, y, s, pose = 'stand', flip = false) {
  const arm = {
    stand: '<path d="M-44,-246 C-56,-200 -58,-170 -54,-136" stroke="INK" stroke-width="20" stroke-linecap="round" fill="none"/><path d="M44,-246 C56,-200 58,-170 54,-136" stroke="INK" stroke-width="20" stroke-linecap="round" fill="none"/>',
    point: '<path d="M-44,-246 C-56,-200 -58,-170 -54,-136" stroke="INK" stroke-width="20" stroke-linecap="round" fill="none"/><path d="M42,-244 L96,-268 L150,-300" stroke="INK" stroke-width="19" stroke-linecap="round" fill="none"/><circle cx="153" cy="-302" r="11" fill="INK"/>',
    tablet: '<path d="M-44,-246 C-50,-200 -40,-176 -6,-176" stroke="INK" stroke-width="20" stroke-linecap="round" fill="none"/><path d="M44,-246 C54,-206 46,-182 16,-178" stroke="INK" stroke-width="20" stroke-linecap="round" fill="none"/><rect x="-30" y="-214" width="58" height="42" rx="5" fill="#d8ecff" transform="rotate(-8 0 -192)"/><rect x="-24" y="-208" width="46" height="30" rx="3" fill="#8fc3f2" transform="rotate(-8 0 -192)"/>',
    clip: '<path d="M-44,-246 C-56,-200 -58,-170 -54,-136" stroke="INK" stroke-width="20" stroke-linecap="round" fill="none"/><path d="M44,-246 C60,-210 52,-186 24,-176" stroke="INK" stroke-width="20" stroke-linecap="round" fill="none"/><rect x="2" y="-226" width="40" height="54" rx="4" fill="#e9eef4" transform="rotate(10 22 -199)"/>',
  }[pose].replaceAll('INK', INK);
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <path d="M-34,-148 L-40,-2 L-12,-2 L-4,-120 L4,-120 L12,-2 L40,-2 L34,-148 Z" fill="${INK}"/>
    <path d="M-46,-250 Q0,-266 46,-250 L38,-140 L-38,-140 Z" fill="${INK}"/>
    <rect x="-40" y="-210" width="80" height="9" fill="${ORANGE}"/><rect x="-38" y="-180" width="76" height="9" fill="${ORANGE}"/>
    ${arm}
    <rect x="-9" y="-270" width="18" height="16" fill="${INK}"/>
    <circle cx="0" cy="-290" r="24" fill="${INK}"/>
    <path d="M-28,-296 A28,27 0 0 1 28,-296 Z" fill="${ORANGE}"/><rect x="-35" y="-299" width="70" height="7" rx="3" fill="${ORANGE}"/>
  </g>`;
}

function skyline(y, opacity = 1) {
  const towers = [[60, 120, 26], [110, 190, 20], [150, 150, 30], [380, 210, 22], [420, 160, 34], [1180, 230, 24], [1225, 170, 30], [1400, 200, 22], [1440, 140, 36], [1520, 180, 20]];
  let g = `<g opacity="${opacity}" fill="#0e1828">`;
  for (const [x, h, w] of towers) g += `<rect x="${x}" y="${y - h}" width="${w}" height="${h}"/>`;
  g += `<rect x="200" y="${y - 70}" width="160" height="70"/><circle cx="270" cy="${y - 70}" r="40"/>`;
  g += `<rect x="1260" y="${y - 90}" width="130" height="90"/><rect x="0" y="${y - 30}" width="1600" height="30"/>`;
  g += `<path d="M470 ${y} L470 ${y - 60} L1160 ${y - 60} L1160 ${y}Z" opacity=".7"/>`;
  return g + '</g>';
}
function flare(x, y, r = 46) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#glow)"/><path d="M${x} ${y - 26} C${x + 9} ${y - 10} ${x + 6} ${y + 4} ${x} ${y + 8} C${x - 6} ${y + 4} ${x - 9} ${y - 10} ${x} ${y - 26}Z" fill="#ffb14d"/>`;
}
function grid(w, h) {
  let g = '<g stroke="#ffffff" stroke-opacity=".035">';
  for (let x = 0; x <= w; x += 40) g += `<line x1="${x}" y1="0" x2="${x}" y2="${h}"/>`;
  for (let y = 0; y <= h; y += 40) g += `<line x1="0" y1="${y}" x2="${w}" y2="${y}"/>`;
  return g + '</g>';
}
const defs = `<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1726"/><stop offset=".62" stop-color="#18263a"/><stop offset=".8" stop-color="#3a2a20"/><stop offset="1" stop-color="#0a1220"/></linearGradient>
  <radialGradient id="glow"><stop offset="0" stop-color="#f28c28" stop-opacity=".55"/><stop offset="1" stop-color="#f28c28" stop-opacity="0"/></radialGradient>
  <radialGradient id="horizon" cx=".5" cy="1" r=".7"><stop offset="0" stop-color="#f28c28" stop-opacity=".35"/><stop offset="1" stop-color="#f28c28" stop-opacity="0"/></radialGradient>
  <radialGradient id="metal" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#eef3f8"/><stop offset=".6" stop-color="#9aa9bb"/><stop offset="1" stop-color="#4b5a6e"/></radialGradient>
  <linearGradient id="blade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1f5f9"/><stop offset="1" stop-color="#7d8ca0"/></linearGradient>
</defs>`;

function turbine(cx, cy, r) {
  let blades = '';
  for (let i = 0; i < 28; i++) blades += `<path d="M0,${-r * 0.22} C${r * 0.22},${-r * 0.42} ${r * 0.2},${-r * 0.72} ${r * 0.07},${-r * 0.9} L${-r * 0.04},${-r * 0.9} C${r * 0.06},${-r * 0.7} ${r * 0.05},${-r * 0.42} ${-r * 0.05},${-r * 0.22}Z" fill="url(#blade)" transform="rotate(${i * (360 / 28)})"/>`;
  return `<g transform="translate(${cx} ${cy})">
    <circle r="${r * 1.12}" fill="url(#glow)" opacity=".6"/>
    <circle r="${r}" fill="#101b2b" stroke="url(#metal)" stroke-width="${r * 0.09}"/>
    ${blades}
    <circle r="${r * 0.24}" fill="url(#metal)"/><circle r="${r * 0.1}" fill="${ORANGE}"/><circle r="${r * 0.04}" fill="${INK}"/>
  </g>
  <path d="M${cx - r * 0.55} ${cy + r * 0.95} L${cx - r * 0.75} ${cy + r * 1.45} L${cx + r * 0.75} ${cy + r * 1.45} L${cx + r * 0.55} ${cy + r * 0.95}Z" fill="#1c2a3d"/>`;
}

// A — Who we are (5:4): engineers inspecting a turbine at a plant
const A = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1280">${defs}
  <rect width="1600" height="1280" fill="url(#sky)"/>${grid(1600, 1280)}
  <rect y="600" width="1600" height="420" fill="url(#horizon)"/>
  ${skyline(1010, 0.95)}${flare(123, 850)}${flare(437, 830)}${flare(1452, 820)}${flare(1240, 890, 38)}
  <rect y="1010" width="1600" height="270" fill="#0a1220"/>
  <path d="M0 1010 H1600" stroke="${ORANGE}" stroke-opacity=".35" stroke-width="3"/>
  ${turbine(1010, 640, 300)}
  ${person(560, 1150, 1.45, 'point')}
  ${person(330, 1160, 1.5, 'tablet')}
</svg>`;

// B — For engineers (16:10): engineer in front of a global network
function network() {
  const nodes = [[300, 260], [520, 170], [760, 230], [1010, 150], [1240, 250], [1400, 420], [1150, 430], [880, 390], [620, 420], [400, 470], [1320, 600], [1060, 600], [760, 560]];
  const links = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [6, 7], [7, 8], [8, 9], [0, 9], [2, 7], [3, 6], [5, 10], [6, 11], [11, 10], [7, 12], [12, 11], [1, 8]];
  let g = '<g>';
  for (const [a, b] of links) g += `<line x1="${nodes[a][0]}" y1="${nodes[a][1]}" x2="${nodes[b][0]}" y2="${nodes[b][1]}" stroke="#8fb0d4" stroke-opacity=".28" stroke-width="2.5"/>`;
  nodes.forEach(([x, y], i) => (g += `<circle cx="${x}" cy="${y}" r="38" fill="url(#glow)"/><circle cx="${x}" cy="${y}" r="${i % 3 ? 7 : 11}" fill="${i % 3 ? '#ffd2a3' : ORANGE}"/>`));
  return g + '</g>';
}
const B = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000">${defs}
  <rect width="1600" height="1000" fill="url(#sky)"/>${grid(1600, 1000)}
  <g transform="translate(860 470)" fill="none" stroke="#8fb0d4" stroke-opacity=".16" stroke-width="2.5">
    <circle r="430"/><ellipse rx="430" ry="150"/><ellipse rx="430" ry="300"/><ellipse rx="160" ry="430"/><ellipse rx="310" ry="430"/><line x1="-430" x2="430"/><line y1="-430" y2="430"/>
  </g>
  ${network()}
  <rect y="560" width="1600" height="300" fill="url(#horizon)"/>
  ${skyline(870, 0.9)}${flare(123, 712)}${flare(437, 692)}${flare(1452, 682)}
  <rect y="870" width="1600" height="130" fill="#0a1220"/>
  ${person(560, 960, 1.95, 'tablet')}
  ${person(820, 965, 1.6, 'clip', true)}
</svg>`;

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(`${OUT}/who-we-are.svg`, A);
fs.writeFileSync(`${OUT}/engineers-network.svg`, B);
await sharp(Buffer.from(A)).webp({ quality: 82 }).toFile(`${OUT}/who-we-are.webp`);
await sharp(Buffer.from(B)).webp({ quality: 82 }).toFile(`${OUT}/engineers-network.webp`);
await sharp(Buffer.from(A)).resize(800).png().toFile('D:/tmp/shots/illus-A.png');
await sharp(Buffer.from(B)).resize(800).png().toFile('D:/tmp/shots/illus-B.png');
console.log('ok');

// C — Technical recruitment (16:10): engineer profile cards being screened and verified
function profileCard(x, y, s, highlight) {
  const stroke = highlight ? ORANGE : '#3a4c63';
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-150" y="-200" width="300" height="400" rx="22" fill="#132033" stroke="${stroke}" stroke-width="${highlight ? 5 : 3}"/>
    <circle cx="0" cy="-95" r="62" fill="#1d2d44"/>
    <circle cx="0" cy="-102" r="26" fill="#c9d3df"/>
    <path d="M-44,-46 Q0,-80 44,-46 L44,-36 L-44,-36Z" fill="#c9d3df"/>
    <path d="M-30,-118 A30,28 0 0 1 30,-118Z" fill="${ORANGE}"/><rect x="-36" y="-121" width="72" height="7" rx="3" fill="${ORANGE}"/>
    <rect x="-100" y="0" width="200" height="16" rx="8" fill="#c9d3df" opacity=".85"/>
    <rect x="-80" y="34" width="160" height="12" rx="6" fill="#5d6d84"/>
    <rect x="-110" y="82" width="140" height="10" rx="5" fill="#3a4c63"/><rect x="-110" y="106" width="180" height="10" rx="5" fill="#3a4c63"/><rect x="-110" y="130" width="120" height="10" rx="5" fill="#3a4c63"/>
    ${highlight ? `<circle cx="112" cy="-168" r="40" fill="${ORANGE}"/><path d="M92,-168 L106,-152 L134,-184" stroke="#0a1220" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : `<circle cx="112" cy="-168" r="30" fill="#1d2d44" stroke="#3a4c63" stroke-width="3"/>`}
  </g>`;
}
const C = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000">${defs}
  <rect width="1600" height="1000" fill="url(#sky)"/>${grid(1600, 1000)}
  <rect y="560" width="1600" height="300" fill="url(#horizon)"/>
  ${skyline(900, 0.8)}${flare(123, 742)}${flare(1452, 712)}
  <rect y="900" width="1600" height="100" fill="#0a1220"/>
  <circle cx="800" cy="450" r="330" fill="url(#glow)" opacity=".5"/>
  ${profileCard(470, 470, 0.95, false)}
  ${profileCard(1130, 470, 0.95, false)}
  ${profileCard(800, 440, 1.15, true)}
  <g transform="translate(1010 640) rotate(-35)">
    <circle r="92" fill="#8fc3f2" fill-opacity=".12" stroke="#c9d3df" stroke-width="16"/>
    <rect x="-14" y="96" width="28" height="150" rx="12" fill="${ORANGE}"/>
  </g>
</svg>`;
fs.writeFileSync(`${OUT}/recruitment.svg`, C);
await sharp(Buffer.from(C)).webp({ quality: 82 }).toFile(`${OUT}/recruitment.webp`);
await sharp(Buffer.from(C)).resize(800).png().toFile('D:/tmp/shots/illus-C.png');
console.log('ok C');
