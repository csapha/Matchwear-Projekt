// Matchwear, új design. Ugyanazt tudja, mint a régi prototípus (../index.html), csak más a kinézete.
// Közös fájlok a régivel: ../js/adatok.js, ../js/kozos.js, ../js/mez3d.js

// az új oldalhoz kellő plusz szövegek
const UJ_SZOVEGEK = {
    en: {
        hero_title: "Football shirts with 3D try-on",
        hero_p: "Pick a shirt, put your name and number on the back and spin it around in 3D before you order.",
        name_num: "Name and number",
        new_t: "New in", popular_t: "Popular", by_type_t: "Shop by type", shirt_1: "shirt", shirt_n: "shirts", all: "All",
        cta_title: "Name and number on the back", cta_name: "Name", cta_btn: "See it in 3D",
        league: "League", season: "Season", material: "Material", material_v: "100% recycled polyester",
        footer_text: "Football shirt webshop with a 3D try-on.", footer_shop: "Shop",
        sold_out: "Sold out",
        view: "View",
        theme_dark: "Dark mode", theme_light: "Light mode",
    },
    hu: {
        hero_title: "Focimezek 3D mezpróbával",
        hero_p: "Válassz mezt, írd a hátára a neved és a számod, és forgasd körbe 3D-ben, mielőtt megrendeled.",
        name_num: "Név és szám",
        new_t: "Újdonságok", popular_t: "Népszerű", by_type_t: "Vásárolj típus szerint", shirt_1: "mez", shirt_n: "mez", all: "Összes",
        cta_title: "Név és szám a mez hátára", cta_name: "Név", cta_btn: "Megnézem 3D-ben",
        league: "Liga", season: "Szezon", material: "Anyag", material_v: "100% újrahasznosított poliészter",
        footer_text: "Focimez webshop 3D mezpróbával.", footer_shop: "Bolt",
        sold_out: "Elfogyott",
        view: "Nézet",
        theme_dark: "Sötét mód", theme_light: "Világos mód",
    },
};
Object.keys(UJ_SZOVEGEK).forEach(l => Object.assign(SZOVEGEK[l], UJ_SZOVEGEK[l]));

let nyelv = olvas("mw_nyelv", "en");
let kosar = olvas("mw_kosar", []);
const oldal = document.getElementById("oldal");

// a főoldal időzítői, oldalváltáskor ezeket le kell állítani
let idozitok = [];
function kesobb(fn, ms) { idozitok.push(setTimeout(fn, ms)); }
function takarit() {
    idozitok.forEach(clearTimeout);
    idozitok = [];
}

/* ---------- segédfüggvények (a közösek a ../js/kozos.js-ben vannak) ---------- */

// a mez hátára írt felirat színe: csíkos mezen fehér, egyébként a szegély színe
function feliratSzin(mez) {
    return mez.csikos ? "#FFFFFF" : mez.szegely;
}

function minta(mez, nev = "", szam = "10") {
    return { nev, szam, szin: feliratSzin(mez), betu: "classic" };
}

// kétoldalú mez: elöl és hátul, a .forditva osztálytól megfordul
function fordito(mez, felirat) {
    return `<div class="fordito"><div class="lap elol">${mezKep(mez)}</div><div class="lap hatul">${mezKep(mez, true, felirat)}</div></div>`;
}

function nevJoE(nev) {
    return !nev || (/^[A-Za-zÁÉÍÓÖŐÚÜŰáéíóöőúüű ]+$/.test(nev) && !tiltottE(nev));
}

function szamJoE(szam) {
    return !szam || (/^\d+$/.test(szam) && +szam >= 1 && +szam <= 99);
}

// egy gombsorban csak a kiválasztott gomb kapja meg a .valasztott osztályt
function valaszt(gombok, gomb) {
    gombok.forEach(x => x.classList.toggle("valasztott", x === gomb));
}

/* ---------- közös elemek ---------- */

