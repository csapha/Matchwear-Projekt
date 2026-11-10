// Matchwear – Figma terv generátor (fejlesztői plugin)
// A Tervek/04_Design_terv alapján felépíti a design rendszert (színek, betűstílusok,
// komponensek), a desktop és a mobil képernyőket.
// Futtatás: Figma asztali app → Plugins → Development → Import plugin from manifest…

const DS_NEV = 'Design rendszer';
const DESKTOP_NEV = 'Desktop képernyők';
const MOBIL_NEV = 'Mobil képernyők';

// ---------- Színek és betűstílusok ----------

// [kulcs, stílusnév, hex, leírás]
const SZINEK = [
  ['navy', 'Matchwear/Sötétkék', '#0B1F3A', 'Fejléc, fő gombok, címek'],
  ['green', 'Matchwear/Pályazöld', '#1DB954', 'Kiemelés, 3D gomb, Kosárba'],
  ['bg', 'Matchwear/Világosszürke', '#F4F6F8', 'Oldal háttere'],
  ['white', 'Matchwear/Fehér', '#FFFFFF', 'Kártyák, űrlapok'],
  ['text', 'Matchwear/Szövegszín', '#1A1A1A', 'Normál szöveg'],
  ['muted', 'Matchwear/Halvány szöveg', '#6B7280', 'Másodlagos szöveg'],
  ['line', 'Matchwear/Vonal', '#DDE2E8', 'Keretek, elválasztók'],
  ['red', 'Matchwear/Piros', '#E5484D', 'Hiba, törlés'],
  ['navy2', 'Kiegészítő/Sötétkék világos', '#13305A', 'Hero kör, admin aktív menü'],
  ['imgBg', 'Kiegészítő/Képháttér', '#EEF1F5', 'Termékképek háttere'],
  ['stage', 'Kiegészítő/3D színpad', '#E8ECF1', '3D szerkesztő háttere'],
  ['disabled', 'Kiegészítő/Letiltott', '#C9CED6', 'Letiltott gomb, üres jelölőnégyzet'],
  ['navLink', 'Kiegészítő/Menü szöveg', '#D5DBE4', 'Inaktív menüpont a sötét fejlécen'],
  ['tableHead', 'Kiegészítő/Táblázat fejléc', '#E8EBF0', 'Táblázat fejléc, aktív profil menü'],
  ['mannequin', 'Kiegészítő/Próbababa', '#D9DEE5', 'Próbababa'],
  ['mannequin2', 'Kiegészítő/Próbababa sötét', '#C3C9D2', 'Próbababa nadrág'],
  ['star', 'Kiegészítő/Csillag', '#F5B301', 'Értékelés csillag'],
  ['yellowBg', 'Állapot/Feldolgozás', '#FEF3C7', 'Processing címke'],
  ['blueBg', 'Állapot/Szállítás alatt', '#DBEAFE', 'Shipped címke'],
  ['greenBg', 'Állapot/Kézbesítve', '#D1FAE5', 'Delivered címke'],
  ['redBg', 'Állapot/Törölve', '#FEE2E2', 'Cancelled címke'],
];

// [kulcs, stílusnév, vastagság, méret, sormagasság %, betűköz %]
const SZOVEG = [
  ['hero', 'Matchwear/Hero cím', 'ExtraBold', 44, 115, -1],
  ['h1', 'Matchwear/Oldalcím', 'Bold', 30, 120, -0.5],
  ['h2', 'Matchwear/Szekciócím', 'Bold', 20, 130, 0],
  ['h3', 'Matchwear/Kártyacím', 'Bold', 15, 140, 0],
  ['body', 'Matchwear/Törzsszöveg', 'Regular', 15, 150, 0],
  ['small', 'Matchwear/Kis szöveg', 'Regular', 13, 140, 0],
  ['label', 'Matchwear/Mezőcímke', 'SemiBold', 13, 140, 0],
  ['button', 'Matchwear/Gomb', 'Bold', 15, 100, 0],
  ['priceL', 'Matchwear/Ár nagy', 'Bold', 32, 110, -0.5],
  ['price', 'Matchwear/Ár', 'Bold', 17, 120, 0],
  ['nav', 'Matchwear/Menü', 'Medium', 15, 100, 0],
  ['navActive', 'Matchwear/Menü aktív', 'Bold', 15, 100, 0],
  ['logo', 'Matchwear/Logó', 'ExtraBold', 22, 100, 4],
  ['tiny', 'Matchwear/Címke', 'Bold', 12, 100, 0],
];

const STILUSNEV = {
  Montserrat: { Regular: 'Regular', Medium: 'Medium', SemiBold: 'SemiBold', Bold: 'Bold', ExtraBold: 'ExtraBold' },
  Inter: { Regular: 'Regular', Medium: 'Medium', SemiBold: 'Semi Bold', Bold: 'Bold', ExtraBold: 'Extra Bold' },
};
let CSALAD = 'Montserrat';
const HEX = {};
const PS = {}; // színstílus azonosítók
const TS = {}; // szövegstílus azonosítók

function betu(w) { return { family: CSALAD, style: STILUSNEV[CSALAD][w] }; }

function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
}
function solid(hex) { return { type: 'SOLID', color: rgb(hex) }; }

async function betukBetoltese() {
  await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
  try {
    for (const w of Object.keys(STILUSNEV.Montserrat)) await figma.loadFontAsync(betu(w));
  } catch (e) {
    CSALAD = 'Inter';
    for (const w of Object.keys(STILUSNEV.Inter)) await figma.loadFontAsync(betu(w));
  }
}

async function stilusok() {
  const meglevoP = await figma.getLocalPaintStylesAsync();
  for (const [k, nev, hex, leiras] of SZINEK) {
    HEX[k] = hex;
    let s = meglevoP.find(x => x.name === nev);
    if (!s) { s = figma.createPaintStyle(); s.name = nev; }
    s.paints = [solid(hex)];
    s.description = leiras;
    PS[k] = s.id;
  }
  const meglevoT = await figma.getLocalTextStylesAsync();
  for (const [k, nev, w, meret, sor, koz] of SZOVEG) {
    let s = meglevoT.find(x => x.name === nev);
    if (!s) { s = figma.createTextStyle(); s.name = nev; }
    s.fontName = betu(w);
    s.fontSize = meret;
    s.lineHeight = { unit: 'PERCENT', value: sor };
    s.letterSpacing = { unit: 'PERCENT', value: koz };
    TS[k] = s.id;
  }
}

// ---------- Segédfüggvények ----------

async function fillS(n, k) {
  if (!k) { n.fills = []; return; }
  if (k[0] === '#') { n.fills = [solid(k)]; return; }
  await n.setFillStyleIdAsync(PS[k]);
}
async function strokeS(n, k, w) {
  if (k[0] === '#') n.strokes = [solid(k)];
  else await n.setStrokeStyleIdAsync(PS[k]);
  n.strokeWeight = w || 1;
  n.strokeAlign = 'INSIDE';
}
function padding(f, p) {
  if (p == null) return;
  const [t, r, b, l] = typeof p === 'number' ? [p, p, p, p] : p.length === 2 ? [p[0], p[1], p[0], p[1]] : p;
  f.paddingTop = t; f.paddingRight = r; f.paddingBottom = b; f.paddingLeft = l;
}

// Keret (frame) vagy komponens. o: dir 'h'|'v', gap, pad, w, h, fill, stroke, sw, r, align, cross, wrap, clip, komp
async function F(nev, o) {
  o = o || {};
  const f = o.komp ? figma.createComponent() : figma.createFrame();
  f.name = nev;
  f.fills = [];
  f.clipsContent = !!o.clip;
  f.resize(o.w || 100, o.h || 100);
  if (o.dir) {
    f.layoutMode = o.dir === 'v' ? 'VERTICAL' : 'HORIZONTAL';
    f.itemSpacing = o.gap || 0;
    padding(f, o.pad);
    if (o.align) f.primaryAxisAlignItems = o.align;
    if (o.cross) f.counterAxisAlignItems = o.cross;
    if (o.wrap) { f.layoutWrap = 'WRAP'; f.counterAxisSpacing = o.gap || 0; }
    f.layoutSizingHorizontal = o.w ? 'FIXED' : 'HUG';
    f.layoutSizingVertical = o.h ? 'FIXED' : 'HUG';
  }
  if (o.fill) await fillS(f, o.fill);
  if (o.stroke) await strokeS(f, o.stroke, o.sw);
  if (o.r != null) f.cornerRadius = o.r;
  return f;
}

async function T(szoveg, stilus, szin, o) {
  o = o || {};
  const t = figma.createText();
  await t.setTextStyleIdAsync(TS[stilus]);
  t.characters = String(szoveg);
  await fillS(t, szin || 'text');
  t.textAutoResize = 'WIDTH_AND_HEIGHT';
  if (o.w) { t.textAutoResize = 'HEIGHT'; t.resize(o.w, Math.max(t.height, 1)); }
  if (o.align) t.textAlignHorizontal = o.align;
  t.name = o.nev || String(szoveg).slice(0, 40);
  return t;
}

// Stílus nélküli szöveg (a próbababa mezfelirata, amit átméretezünk)
function nyersT(szoveg, w, meret, hex) {
  const t = figma.createText();
  t.fontName = betu(w);
  t.fontSize = meret;
  t.characters = szoveg;
  t.fills = [solid(hex)];
  t.name = szoveg;
  return t;
}

async function R(nev, w, h, fill, r) {
  const n = figma.createRectangle();
  n.name = nev; n.resize(w, h);
  await fillS(n, fill);
  if (r) n.cornerRadius = r;
  return n;
}
async function E(nev, w, h, fill) {
  const n = figma.createEllipse();
  n.name = nev; n.resize(w, h);
  await fillS(n, fill);
  return n;
}

function add(p, c, o) {
  o = o || {};
  p.appendChild(c);
  if (o.abs) c.layoutPositioning = 'ABSOLUTE';
  if (o.x != null) c.x = o.x;
  if (o.y != null) c.y = o.y;
  if (o.w) c.layoutSizingHorizontal = o.w;
  if (o.h) c.layoutSizingVertical = o.h;
  if (o.c) c.constraints = o.c;
  return c;
}
function kozepre(p, c, dy) {
  p.appendChild(c);
  c.x = Math.round((p.width - c.width) / 2);
  c.y = Math.round((p.height - c.height) / 2 + (dy || 0));
  return c;
}
async function koz(w, h) { return F('Köz', { w: w || 1, h: h || 1 }); }
async function terkoz(p, irany) { const s = await F('Térköz', { w: 1, h: 1 }); return add(p, s, irany === 'v' ? { h: 'FILL' } : { w: 'FILL' }); }
function alsoVonal(f) {
  f.strokes = [solid(HEX.line)];
  f.strokeAlign = 'INSIDE';
  f.strokeTopWeight = 0; f.strokeLeftWeight = 0; f.strokeRightWeight = 0; f.strokeBottomWeight = 1;
}
async function elvalaszto(p) { return add(p, await R('Elválasztó', 100, 1, 'line'), { w: 'FILL' }); }
async function sor(p, o) { return add(p, await F(o.nev || 'Sor', Object.assign({ dir: 'h' }, o)), { w: 'FILL' }); }

// ---------- Interakciók ----------

let linkDb = 0, linkHiba = 0;
const ATMENET = { type: 'DISSOLVE', easing: { type: 'EASE_OUT' }, duration: 0.25 };
function navigal(cel) { return { type: 'NODE', destinationId: cel.id, navigation: 'NAVIGATE', transition: ATMENET, preserveScrollPosition: false }; }
function felugro(cel) { return { type: 'NODE', destinationId: cel.id, navigation: 'OVERLAY', transition: ATMENET, preserveScrollPosition: false }; }
function valt(cel) { return { type: 'NODE', destinationId: cel.id, navigation: 'CHANGE_TO', transition: { type: 'SMART_ANIMATE', easing: { type: 'EASE_OUT' }, duration: 0.15 }, preserveScrollPosition: false }; }
const BEZAR = { type: 'CLOSE' };
const VISSZA = { type: 'BACK' };

