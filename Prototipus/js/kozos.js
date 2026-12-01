// Közös függvények a régi (index.html) és az új (uj/index.html) oldalnak.
// A nyelv és a kosar változót az oldal saját JS fájlja hozza létre.

function olvas(kulcs, alap) {
    try {
        const v = localStorage.getItem(kulcs);
        return v ? JSON.parse(v) : alap;
    } catch (e) {
        return alap;
    }
}

function ment(kulcs, ertek) {
    try { localStorage.setItem(kulcs, JSON.stringify(ertek)); } catch (e) { }
}

function t(kulcs) {
    return SZOVEGEK[nyelv][kulcs] || SZOVEGEK.en[kulcs] || kulcs;
}

// ezres tagolás kézzel, mert a hu-HU formázás a 4 jegyű számokat (pl. 4990) nem tagolja
function ar(osszeg) {
    return String(Math.round(osszeg)).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " Ft";
}

// a felhasználó által beírt szöveg ne tudjon HTML-t beszúrni
function esc(s) {
    return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function mezById(id) {
    return MEZEK.find(m => m.id === id);
}

// a mezfeliratok betűi: ingyenes Google betűk, amik a valódi mezek feliratára hasonlítanak
const BETUK = {
    classic: { csalad: "'Oswald', 'Arial Narrow', sans-serif", vastag: 700 },          // keskeny, szögletes klubmez-betű
    modern: { csalad: "'Saira Condensed', 'Arial Narrow', sans-serif", vastag: 700 },  // a mai ligás mezek lekerekített betűje
    retro: { csalad: "'Alfa Slab One', Georgia, serif", vastag: 400 },                 // a 70-80-as évek vastag talpas betűje
};

// mez kép SVG-ben, amíg nincsenek valódi fotók; hátul a név és a szám is rákerülhet
let svgSzamlalo = 0;

function mezKep(mez, hatul, felirat) {
    const id = "mz" + (++svgSzamlalo);
    // hátul a nyak íves, elöl V-nyak van
    const nyak = hatul ? "L42 14 Q50 18 58 14" : "L42 14 L58 14";
    const forma = `M30 18 ${nyak} L70 18 L88 32 L80 46 L71 40 L71 90 L29 90 L29 40 L20 46 L12 32 Z`;
    const csikok = mez.csikos ? [0, 1, 2, 3].map(i => `<rect x="${38 + i * 14}" y="18" width="7" height="72" fill="${mez.szegely}"/>`).join("") : "";
    const hatsoGaller = hatul ? `<path d="M41 14 Q50 18 59 14" stroke="${mez.szegely}" stroke-width="5" fill="none"/>` : "";
    const galler = hatul ? "" : `<path d="M42 15 L50 26 L58 15 Z" fill="${mez.szegely}"/>`;
    const cimer = hatul ? "" : `<path d="M60 30 h7 v4 q0 4 -3.5 6 q-3.5 -2 -3.5 -6 Z" fill="${mez.szegely}" opacity=".9"/>`;
    let szoveg = "";
    if (hatul && felirat && (felirat.nev || felirat.szam)) {
        const b = BETUK[felirat.betu] || BETUK.classic;
        const betu = `font-weight="${b.vastag}" font-family="${b.csalad}" fill="${felirat.szin}"`;
        const hosszu = felirat.nev.length > 7 ? ` textLength="26" lengthAdjust="spacingAndGlyphs"` : "";
        szoveg = (mez.csikos ? `<rect x="36" y="25" width="28" height="52" fill="#111"/>` : "") +
            `<text x="50" y="33" text-anchor="middle" font-size="6.5" ${betu}${hosszu}>${esc(felirat.nev)}</text>` +
            `<text x="50" y="68" text-anchor="middle" font-size="30" ${betu}>${esc(felirat.szam)}</text>`;
    }
    return `<svg viewBox="0 0 100 100" class="mez-svg">
        <defs>
            <clipPath id="c${id}"><path d="${forma}"/></clipPath>
            <linearGradient id="g${id}" x1="0" x2="1">
                <stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".3" stop-color="#fff" stop-opacity=".14"/>
                <stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/>
            </linearGradient>
        </defs>
        <g clip-path="url(#c${id})">
            <rect width="100" height="100" fill="${mez.szin}"/>${csikok}
            <path d="M88 32 L80 46" stroke="${mez.szegely}" stroke-width="5"/><path d="M12 32 L20 46" stroke="${mez.szegely}" stroke-width="5"/>
            <rect x="29" y="86" width="42" height="4" fill="${mez.szegely}" opacity=".9"/>
            ${hatsoGaller}${cimer}${szoveg}
            <rect width="100" height="100" fill="url(#g${id})"/>
        </g>
        <path d="${forma}" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="1"/>
        ${galler}
    </svg>`;
}

// tiltott szavak keresése a névben: kisbetűsítjük, levesszük az ékezeteket,
// és a betű helyett írt számokat (pl. 4 = a, 0 = o) visszacseréljük
const EKEZET_NELKUL = { á: "a", é: "e", í: "i", ó: "o", ö: "o", ő: "o", ú: "u", ü: "u", ű: "u" };
const SZAM_HELYETT_BETU = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s" };

function tiltottE(szoveg) {
    let s = "";
    for (const betu of szoveg.toLowerCase()) {
        s += EKEZET_NELKUL[betu] || SZAM_HELYETT_BETU[betu] || betu;
    }
    s = s.replace(/[^a-z ]/g, "");
    const szavak = s.split(" ").filter(sz => sz !== "");
    const egyben = szavak.join("");
    // a rövid szavakat csak egész szóként keressük, különben pl. a "Szarvas" nevet is letiltaná
    return TILTOTT_SZAVAK.some(sz => szavak.includes(sz) || egyben === sz || (sz.length >= 5 && egyben.includes(sz)));
}

// rövid üzenet a képernyő alján (pl. "Hozzáadva a kosárhoz")
function uzenet(szoveg) {
    const u = document.getElementById("uzenet");
    u.textContent = szoveg;
    u.classList.add("latszik");
    clearTimeout(u.ido);
    u.ido = setTimeout(() => u.classList.remove("latszik"), 2400);
}

/* ---------- kosár ---------- */

function kosarFrissit() {
    ment("mw_kosar", kosar);
    document.getElementById("kosarSzam").textContent = kosar.reduce((s, k) => s + k.db, 0);
}

function tetelAr(k) {
    const mez = mezById(k.mezId);
    return (mez.ar + (k.nev || k.szam ? FELIRAT_AR : 0)) * k.db;
}

// ha ugyanez a mez (méret, felirat) már a kosárban van, csak a darabszám nő
function kosarba(tetel) {
    const van = kosar.find(k => k.mezId === tetel.mezId && k.meret === tetel.meret && k.nev === tetel.nev && k.szam === tetel.szam && k.szin === tetel.szin && k.betu === tetel.betu);
    if (van) van.db += tetel.db;
    else kosar.push(tetel);
    kosarFrissit();
    uzenet(t("added"));
}