function kartya(mez) {
    return `<a class="kartya" href="#product/${mez.id}" data-id="${mez.id}" style="--hatter:${mez.hatter}">
        <div class="kartya-kep">
            <span class="kartya-liga">${esc(mez.liga)}</span>
            <div class="mez-doboz">${fordito(mez, minta(mez))}</div>
        </div>
        <div class="kartya-alj">
            <div><h3>${esc(mez.csapat)}</h3><p>${t("type_" + mez.tipus)}, ${mez.szezon}</p></div>
            <span class="kartya-ar">${ar(mez.ar)}</span>
        </div>
    </a>`;
}

/* ---------- főoldal ---------- */

function fooldal() {
    let hi = 1;
    const kezdo = MEZEK[hi];
    oldal.innerHTML = `
    <section class="hero">
        <div class="hero-szoveg">
            <h1 class="nagy">${t("hero_title")}</h1>
            <p class="bevezeto">${t("hero_p")}</p>
            <div class="gombsor">
                <a class="gomb fo" href="#editor/2"><span>${t("hero_btn")}</span></a>
                <a class="gomb vonalas" href="#shirts"><span>${t("all_shirts")}</span></a>
            </div>
        </div>
        <div class="hero-jobb">
            <div class="hero-tabla" id="heroTabla" style="--hatter:${kezdo.hatter}">
                <a class="hero-mez" id="heroMez" href="#editor/${kezdo.id}" aria-label="${esc(t("hero_btn"))}">
                    ${fordito(kezdo, minta(kezdo, "KOVÁCS"))}
                </a>
                <div class="hero-cimke" id="heroCimke"></div>
            </div>
            <div class="hero-valaszto" id="heroValaszto">${MEZEK.map((m, i) => `<button data-i="${i}" style="--a:${m.szin};--b:${m.szegely}" aria-label="${esc(m.csapat)}"></button>`).join("")}</div>
        </div>
    </section>

    <section class="szakasz">
        <div class="szakasz-fej"><h2>${t("new_t")}</h2><a class="nyil-link" href="#shirts">${t("all_shirts")} <i>&rarr;</i></a></div>
        <div class="racs negy">${MEZEK.slice(0, 4).map(kartya).join("")}</div>
    </section>

    <section class="szakasz">
        <div class="szakasz-fej"><h2>${t("popular_t")}</h2><a class="nyil-link" href="#shirts">${t("all_shirts")} <i>&rarr;</i></a></div>
        <div class="racs negy">${MEZEK.slice(4, 8).map(kartya).join("")}</div>
    </section>

    <section class="szakasz">
        <div class="szakasz-fej"><h2>${t("by_type_t")}</h2></div>
        <div class="tipus-csempek">${tipusCsempek()}</div>
    </section>

    <section class="cta">
        <div class="cta-belso">
            <div>
                <h2 class="nagy">${t("cta_title")}</h2>
            </div>
            <form class="cta-urlap" id="ctaUrlap" novalidate>
                <div class="cta-mez" id="ctaMez" style="--hatter:${MEZEK[1].hatter}">${mezKep(MEZEK[1], true, minta(MEZEK[1], "", ""))}</div>
                <div class="cta-mezok">
                    <label><span class="mono">${t("cta_name")}</span><input id="ctaNev" maxlength="12" autocomplete="off" placeholder="KOVÁCS"></label>
                    <label><span class="mono">${t("number")}</span><input id="ctaSzam" maxlength="2" inputmode="numeric" autocomplete="off" placeholder="10"></label>
                    <p class="hiba" id="ctaHiba"></p>
                </div>
                <button class="gomb fo szeles" type="submit"><span>${t("cta_btn")}</span></button>
            </form>
        </div>
    </section>`;

    tipusLinkek();
    heroIndit(hi);
    ctaIndit();
}

// "Vásárolj típus szerint": egy csempe típusonként (hazai, idegenbeli, retro), egy jellemző mezzel
function tipusCsempek() {
    return ["home", "away", "retro"].map((ti, i) => {
        const lista = MEZEK.filter(m => m.tipus === ti);
        const pelda = lista.find(m => !m.csikos) || lista[0];
        return `<a class="tipus-csempe" href="#shirts" data-tipus="${ti}" style="--hatter:${pelda.hatter}">
            <div class="tipus-kep">${mezKep(pelda)}</div>
            <div class="tipus-szoveg"><strong>${t("type_" + ti)}</strong><span>${lista.length} ${t(lista.length === 1 ? "shirt_1" : "shirt_n")}</span></div>
        </a>`;
    }).join("");
}