function meglevoReakciok(n) {
  return (n.reactions || []).map(r => ({ trigger: r.trigger, actions: r.actions ? r.actions : (r.action ? [r.action] : []) }));
}
// Hozzáad egy interakciót (a meglévőket, pl. a komponens hover állapotát, megtartja)
async function reakcio(node, trigger, akcio) {
  try {
    await node.setReactionsAsync(meglevoReakciok(node).concat([{ trigger: { type: trigger }, actions: [akcio] }]));
    linkDb++;
  } catch (e) {
    linkHiba++;
    console.warn('Interakció hiba: ' + node.name, e);
  }
}
// Oda-vissza váltás két variáns között kattintásra
async function kattintasraValt(a, b) {
  await reakcio(a, 'ON_CLICK', valt(b));
  await reakcio(b, 'ON_CLICK', valt(a));
}

// ---------- Komponensek ----------

const IKONOK = {
  'Kereső': ['<circle cx="11" cy="11" r="7"/>', '<path d="M20 20L16.5 16.5"/>'],
  'Szív': ['<path d="M12 20C12 20 4 15 4 9.5C4 7 6 5 8.5 5C10 5 11.3 5.8 12 7C12.7 5.8 14 5 15.5 5C18 5 20 7 20 9.5C20 15 12 20 12 20Z"/>'],
  'Kosár': ['<path d="M2 3H5L7.5 15H18L20.5 7H6"/>', '<circle cx="9" cy="19.5" r="1.5"/>', '<circle cx="17" cy="19.5" r="1.5"/>'],
  'Felhasználó': ['<circle cx="12" cy="8" r="4"/>', '<path d="M4 21C4 17 7.6 14 12 14C16.4 14 20 17 20 21"/>'],
  'Menü': ['<path d="M4 7H20"/>', '<path d="M4 12H20"/>', '<path d="M4 17H20"/>'],
  'Pipa': ['<path d="M5 12L10 17L19 7"/>'],
  'Lefelé': ['<path d="M6 9L12 15L18 9"/>'],
  'Vissza': ['<path d="M15 6L9 12L15 18"/>'],
  'Bezárás': ['<path d="M6 6L18 18"/>', '<path d="M18 6L6 18"/>'],
};
const IK = {};
let MEZ, LOGO, KARTYA;
const KARTYA_P = {};
const GOMB = {}, GOMB_HOVER = {}, CHIP = {}, MEZO = {}, JELOLO = {}, KAPCSOLO = {}, STATUSZ = {}, FEJLEC = {}, KEDVENC = {}, RADIO = {};
const P = {}; // szöveg tulajdonság kulcsok
let FEJLEC_MOBIL;

function svgKomp(nev, svg) {
  const f = figma.createNodeFromSvg(svg);
  const c = figma.createComponentFromNode(f);
  c.name = nev;
  c.fills = [];
  return c;
}
function vektorok(n) { return n.findAll(x => x.type === 'VECTOR' || x.type === 'ELLIPSE' || x.type === 'BOOLEAN_OPERATION'); }
function atszinez(n, hex) {
  for (const v of vektorok(n)) {
    if (v.strokes.length) v.strokes = [solid(hex)];
    if (v.fills.length) v.fills = [solid(hex)];
  }
}
function ikon(nev, hex, meret) {
  const i = IK[nev].createInstance();
  if (hex) atszinez(i, hex);
  if (meret && meret !== 24) i.rescale(meret / 24);
  return i;
}

async function ikonKomp(szulo) {
  const s = await F('Ikonok', { dir: 'h', gap: 24, cross: 'CENTER' });
  add(szulo, s);
  for (const nev of Object.keys(IKONOK)) {
    const elemek = IKONOK[nev].map(e => e.replace('/>', ` fill="none" stroke="${HEX.navy}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`)).join('');
    const c = svgKomp('Ikon/' + nev, `<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">${elemek}</svg>`);
    add(s, c); IK[nev] = c;
  }
  const cs = svgKomp('Ikon/Csillag', `<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L15 8.6L22 9.4L16.8 14.2L18.2 21.2L12 17.8L5.8 21.2L7.2 14.2L2 9.4L9 8.6Z" fill="${HEX.star}"/></svg>`);
  add(s, cs); IK['Csillag'] = cs;
}

const MEZ_RESZEK = ['Mez test', 'Mandzsetta bal', 'Mandzsetta jobb', 'Gallér', 'Címer'];
async function mezKomp(szulo) {
  MEZ = svgKomp('Mez', `<svg width="120" height="100" viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
<path d="M36 6L48 2C52 8 68 8 72 2L84 6L116 28L104 50L92 42L92 98L28 98L28 42L16 50L4 28Z" fill="#C8102E" stroke="#8A94A3" stroke-width="0.8"/>
<path d="M4 28L9 25L21 47L16 50Z" fill="#FFFFFF"/>
<path d="M116 28L111 25L99 47L104 50Z" fill="#FFFFFF"/>
<path d="M48 2L72 2L60 16Z" fill="#FFFFFF"/>
<circle cx="76" cy="28" r="5" fill="none" stroke="#FFFFFF" stroke-width="1.5"/>
</svg>`);
  const v = vektorok(MEZ);
  v.forEach((n, i) => { if (MEZ_RESZEK[i]) n.name = MEZ_RESZEK[i]; });
  MEZ.description = 'Példányban a „Mez test” kitöltése a mez fő színe, a mandzsetták és a gallér a második szín.';
  add(szulo, MEZ);
}
function mezSzin(m, fo, mas) {
  const n = nev => m.findOne(x => x.name === nev);
  const t = n('Mez test'); if (t) t.fills = [solid(fo)];
  for (const nev of ['Mandzsetta bal', 'Mandzsetta jobb', 'Gallér']) { const x = n(nev); if (x) x.fills = [solid(mas)]; }
  const c = n('Címer'); if (c) c.strokes = [solid(mas)];
}
function mez(adat, skala) {
  const i = MEZ.createInstance();
  mezSzin(i, adat.szin, adat.mas);
  if (skala && skala !== 1) i.rescale(skala);
  return i;
}

function variansok(komps, szulo, nev, irany, hatter, tordelesSzel) {
  const set = figma.combineAsVariants(komps, szulo);
  set.name = nev;
  set.layoutMode = irany === 'v' ? 'VERTICAL' : 'HORIZONTAL';
  set.itemSpacing = 16;
  padding(set, 20);
  if (tordelesSzel) {
    set.layoutWrap = 'WRAP';
    set.counterAxisSpacing = 16;
    set.layoutSizingHorizontal = 'FIXED';
    set.resize(tordelesSzel, set.height);
  } else set.layoutSizingHorizontal = 'HUG';
  set.layoutSizingVertical = 'HUG';
  set.strokes = [solid('#9747FF')];
  set.dashPattern = [10, 5];
  set.strokeWeight = 1;
  set.cornerRadius = 6;
  set.fills = hatter ? [solid(hatter)] : [];
  return set;
}
function szovegProp(set, nev, alap, retegNev) {
  const kulcs = set.addComponentProperty(nev, 'TEXT', alap);
  for (const v of set.children) {
    const t = v.findOne(x => x.type === 'TEXT' && x.name === retegNev);
    if (t) t.componentPropertyReferences = { characters: kulcs };
  }
  return kulcs;
}

async function logoKomp(szulo) {
  const c = await F('Logó', { komp: true, dir: 'v', gap: 4 });
  add(c, await T('MATCHWEAR', 'logo', 'white'));
  add(c, await R('Aláhúzás', 38, 4, 'green'));
  const h = await F('Logó (sötét háttéren)', { dir: 'h', pad: 24, fill: 'navy', r: 8 });
  add(szulo, h); add(h, c);
  LOGO = c;
}

async function gombKomp(szulo) {
  // [típus, háttér, keret, szövegszín, hover háttér]
  const tipusok = [
    ['Elsődleges', 'navy', null, 'white', 'navy2'],
    ['Zöld', 'green', null, 'white', '#22C95D'],
    ['Keretes', 'white', 'navy', 'navy', 'bg'],
    ['Világos keretes', null, 'white', 'white', 'navy2'],
    ['Letiltott', 'disabled', null, 'white', null],
  ];
  const keszit = async (nev, allapot, hatter, keret, szin) => {
    const c = await F('Típus=' + nev + ', Állapot=' + allapot, { komp: true, dir: 'h', h: 48, pad: [0, 28], align: 'CENTER', cross: 'CENTER', fill: hatter, stroke: keret, sw: 1.5, r: 8 });
    add(c, await T('Gomb', 'button', szin, { nev: 'Felirat' }));
    return c;
  };
  const komps = [];
  for (const [nev, hatter, keret, szin] of tipusok) { GOMB[nev] = await keszit(nev, 'Alap', hatter, keret, szin); komps.push(GOMB[nev]); }
  for (const [nev, , keret, szin, hover] of tipusok) {
    if (!hover) continue;
    GOMB_HOVER[nev] = await keszit(nev, 'Hover', hover, keret, szin);
    komps.push(GOMB_HOVER[nev]);
  }
  const set = variansok(komps, szulo, 'Gomb', 'h', '#64748B', 760);
  P.gomb = szovegProp(set, 'Felirat', 'Gomb', 'Felirat');
  // Interakció: egér fölötte → Hover állapot (elengedéskor magától visszavált)
  for (const nev of Object.keys(GOMB_HOVER)) await reakcio(GOMB[nev], 'ON_HOVER', valt(GOMB_HOVER[nev]));
}
function gomb(tipus, felirat, w, h) {
  const i = GOMB[tipus].createInstance();
  i.setProperties({ [P.gomb]: felirat });
  i.name = 'Gomb – ' + felirat;
  if (w) i.resize(w, h || 48);
  return i;
}

async function chipKomp(szulo) {
  const allapotok = [
    ['Alap', 'white', 'line', 'text'],
    ['Kiválasztott', 'navy', null, 'white'],
    ['Nem elérhető', 'bg', 'line', 'muted'],
  ];
  const komps = [];
  for (const [nev, hatter, keret, szin] of allapotok) {
    const c = await F('Állapot=' + nev, { komp: true, dir: 'h', w: 56, h: 40, align: 'CENTER', cross: 'CENTER', fill: hatter, stroke: keret, r: 6 });
    const t = await T('M', 'label', szin, { nev: 'Szöveg' });
    if (nev === 'Nem elérhető') t.textDecoration = 'STRIKETHROUGH';
    add(c, t);
    komps.push(c); CHIP[nev] = c;
  }
  const set = variansok(komps, szulo, 'Választó gomb (méret)', 'h');
  P.chip = szovegProp(set, 'Szöveg', 'M', 'Szöveg');
  await kattintasraValt(CHIP['Alap'], CHIP['Kiválasztott']);
}
function chip(allapot, szoveg, w, h) {
  const i = CHIP[allapot].createInstance();
  i.setProperties({ [P.chip]: szoveg });
  if (w) i.resize(w, h || 40);
  return i;
}
async function meretSor(p, kivalasztott, nemElerheto, w, h) {
  const s = await F('Méretek', { dir: 'h', gap: 8, cross: 'CENTER' });
  add(p, s);
  for (const m of ['S', 'M', 'L', 'XL', 'XXL']) {
    add(s, chip(m === kivalasztott ? 'Kiválasztott' : m === nemElerheto ? 'Nem elérhető' : 'Alap', m, w, h));
  }
  return s;
}

async function mezoKomp(szulo) {
  const allapotok = [['Alap', 'line', 1], ['Fókusz', 'green', 1.5], ['Hiba', 'red', 1.5]];
  const komps = [];
  for (const [nev, keret, vastag] of allapotok) {
    const c = await F('Állapot=' + nev, { komp: true, dir: 'v', gap: 6, w: 360 });
    add(c, await T('Full name', 'label', 'text', { nev: 'Címke' }), { w: 'FILL' });
    const d = await F('Mező', { dir: 'h', h: 42, pad: [0, 12], cross: 'CENTER', fill: 'white', stroke: keret, sw: vastag, r: 6 });
    add(c, d, { w: 'FILL' });
    add(d, await T('Kovács Csaba', 'body', 'text', { nev: 'Érték' }), { w: 'FILL' });
    if (nev === 'Hiba') add(c, await T('This text contains a word that is not allowed', 'small', 'red', { nev: 'Hibaüzenet' }), { w: 'FILL' });
    komps.push(c); MEZO[nev] = c;
  }
  const set = variansok(komps, szulo, 'Beviteli mező', 'h');
  P.cimke = szovegProp(set, 'Címke', 'Full name', 'Címke');
  P.ertek = szovegProp(set, 'Érték', 'Kovács Csaba', 'Érték');
  P.hiba = szovegProp(set, 'Hibaüzenet', 'This text contains a word that is not allowed', 'Hibaüzenet');
}
function mezo(allapot, cimke, ertek, hiba) {
  const i = MEZO[allapot].createInstance();
  const pr = { [P.cimke]: cimke, [P.ertek]: ertek };
  if (hiba) pr[P.hiba] = hiba;
  i.setProperties(pr);
  return i;
}

