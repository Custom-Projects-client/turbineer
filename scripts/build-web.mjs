// One-off: turns the uploaded HTML prototype into the static site in web/.
// Usage: node scripts/build-web.mjs <prototype.html> <app.js> <app.css>
import fs from 'node:fs';
import path from 'node:path';

const [html, appJs, appCss] = process.argv.slice(2);
const out = path.resolve('web');
const src = fs.readFileSync(html, 'utf8');
let js = fs.readFileSync(appJs, 'utf8');

// 1. Images: decode the data URIs embedded in the prototype to the paths app.js expects.
const inlineMap = src.match(/X=\{logo:[^}]*\}/)[0];
const pathMap = js.match(/X=\{logo:[^}]*\}/)[0];
const uris = Object.fromEntries([...inlineMap.matchAll(/(\w+):"(data:image\/\w+;base64,[^"]+)"/g)].map((m) => [m[1], m[2]]));
const paths = Object.fromEntries([...pathMap.matchAll(/(\w+):"([^"]+)"/g)].map((m) => [m[1], m[2]]));
for (const [key, uri] of Object.entries(uris)) {
  const file = path.join(out, paths[key]);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.from(uri.split(',')[1], 'base64'));
  console.log('image', paths[key]);
}

// 2. Patches to app.js — each must match exactly once.
function patch(from, to, label) {
  const n = js.split(from).length - 1;
  if (n !== 1) throw new Error(`${label}: expected 1 match, found ${n}`);
  js = js.replace(from, () => to);
  console.log('patched', label);
}
const QX = js.match(/async function Qx\(e,a\)\{.*?\}\}\}(?=var nS=)/)[0];
patch(QX, 'async function Qx(e,a){let t=dS(e);a.set("reference",t);return window.TurbineerForms.submit(e,a)}', 'submit → forms.js');
patch('var Xx={careers:"",enquiry:"",contact:"",manpower:""}', 'var Xx={careers:"live",enquiry:"live",contact:"live",manpower:"live"}', 'forms connected');
patch(',Fs=10;', ',Fs=5;', 'CV max 5 MB (server limit)');
patch('or DOCX, maximum 10 MB)', 'or DOCX, maximum 5 MB)', 'CV size text');
// Quick enquiry is emailed as a general enquiry, which carries no attachment.
patch('(0,Be.jsx)(Xs,{name:"cvFile",compact:!0,onFile:t.setCv,error:t.errors.cv}),', '', 'quick enquiry: no CV upload');
// The script needs years as a number (e.g. 7 or 7.5), not a band.
patch('experience:{required:!0}', 'experience:{required:!0,minNum:0,maxNum:60}', 'experience validation');
patch(
  '(0,R.jsx)(Qe,{label:"Years of experience",name:"experience",required:!0,options:OS,placeholder:"Select experience",error:e.errors.experience})',
  '(0,R.jsx)(re,{label:"Years of experience",name:"experience",type:"number",min:0,max:60,step:"0.5",inputMode:"decimal",required:!0,placeholder:"e.g. 8",error:e.errors.experience})',
  'experience input'
);
// Use the company's own logo images (brand/turbineer-logo*.webp) instead of the prototype's SVG wordmark.
patch('sS=!1', 'sS=!0', 'company logo images');
patch('(0,M.jsx)(bu,{className:"!h-9"})', '(0,M.jsx)(bu,{})', 'mobile menu logo size');
patch('className:`h-11 w-auto ${a}`', 'className:`h-14 w-auto ${a}`', 'logo size');
// Home: dedicated illustrations (scripts/draw-illustrations.mjs) instead of the abstract network image.
patch('(0,L.jsx)(Ge,{src:X.engineers,alt:"Turbineer engineers at an industrial site"', '(0,L.jsx)(Ge,{src:"/assets/images/sections/who-we-are.webp",alt:"Turbineer engineers inspecting a turbine at an industrial plant"', 'who we are image');
patch('(0,L.jsx)(Ge,{src:X.engineers,alt:"Engineer at work"', '(0,L.jsx)(Ge,{src:"/assets/images/sections/engineers-network.webp",alt:"Engineers in front of a global engineering network"', 'engineers section image');
// Real Google Map of the office instead of the drawn placeholder map.
patch(
  'mapsEmbed:`https://www.google.com/maps?q=${encodeURIComponent("Uthamapalayam, Tamil Nadu 625533")}&output=embed`',
  'mapsEmbed:`https://www.google.com/maps?q=${encodeURIComponent("PTR Colony, Uthamapalayam, Tamil Nadu 625533")}&z=15&output=embed`',
  'map location'
);
{
  const a = js.indexOf('(0,k.jsxs)("div",{className:"relative aspect-[16/10] overflow-hidden rounded-xl bg-[#e8edf3]"');
  const b = js.indexOf('(0,k.jsxs)("div",{className:"flex flex-wrap items-center justify-between gap-3 px-2 pb-1 pt-3"');
  if (a < 0 || b < a) throw new Error('map block not found');
  js =
    js.slice(0, a) +
    '(0,k.jsx)("div",{className:"relative aspect-[16/10] overflow-hidden rounded-xl bg-[#e8edf3]",children:(0,k.jsx)("iframe",{src:De.mapsEmbed,title:"Map: Turbineer Industrial Services, Uthamapalayam, Tamil Nadu",className:"absolute inset-0 h-full w-full",style:{border:0},loading:"lazy",referrerPolicy:"no-referrer-when-downgrade",allowFullScreen:!0})}),' +
    js.slice(b);
  console.log('patched real map');
}
fs.writeFileSync(path.join(out, 'app.js'), js);
fs.copyFileSync(appCss, path.join(out, 'app.css'));
console.log('done');