function tipusLinkek() {
    oldal.querySelectorAll("[data-tipus]").forEach(a => a.addEventListener("click", () => {
        szuro.tipus = [a.dataset.tipus];
        szuro.kereses = "";
        document.getElementById("kereso").value = "";
    }));
}

// hero: a mez pár másodpercenként megfordul (hátul név és szám), aztán a következő csapatra vált
function heroIndit(kezdoIndex) {
    let hi = kezdoIndex;
    const tabla = document.getElementById("heroTabla");
    const link = document.getElementById("heroMez");
    const ford = tabla.querySelector(".fordito");
    const elol = ford.querySelector(".elol"), hatul = ford.querySelector(".hatul");
    const cimke = document.getElementById("heroCimke");
    const gombok = [...document.querySelectorAll("#heroValaszto button")];
    const HOSSZ = 2600;

    const cimkeIr = mez => {
        cimke.innerHTML = `<div><span class="mono">${esc(mez.liga)}, ${t("type_" + mez.tipus)}</span><strong>${esc(mez.csapat)}</strong></div><span class="mono">${ar(mez.ar)}</span>`;
    };
    const pottyok = () => gombok.forEach((g, i) => {
        g.classList.remove("aktiv");
        if (i === hi) { void g.offsetWidth; g.classList.add("aktiv"); }
    });

    const valt = i => {
        hi = i;
        const mez = MEZEK[i];
        tabla.style.setProperty("--hatter", mez.hatter);
        link.href = "#editor/" + mez.id;
        cimkeIr(mez);
        pottyok();
        if (ford.classList.contains("forditva")) {
            // a hátoldal látszik: az elejét lecseréljük, és visszafordul
            elol.innerHTML = mezKep(mez);
            ford.classList.remove("forditva");
            kesobb(() => { hatul.innerHTML = mezKep(mez, true, minta(mez, "KOVÁCS")); }, 1000);
        } else {
            link.classList.add("ki");
            kesobb(() => {
                elol.innerHTML = mezKep(mez);
                hatul.innerHTML = mezKep(mez, true, minta(mez, "KOVÁCS"));
                link.classList.remove("ki");
            }, 280);
        }
    };

    const ciklus = () => {
        kesobb(() => {
            ford.classList.add("forditva");
            kesobb(() => { valt((hi + 1) % MEZEK.length); ciklus(); }, HOSSZ);
        }, HOSSZ);
    };

    gombok.forEach((g, i) => g.addEventListener("click", () => {
        if (i === hi) return;
        idozitok.forEach(clearTimeout);
        idozitok = [];
        valt(i);
        ciklus();
    }));

    cimkeIr(MEZEK[hi]);
    pottyok();
    ciklus();
}

// a sötét sávban beírt név és szám rögtön látszik a kis mezen, és innen megy tovább a szerkesztőbe
function ctaIndit() {
    const nev = document.getElementById("ctaNev"), szam = document.getElementById("ctaSzam");
    const kep = document.getElementById("ctaMez"), hiba = document.getElementById("ctaHiba");
    const mez = MEZEK[1];
    const frissit = () => {
        const n = nev.value.trim(), s = szam.value.trim();
        const nj = nevJoE(n), sj = szamJoE(s);
        nev.classList.toggle("rossz", !nj);
        szam.classList.toggle("rossz", !sj);
        hiba.textContent = !nj ? (tiltottE(n) ? t("bad_word") : t("only_letters")) : (!sj ? t("number_range") : "");
        kep.innerHTML = mezKep(mez, true, minta(mez, nj ? n.toUpperCase() : "", sj ? s : ""));
    };
    nev.addEventListener("input", frissit);
    szam.addEventListener("input", frissit);
    document.getElementById("ctaUrlap").addEventListener("submit", e => {
        e.preventDefault();
        const n = nev.value.trim(), s = szam.value.trim();
        if (!nevJoE(n) || !szamJoE(s)) return;
        szerk.nev = n;
        szerk.szam = s;
        location.hash = "#editor/" + mez.id;
    });
}