async function jeloloKomp(szulo) {
  const komps = [];
  for (const be of [true, false]) {
    const c = await F('Állapot=' + (be ? 'Be' : 'Ki'), { komp: true, dir: 'h', gap: 10, cross: 'CENTER' });
    const d = await F('Doboz', be
      ? { dir: 'h', w: 18, h: 18, r: 4, fill: 'navy', align: 'CENTER', cross: 'CENTER' }
      : { w: 18, h: 18, r: 4, fill: 'white', stroke: 'disabled', sw: 1.5 });
    if (be) add(d, ikon('Pipa', '#FFFFFF', 14));
    add(c, d);
    add(c, await T('Premier League', 'body', 'text', { nev: 'Szöveg' }));
    komps.push(c); JELOLO[be ? 'Be' : 'Ki'] = c;
  }
  const set = variansok(komps, szulo, 'Jelölőnégyzet', 'v');
  P.jelolo = szovegProp(set, 'Szöveg', 'Premier League', 'Szöveg');
  await kattintasraValt(JELOLO['Ki'], JELOLO['Be']);
}
function jelolo(be, szoveg) {
  const i = JELOLO[be ? 'Be' : 'Ki'].createInstance();
  i.setProperties({ [P.jelolo]: szoveg });
  return i;
}

async function kapcsoloKomp(szulo) {
  const komps = [];
  for (const be of [true, false]) {
    const c = await F('Állapot=' + (be ? 'Be' : 'Ki'), { komp: true, w: 40, h: 24, r: 12, fill: be ? 'green' : 'line' });
    add(c, await E('Gomb', 18, 18, 'white'), { x: be ? 19 : 3, y: 3 });
    komps.push(c); KAPCSOLO[be ? 'Be' : 'Ki'] = c;
  }
  variansok(komps, szulo, 'Kapcsoló', 'h');
  await kattintasraValt(KAPCSOLO['Ki'], KAPCSOLO['Be']);
}

async function kedvencKomp(szulo) {
  const komps = [];
  for (const be of [false, true]) {
    const c = await F('Állapot=' + (be ? 'Be' : 'Ki'), { komp: true, dir: 'h', w: 28, h: 28, align: 'CENTER', cross: 'CENTER' });
    const i = ikon('Szív', be ? HEX.red : HEX.navy, 22);
    if (be) for (const v of vektorok(i)) v.fills = [solid(HEX.red)];
    add(c, i);
    komps.push(c); KEDVENC[be ? 'Be' : 'Ki'] = c;
  }
  variansok(komps, szulo, 'Kedvenc', 'h');
  await kattintasraValt(KEDVENC['Ki'], KEDVENC['Be']);
}
function kedvenc() { return KEDVENC['Ki'].createInstance(); }

async function radioKomp(szulo) {
  const komps = [];
  for (const kiv of [true, false]) {
    const c = await F('Állapot=' + (kiv ? 'Kiválasztott' : 'Alap'), { komp: true, dir: 'h', gap: 12, w: 400, h: 46, pad: [0, 16], cross: 'CENTER', fill: kiv ? 'white' : 'bg', stroke: kiv ? 'green' : 'line', sw: kiv ? 1.5 : 1, r: 8 });
    const radio = await F('Rádiógomb', { dir: 'h', w: 18, h: 18, r: 9, align: 'CENTER', cross: 'CENTER', stroke: 'text', sw: 1.5 });
    if (kiv) add(radio, await E('Pont', 9, 9, 'text'));
    add(c, radio);
    add(c, await T('Cash on delivery', 'body', 'text', { nev: 'Szöveg' }));
    komps.push(c); RADIO[kiv ? 'Kiválasztott' : 'Alap'] = c;
  }
  const set = variansok(komps, szulo, 'Választási lehetőség (rádió)', 'v');
  P.radio = szovegProp(set, 'Szöveg', 'Cash on delivery', 'Szöveg');
  await reakcio(RADIO['Alap'], 'ON_CLICK', valt(RADIO['Kiválasztott']));
}
function radio(kiv, szoveg) {
  const i = RADIO[kiv ? 'Kiválasztott' : 'Alap'].createInstance();
  i.setProperties({ [P.radio]: szoveg });
  i.name = 'Fizetési mód – ' + szoveg;
  return i;
}

async function statuszKomp(szulo) {
  const komps = [];
  for (const [nev, hatter] of [['Processing', 'yellowBg'], ['Shipped', 'blueBg'], ['Delivered', 'greenBg'], ['Cancelled', 'redBg']]) {
    const c = await F('Állapot=' + nev, { komp: true, dir: 'h', pad: [5, 10], r: 12, fill: hatter });
    add(c, await T(nev, 'tiny', 'text'));
    komps.push(c); STATUSZ[nev] = c;
  }
  variansok(komps, szulo, 'Rendelés állapot', 'h');
}

async function kartyaKomp(szulo) {
  const c = await F('Termékkártya', { komp: true, dir: 'v', w: 262, pad: 9, fill: 'white', stroke: 'line', r: 8 });
  const kep = await F('Kép', { w: 244, h: 180, fill: 'imgBg', r: 6, clip: true });
  add(c, kep, { w: 'FILL' });
  const m = mez({ szin: '#1F8A3E', mas: '#FFFFFF' }, 1.1);
  kozepre(kep, m, 4);
  m.constraints = { horizontal: 'CENTER', vertical: 'CENTER' };
  add(kep, kedvenc(), { x: 244 - 36, y: 6, c: { horizontal: 'MAX', vertical: 'MIN' } });
  const sz = await F('Szöveg', { dir: 'v', gap: 2, pad: [12, 4, 6, 4] });
  add(c, sz, { w: 'FILL' });
  const nev = add(sz, await T('Ferencváros Home Shirt', 'h3', 'text', { nev: 'Név' }), { w: 'FILL' });
  const csapat = add(sz, await T('FTC, 2025/26', 'small', 'muted', { nev: 'Csapat' }), { w: 'FILL' });
  add(sz, await koz(1, 22));
  const ar = add(sz, await T('24 990 Ft', 'price', 'navy', { nev: 'Ár' }));
  KARTYA_P.nev = c.addComponentProperty('Név', 'TEXT', 'Ferencváros Home Shirt');
  KARTYA_P.csapat = c.addComponentProperty('Csapat', 'TEXT', 'FTC, 2025/26');
  KARTYA_P.ar = c.addComponentProperty('Ár', 'TEXT', '24 990 Ft');
  nev.componentPropertyReferences = { characters: KARTYA_P.nev };
  csapat.componentPropertyReferences = { characters: KARTYA_P.csapat };
  ar.componentPropertyReferences = { characters: KARTYA_P.ar };
  c.description = 'A mez színét a „Kép › Mez › Mez test” réteg kitöltésével lehet átírni.';
  add(szulo, c);
  KARTYA = c;
}
function kartya(adat, w) {
  const i = KARTYA.createInstance();
  i.setProperties({ [KARTYA_P.nev]: adat.nev, [KARTYA_P.csapat]: adat.csapat, [KARTYA_P.ar]: adat.ar });
  i.name = 'Kártya – ' + adat.nev;
  const m = i.findOne(x => x.name === 'Mez');
  if (m) mezSzin(m, adat.szin, adat.mas);
  if (w) i.resize(w, i.height);
  return i;
}

async function kosarIkon(szin) {
  const k = await F('Kosár', { w: 28, h: 28 });
  add(k, ikon('Kosár', szin), { x: 2, y: 2 });
  const sz = await F('Kosár szám', { dir: 'h', w: 16, h: 16, r: 8, fill: 'green', align: 'CENTER', cross: 'CENTER' });
  add(sz, await T('2', 'tiny', 'white'));
  add(k, sz, { x: 18, y: -4 });
  return k;
}

async function fejlecKomp(szulo) {
  const komps = [];
  for (const akt of ['Home', 'Shirts', 'Teams', '3D Try On', 'Nincs']) {
    const c = await F('Aktív=' + akt, { komp: true, dir: 'h', w: 1280, h: 64, pad: [0, 32], cross: 'CENTER', fill: 'navy' });
    add(c, LOGO.createInstance());
    add(c, await koz(95));
    const menu = await F('Menü', { dir: 'h', gap: 35, h: 64 });
    add(c, menu);
    for (const pont of ['Home', 'Shirts', 'Teams', '3D Try On']) {
      const aktiv = pont === akt;
      const mp = await F('Menüpont – ' + pont, { dir: 'v', h: 64, align: 'CENTER', cross: 'CENTER' });
      add(menu, mp);
      const t = add(mp, await T(pont, aktiv ? 'navActive' : 'nav', aktiv ? 'white' : 'navLink'));
      if (aktiv) {
        const u = await R('Aktív jelölő', Math.round(t.width), 3, 'green');
        add(mp, u, { abs: true, x: 0, y: 50, c: { horizontal: 'STRETCH', vertical: 'MAX' } });
      }
    }
    await terkoz(c);
    const k = await F('Kereső', { dir: 'h', gap: 8, w: 240, h: 32, pad: [0, 12], cross: 'CENTER', fill: 'white', r: 16 });
    add(k, ikon('Kereső', HEX.muted, 18));
    add(k, await T('Search teams, shirts', 'small', 'muted'));
    add(c, k);
    add(c, await koz(28));
    const ny = await F('Nyelvváltó', { dir: 'h', gap: 6, h: 28, pad: [0, 12], cross: 'CENTER', stroke: 'white', r: 14 });
    add(ny, await T('EN', 'tiny', 'white'));
    add(ny, await R('Elválasztó', 1, 14, 'white'));
    add(ny, await T('HU', 'tiny', 'navLink'));
    add(c, ny);
    add(c, await koz(24));
    add(c, ikon('Szív', '#FFFFFF'));
    add(c, await koz(24));
    add(c, await kosarIkon('#FFFFFF'));
    add(c, await koz(24));
    const prof = add(c, ikon('Felhasználó', '#FFFFFF'));
    prof.name = 'Profil ikon';
    komps.push(c); FEJLEC[akt] = c;
  }
  variansok(komps, szulo, 'Fejléc', 'v');

  const m = await F('Fejléc mobil', { komp: true, dir: 'h', w: 390, h: 56, pad: [0, 16], cross: 'CENTER', fill: 'navy' });
  const hb = add(m, ikon('Menü', '#FFFFFF'));
  hb.name = 'Hamburger';
  await terkoz(m);
  add(m, LOGO.createInstance());
  await terkoz(m);
  add(m, await T('EN', 'tiny', 'white'));
  add(m, await koz(16));
  add(m, await kosarIkon('#FFFFFF'));
  add(szulo, m);
  FEJLEC_MOBIL = m;
}

// ---------- Adatok ----------

const MEZEK = [
  { nev: 'Ferencváros Home Shirt', csapat: 'FTC, 2025/26', ar: '24 990 Ft', szin: '#1F8A3E', mas: '#FFFFFF', rov: 'FTC' },
  { nev: 'Liverpool Home Shirt', csapat: 'Liverpool, 2025/26', ar: '34 990 Ft', szin: '#C8102E', mas: '#FFFFFF', rov: 'LIV' },
  { nev: 'Real Madrid Home Shirt', csapat: 'Real Madrid, 2025/26', ar: '36 990 Ft', szin: '#FFFFFF', mas: '#1B2A5C', rov: 'RMA' },
  { nev: 'Dortmund Home Shirt', csapat: 'Dortmund, 2025/26', ar: '32 990 Ft', szin: '#FDE100', mas: '#111111', rov: 'BVB' },
  { nev: 'Juventus Home Shirt', csapat: 'Juventus, 2025/26', ar: '33 990 Ft', szin: '#111111', mas: '#FFFFFF', rov: 'JUV' },
  { nev: 'Barcelona Away Shirt', csapat: 'Barcelona, 2025/26', ar: '34 990 Ft', szin: '#F2C14E', mas: '#A50044', rov: 'FCB' },
  { nev: 'Man. City Home Shirt', csapat: 'Man. City, 2025/26', ar: '34 990 Ft', szin: '#6CABDD', mas: '#FFFFFF', rov: 'MCI' },
  { nev: 'Retro Hungary Shirt', csapat: 'Hungary, 1954', ar: '19 990 Ft', szin: '#CE2939', mas: '#FFFFFF', rov: 'HUN' },
];
const LIV = MEZEK[1], FTC = MEZEK[0];

