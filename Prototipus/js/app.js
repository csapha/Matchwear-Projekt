// Matchwear prototípus: oldalak váltása, kosár, nyelvváltás.

let nyelv = olvas("mw_nyelv", "en");
let kosar = olvas("mw_kosar", []);
const oldal = document.getElementById("oldal");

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

function ar(osszeg) {
    // ezres tagolás kézzel, mert a hu-HU formázás a 4 jegyű számokat (pl. 4990) nem tagolja
    return String(Math.round(osszeg)).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " Ft";
}

function esc(s) {
    return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

// mez kép SVG ben, amíg nincsenek valódi fotók (hátul a felirat is rákerülhet)
let svgSzamlalo = 0;
const BETUK_SVG = { classic: "Arial Black, Arial, sans-serif", modern: "Barlow Condensed, Arial Narrow, sans-serif", retro: "Georgia, serif" };

function mezKep(mez, hatul, felirat) {
    const id = "mz" + (++svgSzamlalo);
    const forma = "M30 18 L42 14 L58 14 L70 18 L88 32 L80 46 L71 40 L71 90 L29 90 L29 40 L20 46 L12 32 Z";
    const csikok = mez.csikos ? [0, 1, 2, 3].map(i => `<rect x="${38 + i * 14}" y="18" width="7" height="72" fill="${mez.szegely}"/>`).join("") : "";
    const galler = hatul
        ? `<path d="M42 16 Q50 22 58 16" stroke="${mez.szegely}" stroke-width="3" fill="none"/>`
        : `<path d="M42 15 L50 26 L58 15 Z" fill="${mez.szegely}"/>`;
    const cimer = hatul ? "" : `<path d="M60 30 h7 v4 q0 4 -3.5 6 q-3.5 -2 -3.5 -6 Z" fill="${mez.szegely}" opacity=".9"/>`;
    let szoveg = "";
    if (hatul && felirat && (felirat.nev || felirat.szam)) {
        const b = BETUK_SVG[felirat.betu] || BETUK_SVG.classic;
        const hosszu = felirat.nev.length > 7 ? ` textLength="26" lengthAdjust="spacingAndGlyphs"` : "";
        szoveg = (mez.csikos ? `<rect x="36" y="25" width="28" height="52" fill="#111"/>` : "") +
            `<text x="50" y="33" text-anchor="middle" font-size="6.5" font-weight="800" font-family="${b}" fill="${felirat.szin}"${hosszu}>${esc(felirat.nev)}</text>` +
            `<text x="50" y="68" text-anchor="middle" font-size="30" font-weight="800" font-family="${b}" fill="${felirat.szin}">${esc(felirat.szam)}</text>`;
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
            ${cimer}${szoveg}
            <rect width="100" height="100" fill="url(#g${id})"/>
        </g>
        <path d="${forma}" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="1"/>
        ${galler}
    </svg>`;
}

function kartya(mez, i = 0) {
    return `<a class="kartya felbukkan" href="#product/${mez.id}" style="--i:${i % 4}">
        <div class="kartya-kep">
            <span class="kartya-tipus">${t("type_" + mez.tipus)}</span>
            ${mezKep(mez)}
            <span class="kartya-3d">${t("try_3d")}</span>
        </div>
        <div class="kartya-nev">${esc(mez.nev[nyelv])}</div>
        <div class="kartya-csapat">${esc(mez.csapat)}, ${mez.szezon}</div>
        <div class="kartya-ar">${ar(mez.ar)}<i>&rarr;</i></div>
    </a>`;
}

// tiltott szó ellenőrzés: kis és nagybetű nem számít, a számokkal és szóközökkel való trükközést is nézi.
// A rövid szavakat csak egész szóként keressük, különben pl. a Szarvas nevet is letiltaná.
function tiltottE(szoveg) {
    const csere = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s" };
    let s = szoveg.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    s = s.split("").map(ch => csere[ch] || ch).join("").replace(/[^a-z ]/g, "");
    const szavak = s.split(" ").filter(Boolean);
    const egyben = szavak.join("");
    return TILTOTT_SZAVAK.some(sz =>
        szavak.includes(sz) || egyben === sz || (sz.length >= 5 && egyben.includes(sz)));
}

function uzenet(szoveg) {
    const u = document.getElementById("uzenet");
    u.textContent = szoveg;
    u.classList.add("latszik");
    clearTimeout(u.ido);
    u.ido = setTimeout(() => u.classList.remove("latszik"), 2200);
}

function kosarFrissit() {
    ment("mw_kosar", kosar);
    const el = document.getElementById("kosarSzam");
    const uj = kosar.reduce((s, k) => s + k.db, 0);
    if (+el.textContent < uj) {
        el.classList.remove("ugrik");
        void el.offsetWidth;
        el.classList.add("ugrik");
    }
    el.textContent = uj;
}

// az összeg felpörög az új értékig
function szamol(el, cel) {
    const tol = el.dataset.v === undefined ? null : +el.dataset.v;
    el.dataset.v = cel;
    if (tol === null || tol === cel) { el.textContent = ar(cel); return; }
    const kezd = performance.now();
    const lep = most => {
        if (+el.dataset.v !== cel) return;
        const p = Math.min(1, (most - kezd) / 450);
        el.textContent = ar(Math.round(tol + (cel - tol) * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(lep);
    };
    requestAnimationFrame(lep);
}

function kosarba(tetel) {
    const van = kosar.find(k => k.mezId === tetel.mezId && k.meret === tetel.meret && k.nev === tetel.nev && k.szam === tetel.szam && k.szin === tetel.szin && k.betu === tetel.betu);
    if (van) van.db += tetel.db;
    else kosar.push(tetel);
    kosarFrissit();
    uzenet(t("added"));
}

function tetelAr(k) {
    const mez = MEZEK.find(m => m.id === k.mezId);
    return (mez.ar + (k.nev || k.szam ? FELIRAT_AR : 0)) * k.db;
}

/* ---------- oldalak ---------- */

const IKONOK = {
    kocka: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 22V12M21 7l-9 5-9-5"/></svg>`,
    toll: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></svg>`,
    auto: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M2 6h12v10H2zM14 10h4l4 4v2h-8z"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg>`,
    mez: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M8 3L3 6l2 5 2-1v11h10V10l2 1 2-5-5-3c0 2-2 3-4 3S8 5 8 3z"/></svg>`,
};

let heroIdo = null;

// a hero mezen hátul név és szám van, hogy látszódjon, mit lehet rányomtatni
function heroMez(mez) {
    return mezKep(mez, true, { nev: "KOVÁCS", szam: "10", szin: mez.csikos ? "#FFFFFF" : mez.szegely, betu: "classic" });
}

function fooldal() {
    let hi = 1;
    // félpálya vonalai a hero kép mögött
    const palya = `<svg class="hero-palya" viewBox="0 0 500 540" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="0" y1="240" x2="500" y2="240"/><circle cx="250" cy="240" r="90"/><circle cx="250" cy="240" r="4" fill="currentColor"/>
        <rect x="110" y="-2" width="280" height="90"/><rect x="110" y="392" width="280" height="150"/></svg>`;
    oldal.innerHTML = `
    <section class="hero">
        <div class="hero-belso">
            <div>
                <div class="szezon">${t("hero_badge")}</div>
                <h1>${t("hero_1")} <span>${t("hero_2")}</span></h1>
                <p class="bevezeto">${t("hero_text")}</p>
                <div class="gombsor">
                    <a class="gomb zold" href="#editor/2">${t("hero_btn")} <span class="nyil">&rarr;</span></a>
                    <a class="gomb keretes" href="#shirts">${t("all_shirts")}</a>
                </div>
                <div class="elonyok">
                    <div>${IKONOK.kocka}${t("feat_1")}</div>
                    <div>${IKONOK.toll}${t("feat_2")}</div>
                    <div>${IKONOK.auto}${t("feat_3")}</div>
                </div>
            </div>
            <a class="hero-kep" id="heroKep" href="#editor/2">
                ${palya}
                <div class="hero-pottyok">${MEZEK.map(() => "<i></i>").join("")}</div>
                <div class="hero-mez" id="heroMez">${heroMez(MEZEK[hi])}</div>
                <div class="hero-cimke">
                    <div><strong id="heroCsapat"></strong><small id="heroNev"></small></div>
                    <span class="ar" id="heroAr"></span>
                </div>
            </a>
        </div>
    </section>
    <section class="csapatok">
        <div class="csapatok-belso">
            <span class="csapatok-cim">${t("teams")}</span>
            <div class="csapatok-lista">${MEZEK.map(m => `<a href="#shirts" data-csapat="${esc(m.csapat)}"><i style="--a:${m.szin}; --b:${m.szegely}"></i><b>${m.rov}</b><span>${esc(m.csapat)}</span></a>`).join("")}</div>
        </div>
    </section>
    <section class="tartalom">
        <div class="cimsor"><h2>${t("new_shirts")}</h2><a href="#shirts">${t("all_shirts")} <span class="nyil">&rarr;</span></a></div>
        <div class="racs">${MEZEK.slice(0, 4).map(kartya).join("")}</div>
    </section>
    <section class="tartalom" style="padding-top:0">
        <h2>${t("how_title")}</h2>
        <div class="lepesek">
            ${[1, 2, 3].map((n, i) => `<div class="lepes felbukkan" style="--i:${i}"><b>${n}</b><h3>${t("step" + n + "_t")}</h3><p>${t("step" + n)}</p></div>`).join("")}
        </div>
    </section>`;

    // csapatra kattintva a mezlista arra a csapatra szűrve nyílik meg
    oldal.querySelectorAll("[data-csapat]").forEach(a => a.addEventListener("click", () => {
        szuro.kereses = a.dataset.csapat;
        document.getElementById("kereso").value = a.dataset.csapat;
    }));

    // a hero mez pár másodpercenként a következő csapatra vált
    const beallit = () => {
        const mez = MEZEK[hi];
        document.getElementById("heroCsapat").textContent = mez.csapat;
        document.getElementById("heroNev").textContent = `${t("type_" + mez.tipus)}, ${mez.szezon}`;
        document.getElementById("heroAr").textContent = ar(mez.ar);
        document.getElementById("heroKep").href = "#editor/" + mez.id;
        oldal.querySelectorAll(".hero-pottyok i").forEach((p, i) => p.classList.toggle("aktiv", i === hi));
    };
    beallit();
    heroIdo = setInterval(() => {
        const el = document.getElementById("heroMez");
        if (!el) return;
        el.classList.add("ki");
        setTimeout(() => {
            if (!document.getElementById("heroMez")) return;
            hi = (hi + 1) % MEZEK.length;
            el.innerHTML = heroMez(MEZEK[hi]);
            beallit();
            el.classList.remove("ki");
        }, 300);
    }, 3500);
}

let szuro = { tipus: [], kereses: "" };

function mezek() {
    const tipusok = ["home", "away", "retro"];
    oldal.innerHTML = `
    <section class="tartalom">
        <h1 class="oldalcim">${t("shirts")}</h1>
        <div class="lista">
            <aside class="szurok">
                <h3>${t("filter_type")}</h3>
                ${tipusok.map(ti => `<label><input type="checkbox" value="${ti}" ${szuro.tipus.includes(ti) ? "checked" : ""}> ${t("type_" + ti)}</label>`).join("")}
            </aside>
            <div>
                <p class="halvany" id="talalat"></p>
                <div class="racs" id="mezRacs"></div>
            </div>
        </div>
    </section>`;
    oldal.querySelectorAll(".szurok input").forEach(cb => cb.addEventListener("change", () => {
        szuro.tipus = [...oldal.querySelectorAll(".szurok input:checked")].map(x => x.value);
        listaRajzol();
    }));
    listaRajzol();
}

function listaRajzol() {
    const racs = document.getElementById("mezRacs");
    if (!racs) return;
    const k = szuro.kereses.toLowerCase();
    const lista = MEZEK.filter(m =>
        (szuro.tipus.length === 0 || szuro.tipus.includes(m.tipus)) &&
        (!k || m.csapat.toLowerCase().includes(k) || m.nev[nyelv].toLowerCase().includes(k)));
    document.getElementById("talalat").textContent = `${lista.length} ${t("results")}`;
    racs.innerHTML = lista.length ? lista.map(kartya).join("") : `<p class="halvany">${t("no_results")}</p>`;
    figyel();
}

function termek(id) {
    const mez = MEZEK.find(m => m.id === id);
    if (!mez) return mezek();
    let meret = null, db = 1;
    oldal.innerHTML = `
    <section class="tartalom termek">
        <div class="termek-kepek">
            <div class="nagy-kep"><div id="nagyKep">${mezKep(mez)}</div></div>
            <div class="kis-kepek">
                <button class="valasztott" data-k="0" title="${t("front_img")}">${mezKep(mez)}</button>
                <button data-k="1" title="${t("back_img")}">${mezKep(mez, true)}</button>
                <a href="#editor/${mez.id}">3D<small>${t("try_3d").toUpperCase()}</small></a>
            </div>
        </div>
        <div class="termek-adatok">
            <p class="halvany">${esc(mez.csapat)}, ${esc(mez.liga)}</p>
            <h1>${esc(mez.nev[nyelv])} ${mez.szezon}</h1>
            <div class="nagy-ar">${ar(mez.ar)}</div>
            <h4>${t("size")}</h4>
            <div class="meretek">${MERETEK.map(m => `<button class="meret" data-m="${m}" ${m === "XL" && mez.id === 2 ? "disabled" : ""}>${m}</button>`).join("")}</div>
            <p class="hiba" id="meretHiba"></p>
            <h4>${t("quantity")}</h4>
            <div class="sor">
                <div class="darab"><button id="minusz">&minus;</button><span id="db">1</span><button id="plusz">+</button></div>
                <button class="gomb sotet" id="kosarGomb">${t("add_to_cart")}</button>
            </div>
            <a class="gomb zold szeles" href="#editor/${mez.id}">${t("view_3d")} <span class="nyil">&rarr;</span></a>
            <p class="halvany">${t("printing_info")} +${ar(FELIRAT_AR)}</p>
            <h4>${t("description")}</h4>
            <p class="leiras">${t("desc_text")}</p>
        </div>
    </section>`;
    oldal.querySelectorAll(".kis-kepek button").forEach(b => b.onclick = () => {
        if (b.classList.contains("valasztott")) return;
        oldal.querySelectorAll(".kis-kepek button").forEach(x => x.classList.toggle("valasztott", x === b));
        const nagy = document.getElementById("nagyKep");
        nagy.classList.add("ki");
        setTimeout(() => { nagy.innerHTML = mezKep(mez, b.dataset.k === "1"); nagy.classList.remove("ki"); }, 300);
    });
    oldal.querySelectorAll(".meret").forEach(b => b.addEventListener("click", () => {
        oldal.querySelectorAll(".meret").forEach(x => x.classList.remove("valasztott"));
        b.classList.add("valasztott");
        meret = b.dataset.m;
        document.getElementById("meretHiba").textContent = "";
    }));
    document.getElementById("minusz").onclick = () => { db = Math.max(1, db - 1); document.getElementById("db").textContent = db; };
    document.getElementById("plusz").onclick = () => { db = Math.min(10, db + 1); document.getElementById("db").textContent = db; };
    document.getElementById("kosarGomb").onclick = () => {
        if (!meret) { document.getElementById("meretHiba").textContent = t("pick_size"); return; }
        kosarba({ mezId: mez.id, meret, db, nev: "", szam: "", szin: "", betu: "" });
    };
}

const szerk = { mezId: 2, meret: "L", nev: "", szam: "", nevJo: true, szamJo: true, szin: "#FFFFFF", betu: "classic" };

function szerkeszto(id) {
    if (MEZEK.find(m => m.id === id)) szerk.mezId = id;
    const szinek = ["#FFFFFF", "#111111", "#FDE100", "#1DB954", "#C8102E"];
    oldal.innerHTML = `
    <section class="szerkeszto">
        <div class="szinpad">
            <div class="szinpad-felirat" id="szFelirat"></div>
            <div class="szinpad-cim">
                <strong id="szMezNev"></strong>
                <span class="halvany"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 12h8M5 9l-3 3 3 3M19 9l3 3-3 3"/></svg>${t("rotate_hint")}</span>
            </div>
            <div class="vaszon" id="vaszon"><div class="toltes">${t("loading_3d")}</div></div>
            <div class="nezetek">
                ${["front", "back", "side", "spin"].map(n => `<button data-n="${n}">${t(n)}</button>`).join("")}
            </div>
        </div>
        <aside class="panel">
            <h2>${t("customize")}</h2>
            <h4>${t("shirt")}</h4>
            <div class="mezvalaszto">${MEZEK.map(m => `<button data-id="${m.id}" title="${esc(m.nev[nyelv])}">${mezKep(m)}</button>`).join("")}</div>
            <h4>${t("size")}</h4>
            <div class="meretek">${MERETEK.map(m => `<button class="meret ${m === szerk.meret ? "valasztott" : ""}" data-m="${m}">${m}</button>`).join("")}</div>
            <div class="mezok">
                <label>${t("name_label")}<input id="szNev" maxlength="12" value="${esc(szerk.nev)}"></label>
                <label class="kicsi">${t("number")}<input id="szSzam" maxlength="2" inputmode="numeric" value="${esc(szerk.szam)}"></label>
            </div>
            <p class="hiba" id="szHiba"></p>
            <h4>${t("print_color")}</h4>
            <div class="szinek">${szinek.map(c => `<button data-c="${c}" style="background:${c}" class="${c === szerk.szin ? "valasztott" : ""}"></button>`).join("")}</div>
            <h4>${t("font")}</h4>
            <div class="betuk">${["classic", "modern", "retro"].map(b => `<button data-b="${b}" class="${b === szerk.betu ? "valasztott" : ""}">${t("font_" + b)}</button>`).join("")}</div>
            <div class="osszeg">
                <div><span>${t("shirt")}</span><span id="szMezAr"></span></div>
                <div><span>${t("printing")}</span><span id="szFelAr"></span></div>
                <div class="vastag"><span>${t("total")}</span><span id="szOssz"></span></div>
            </div>
            <button class="gomb zold szeles" id="szKosar">${t("add_to_cart")}</button>
        </aside>
    </section>`;

    const vaszon = document.getElementById("vaszon");
    try {
        Mez3D.indit(vaszon, szerk);
        vaszon.querySelector(".toltes").remove();
        Mez3D.onInterakcio = () => nezetGomb(null);
        nezetGomb(Mez3D.controls.autoRotate ? "spin" : null);
    } catch (e) {
        // ha nincs WebGL vagy nem jött le a three.js, akkor egy sima kép jelenik meg
        vaszon.innerHTML = `<div class="tartalek">${mezKep(MEZEK.find(m => m.id === szerk.mezId), true)}<p>${t("error_3d")}</p></div>`;
    }

    let utolsoMez = null;
    const frissit = () => {
        const mez = MEZEK.find(m => m.id === szerk.mezId);
        document.getElementById("szMezNev").textContent = `${mez.nev[nyelv]} ${mez.szezon}`;
        if (utolsoMez !== mez.id) {
            const f = document.getElementById("szFelirat");
            f.textContent = mez.csapat;
            f.classList.remove("uj");
            void f.offsetWidth;
            f.classList.add("uj");
            utolsoMez = mez.id;
        }
        oldal.querySelectorAll(".mezvalaszto button").forEach(b => b.classList.toggle("valasztott", +b.dataset.id === szerk.mezId));
        const felirat = (szerk.nevJo && szerk.nev) || (szerk.szamJo && szerk.szam) ? FELIRAT_AR : 0;
        szamol(document.getElementById("szMezAr"), mez.ar);
        szamol(document.getElementById("szFelAr"), felirat);
        szamol(document.getElementById("szOssz"), mez.ar + felirat);
        const jo = szerk.nevJo && szerk.szamJo;
        document.getElementById("szKosar").disabled = !jo;
        Mez3D.frissit();
    };

    const ellenoriz = () => {
        const nevInput = document.getElementById("szNev"), szamInput = document.getElementById("szSzam");
        szerk.nev = nevInput.value.trim();
        szerk.szam = szamInput.value.trim();
        let hiba = "";
        szerk.nevJo = true;
        szerk.szamJo = true;
        if (szerk.nev && !/^[A-Za-zÁÉÍÓÖŐÚÜŰáéíóöőúüű ]+$/.test(szerk.nev)) { szerk.nevJo = false; hiba = t("only_letters"); }
        else if (szerk.nev && tiltottE(szerk.nev)) { szerk.nevJo = false; hiba = t("bad_word"); }
        if (szerk.szam && (!/^\d+$/.test(szerk.szam) || +szerk.szam < 1 || +szerk.szam > 99)) { szerk.szamJo = false; hiba = hiba || t("number_range"); }
        nevInput.classList.toggle("rossz", !szerk.nevJo);
        szamInput.classList.toggle("rossz", !szerk.szamJo);
        document.getElementById("szHiba").textContent = hiba;
        frissit();
    };

    document.getElementById("szNev").addEventListener("input", ellenoriz);
    document.getElementById("szSzam").addEventListener("input", ellenoriz);
    const hatra = () => { if (Mez3D.renderer) { Mez3D.nezet("back"); nezetGomb("back"); } };
    document.getElementById("szNev").addEventListener("focus", hatra);
    document.getElementById("szSzam").addEventListener("focus", hatra);
    oldal.querySelectorAll(".mezvalaszto button").forEach(b => b.onclick = () => { szerk.mezId = +b.dataset.id; frissit(); });
    oldal.querySelectorAll(".panel .meret").forEach(b => b.onclick = () => {
        oldal.querySelectorAll(".panel .meret").forEach(x => x.classList.remove("valasztott"));
        b.classList.add("valasztott");
        szerk.meret = b.dataset.m;
    });
    oldal.querySelectorAll(".szinek button").forEach(b => b.onclick = () => {
        oldal.querySelectorAll(".szinek button").forEach(x => x.classList.remove("valasztott"));
        b.classList.add("valasztott");
        szerk.szin = b.dataset.c;
        frissit();
    });
    oldal.querySelectorAll(".betuk button").forEach(b => b.onclick = () => {
        oldal.querySelectorAll(".betuk button").forEach(x => x.classList.remove("valasztott"));
        b.classList.add("valasztott");
        szerk.betu = b.dataset.b;
        frissit();
    });
    oldal.querySelectorAll(".nezetek button").forEach(b => b.onclick = () => {
        if (!Mez3D.renderer) return;
        const forog = Mez3D.nezet(b.dataset.n);
        nezetGomb(b.dataset.n === "spin" ? (forog ? "spin" : null) : b.dataset.n);
    });
    document.getElementById("szKosar").onclick = () => {
        const nev = szerk.nevJo ? szerk.nev.toUpperCase() : "";
        const szam = szerk.szamJo ? szerk.szam : "";
        kosarba({ mezId: szerk.mezId, meret: szerk.meret, db: 1, nev, szam, szin: nev || szam ? szerk.szin : "", betu: nev || szam ? szerk.betu : "" });
    };
    ellenoriz();
    if (document.fonts) document.fonts.ready.then(() => Mez3D.frissit());
}

function nezetGomb(n) {
    oldal.querySelectorAll(".nezetek button").forEach(x => x.classList.toggle("valasztott", x.dataset.n === n));
}

function kosarOldal() {
    if (kosar.length === 0) {
        oldal.innerHTML = `<section class="tartalom"><h1 class="oldalcim">${t("cart")}</h1>
            <div class="ures">${IKONOK.mez}<p>${t("cart_empty")}</p>
            <a class="gomb zold" href="#shirts">${t("back_to_shirts")} <span class="nyil">&rarr;</span></a></div></section>`;
        return;
    }
    const osszes = kosar.reduce((s, k) => s + tetelAr(k), 0);
    const szallitas = 1990;
    oldal.innerHTML = `
    <section class="tartalom">
        <h1 class="oldalcim">${t("cart")}</h1>
        <div class="kosar">
            <div>
                ${kosar.map((k, i) => {
                    const mez = MEZEK.find(m => m.id === k.mezId);
                    const felirat = k.nev || k.szam;
                    return `<div class="tetel felbukkan" style="--i:${i}">
                        <div class="tetel-kep">${felirat ? mezKep(mez, true, k) : mezKep(mez)}</div>
                        <div class="tetel-adat">
                            <strong>${esc(mez.nev[nyelv])}</strong>
                            <span class="halvany">${t("size")}: ${k.meret}</span>
                            <span class="halvany">${t("printing")}: ${k.nev || k.szam ? esc((k.nev + " " + k.szam).trim()) : t("no_printing")}</span>
                            <button class="link" data-torol="${i}">${t("delete")}</button>
                        </div>
                        <div class="darab"><button data-le="${i}">&minus;</button><span>${k.db}</span><button data-fel="${i}">+</button></div>
                        <div class="tetel-ar">${ar(tetelAr(k))}</div>
                    </div>`;
                }).join("")}
                <a href="#shirts" class="link">${t("back_to_shirts")}</a>
            </div>
            <aside class="osszesito">
                <h3>${t("summary")}</h3>
                <div><span>${t("shirts")}</span><span>${ar(osszes)}</span></div>
                <div><span>${t("shipping")}</span><span>${ar(szallitas)}</span></div>
                <div class="vastag"><span>${t("total")}</span><span>${ar(osszes + szallitas)}</span></div>
                <button class="gomb zold szeles" id="penztar">${t("checkout")} <span class="nyil">&rarr;</span></button>
            </aside>
        </div>
    </section>`;
    oldal.querySelectorAll("[data-torol]").forEach(b => b.onclick = () => { kosar.splice(+b.dataset.torol, 1); kosarFrissit(); kosarOldal(); });
    oldal.querySelectorAll("[data-le]").forEach(b => b.onclick = () => { const k = kosar[+b.dataset.le]; k.db = Math.max(1, k.db - 1); kosarFrissit(); kosarOldal(); });
    oldal.querySelectorAll("[data-fel]").forEach(b => b.onclick = () => { const k = kosar[+b.dataset.fel]; k.db = Math.min(10, k.db + 1); kosarFrissit(); kosarOldal(); });
    document.getElementById("penztar").onclick = () => uzenet(t("checkout_soon"));
    figyel();
}

/* ---------- útvonalak és nyelv ---------- */

// a .felbukkan elemek akkor jelennek meg, amikor a képernyőre görgetnek
let megfigyelo = null;
function figyel() {
    if (!("IntersectionObserver" in window)) {
        document.querySelectorAll(".felbukkan").forEach(el => el.classList.add("latszik"));
        return;
    }
    if (!megfigyelo) {
        megfigyelo = new IntersectionObserver(bejegyzesek => bejegyzesek.forEach(b => {
            if (b.isIntersecting) { b.target.classList.add("latszik"); megfigyelo.unobserve(b.target); }
        }), { threshold: 0.12 });
    }
    document.querySelectorAll(".felbukkan:not(.latszik)").forEach(el => megfigyelo.observe(el));
}

function utvonal() {
    Mez3D.leallit();
    clearInterval(heroIdo);
    const [nev, param] = (location.hash.slice(1) || "home").split("/");
    document.querySelectorAll("[data-nav]").forEach(a => a.classList.toggle("aktiv", a.dataset.nav === nev));
    document.getElementById("menu").classList.remove("nyitva");
    if (nev === "shirts") mezek();
    else if (nev === "product") termek(+param);
    else if (nev === "editor") szerkeszto(+param);
    else if (nev === "cart") kosarOldal();
    else fooldal();
    document.getElementById("hamburger").classList.remove("nyitva");
    oldal.classList.remove("belep");
    void oldal.offsetWidth;
    oldal.classList.add("belep");
    figyel();
    window.scrollTo(0, 0);
}

function nyelvBeallit(uj) {
    nyelv = uj;
    ment("mw_nyelv", nyelv);
    document.documentElement.lang = nyelv;
    document.querySelectorAll("[data-i18n]").forEach(el => el.textContent = t(el.dataset.i18n));
    document.querySelectorAll("[data-i18n-ph]").forEach(el => el.placeholder = t(el.dataset.i18nPh));
    document.querySelectorAll("#nyelvvalto button").forEach(b => b.classList.toggle("aktiv", b.dataset.lang === nyelv));
}

document.querySelectorAll("#nyelvvalto button").forEach(b => b.addEventListener("click", () => {
    nyelvBeallit(b.dataset.lang);
    utvonal();
}));
document.getElementById("hamburger").onclick = () => {
    document.getElementById("menu").classList.toggle("nyitva");
    document.getElementById("hamburger").classList.toggle("nyitva");
};

window.addEventListener("scroll", () => {
    document.querySelector(".fejlec").classList.toggle("gorgetve", window.scrollY > 10);
}, { passive: true });
document.getElementById("kereso").addEventListener("input", e => {
    szuro.kereses = e.target.value.trim();
    if (!location.hash.startsWith("#shirts")) location.hash = "#shirts";
    else listaRajzol();
});
window.addEventListener("hashchange", utvonal);

nyelvBeallit(nyelv);
kosarFrissit();
utvonal();