/* ---------- mezek listája ---------- */

let szuro = { tipus: [], kereses: "" };

function mezek() {
    const tipusok = ["home", "away", "retro"];
    oldal.innerHTML = `
    <section class="lap-fej">
        <p class="kicker">Matchwear / ${t("shirts")}</p>
        <h1 class="nagy">${t("shirts")}</h1>
    </section>
    <section class="szuro-sor">
        <div class="chipek" id="chipek">
            <button data-t="" class="${szuro.tipus.length ? "" : "valasztott"}">${t("all")}</button>
            ${tipusok.map(ti => `<button data-t="${ti}" class="${szuro.tipus.includes(ti) ? "valasztott" : ""}">${t("type_" + ti)}</button>`).join("")}
        </div>
        <label class="kereso kereso-lap">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M20 20l-4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
            <input type="text" id="kereso2" value="${esc(szuro.kereses)}" placeholder="${esc(t("search_ph"))}">
        </label>
    </section>
    <section class="szakasz szakasz-lista">
        <div class="racs" id="mezRacs">${MEZEK.map(kartya).join("")}</div>
        <p class="nincs" id="nincs" hidden>${t("no_results")}</p>
    </section>`;

    const chipek = [...oldal.querySelectorAll("#chipek button")];
    chipek.forEach(c => c.addEventListener("click", () => {
        if (!c.dataset.t) szuro.tipus = [];
        else if (szuro.tipus.includes(c.dataset.t)) szuro.tipus = szuro.tipus.filter(x => x !== c.dataset.t);
        else szuro.tipus.push(c.dataset.t);
        chipek.forEach(x => x.classList.toggle("valasztott", x.dataset.t ? szuro.tipus.includes(x.dataset.t) : !szuro.tipus.length));
        listaSzur();
    }));
    document.getElementById("kereso2").addEventListener("input", e => {
        szuro.kereses = e.target.value.trim();
        document.getElementById("kereso").value = e.target.value;
        listaSzur();
    });
    listaSzur();
}

// szűrés típus és keresett szöveg szerint
function listaSzur() {
    const racs = document.getElementById("mezRacs");
    if (!racs) return;
    const k = szuro.kereses.toLowerCase();
    const kartyak = [...racs.querySelectorAll(".kartya")];
    let db = 0;
    kartyak.forEach(c => {
        const m = mezById(+c.dataset.id);
        const jo = (szuro.tipus.length === 0 || szuro.tipus.includes(m.tipus)) &&
            (!k || m.csapat.toLowerCase().includes(k) || m.nev[nyelv].toLowerCase().includes(k) || m.liga.toLowerCase().includes(k));
        c.hidden = !jo;
        if (jo) db++;
    });
    document.getElementById("nincs").hidden = db > 0;
}

/* ---------- termékoldal ---------- */