// ---------- Képernyő elemek ----------

// Próbababa mezzel, opcionális névvel és számmal. Alapméret: 240 × 560.
async function baba(adat, skala, felirat) {
  const f = await F('Próbababa', { w: 240, h: 560 });
  add(f, await R('Kar bal', 36, 250, 'mannequin', 12), { x: 2, y: 110 });
  add(f, await R('Kar jobb', 36, 250, 'mannequin', 12), { x: 202, y: 110 });
  add(f, await R('Láb bal', 52, 250, 'mannequin', 8), { x: 66, y: 300 });
  add(f, await R('Láb jobb', 52, 250, 'mannequin', 8), { x: 122, y: 300 });
  add(f, await R('Nadrág', 150, 100, 'mannequin2', 10), { x: 45, y: 250 });
  add(f, await R('Nyak', 28, 24, 'mannequin'), { x: 106, y: 66 });
  add(f, await E('Fej', 68, 80, 'mannequin'), { x: 86, y: 0 });
  add(f, mez(adat, 2), { x: 0, y: 80 });
  if (felirat) {
    const n = nyersT(felirat.nev, 'Bold', 20, '#FFFFFF');
    add(f, n, { x: Math.round(120 - n.width / 2), y: 116 });
    const sz = nyersT(felirat.szam, 'ExtraBold', 72, '#FFFFFF');
    add(f, sz, { x: Math.round(120 - sz.width / 2), y: 140 });
  }
  if (skala && skala !== 1) f.rescale(skala);
  return f;
}

async function csillagok(p, db) {
  const s = await F('Értékelés', { dir: 'h', gap: 2, cross: 'CENTER' });
  for (let i = 0; i < 5; i++) add(s, ikon('Csillag', i < db ? null : HEX.line, 18));
  add(p, s);
  return s;
}

async function lepteto(p, ertek, w) {
  const s = await F('Mennyiség', { dir: 'h', w: w || 120, h: 44, pad: [0, 16], align: 'SPACE_BETWEEN', cross: 'CENTER', fill: 'white', stroke: 'line', r: 6 });
  add(s, await T('–', 'h2'));
  add(s, await T(String(ertek), 'h3'));
  add(s, await T('+', 'h2'));
  add(p, s);
  return s;
}

async function kepDoboz(nev, adat, w, h, skala, keret) {
  const k = await F(nev, { w, h, fill: 'imgBg', r: 6, stroke: keret, sw: 2 });
  kozepre(k, mez(adat, skala), 2);
  return k;
}

async function osszegSor(p, bal, jobb, vastag) {
  const s = await sor(p, { align: 'SPACE_BETWEEN', cross: 'CENTER' });
  add(s, await T(bal, vastag ? 'h2' : 'small', vastag ? 'text' : 'muted'));
  add(s, await T(jobb, vastag ? 'h2' : 'small', 'text'));
  return s;
}

async function oldal(nev, aktiv, h) {
  const f = await F(nev, { dir: 'v', w: 1280, h, fill: 'bg', clip: true });
  add(f, FEJLEC[aktiv].createInstance(), { w: 'FILL' });
  return f;
}
async function tartalom(p, o) {
  return add(p, await F('Tartalom', Object.assign({ dir: 'v', gap: 16, pad: [24, 32, 32, 32] }, o)), { w: 'FILL' });
}

// ---------- Design rendszer oldal ----------

async function szekcio(szulo, cim, leiras) {
  const s = await F(cim, { dir: 'v', gap: 16 });
  add(szulo, s, { w: 'FILL' });
  add(s, await T(cim, 'h2'));
  if (leiras) add(s, await T(leiras, 'small', 'muted'));
  return s;
}

async function designRendszer(lap) {
  const g = await F('Matchwear – Design rendszer', { dir: 'v', w: 1440, gap: 56, pad: 64, fill: 'white' });
  lap.appendChild(g);
  add(g, await T('Matchwear – Design rendszer', 'hero', 'navy'));
  add(g, await T('Színek, tipográfia és komponensek a Design terv alapján (betűtípus: ' + CSALAD + ').', 'body', 'muted'));

  const sz = await szekcio(g, 'Színpaletta', 'Fő színek (Design terv) és kiegészítő színek. Mind színstílusként elmentve.');
  const racs = await sor(sz, { gap: 24, wrap: true });
  for (const [k, nev, hex, leiras] of SZINEK) {
    const fo = nev.indexOf('Matchwear/') === 0;
    const m = await F(nev, { dir: 'v', gap: 6, w: fo ? 300 : 200 });
    const minta = await R('Minta', fo ? 300 : 200, fo ? 88 : 56, k, 8);
    minta.strokes = [solid(HEX.line)];
    add(m, minta);
    add(m, await T(nev.split('/')[1], 'h3'));
    add(m, await T(hex + ' · ' + leiras, 'small', 'muted', { w: fo ? 300 : 200 }));
    add(racs, m);
  }

  const ti = await szekcio(g, 'Tipográfia', 'Szövegstílusok – ' + CSALAD);
  for (const [k, nev, w, meret] of SZOVEG) {
    const s = await sor(ti, { gap: 32, cross: 'CENTER' });
    add(s, await T(nev.split('/')[1] + ' · ' + w + ' ' + meret, 'small', 'muted', { w: 260 }));
    const minta = await F('Minta', k === 'logo' || k === 'navActive' || k === 'nav' ? { dir: 'h', pad: [8, 12], fill: 'navy', r: 4 } : { dir: 'h' });
    add(minta, await T(k === 'logo' ? 'MATCHWEAR' : 'Próbáld fel, mielőtt megveszed', k, k === 'logo' || k === 'nav' || k === 'navActive' ? 'white' : 'text'));
    add(s, minta);
  }

  await ikonKomp(await szekcio(g, 'Ikonok'));
  const mz = await szekcio(g, 'Mez és logó', 'A Mez komponens színe példányonként átírható (Mez test, Mandzsetta, Gallér rétegek).');
  const mzSor = await sor(mz, { gap: 32, cross: 'CENTER' });
  await mezKomp(mzSor);
  await logoKomp(mzSor);

  await gombKomp(await szekcio(g, 'Gombok', 'Variáns: Típus. Szöveg tulajdonság: Felirat.'));
  await chipKomp(await szekcio(g, 'Méretválasztó', 'Variáns: Állapot (Alap, Kiválasztott, Nem elérhető).'));
  await mezoKomp(await szekcio(g, 'Űrlap mezők', 'Variáns: Állapot. Szöveg tulajdonságok: Címke, Érték, Hibaüzenet.'));
  const ve = await szekcio(g, 'Jelölők és állapotok');
  const veSor = await sor(ve, { gap: 32, cross: 'MIN' });
  await jeloloKomp(veSor);
  await kapcsoloKomp(veSor);
  await kedvencKomp(veSor);
  await statuszKomp(veSor);
  await radioKomp(veSor);
  await kartyaKomp(await szekcio(g, 'Termékkártya', 'Szöveg tulajdonságok: Név, Csapat, Ár.'));
  await fejlecKomp(await szekcio(g, 'Fejléc', 'Variáns: Aktív menüpont. Alatta a mobil fejléc.'));
}

// ---------- Desktop képernyők ----------

async function fooldal() {
  const f = await F('01 Főoldal', { dir: 'v', w: 1280, fill: 'bg', clip: true });
  add(f, FEJLEC['Home'].createInstance(), { w: 'FILL' });

  const hero = await F('Hero', { dir: 'h', h: 336, pad: [0, 80], gap: 40, cross: 'CENTER', fill: 'navy' });
  add(f, hero, { w: 'FILL' });
  const bal = await F('Hero szöveg', { dir: 'v', gap: 16 });
  add(hero, bal, { w: 'FILL' });
  const cim = await F('Cím', { dir: 'v' });
  add(cim, await T('Try it on before', 'hero', 'white'));
  add(cim, await T('you buy it!', 'hero', 'green'));
  add(bal, cim);
  add(bal, await T('Pick a shirt, add your name and see it in 3D.', 'body', 'navLink'));
  add(bal, await koz(1, 8));
  const gombok = await F('Gombok', { dir: 'h', gap: 16 });
  add(gombok, gomb('Zöld', 'Try it on in 3D', 220));
  add(gombok, gomb('Világos keretes', 'All shirts', 160));
  add(bal, gombok);
  const kep = await F('Hero kép', { w: 300, h: 300 });
  add(kep, await E('Kör', 300, 300, 'navy2'));
  kozepre(kep, await baba(LIV, 0.52), 4);
  add(hero, kep);

  const t = await tartalom(f, { gap: 24, pad: [40, 80, 56, 80] });
  add(t, await T('Popular teams', 'h2'));
  const cs = await sor(t, { align: 'SPACE_BETWEEN', nev: 'Csapatok' });
  for (const m of MEZEK) {
    const k = await F(m.rov, { dir: 'h', w: 64, h: 64, r: 32, fill: 'white', stroke: 'line', align: 'CENTER', cross: 'CENTER' });
    add(k, await T(m.rov, 'label', 'muted'));
    add(cs, k);
  }
  add(t, await koz(1, 8));
  const cs2 = await sor(t, { align: 'SPACE_BETWEEN', cross: 'CENTER', nev: 'Cím sor' });
  add(cs2, await T('New shirts', 'h2'));
  add(cs2, await T('View all', 'label', 'green'));
  const k = await sor(t, { gap: 24, nev: 'Kártyák' });
  for (const m of MEZEK.slice(0, 4)) add(k, kartya(m), { w: 'FILL' });
  return f;
}

async function urlapKartya(mod, mobil) {
  const c = await F('Űrlap kártya', { dir: 'v', w: 440, fill: 'white', stroke: 'line', r: 12, clip: true });
  const fulek = await sor(c, { nev: 'Fülek' });
  for (const [nev, akt] of [['Log in', mod === 'login'], ['Sign up', mod === 'signup']]) {
    const ful = await F('Fül – ' + nev, { dir: 'v', h: 56, align: 'CENTER', cross: 'CENTER' });
    add(fulek, ful, { w: 'FILL' });
    add(ful, await T(nev, akt ? 'h3' : 'body', akt ? 'text' : 'muted'));
    if (akt) add(ful, await R('Aktív jelölő', 100, 3, 'green'), { abs: true, x: 0, y: 53, c: { horizontal: 'STRETCH', vertical: 'MAX' } });
  }
  for (const ful of fulek.children) {
    const u = ful.findOne(x => x.name === 'Aktív jelölő');
    if (u) u.resize(ful.width, 3);
  }
  await elvalaszto(c);
  const u = await F('Űrlap', { dir: 'v', gap: 16, pad: mobil ? [24, 20, 24, 20] : [28, 32, 32, 32] });
  add(c, u, { w: 'FILL' });
  if (mod === 'login') {
    add(u, mezo('Alap', 'Email or username', 'kovacscsaba'), { w: 'FILL' });
    add(u, mezo('Fókusz', 'Password', '••••••••••'), { w: 'FILL' });
    const s = await sor(u, { align: 'SPACE_BETWEEN', cross: 'CENTER' });
    add(s, jelolo(true, 'Remember me'));
    add(s, await T('Forgot password?', 'label', 'green'));
    add(u, await koz(1, 4));
    add(u, gomb('Elsődleges', 'Log in'), { w: 'FILL' });
    add(u, await T("Don't have an account? Sign up!", 'small', 'muted', { align: 'CENTER' }), { w: 'FILL' });
  } else {
    add(u, mezo('Alap', 'Username', 'kovacscsaba'), { w: 'FILL' });
    add(u, mezo('Hiba', 'Email', 'kovacs.csaba@', 'Invalid email address'), { w: 'FILL' });
    add(u, mezo('Alap', 'Password', '••••••••••'), { w: 'FILL' });
    add(u, mezo('Alap', 'Confirm password', '••••••••••'), { w: 'FILL' });
    add(u, await koz(1, 4));
    add(u, gomb('Elsődleges', 'Sign up'), { w: 'FILL' });
    add(u, await T('Already have an account? Log in!', 'small', 'muted', { align: 'CENTER' }), { w: 'FILL' });
  }
  return c;
}

