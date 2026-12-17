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
// Corrections DOCX: keep the prototype's optional "Upload your CV" on the Enquire Now form
// (forms.js sends it with the general enquiry; apps-script/Code.gs attaches it).
// Enquire Now: say so honestly when the email went out but the CV attachment was not confirmed.
patch(
  'children:t.result.mode==="sent"?"Our team will contact you on your mobile / WhatsApp number.":',
  'children:t.result.mode==="sent"?"Our team will contact you on your mobile / WhatsApp number.":t.result.mode==="nocv"?`Your details reached our team and we will contact you on your mobile / WhatsApp number. However, we could not confirm that your CV was attached — please apply on the Careers page or email your CV to ${J.email}.`:',
  'enquire now: CV not confirmed message'
);
// Client correction (17 Dec 2026): the CV is mandatory on the Enquire Now form too.
patch('qualification:{required:!0,min:2,max:120}},{cvRequired:!1})', 'qualification:{required:!0,min:2,max:120}},{cvRequired:!0})', 'enquire now: CV required');
patch('(0,Be.jsx)(Xs,{name:"cvFile",compact:!0,onFile:t.setCv', '(0,Be.jsx)(Xs,{name:"cvFile",required:!0,compact:!0,onFile:t.setCv', 'enquire now: CV required marker');
// Client correction (17 Dec 2026): the official company LinkedIn page, used by every LinkedIn link.
patch(',_x="",De={', ',_x="https://www.linkedin.com/company/turbineer-industrial-services-pvt-ltd/",De={', 'linkedin company page');
// Corrections DOCX: remove the "Specialist services" band (Turbines, compressors, pumps and
// mechanical seals · Explore Specialist Services · Industries) shown above "Contact us".
patch('function Lt(){return(0,he.jsxs)("section"', 'function Lt(){return null}function Lt_removed(){return(0,he.jsxs)("section"', 'remove specialist services band');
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
// Page banners: illustration on the right, fading into navy behind the text (mobile crop below 768px).
patch(
  'function Wa({eyebrow:e,title:a,intro:t,children:l}){return(0,xe.jsxs)("section",{className:"relative overflow-hidden bg-navy text-white",children:[',
  'function Wa({eyebrow:e,title:a,intro:t,children:l,image:i}){return(0,xe.jsxs)("section",{className:"relative overflow-hidden bg-navy text-white",children:[i&&(0,xe.jsxs)("picture",{children:[(0,xe.jsx)("source",{media:"(max-width: 767px)",srcSet:i.replace(".webp","-mobile.webp")}),(0,xe.jsx)("img",{src:i,alt:"",className:"absolute inset-0 h-full w-full object-cover",style:{objectPosition:"right center"}})]}),i&&(0,xe.jsx)("div",{className:"absolute inset-0 bg-gradient-to-r from-navy-900/95 via-navy-900/75 to-navy-900/30"}),i&&(0,xe.jsx)("div",{className:"absolute inset-0 bg-gradient-to-t from-navy-900/80 via-transparent to-transparent lg:hidden"}),',
  'page banner images'
);
const banner = (call, img) => patch(call, call + ',image:"assets/images/banners/' + img + '.webp"', 'banner ' + img);
banner('(0,w.jsx)(Wa,{eyebrow:"About us"', 'about');
banner('(0,z.jsxs)(Wa,{eyebrow:"Our services"', 'services');
banner('(0,Z.jsx)(Wa,{eyebrow:"Industries"', 'industries');
banner('(0,ne.jsx)(Wa,{eyebrow:"Contact us"', 'contact');
banner('(0,Ma.jsx)(Wa,{eyebrow:"Legal"', 'careers');
// Services: dedicated recruitment illustration instead of the abstract network image.
{
  const a = js.indexOf('{id:"technical-recruitment"');
  const b = js.indexOf('image:X.engineers,art:"network"', a);
  if (a < 0 || b < 0 || b - a > 1000) throw new Error('recruitment image not found');
  js = js.slice(0, b) + 'image:"/assets/images/sections/recruitment.webp",art:"network"' + js.slice(b + 'image:X.engineers,art:"network"'.length);
  console.log('patched recruitment image');
}
// About, global workforce band: visible engineers illustration instead of the faint abstract one.
patch('(0,w.jsx)(Ge,{src:X.engineers,alt:"",art:"network",overlay:!1,className:"!absolute inset-0 opacity-25"}', '(0,w.jsx)(Ge,{src:"/assets/images/sections/engineers-network.webp",alt:"",art:"network",overlay:!1,className:"!absolute inset-0"}', 'about workforce image');
// Careers and Request Manpower side panels: an illustration above the steps.
patch('(0,H.jsx)("h2",{className:"mt-8 text-xs font-bold uppercase tracking-[.14em] text-brand-700",children:"How it works"})', '(0,H.jsx)(Ge,{src:"/assets/images/sections/engineers-network.webp",alt:"Engineers joining the Turbineer global network",art:"people",className:"mt-6 aspect-[16/9] rounded-xl"}),(0,H.jsx)("h2",{className:"mt-8 text-xs font-bold uppercase tracking-[.14em] text-brand-700",children:"How it works"})', 'careers side image');
patch('(0,Ze.jsx)("h2",{className:"mt-8 text-xs font-bold uppercase tracking-[.14em] text-brand-700",children:"Include in your request"})', '(0,Ze.jsx)(Ge,{src:"/assets/images/hero/home-4.webp",alt:"Turbineer specialist team on an industrial site",art:"people",className:"mt-6 aspect-[16/9] rounded-xl"}),(0,Ze.jsx)("h2",{className:"mt-8 text-xs font-bold uppercase tracking-[.14em] text-brand-700",children:"Include in your request"})', 'request manpower side image');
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