function termek(id) {
    const mez = mezById(id);
    if (!mez) return mezek();
    let meret = null, db = 1;
    const elfogyott = m => m === "XL" && mez.id === 2;
    oldal.innerHTML = `
    <section class="termek">
        <div class="termek-kep">
            <div class="nagy-kep" style="--hatter:${mez.hatter}">
                <div class="mez-doboz" id="termekMez">${fordito(mez, minta(mez))}</div>
                <span class="nagy-kep-cimke mono">${esc(mez.csapat)} ${mez.szezon}</span>
            </div>
            <div class="kep-valto">
                <button class="valasztott" data-k="0">${t("front_img")}</button>
                <button data-k="1">${t("back_img")}</button>
                <a href="#editor/${mez.id}">3D</a>
            </div>
        </div>
        <div class="termek-adat">
            <p class="kicker">${t("shirts")} / ${esc(mez.liga)}</p>
            <h1 class="cim">${esc(mez.nev[nyelv])}</h1>
            <div class="ar-sor"><span class="nagy-ar">${ar(mez.ar)}</span><span class="mono halvany">${mez.szezon}</span></div>

            <div class="blokk">
                <div class="blokk-fej"><span>${t("size")}</span><span class="mono halvany" id="meretKiir"></span></div>
                <div class="meretek">${MERETEK.map(m => `<button class="meret" data-m="${m}" ${elfogyott(m) ? `disabled title="${t("sold_out")}"` : ""}>${m}</button>`).join("")}</div>
                <p class="hiba" id="meretHiba"></p>
            </div>

            <div class="blokk">
                <div class="blokk-fej"><span>${t("quantity")}</span></div>
                <div class="vasarlas">
                    <div class="darab"><button id="minusz" aria-label="-">&minus;</button><span id="db">1</span><button id="plusz" aria-label="+">+</button></div>
                    <button class="gomb sotet" id="kosarGomb"><span>${t("add_to_cart")}</span></button>
                </div>
            </div>

            <a class="gomb fo szeles" href="#editor/${mez.id}"><span>${t("view_3d")}</span></a>
            <p class="mono halvany kis">${t("printing_info")} +${ar(FELIRAT_AR)}</p>

            <dl class="adatlap">
                <div><dt>${t("league")}</dt><dd>${esc(mez.liga)}</dd></div>
                <div><dt>${t("season")}</dt><dd>${mez.szezon}</dd></div>
                <div><dt>${t("filter_type")}</dt><dd>${t("type_" + mez.tipus)}</dd></div>
                <div><dt>${t("material")}</dt><dd>${t("material_v")}</dd></div>
            </dl>
            <p class="leiras">${t("desc_text")}</p>
        </div>
    </section>`;

    const ford = document.querySelector("#termekMez .fordito");
    const kepGombok = [...oldal.querySelectorAll(".kep-valto button")];
    kepGombok.forEach(b => b.addEventListener("click", () => {
        valaszt(kepGombok, b);
        ford.classList.toggle("forditva", b.dataset.k === "1");
    }));
    const meretGombok = [...oldal.querySelectorAll(".meret")];
    meretGombok.forEach(b => b.addEventListener("click", () => {
        valaszt(meretGombok, b);
        meret = b.dataset.m;
        document.getElementById("meretHiba").textContent = "";
    }));
    const dbEl = document.getElementById("db");
    document.getElementById("minusz").onclick = () => { if (db > 1) { db--; dbEl.textContent = db; } };
    document.getElementById("plusz").onclick = () => { if (db < 10) { db++; dbEl.textContent = db; } };
    document.getElementById("kosarGomb").onclick = () => {
        if (!meret) {
            const h = document.getElementById("meretHiba");
            h.textContent = t("pick_size");
            return;
        }
        kosarba({ mezId: mez.id, meret, db, nev: "", szam: "", szin: "", betu: "" });
    };
}

/* ---------- 3D mezpróba és szerkesztő ---------- */

const szerk = { mezId: 2, meret: "L", nev: "", szam: "", nevJo: true, szamJo: true, szin: "#FFFFFF", betu: "classic" };