async function belepes(mod, nev) {
  const f = await oldal(nev, 'Nincs', 800);
  const t = await tartalom(f, { cross: 'CENTER', pad: [56, 0, 56, 0] });
  add(t, await urlapKartya(mod));
  return f;
}

async function termeklista() {
  const f = await F('04 Terméklista', { dir: 'v', w: 1280, fill: 'bg', clip: true });
  add(f, FEJLEC['Shirts'].createInstance(), { w: 'FILL' });
  const t = await tartalom(f);
  add(t, await T('Home  /  Shirts', 'small', 'muted'));
  add(t, await T('Shirts', 'h1'));
  const e = await sor(t, { gap: 28, nev: 'Elrendezés' });

  const sz = await F('Szűrők', { dir: 'v', w: 230, gap: 8, pad: 16, fill: 'white', stroke: 'line', r: 8 });
  add(e, sz);
  const csoport = async (cim, elemek, bejelolt) => {
    add(sz, await T(cim, 'label'));
    for (const el of elemek) add(sz, jelolo(el === bejelolt, el));
    add(sz, await koz(1, 6));
  };
  await csoport('League', ['NB I', 'Premier League', 'La Liga', 'Serie A', 'Bundesliga'], 'Premier League');
  await csoport('Type', ['Home', 'Away', 'Retro', 'Goalkeeper'], 'Home');
  add(sz, await T('Price', 'label'));
  const cs = await F('Ár csúszka', { w: 198, h: 44 });
  add(cs, await R('Sáv', 190, 4, 'line', 2), { x: 4, y: 8 });
  add(cs, await R('Kijelölt sáv', 110, 4, 'navy', 2), { x: 30, y: 8 });
  for (const x of [22, 132]) {
    const g = await E('Fogantyú', 16, 16, 'white');
    await strokeS(g, 'navy', 2);
    add(cs, g, { x, y: 2 });
  }
  add(cs, await T('15 000 Ft', 'small', 'muted'), { x: 0, y: 26 });
  const max = await T('40 000 Ft', 'small', 'muted');
  add(cs, max, { x: 198 - Math.round(max.width), y: 26 });
  add(sz, cs);
  add(sz, await koz(1, 6));
  add(sz, await T('Size', 'label'));
  const m = await F('Méretek', { dir: 'h', gap: 6, wrap: true, w: 198 });
  for (const x of ['S', 'M', 'L', 'XL', 'XXL']) add(m, chip(x === 'M' ? 'Kiválasztott' : 'Alap', x, 60, 36));
  add(sz, m);

  const fo = await F('Találatok', { dir: 'v', gap: 16 });
  add(e, fo, { w: 'FILL' });
  const fs = await sor(fo, { align: 'SPACE_BETWEEN', cross: 'CENTER' });
  add(fs, await T('24 results', 'body', 'muted'));
  const r = await F('Rendezés', { dir: 'h', gap: 24, h: 36, pad: [0, 12], cross: 'CENTER', fill: 'white', stroke: 'line', r: 6 });
  add(r, await T('Sort: newest', 'small'));
  add(r, ikon('Lefelé', HEX.muted, 18));
  add(fs, r);
  const racs = await sor(fo, { gap: 20, wrap: true, nev: 'Kártyák' });
  for (const adat of MEZEK) add(racs, kartya(adat, 224));
  return f;
}

async function termekoldal() {
  const f = await oldal('05 Termékoldal', 'Shirts', 800);
  const t = await tartalom(f);
  add(t, await T('Home  /  Shirts  /  Liverpool Home Shirt', 'small', 'muted'));
  const e = await sor(t, { gap: 48 });

  const gal = await F('Galéria', { dir: 'v', gap: 12, w: 540 });
  add(e, gal);
  add(gal, await kepDoboz('Nagy kép', LIV, 540, 470, 3));
  const kis = await F('Kis képek', { dir: 'h', gap: 12 });
  for (let i = 0; i < 4; i++) add(kis, await kepDoboz('Kis kép ' + (i + 1), LIV, 126, 96, 0.6, i === 0 ? 'navy' : null));
  add(gal, kis);

  const a = await F('Termék adatok', { dir: 'v', gap: 12 });
  add(e, a, { w: 'FILL' });
  add(a, await T('Liverpool, Premier League', 'body', 'muted'));
  add(a, await T('Liverpool Home Shirt 2025/26', 'h1'));
  const ert = await F('Értékelés sor', { dir: 'h', gap: 10, cross: 'CENTER' });
  await csillagok(ert, 4);
  add(ert, await T('4.6 (38 reviews)', 'small', 'muted'));
  add(a, ert);
  add(a, await T('34 990 Ft', 'priceL', 'navy'));
  add(a, await koz(1, 4));
  add(a, await T('Size', 'label'));
  const ms = await meretSor(a, 'M', 'XL');
  add(ms, await T('Size guide', 'label', 'green'));
  add(a, await T('Quantity', 'label'));
  const v = await F('Vásárlás', { dir: 'h', gap: 12, cross: 'CENTER' });
  await lepteto(v, 1, 130);
  add(v, gomb('Elsődleges', 'Add to cart', 260, 44));
  const sziv = await F('Kedvenc gomb', { dir: 'h', w: 44, h: 44, align: 'CENTER', cross: 'CENTER', fill: 'white', stroke: 'line', r: 6 });
  add(sziv, kedvenc());
  add(v, sziv);
  add(a, v);
  add(a, gomb('Zöld', 'View and customize in 3D', 470, 52));
  add(a, await T('Name and number printing +4 990 Ft', 'small', 'muted'));
  add(a, await koz(1, 12));
  const fulek = await F('Fülek', { dir: 'h', gap: 28 });
  for (const [nev, akt] of [['Description', true], ['Size guide', false], ['Reviews (38)', false]]) {
    const ful = await F('Fül – ' + nev, { dir: 'v', gap: 8 });
    add(ful, await T(nev, akt ? 'h3' : 'body', akt ? 'text' : 'muted'));
    add(ful, await R('Jelölő', 10, 3, akt ? 'green' : null), { w: 'FILL' });
    add(fulek, ful);
  }
  add(a, fulek);
  await elvalaszto(a);
  add(a, await T('Liverpool home shirt for the 2025/2026 season, made of breathable fabric. Material: 100% recycled polyester. Wash at 30 degrees.', 'body'), { w: 'FILL' });
  return f;
}

async function szerkeszto() {
  const f = await oldal('06 3D szerkesztő', '3D Try On', 800);
  const sz = await F('Szerkesztő', { dir: 'h' });
  add(f, sz, { w: 'FILL', h: 'FILL' });

  const sp = await F('3D színpad', { w: 880, h: 736, fill: 'stage', clip: true });
  add(sz, sp, { w: 'FILL', h: 'FILL' });
  add(sp, await T('Liverpool Home Shirt 2025/26', 'h3'), { x: 24, y: 28 });
  add(sp, await T('Drag to rotate. Scroll to zoom.', 'small', 'muted'), { x: 24, y: 50 });
  add(sp, await E('Árnyék', 340, 40, 'mannequin'), { x: 270, y: 600, c: { horizontal: 'CENTER', vertical: 'CENTER' } });
  const b = await baba(LIV, 0.95, { nev: 'KOVÁCS', szam: '10' });
  add(sp, b, { x: Math.round((880 - b.width) / 2), y: 84, c: { horizontal: 'CENTER', vertical: 'CENTER' } });
  const nz = await F('Nézetek', { dir: 'h', gap: 12 });
  for (const [n, a] of [['Front', false], ['Back', true], ['Side', false], ['Reset', false]]) add(nz, chip(a ? 'Kiválasztott' : 'Alap', n, 96, 36));
  add(sp, nz, { y: 672 });
  nz.x = Math.round((880 - nz.width) / 2);
  nz.constraints = { horizontal: 'CENTER', vertical: 'MAX' };

  const p = await F('Testreszabás panel', { dir: 'v', w: 400, gap: 12, pad: 28, fill: 'white' });
  add(sz, p, { h: 'FILL' });
  p.strokes = [solid(HEX.line)];
  p.strokeTopWeight = 0; p.strokeRightWeight = 0; p.strokeBottomWeight = 0; p.strokeLeftWeight = 1;
  add(p, await T('Customize shirt', 'h2'));
  add(p, await T('Shirt', 'label'));
  const mv = await F('Mezválasztó', { dir: 'h', gap: 12 });
  for (let i = 0; i < 4; i++) {
    const adat = [LIV, FTC, MEZEK[3], MEZEK[6]][i];
    add(mv, await kepDoboz(adat.rov, adat, 72, 60, 0.45, i === 0 ? 'green' : null));
  }
  add(p, mv);
  add(p, await T('Size', 'label'));
  await meretSor(p, 'L', 'XL', 59, 36);
  const nevSor = await sor(p, { gap: 12 });
  add(nevSor, mezo('Alap', 'Name (max. 12 letters)', 'KOVÁCS'), { w: 'FILL' });
  const szam = mezo('Alap', 'Number', '10');
  add(nevSor, szam);
  szam.resize(100, szam.height);
  add(p, await T('Print color', 'label'));
  const sz2 = await F('Színek', { dir: 'h', gap: 12, cross: 'CENTER', pad: [3, 3, 3, 3] });
  for (const [hex, kiv] of [['#FFFFFF', true], ['#111111', false], ['#FDE100', false], [HEX.green, false], ['#C8102E', false]]) {
    const k = await E('Szín ' + hex, 30, 30, hex);
    if (kiv) { k.strokes = [solid(HEX.green)]; k.strokeWeight = 3; k.strokeAlign = 'OUTSIDE'; }
    else { k.strokes = [solid(HEX.line)]; k.strokeWeight = 1; }
    add(sz2, k);
  }
  add(p, sz2);
  add(p, await T('Font', 'label'));
  const bt = await sor(p, { gap: 8 });
  for (const [n, a] of [['Classic', true], ['Modern', false], ['Retro', false]]) add(bt, chip(a ? 'Kiválasztott' : 'Alap', n, 100, 36), { w: 'FILL' });
  add(p, await koz(1, 4));
  await elvalaszto(p);
  await osszegSor(p, 'Shirt', '34 990 Ft');
  await osszegSor(p, 'Printing', '4 990 Ft');
  await osszegSor(p, 'Total', '39 980 Ft', true);
  await terkoz(p, 'v');
  add(p, gomb('Zöld', 'Add to cart'), { w: 'FILL' });
  return f;
}

async function kosar() {
  const f = await oldal('07 Kosár', 'Nincs', 800);
  const t = await tartalom(f, { gap: 24, pad: 32 });
  add(t, await T('Cart', 'h1'));
  const e = await sor(t, { gap: 24 });
  const lista = await F('Tételek', { dir: 'v', gap: 16 });
  add(e, lista, { w: 'FILL' });
  for (const [adat, meret, nyomat, db, ar] of [[LIV, 'M', 'KOVÁCS 10', 1, '39 980 Ft'], [FTC, 'L', 'no printing', 2, '49 980 Ft']]) {
    const s = await sor(lista, { gap: 20, pad: 12, cross: 'CENTER', fill: 'white', stroke: 'line', r: 8, nev: 'Tétel – ' + adat.nev });
    add(s, await kepDoboz('Kép', adat, 104, 104, 0.7));
    const info = await F('Adatok', { dir: 'v', gap: 4 });
    add(s, info, { w: 'FILL' });
    add(info, await T(adat.nev, 'h3'));
    add(info, await T('Size: ' + meret, 'small', 'muted'));
    add(info, await T('Printing: ' + nyomat, 'small', 'muted'));
    add(info, await T('Delete', 'label', 'red'));
    await lepteto(s, db, 110);
    const arD = await F('Ár', { dir: 'h', w: 140, align: 'CENTER' });
    add(arD, await T(ar, 'price'));
    add(s, arD);
  }
  add(lista, await koz(1, 16));
  add(lista, await T('Back to shirts', 'label', 'green'));

  const o = await F('Összesítő', { dir: 'v', w: 388, gap: 14, pad: 24, fill: 'white', stroke: 'line', r: 8 });
  add(e, o);
  add(o, await T('Summary', 'h2'));
  await osszegSor(o, 'Items (3)', '89 960 Ft');
  await osszegSor(o, 'Shipping', '1 990 Ft');
  await elvalaszto(o);
  await osszegSor(o, 'Total', '91 950 Ft', true);
  add(o, await koz(1, 8));
  add(o, gomb('Zöld', 'Go to checkout'), { w: 'FILL' });
  return f;
}

