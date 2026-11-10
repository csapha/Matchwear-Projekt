# Matchwear – Figma látványterv generátor

Ez a fejlesztői plugin a `Tervek/04_Design_terv` alapján elkészíti a Matchwear kattintható Figma látványtervét.

## Mit készít?

**Design rendszer**
- Színstílusok és szövegstílusok (Montserrat; ha nem érhető el, Inter)
- Komponensek: ikonok, Mez, Logó, Gomb (Alap + Hover), Méretválasztó, Beviteli mező, Jelölőnégyzet, Kapcsoló, Kedvenc (szív), Rendelés állapot, Fizetési mód (rádió), Termékkártya, Fejléc (desktop + mobil)

**Desktop képernyők (1280 px)**
01 Főoldal · 02 Bejelentkezés · 03 Regisztráció · 04 Terméklista · 05 Termékoldal · 06 3D szerkesztő · 07 Kosár · 08 Pénztár · 09 Profil · 10 Admin · O1 Mérettáblázat (felugró)

**Mobil képernyők (390 × 844, iPhone 14/15)**
M1 Főoldal · M2 Terméklista · M3 Termékoldal · M4 3D szerkesztő · M5 Kosár · M6 Pénztár · M7 Bejelentkezés · M8 Regisztráció · M9 Profil · MO Menü (felugró)

## Interakciók (prototípus)

| Interakció | Hol |
|---|---|
| Kattintásra képernyőváltás | menüpontok, logó, kosár, profil, gombok, termékkártyák |
| Hover (egér fölötte) | minden gomb színe megváltozik |
| Kattintásra állapotváltás | méretek, jelölőnégyzetek, kapcsolók, szív (kedvenc), fizetési mód |
| Felugró ablak (overlay) | Termékoldal → „Size guide” mérettáblázat; mobilon a menü (hamburger) ikon → menü |
| Bezárás | X gomb, „Got it”, mobil menüben a sötét háttérre kattintás |
| Vissza | mobil termékoldalon a „Back” |

**Flow-k (indítópontok):**
- Desktop: *Vásárlás*, *Bejelentkezés*, *Admin*
- Mobil: *Vásárlás*, *Bejelentkezés*

Vásárlás útvonala: Főoldal → Terméklista → Termékoldal → 3D szerkesztő → Kosár → Pénztár → Profil.

## Futtatás

1. Figma asztali app → új, **üres** Design fájl (a jobb felső **Design** gomb).
2. Jobb klikk a vásznon → **Plugins → Development → Matchwear terv generátor → Terv generálása**.
   - Ha még nincs importálva: **Plugins → Development → Import plugin from manifest…**, majd válaszd ki a `Figma_plugin/manifest.json` fájlt.
3. Kb. egy perc, a végén alul megjelenik: „Kész!”

A plugin nem fut le olyan fájlban, amelyben már benne van a terv. Ilyenkor nyiss egy új fájlt.

## Bemutatás

1. Mobilnál: bal oldalt válaszd a Mobil képernyők oldalt → jobb oldali panel **Prototype** fül → **Device: iPhone 14** (vagy 15).
2. Jobb fent **▶** → bal oldalt válaszd ki a flow-t (pl. „Vásárlás – Mobil”).
3. A hosszabb mobil képernyők Present módban görgethetők.

## Beadás és exportálás

- **Link:** **Share** → „Anyone with the link” → **can view** → **Copy link**. Present módban a **Share prototype** a kattintható változat linkje.
- **SVG (mind egyszerre):** jobb klikk a vásznon → **Plugins → Development → Matchwear terv generátor → SVG export (zip)** → **ZIP letöltése**. A `Matchwear_latvanyterv_svg.zip` a Letöltések mappába kerül, benne `design_rendszer`, `desktop` és `mobil` mappák. Ez a menüpont a régi, ikonos oldalneveket is kijavítja.
- **Egyenként (SVG / PNG / PDF):** jelöld ki a képernyő(ke)t → jobb oldali panel alján **Export +** → formátum → **Export**.

Ha a menüben nem jelenik meg a két új menüpont, importáld újra a `manifest.json`-t (**Plugins → Development → Import plugin from manifest…**).