function szerkeszto(id) {
    if (mezById(id)) szerk.mezId = id;
    const szinek = ["#FFFFFF", "#111111", "#FDE100", "#1DB954", "#C8102E"];
    oldal.innerHTML = `
    <section class="szerk">
        <div class="szinpad">
            <div class="szinpad-fej">
                <span class="mono" id="szMezNev"></span>
                <span class="mono halvany">${t("rotate_hint")}</span>
            </div>
            <div class="vaszon" id="vaszon"><div class="toltes mono">${t("loading_3d")}</div></div>
            <div class="nezetek">${["front", "back", "side", "spin"].map(n => `<button data-n="${n}">${t(n)}</button>`).join("")}</div>
        </div>
        <aside class="panel">
            <h2 class="cim">${t("customize")}</h2>
            <div class="panel-sor">
                <header><h4>${t("shirt")}</h4></header>
                <div class="mezvalaszto">${MEZEK.map(m => `<button data-id="${m.id}" title="${esc(m.nev[nyelv])}" style="--hatter:${m.hatter}">${mezKep(m)}</button>`).join("")}</div>
            </div>
            <div class="panel-sor">
                <header><h4>${t("size")}</h4></header>
                <div class="meretek">${MERETEK.map(m => `<button class="meret ${m === szerk.meret ? "valasztott" : ""}" data-m="${m}">${m}</button>`).join("")}</div>
            </div>
            <div class="panel-sor">
                <header><h4>${t("name_num")}</h4></header>
                <div class="mezok">
                    <input id="szNev" maxlength="12" autocomplete="off" placeholder="KOVÁCS" value="${esc(szerk.nev)}" aria-label="${esc(t("name_label"))}">
                    <input id="szSzam" maxlength="2" inputmode="numeric" autocomplete="off" placeholder="10" value="${esc(szerk.szam)}" aria-label="${esc(t("number"))}">
                </div>
                <p class="hiba" id="szHiba"></p>
            </div>
            <div class="panel-sor">
                <header><h4>${t("print_color")}</h4></header>
                <div class="szinek">${szinek.map(c => `<button data-c="${c}" style="--c:${c}" class="${c === szerk.szin ? "valasztott" : ""}" aria-label="${c}"></button>`).join("")}</div>
            </div>
            <div class="panel-sor">
                <header><h4>${t("font")}</h4></header>
                <div class="betuk">${["classic", "modern", "retro"].map(b => `<button data-b="${b}" class="${b === szerk.betu ? "valasztott" : ""}" style="font-family:${BETUK[b].csalad};font-weight:${BETUK[b].vastag}">${t("font_" + b)}</button>`).join("")}</div>
            </div>
            <div class="osszeg">
                <div><span>${t("shirt")}</span><span id="szMezAr"></span></div>
                <div><span>${t("printing")}</span><span id="szFelAr"></span></div>
                <div class="vastag"><span>${t("total")}</span><span id="szOssz"></span></div>
            </div>
            <button class="gomb fo szeles" id="szKosar"><span>${t("add_to_cart")}</span></button>
        </aside>
    </section>`;

    const vaszon = document.getElementById("vaszon");
    const nezetSor = oldal.querySelector(".nezetek");
    const nezetGomb = n => {
        nezetSor.querySelectorAll("button").forEach(x => x.classList.toggle("valasztott", x.dataset.n === n));
    };
    try {
        Mez3D.indit(vaszon, szerk, true); // true: a Blenderes bábu
        vaszon.querySelector(".toltes").remove();
        Mez3D.onInterakcio = () => nezetGomb(null);
        nezetGomb(Mez3D.controls.autoRotate ? "spin" : null);
    } catch (e) {
        // ha nincs WebGL vagy nem jött le a three.js, akkor egy sima kép jelenik meg
        vaszon.innerHTML = `<div class="tartalek">${mezKep(mezById(szerk.mezId), true)}<p>${t("error_3d")}</p></div>`;
    }

    const frissit = () => {
        const mez = mezById(szerk.mezId);
        document.getElementById("szMezNev").textContent = `${mez.nev[nyelv]} ${mez.szezon}`;
        oldal.querySelectorAll(".mezvalaszto button").forEach(b => b.classList.toggle("valasztott", +b.dataset.id === szerk.mezId));
        const felirat = (szerk.nevJo && szerk.nev) || (szerk.szamJo && szerk.szam) ? FELIRAT_AR : 0;
        document.getElementById("szMezAr").textContent = ar(mez.ar);
        document.getElementById("szFelAr").textContent = ar(felirat);
        document.getElementById("szOssz").textContent = ar(mez.ar + felirat);
        document.getElementById("szKosar").disabled = !(szerk.nevJo && szerk.szamJo);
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
        if (!szamJoE(szerk.szam)) { szerk.szamJo = false; hiba = hiba || t("number_range"); }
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
    const meretGombok = [...oldal.querySelectorAll(".panel .meret")];
    meretGombok.forEach(b => b.onclick = () => { valaszt(meretGombok, b); szerk.meret = b.dataset.m; });
    const szinGombok = [...oldal.querySelectorAll(".szinek button")];
    szinGombok.forEach(b => b.onclick = () => { valaszt(szinGombok, b); szerk.szin = b.dataset.c; frissit(); });
    const betuGombok = [...oldal.querySelectorAll(".betuk button")];
    betuGombok.forEach(b => b.onclick = () => { valaszt(betuGombok, b); szerk.betu = b.dataset.b; frissit(); });
    nezetSor.querySelectorAll("button").forEach(b => b.onclick = () => {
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
    if (document.fonts) document.fonts.ready.then(() => { if (Mez3D.renderer) Mez3D.frissit(); });
}

/* ---------- kosár oldal ---------- */

function kosarOldal() {
    const fej = `<section class="lap-fej">
        <p class="kicker">Matchwear / ${t("cart")}</p>
        <h1 class="nagy">${t("cart")}</h1>
    </section>`;
    if (kosar.length === 0) {
        oldal.innerHTML = fej + `<section class="ures">
            <div class="ures-mez">${mezKep(sotetE() ? { szin: "#23272E", szegely: "#3A3F47" } : { szin: "#E7E4DC", szegely: "#C9C4B8" })}</div>
            <p>${t("cart_empty")}</p>
            <a class="gomb fo" href="#shirts"><span>${t("back_to_shirts")}</span></a>
        </section>`;
        return;
    }
    const szallitas = 1990;
    oldal.innerHTML = fej + `
    <section class="kosar">
        <div class="tetelek">
            ${kosar.map((k, i) => {
                const mez = mezById(k.mezId);
                const felirat = k.nev || k.szam;
                return `<div class="tetel">
                    <a class="tetel-kep" href="#product/${mez.id}" style="--hatter:${mez.hatter}">${felirat ? mezKep(mez, true, k) : mezKep(mez)}</a>
                    <div class="tetel-adat">
                        <strong>${esc(mez.nev[nyelv])}</strong>
                        <span class="mono halvany">${t("size")}: ${k.meret}, ${t("printing")}: ${felirat ? esc((k.nev + " " + k.szam).trim()) : t("no_printing")}</span>
                        <button class="link" data-torol>${t("delete")}</button>
                    </div>
                    <div class="darab kicsi"><button data-le aria-label="-">&minus;</button><span>${k.db}</span><button data-fel aria-label="+">+</button></div>
                    <div class="tetel-ar mono"></div>
                </div>`;
            }).join("")}
            <a href="#shirts" class="nyil-link vissza"><i>&larr;</i> ${t("back_to_shirts")}</a>
        </div>
        <aside class="nyugta">
            <h2 class="nyugta-cim">${t("summary")}</h2>
            <div class="nyugta-sorok" id="nyugtaSorok"></div>
            <div class="nyugta-sor"><span>${t("shipping")}</span><span>${ar(szallitas)}</span></div>
            <div class="nyugta-sor osszesen"><span>${t("total")}</span><span id="nyOssz"></span></div>
            <button class="gomb fo szeles" id="penztar"><span>${t("checkout")}</span></button>
        </aside>
    </section>`;

    const osszegek = () => {
        const osszes = kosar.reduce((s, k) => s + tetelAr(k), 0);
        document.getElementById("nyugtaSorok").innerHTML = kosar.map(k =>
            `<div class="nyugta-sor"><span>${k.db} × ${esc(mezById(k.mezId).csapat)} ${k.meret}${k.nev || k.szam ? " +" : ""}</span><span>${ar(tetelAr(k))}</span></div>`).join("");
        document.getElementById("nyOssz").textContent = ar(osszes + szallitas);
    };

    oldal.querySelectorAll(".tetel").forEach((sor, i) => {
        const k = kosar[i];
        const dbEl = sor.querySelector(".darab span"), arEl = sor.querySelector(".tetel-ar");
        arEl.textContent = ar(tetelAr(k));
        const valtoztat = d => {
            const uj = Math.min(10, Math.max(1, k.db + d));
            if (uj === k.db) return;
            k.db = uj;
            dbEl.textContent = uj;
            arEl.textContent = ar(tetelAr(k));
            kosarFrissit();
            osszegek();
        };
        sor.querySelector("[data-le]").onclick = () => valtoztat(-1);
        sor.querySelector("[data-fel]").onclick = () => valtoztat(1);
        sor.querySelector("[data-torol]").onclick = () => {
            kosar.splice(kosar.indexOf(k), 1);
            kosarFrissit();
            if (!kosar.length) { kosarOldal(); return; }
            sor.remove();
            osszegek();
        };
    });
    document.getElementById("penztar").onclick = () => uzenet(t("checkout_soon"));
    osszegek();
}

/* ---------- útvonalak, oldalváltás ---------- */

function megjelenit() {
    Mez3D.leallit();
    takarit();
    const [nev, param] = (location.hash.slice(1) || "home").split("/");
    document.querySelectorAll("[data-nav]").forEach(a => a.classList.toggle("aktiv", a.dataset.nav === nev));
    menuZar();
    document.body.dataset.lap = nev;
    if (nev === "shirts") mezek();
    else if (nev === "product") termek(+param);
    else if (nev === "editor") szerkeszto(+param);
    else if (nev === "cart") kosarOldal();
    else fooldal();
    cimekIgazit();
    window.scrollTo(0, 0);
}

// a nagy címekben egy hosszú szó (pl. MEZPRÓBÁVAL) nem mindig fér ki egy sorba,
// ilyenkor addig kisebb lesz a betű, amíg ki nem fér
function cimekIgazit() {
    document.querySelectorAll("#oldal .nagy, #oldal .cim, #oldal .szakasz-fej h2").forEach(el => {
        el.style.fontSize = "";
        for (let i = 0; i < 4 && el.scrollWidth > el.clientWidth + 1; i++) {
            const meret = parseFloat(getComputedStyle(el).fontSize);
            el.style.fontSize = Math.floor(meret * el.clientWidth / el.scrollWidth) + "px";
        }
    });
}

let igazitIdo;
window.addEventListener("resize", () => {
    clearTimeout(igazitIdo);
    igazitIdo = setTimeout(cimekIgazit, 100);
});
document.fonts.ready.then(cimekIgazit);

/* ---------- fejléc, nyelv, menü ---------- */

function nyelvBeallit(uj) {
    nyelv = uj;
    ment("mw_nyelv", nyelv);
    document.documentElement.lang = nyelv;
    document.querySelectorAll("[data-i18n]").forEach(el => el.textContent = t(el.dataset.i18n));
    document.querySelectorAll("[data-i18n-ph]").forEach(el => el.placeholder = t(el.dataset.i18nPh));
    document.querySelectorAll("#nyelvvalto button").forEach(b => b.classList.toggle("aktiv", b.dataset.lang === nyelv));
    temaGombFrissit();
}

/* ---------- világos és sötét mód ---------- */

function sotetE() {
    return document.documentElement.dataset.tema === "sotet";
}

function temaGombFrissit() {
    const g = document.getElementById("temaGomb");
    const felirat = t(sotetE() ? "theme_light" : "theme_dark");
    g.setAttribute("aria-label", felirat);
    g.title = felirat;
}

function temaValt() {
    document.documentElement.dataset.tema = sotetE() ? "vilagos" : "sotet";
    ment("mw_tema", document.documentElement.dataset.tema);
    temaGombFrissit();
    if (location.hash.startsWith("#cart") && !kosar.length) kosarOldal();
}

document.getElementById("temaGomb").addEventListener("click", temaValt);

function menuZar() {
    document.body.classList.remove("menu-nyitva");
    document.getElementById("hamburger").setAttribute("aria-expanded", "false");
}

document.querySelectorAll("#nyelvvalto button").forEach(b => b.addEventListener("click", () => {
    if (b.dataset.lang === nyelv) return;
    nyelvBeallit(b.dataset.lang);
    megjelenit();
}));

document.getElementById("hamburger").onclick = () => {
    const nyitva = document.body.classList.toggle("menu-nyitva");
    document.getElementById("hamburger").setAttribute("aria-expanded", String(nyitva));
};

window.addEventListener("scroll", () => {
    document.getElementById("fejlec").classList.toggle("gorgetve", window.scrollY > 8);
}, { passive: true });

document.getElementById("kereso").addEventListener("input", e => {
    szuro.kereses = e.target.value.trim();
    if (!location.hash.startsWith("#shirts")) location.hash = "#shirts";
    else {
        const k2 = document.getElementById("kereso2");
        if (k2) k2.value = e.target.value;
        listaSzur();
    }
});

window.addEventListener("hashchange", megjelenit);

nyelvBeallit(nyelv);
kosarFrissit();
megjelenit();