async function penztar() {
  const f = await oldal('08 Pénztár', 'Nincs', 800);
  const t = await tartalom(f, { gap: 24, pad: 32 });
  add(t, await T('Checkout', 'h1'));
  const lepesek = await F('Lépések', { dir: 'h', gap: 12, cross: 'CENTER' });
  const lepesNevek = ['Shipping details', 'Payment', 'Summary'];
  for (let i = 0; i < 3; i++) {
    const akt = i === 0;
    const l = await F('Lépés ' + (i + 1), { dir: 'h', gap: 10, cross: 'CENTER' });
    const kor = await F('Szám', { dir: 'h', w: 28, h: 28, r: 14, align: 'CENTER', cross: 'CENTER', fill: akt ? 'green' : 'line' });
    add(kor, await T(String(i + 1), 'tiny', akt ? 'white' : 'muted'));
    add(l, kor);
    add(l, await T(lepesNevek[i], akt ? 'label' : 'small', akt ? 'text' : 'muted'));
    add(lepesek, l);
    if (i < 2) add(lepesek, await R('Vonal', 100, 2, 'line'));
  }
  add(t, lepesek);

  const e = await sor(t, { gap: 24 });
  const u = await F('Szállítási adatok', { dir: 'v', gap: 16 });
  add(e, u, { w: 'FILL' });
  const s1 = await sor(u, { gap: 24 });
  add(s1, mezo('Alap', 'Full name', 'Kovács Csaba'), { w: 'FILL' });
  add(s1, mezo('Alap', 'Phone', '+36 30 123 4567'), { w: 'FILL' });
  const s2 = await sor(u, { gap: 16 });
  const irsz = add(s2, mezo('Alap', 'Postcode', '6720'));
  irsz.resize(150, irsz.height);
  add(s2, mezo('Alap', 'City', 'Szeged'), { w: 'FILL' });
  add(s2, mezo('Fókusz', 'Street address', 'Kossuth Lajos utca 12.'), { w: 'FILL' });
  add(u, await koz(1, 4));
  add(u, await T('Payment method', 'label'));
  add(u, radio(true, 'Cash on delivery'), { w: 'FILL' });
  add(u, radio(false, 'Card'), { w: 'FILL' });
  add(u, await koz(1, 8));
  const gs = await sor(u, { align: 'MAX' });
  add(gs, gomb('Elsődleges', 'Next', 200));

  const o = await F('Rendelésed', { dir: 'v', w: 388, gap: 16, pad: 24, fill: 'white', stroke: 'line', r: 8 });
  add(e, o);
  add(o, await T('Your order', 'h2'));
  for (const [adat, leiras] of [[LIV, '1 pc, M, KOVÁCS 10'], [FTC, '2 pcs, L']]) {
    const s = await sor(o, { gap: 12, cross: 'CENTER' });
    add(s, await kepDoboz('Kép', adat, 60, 60, 0.42));
    const tx = await F('Adatok', { dir: 'v', gap: 2 });
    add(tx, await T(adat.nev, 'h3'));
    add(tx, await T(leiras, 'small', 'muted'));
    add(s, tx);
  }
  await elvalaszto(o);
  await osszegSor(o, 'Total', '91 950 Ft', true);
  return f;
}

async function tablaSor(p, cellak, fejlec, pad) {
  const s = await sor(p, { pad: pad || (fejlec ? [14, 20] : [16, 20]), cross: 'CENTER', fill: fejlec ? 'tableHead' : null, r: fejlec ? 8 : 0, nev: fejlec ? 'Fejléc sor' : 'Sor' });
  if (!fejlec) alsoVonal(s);
  for (const [tartalomNode, w] of cellak) {
    const c = await F('Cella', { dir: 'h', w: w || 100, cross: 'CENTER', gap: 24 });
    add(s, c, w ? {} : { w: 'FILL' });
    const elemek = Array.isArray(tartalomNode) ? tartalomNode : [tartalomNode];
    for (const n of elemek) add(c, n);
  }
  return s;
}

async function profil() {
  const f = await oldal('09 Profil – Rendeléseim', 'Nincs', 800);
  const t = await tartalom(f, { dir: 'h', gap: 32, pad: 32 });
  const m = await F('Profil menü', { dir: 'v', w: 240, gap: 4, pad: 12, fill: 'white', stroke: 'line', r: 8 });
  add(t, m);
  const fel = await sor(m, { gap: 12, pad: 12, cross: 'CENTER' });
  add(fel, await E('Profilkép', 48, 48, 'line'));
  const nv = await F('Név', { dir: 'v', gap: 2 });
  add(nv, await T('Kovács Csaba', 'h3'));
  add(nv, await T('kovacscsaba', 'small', 'muted'));
  add(fel, nv);
  for (const pont of ['My details', 'Addresses', 'My orders', 'Favorites', 'My reviews']) {
    const akt = pont === 'My orders';
    const s = await sor(m, { pad: [10, 16], r: 6, fill: akt ? 'tableHead' : null, nev: 'Menüpont – ' + pont });
    add(s, await T(pont, akt ? 'h3' : 'body'));
  }

  const fo = await F('Rendeléseim', { dir: 'v', gap: 16 });
  add(t, fo, { w: 'FILL' });
  add(fo, await T('My orders', 'h1'));
  const tabla = await F('Táblázat', { dir: 'v' });
  add(fo, tabla, { w: 'FILL' });
  const W = [190, 150, 180, 150, 140, null];
  const fej = ['Order number', 'Date', 'Items', 'Total', 'Status', ''];
  const fc = [];
  for (let i = 0; i < 6; i++) fc.push([await T(fej[i] || ' ', 'label'), W[i]]);
  await tablaSor(tabla, fc, true);
  for (const [sz, d, db, o, st] of [
    ['MW202610190012', '19/10/2026', '2 shirts', '91 950 Ft', 'Processing'],
    ['MW202610030007', '03/10/2026', '1 shirt', '36 980 Ft', 'Shipped'],
    ['MW202609150031', '15/09/2026', '1 shirt', '26 980 Ft', 'Delivered'],
    ['MW202608220004', '22/08/2026', '3 shirts', '74 970 Ft', 'Cancelled'],
  ]) {
    await tablaSor(tabla, [
      [await T(sz, 'h3'), W[0]], [await T(d, 'body'), W[1]], [await T(db, 'body'), W[2]],
      [await T(o, 'body'), W[3]], [STATUSZ[st].createInstance(), W[4]], [await T('Details', 'label', 'green'), null],
    ]);
  }
  return f;
}

async function admin() {
  const f = await F('10 Admin – Termékek', { dir: 'h', w: 1280, h: 840, fill: 'bg', clip: true });
  const s = await F('Admin oldalsáv', { dir: 'v', w: 230, gap: 4, pad: [24, 12, 24, 12], fill: 'navy' });
  add(f, s, { h: 'FILL' });
  const l = await F('Logó', { dir: 'v', gap: 4, pad: [0, 12] });
  add(l, await T('MATCHWEAR', 'logo', 'white'));
  add(l, await T('admin', 'small', 'navLink'));
  add(s, l);
  add(s, await koz(1, 24));
  for (const pont of ['Dashboard', 'Products', 'Stock', 'Orders', 'Users', 'Teams', 'Banned words']) {
    const akt = pont === 'Products';
    const p = await sor(s, { pad: [10, 16], r: 6, fill: akt ? 'navy2' : null, nev: 'Menüpont – ' + pont });
    add(p, await T(pont, akt ? 'h3' : 'body', akt ? 'white' : 'navLink'));
  }

  const m = await F('Admin tartalom', { dir: 'v', gap: 20, pad: [28, 32, 28, 32] });
  add(f, m, { w: 'FILL', h: 'FILL' });
  const fs = await sor(m, { align: 'SPACE_BETWEEN', cross: 'CENTER' });
  add(fs, await T('Products', 'h1'));
  add(fs, gomb('Zöld', '+ New product', 160));
  const st = await sor(m, { gap: 20 });
  for (const [c, e] of [['Orders today', '14'], ['Monthly revenue', '1 284 600 Ft'], ['Low stock', '6 shirts']]) {
    const k = await F(c, { dir: 'v', gap: 8, pad: 20, fill: 'white', stroke: 'line', r: 8 });
    add(k, await T(c, 'small', 'muted'));
    add(k, await T(e, 'h1'));
    add(st, k, { w: 'FILL' });
  }
  const k = await F('Termék keresése', { dir: 'h', gap: 8, w: 320, h: 40, pad: [0, 12], cross: 'CENTER', fill: 'white', stroke: 'line', r: 6 });
  add(k, ikon('Kereső', HEX.muted, 18));
  add(k, await T('Search products', 'small', 'muted'));
  add(m, k);
  const tabla = await F('Táblázat', { dir: 'v' });
  add(m, tabla, { w: 'FILL' });
  const W = [80, 290, 160, 120, 80, 90, null];
  const fej = ['Image', 'Name', 'Team', 'Price', 'Stock', 'Active', 'Actions'];
  const fc = [];
  for (let i = 0; i < 7; i++) fc.push([await T(fej[i], 'label'), W[i]]);
  await tablaSor(tabla, fc, true, [12, 16]);
  const keszlet = [42, 18, 3, 27, 0, 11, 35];
  for (let i = 0; i < 7; i++) {
    const adat = MEZEK[i];
    const db = keszlet[i];
    const keves = db < 5;
    await tablaSor(tabla, [
      [await kepDoboz('Kép', adat, 52, 52, 0.36), W[0]],
      [await T(adat.nev, 'h3'), W[1]],
      [await T(adat.csapat.split(',')[0], 'body'), W[2]],
      [await T(adat.ar, 'body'), W[3]],
      [await T(db + ' pcs', keves ? 'label' : 'body', keves ? 'red' : 'text'), W[4]],
      [KAPCSOLO[db > 0 ? 'Be' : 'Ki'].createInstance(), W[5]],
      [[await T('Edit', 'label', 'navy'), await T('Delete', 'label', 'red')], null],
    ], false, [8, 16]);
  }
  return f;
}

// ---------- Felugró ablakok (overlay) ----------

const ARNYEK = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.25 }, offset: { x: 0, y: 12 }, radius: 40, spread: 0, visible: true, blendMode: 'NORMAL' }];

async function bezarGomb(szin) {
  const b = await F('Bezárás', { dir: 'h', w: 32, h: 32, align: 'CENTER', cross: 'CENTER' });
  add(b, ikon('Bezárás', szin));
  return b;
}

async function meretOverlay(szel, nev) {
  const f = await F(nev, { dir: 'v', w: szel, gap: 16, pad: 28, fill: 'white', r: 12 });
  f.effects = ARNYEK;
  const fs = await sor(f, { align: 'SPACE_BETWEEN', cross: 'CENTER' });
  add(fs, await T('Size guide', 'h2'));
  add(fs, await bezarGomb(HEX.navy));
  add(f, await T('Measurements in centimetres.', 'small', 'muted'));
  const tabla = await F('Táblázat', { dir: 'v' });
  add(f, tabla, { w: 'FILL' });
  const W = szel > 400 ? 140 : 90;
  await tablaSor(tabla, [[await T('Size', 'label'), W], [await T('Chest', 'label'), W], [await T('Length', 'label'), null]], true, [10, 16]);
  for (const [m, mell, hossz] of [['S', '88–96', '70'], ['M', '96–104', '72'], ['L', '104–112', '74'], ['XL', '112–120', '76'], ['XXL', '120–128', '78']]) {
    await tablaSor(tabla, [[await T(m, 'h3'), W], [await T(mell, 'body'), W], [await T(hossz, 'body'), null]], false, [10, 16]);
  }
  add(f, gomb('Elsődleges', 'Got it'), { w: 'FILL' });
  return f;
}

async function mobilMenuOverlay() {
  const f = await F('MO Menü (felugró)', { w: 390, h: 844, clip: true });
  const hatter = await R('Sötétítés', 390, 844, null);
  hatter.fills = [{ type: 'SOLID', color: rgb('#000000'), opacity: 0.5 }];
  add(f, hatter);
  const p = await F('Menü panel', { dir: 'v', w: 300, h: 844, gap: 4, pad: [12, 16, 24, 16], fill: 'navy' });
  add(f, p, { x: 0, y: 0 });
  p.effects = ARNYEK;
  const fs = await sor(p, { align: 'SPACE_BETWEEN', cross: 'CENTER', pad: [8, 0, 20, 0] });
  add(fs, LOGO.createInstance());
  add(fs, await bezarGomb('#FFFFFF'));
  for (const pont of ['Home', 'Shirts', 'Teams', '3D Try On', 'My orders', 'Log in']) {
    const s = await sor(p, { pad: [14, 8], nev: 'Mobil menü – ' + pont });
    s.strokes = [solid(HEX.navy2)]; s.strokeTopWeight = 0; s.strokeLeftWeight = 0; s.strokeRightWeight = 0; s.strokeBottomWeight = 1;
    add(s, await T(pont, pont === 'Home' ? 'navActive' : 'nav', pont === 'Home' ? 'green' : 'white'));
  }
  return f;
}

// ---------- Mobil képernyők ----------

// h nélkül a magasság a tartalomhoz igazodik (görgethető a prototípusban), legalább 844 px
async function mobilOldal(nev, h) {
  const f = await F(nev, { dir: 'v', w: 390, h, fill: 'bg', clip: true });
  add(f, FEJLEC_MOBIL.createInstance(), { w: 'FILL' });
  return f;
}
function veglegesit(f) {
  if (f.height < 844) { f.layoutSizingVertical = 'FIXED'; f.resize(390, 844); }
  return f;
}
async function mobilTartalom(f, gap) {
  return add(f, await F('Tartalom', { dir: 'v', gap: gap || 12, pad: 16 }), { w: 'FILL' });
}
async function visszaLink(p, szoveg) {
  const v = await F('Vissza', { dir: 'h', gap: 4, cross: 'CENTER' });
  add(v, ikon('Vissza', HEX.green, 20));
  add(v, await T(szoveg, 'label', 'green'));
  add(p, v);
  return v;
}

async function mobilFooldal() {
  const f = await mobilOldal('M1 Főoldal');
  const k = await F('Kereső sáv', { dir: 'h', pad: [12, 16] });
  add(f, k, { w: 'FILL' });
  const ker = await F('Kereső', { dir: 'h', gap: 8, h: 40, pad: [0, 14], cross: 'CENTER', fill: 'white', stroke: 'line', r: 20 });
  add(ker, ikon('Kereső', HEX.muted, 18));
  add(ker, await T('Search', 'small', 'muted'));
  add(k, ker, { w: 'FILL' });
  const hero = await F('Hero', { dir: 'v', gap: 16, pad: [24, 16, 24, 16], cross: 'CENTER', fill: 'navy' });
  add(f, hero, { w: 'FILL' });
  add(hero, await baba(LIV, 0.42));
  add(hero, await T('Try it on before you buy it!', 'h2', 'white', { align: 'CENTER' }), { w: 'FILL' });
  add(hero, gomb('Zöld', 'Try it on in 3D'), { w: 'FILL' });
  const t = await mobilTartalom(f);
  const cs = await sor(t, { align: 'SPACE_BETWEEN', cross: 'CENTER' });
  add(cs, await T('New shirts', 'h2'));
  add(cs, await T('View all', 'label', 'green'));
  const s = await sor(t, { gap: 12 });
  for (const adat of [MEZEK[2], MEZEK[3]]) add(s, kartya(adat), { w: 'FILL' });
  return veglegesit(f);
}

async function mobilLista() {
  const f = await mobilOldal('M2 Terméklista');
  const t = await mobilTartalom(f);
  add(t, await T('Shirts', 'h1'));
  const g = await sor(t, { gap: 12 });
  for (const n of ['Filters (2)', 'Sort']) {
    const b = await F(n, { dir: 'h', h: 40, align: 'CENTER', cross: 'CENTER', fill: 'white', stroke: 'line', r: 6 });
    add(b, await T(n, 'label'));
    add(g, b, { w: 'FILL' });
  }
  const racs = await sor(t, { gap: 12, wrap: true, nev: 'Kártyák' });
  for (const adat of MEZEK.slice(0, 6)) add(racs, kartya(adat, 173));
  return veglegesit(f);
}

async function mobilTermek() {
  const f = await mobilOldal('M3 Termékoldal');
  const t = await mobilTartalom(f);
  await visszaLink(t, 'Back');
  add(t, await kepDoboz('Nagy kép', LIV, 358, 300, 2.2));
  const kis = await F('Kis képek', { dir: 'h', gap: 10 });
  for (let i = 0; i < 4; i++) add(kis, await kepDoboz('Kis kép ' + (i + 1), LIV, 82, 64, 0.45, i === 0 ? 'navy' : null));
  add(t, kis);
  add(t, await T('Liverpool, Premier League', 'small', 'muted'));
  add(t, await T('Liverpool Home Shirt 2025/26', 'h1'), { w: 'FILL' });
  const ert = await F('Értékelés sor', { dir: 'h', gap: 10, cross: 'CENTER' });
  await csillagok(ert, 4);
  add(ert, await T('4.6 (38)', 'small', 'muted'));
  add(t, ert);
  add(t, await T('34 990 Ft', 'priceL', 'navy'));
  const ms = await sor(t, { align: 'SPACE_BETWEEN', cross: 'CENTER' });
  add(ms, await T('Size', 'label'));
  add(ms, await T('Size guide', 'label', 'green'));
  await meretSor(t, 'M', 'XL', 62, 40);
  const v = await sor(t, { gap: 12, cross: 'CENTER' });
  await lepteto(v, 1, 110);
  add(v, gomb('Elsődleges', 'Add to cart'), { w: 'FILL' });
  add(t, gomb('Zöld', 'View and customize in 3D'), { w: 'FILL' });
  add(t, await T('Name and number printing +4 990 Ft', 'small', 'muted'));
  add(t, await T('Liverpool home shirt for the 2025/2026 season, made of breathable fabric. Material: 100% recycled polyester.', 'body'), { w: 'FILL' });
  return veglegesit(f);
}

async function mobilSzerkeszto() {
  const f = await mobilOldal('M4 3D szerkesztő', 844);
  const sp = await F('3D színpad', { w: 390, h: 360, fill: 'stage', clip: true });
  add(f, sp, { w: 'FILL' });
  const b = await baba(LIV, 0.52, { nev: 'KOVÁCS', szam: '10' });
  add(sp, b, { x: Math.round((390 - b.width) / 2), y: 8, c: { horizontal: 'CENTER', vertical: 'MIN' } });
  const nz = await F('Nézetek', { dir: 'h', gap: 10 });
  for (const [n, a] of [['Front', false], ['Back', true], ['Side', false]]) add(nz, chip(a ? 'Kiválasztott' : 'Alap', n, 100, 36));
  add(sp, nz, { y: 310 });
  nz.x = Math.round((390 - nz.width) / 2);
  const p = await F('Testreszabás panel', { dir: 'v', gap: 12, pad: 16, fill: 'white' });
  add(f, p, { w: 'FILL', h: 'FILL' });
  const fog = await sor(p, { align: 'CENTER', nev: 'Fogantyú' });
  add(fog, await R('Fogantyú', 40, 4, 'line', 2));
  add(p, await T('Size', 'label'));
  await meretSor(p, 'L', null, 56, 34);
  const ns = await sor(p, { gap: 10 });
  add(ns, mezo('Alap', 'Name', 'KOVÁCS'), { w: 'FILL' });
  const szam = mezo('Alap', 'Number', '10');
  add(ns, szam);
  szam.resize(100, szam.height);
  add(p, await T('Print color', 'label'));
  const sz = await F('Színek', { dir: 'h', gap: 12, pad: 3 });
  for (const [hex, kiv] of [['#FFFFFF', true], ['#111111', false], ['#FDE100', false], [HEX.green, false], ['#C8102E', false]]) {
    const k = await E('Szín ' + hex, 28, 28, hex);
    if (kiv) { k.strokes = [solid(HEX.green)]; k.strokeWeight = 3; k.strokeAlign = 'OUTSIDE'; }
    else k.strokes = [solid(HEX.line)];
    add(sz, k);
  }
  add(p, sz);
  await terkoz(p, 'v');
  add(p, gomb('Zöld', 'Add to cart · 39 980 Ft'), { w: 'FILL' });
  return f;
}

async function mobilKosar() {
  const f = await mobilOldal('M5 Kosár');
  const t = await mobilTartalom(f);
  add(t, await T('Cart', 'h1'));
  for (const [adat, meret, nyomat, db, ar] of [[LIV, 'M', 'KOVÁCS 10', 1, '39 980 Ft'], [FTC, 'L', 'no printing', 2, '49 980 Ft']]) {
    const s = await sor(t, { gap: 12, pad: 12, fill: 'white', stroke: 'line', r: 8, nev: 'Tétel – ' + adat.nev });
    add(s, await kepDoboz('Kép', adat, 80, 80, 0.55));
    const info = await F('Adatok', { dir: 'v', gap: 4 });
    add(s, info, { w: 'FILL' });
    add(info, await T(adat.nev, 'h3'), { w: 'FILL' });
    add(info, await T('Size: ' + meret + ' · ' + nyomat, 'small', 'muted'), { w: 'FILL' });
    const ar2 = await sor(info, { align: 'SPACE_BETWEEN', cross: 'CENTER', pad: [6, 0, 0, 0] });
    await lepteto(ar2, db, 100);
    add(ar2, await T(ar, 'price'));
    add(info, await T('Delete', 'label', 'red'));
  }
  const o = await F('Összesítő', { dir: 'v', gap: 10, pad: 16, fill: 'white', stroke: 'line', r: 8 });
  add(t, o, { w: 'FILL' });
  await osszegSor(o, 'Items (3)', '89 960 Ft');
  await osszegSor(o, 'Shipping', '1 990 Ft');
  await elvalaszto(o);
  await osszegSor(o, 'Total', '91 950 Ft', true);
  add(t, gomb('Zöld', 'Go to checkout'), { w: 'FILL' });
  add(t, await T('Back to shirts', 'label', 'green'));
  return veglegesit(f);
}

async function mobilPenztar() {
  const f = await mobilOldal('M6 Pénztár');
  const t = await mobilTartalom(f);
  add(t, await T('Checkout', 'h1'));
  const lepesek = await F('Lépések', { dir: 'h', gap: 8, cross: 'CENTER' });
  for (let i = 0; i < 3; i++) {
    const kor = await F('Szám', { dir: 'h', w: 28, h: 28, r: 14, align: 'CENTER', cross: 'CENTER', fill: i === 0 ? 'green' : 'line' });
    add(kor, await T(String(i + 1), 'tiny', i === 0 ? 'white' : 'muted'));
    add(lepesek, kor);
    if (i < 2) add(lepesek, await R('Vonal', 40, 2, 'line'));
  }
  add(lepesek, await koz(8));
  add(lepesek, await T('Shipping details', 'label'));
  add(t, lepesek);
  add(t, mezo('Alap', 'Full name', 'Kovács Csaba'), { w: 'FILL' });
  add(t, mezo('Alap', 'Phone', '+36 30 123 4567'), { w: 'FILL' });
  const s = await sor(t, { gap: 12 });
  const irsz = add(s, mezo('Alap', 'Postcode', '6720'));
  irsz.resize(110, irsz.height);
  add(s, mezo('Alap', 'City', 'Szeged'), { w: 'FILL' });
  add(t, mezo('Alap', 'Street address', 'Kossuth Lajos utca 12.'), { w: 'FILL' });
  add(t, await T('Payment method', 'label'));
  add(t, radio(true, 'Cash on delivery'), { w: 'FILL' });
  add(t, radio(false, 'Card'), { w: 'FILL' });
  const o = await F('Összesítő', { dir: 'v', pad: 16, fill: 'white', stroke: 'line', r: 8 });
  add(t, o, { w: 'FILL' });
  await osszegSor(o, 'Total', '91 950 Ft', true);
  add(t, gomb('Elsődleges', 'Place order'), { w: 'FILL' });
  return veglegesit(f);
}

async function mobilBelepes(mod, nev) {
  const f = await mobilOldal(nev);
  const t = await F('Tartalom', { dir: 'v', pad: [24, 16, 24, 16] });
  add(f, t, { w: 'FILL' });
  add(t, await urlapKartya(mod, true), { w: 'FILL' });
  return veglegesit(f);
}

async function mobilProfil() {
  const f = await mobilOldal('M9 Profil – Rendeléseim');
  const t = await mobilTartalom(f);
  const fel = await sor(t, { gap: 12, pad: 12, cross: 'CENTER', fill: 'white', stroke: 'line', r: 8 });
  add(fel, await E('Profilkép', 48, 48, 'line'));
  const nv = await F('Név', { dir: 'v', gap: 2 });
  add(nv, await T('Kovács Csaba', 'h3'));
  add(nv, await T('kovacscsaba', 'small', 'muted'));
  add(fel, nv);
  add(t, await T('My orders', 'h1'));
  for (const [sz, d, db, o, st] of [
    ['MW202610190012', '19/10/2026', '2 shirts', '91 950 Ft', 'Processing'],
    ['MW202610030007', '03/10/2026', '1 shirt', '36 980 Ft', 'Shipped'],
    ['MW202609150031', '15/09/2026', '1 shirt', '26 980 Ft', 'Delivered'],
    ['MW202608220004', '22/08/2026', '3 shirts', '74 970 Ft', 'Cancelled'],
  ]) {
    const k = await F('Rendelés ' + sz, { dir: 'v', gap: 8, pad: 14, fill: 'white', stroke: 'line', r: 8 });
    add(t, k, { w: 'FILL' });
    const s1 = await sor(k, { align: 'SPACE_BETWEEN', cross: 'CENTER' });
    add(s1, await T(sz, 'h3'));
    add(s1, STATUSZ[st].createInstance());
    const s2 = await sor(k, { align: 'SPACE_BETWEEN', cross: 'CENTER' });
    add(s2, await T(d + ' · ' + db, 'small', 'muted'));
    add(s2, await T(o, 'label'));
  }
  return veglegesit(f);
}

// ---------- Kattintható prototípus ----------

async function kattintas(node, cel) { await reakcio(node, 'ON_CLICK', navigal(cel)); }
// keret-en belül minden „nev” nevű réteg kattintásra: cel képernyő, vagy egy kész akció (BEZAR, VISSZA, felugro(...))
async function linkek(keret, nev, cel) {
  if (!keret || !cel || keret === cel) return;
  const akcio = cel.id ? navigal(cel) : cel;
  for (const n of keret.findAll(x => x.name === nev)) await reakcio(n, 'ON_CLICK', akcio);
}
async function kartyaLinkek(keret, cel) {
  for (const n of keret.findAll(x => x.name.indexOf('Kártya – ') === 0)) await kattintas(n, cel);
}

async function prototipus(dLap, desktop, mLap, mobil) {
  const k = {};
  for (const f of desktop) k[f.name.slice(0, 2)] = f;
  const m = {};
  for (const f of mobil) m[f.name.slice(0, 2)] = f;

  // ----- Desktop -----
  const fejlecLinkek = [
    ['Menüpont – Home', k['01']], ['Menüpont – Shirts', k['04']], ['Menüpont – Teams', k['04']],
    ['Menüpont – 3D Try On', k['06']], ['Logó', k['01']], ['Kosár', k['07']], ['Profil ikon', k['02']],
  ];
  for (const f of desktop) {
    if (f === k['10'] || f === k['O1']) continue;
    for (const [nev, cel] of fejlecLinkek) await linkek(f, nev, cel);
  }
  await linkek(k['01'], 'Gomb – Try it on in 3D', k['06']);
  await linkek(k['01'], 'Gomb – All shirts', k['04']);
  await linkek(k['01'], 'View all', k['04']);
  await kartyaLinkek(k['01'], k['05']);
  await kartyaLinkek(k['04'], k['05']);

  await linkek(k['02'], 'Gomb – Log in', k['09']);
  await linkek(k['02'], 'Fül – Sign up', k['03']);
  await linkek(k['02'], "Don't have an account? Sign up!", k['03']);
  await linkek(k['03'], 'Fül – Log in', k['02']);
  await linkek(k['03'], 'Gomb – Sign up', k['02']);
  await linkek(k['03'], 'Already have an account? Log in!', k['02']);

  await linkek(k['05'], 'Gomb – Add to cart', k['07']);
  await linkek(k['05'], 'Gomb – View and customize in 3D', k['06']);
  await linkek(k['05'], 'Size guide', felugro(k['O1']));
  await linkek(k['O1'], 'Bezárás', BEZAR);
  await linkek(k['O1'], 'Gomb – Got it', BEZAR);
  await linkek(k['06'], 'Gomb – Add to cart', k['07']);
  await linkek(k['07'], 'Gomb – Go to checkout', k['08']);
  await linkek(k['07'], 'Back to shirts', k['04']);
  await linkek(k['08'], 'Gomb – Next', k['09']);

  // ----- Mobil -----
  for (const f of mobil) {
    if (f === m['MO']) continue;
    await linkek(f, 'Hamburger', felugro(m['MO']));
    await linkek(f, 'Logó', m['M1']);
    await linkek(f, 'Kosár', m['M5']);
  }
  await linkek(m['MO'], 'Bezárás', BEZAR);
  await linkek(m['MO'], 'Sötétítés', BEZAR);
  for (const [pont, cel] of [['Home', 'M1'], ['Shirts', 'M2'], ['Teams', 'M2'], ['3D Try On', 'M4'], ['My orders', 'M9'], ['Log in', 'M7']]) {
    await linkek(m['MO'], 'Mobil menü – ' + pont, m[cel]);
  }
  await linkek(m['M1'], 'Gomb – Try it on in 3D', m['M4']);
  await linkek(m['M1'], 'View all', m['M2']);
  await kartyaLinkek(m['M1'], m['M3']);
  await kartyaLinkek(m['M2'], m['M3']);
  await linkek(m['M3'], 'Vissza', VISSZA);
  await linkek(m['M3'], 'Gomb – Add to cart', m['M5']);
  await linkek(m['M3'], 'Gomb – View and customize in 3D', m['M4']);
  await linkek(m['M4'], 'Gomb – Add to cart · 39 980 Ft', m['M5']);
  await linkek(m['M5'], 'Gomb – Go to checkout', m['M6']);
  await linkek(m['M5'], 'Back to shirts', m['M2']);
  await linkek(m['M6'], 'Gomb – Place order', m['M9']);
  await linkek(m['M7'], 'Gomb – Log in', m['M9']);
  await linkek(m['M7'], 'Fül – Sign up', m['M8']);
  await linkek(m['M7'], "Don't have an account? Sign up!", m['M8']);
  await linkek(m['M8'], 'Fül – Log in', m['M7']);
  await linkek(m['M8'], 'Gomb – Sign up', m['M7']);
  await linkek(m['M8'], 'Already have an account? Log in!', m['M7']);

  // Flow kezdőpontok (a Prototype fülön és a ▶ gombnál választhatók)
  try {
    dLap.flowStartingPoints = [
      { nodeId: k['01'].id, name: 'Vásárlás – Desktop' },
      { nodeId: k['02'].id, name: 'Bejelentkezés – Desktop' },
      { nodeId: k['10'].id, name: 'Admin – Desktop' },
    ];
    mLap.flowStartingPoints = [
      { nodeId: m['M1'].id, name: 'Vásárlás – Mobil' },
      { nodeId: m['M7'].id, name: 'Bejelentkezés – Mobil' },
    ];
  } catch (e) {
    console.warn('Flow kezdőpont hiba', e);
  }
}

// ---------- Fő folyamat ----------

function elrendez(lap, keretek, oszlop, dx, dy) {
  let y = 0, x = 0, sorMagas = 0;
  keretek.forEach((k, i) => {
    lap.appendChild(k);
    if (i > 0 && i % oszlop === 0) { y += sorMagas + dy; sorMagas = 0; x = 0; }
    k.x = x;
    k.y = y;
    x += k.width + dx;
    sorMagas = Math.max(sorMagas, k.height);
  });
}

// ---------- SVG export ----------

function fajlnev(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}

async function svgExport() {
  const oldalak = [[DS_NEV, 'design_rendszer'], [DESKTOP_NEV, 'desktop'], [MOBIL_NEV, 'mobil']];
  const fajlok = [];
  for (const [nev, mappa] of oldalak) {
    const lap = figma.root.children.find(p => p.name.indexOf(nev) >= 0);
    if (!lap) continue;
    if (lap.name !== nev) lap.name = nev; // régi, ikonos oldalnév javítása
    await lap.loadAsync();
    for (const n of lap.children) {
      if (n.visible === false || n.type !== 'FRAME') continue;
      figma.notify('Export: ' + n.name, { timeout: 800 });
      const bytes = await n.exportAsync({ format: 'SVG' });
      fajlok.push({ nev: 'Matchwear_latvanyterv_svg/' + mappa + '/' + fajlnev(n.name) + '.svg', bytes });
    }
  }
  if (!fajlok.length) {
    figma.closePlugin('Nem találtam a Matchwear képernyőket. Előbb futtasd a „Terv generálása” menüpontot.');
    return;
  }
  figma.showUI(__html__, { width: 320, height: 170, title: 'Matchwear SVG export' });
  figma.ui.postMessage({ fajlok });
}

async function main() {
  if (figma.root.children.some(p => p.name.indexOf(DESKTOP_NEV) >= 0)) {
    figma.closePlugin('Ez a fájl már tartalmazza a Matchwear tervet. Futtasd egy új, üres Figma fájlban.');
    return;
  }
  figma.notify('Matchwear terv készül… (kb. egy perc)', { timeout: 5000 });
  await betukBetoltese();
  await stilusok();

  let ds = figma.currentPage;
  if (ds.children.length > 0) { ds = figma.createPage(); await figma.setCurrentPageAsync(ds); }
  ds.name = DS_NEV;
  await designRendszer(ds);

  const desktop = [];
  desktop.push(await fooldal());
  desktop.push(await belepes('login', '02 Bejelentkezés'));
  desktop.push(await belepes('signup', '03 Regisztráció'));
  desktop.push(await termeklista());
  desktop.push(await termekoldal());
  desktop.push(await szerkeszto());
  desktop.push(await kosar());
  desktop.push(await penztar());
  desktop.push(await profil());
  desktop.push(await admin());
  desktop.push(await meretOverlay(520, 'O1 Mérettáblázat (felugró)'));
  const dLap = figma.createPage();
  dLap.name = DESKTOP_NEV;
  elrendez(dLap, desktop, 5, 160, 240);

  const mobil = [
    await mobilFooldal(), await mobilLista(), await mobilTermek(), await mobilSzerkeszto(), await mobilKosar(),
    await mobilPenztar(), await mobilBelepes('login', 'M7 Bejelentkezés'), await mobilBelepes('signup', 'M8 Regisztráció'),
    await mobilProfil(), await mobilMenuOverlay(),
  ];
  const mLap = figma.createPage();
  mLap.name = MOBIL_NEV;
  elrendez(mLap, mobil, 5, 80, 160);

  await prototipus(dLap, desktop, mLap, mobil);

  await figma.setCurrentPageAsync(dLap);
  figma.viewport.scrollAndZoomIntoView(dLap.children);
  figma.closePlugin('Kész! 10 desktop + 9 mobil képernyő, 2 felugró ablak, ' + linkDb + ' interakció' +
    (linkHiba ? ' (' + linkHiba + ' nem sikerült)' : '') +
    (CSALAD === 'Inter' ? ' – Montserrat nem volt elérhető, Inter lett' : '') + '.');
}

(figma.command === 'svg' ? svgExport() : main()).catch(e => {
  console.error(e);
  figma.closePlugin('Hiba: ' + (e && e.message ? e.message : e));
});
