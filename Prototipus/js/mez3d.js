// 3D mezpróba Three.js segítségével.
// A régi oldalon a próbababu egyszerű testekből áll össze (egyszeruBabu),
// az új oldalon a Blenderben elkészített modellt töltjük be (glbBabu, uj/modell/babu.glb).

const Mez3D = {
    renderer: null, scene: null, camera: null, controls: null,
    babu: null, glb: false, tavolsag: 4.9,
    torzoAnyag: null, ujjAnyag: null, szegelyAnyag: null, shortAnyag: null, zokniAnyag: null,
    vaszon: null, textura: null, allapot: null, fut: false, onInterakcio: null,

    // tarolo: a div, amibe a 3D kép kerül; allapot: a szerkesztő adatai (mez, név, szám, szín, betű)
    // glb: true, ha a Blenderes bábut kérjük (új oldal)
    indit(tarolo, allapot, glb) {
        this.allapot = allapot;
        if (typeof THREE === "undefined" || !THREE.OrbitControls) {
            throw new Error("three.js nem töltött be");
        }
        this.glb = !!(glb && THREE.GLTFLoader && window.BABU_GLB);
        this.tavolsag = this.glb ? 4.2 : 4.9;
        const celY = this.glb ? 0.9 : 0.95;

        const w = tarolo.clientWidth, h = tarolo.clientHeight;
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setSize(w, h);
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.shadowMap.enabled = true;
        tarolo.appendChild(this.renderer.domElement);

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 100);
        this.camera.position.set(0, 1.25, -this.tavolsag);

        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.target.set(0, celY, 0);
        this.controls.enableDamping = true;
        this.controls.enablePan = false;
        this.controls.minDistance = 1.8;
        this.controls.maxDistance = 7;
        this.controls.minPolarAngle = 0.55;
        this.controls.maxPolarAngle = 1.72;
        this.controls.autoRotate = true;
        this.controls.autoRotateSpeed = 1.6;
        this.controls.update();
        // ha a felhasználó megfogja a modellt, leáll az automatikus forgás
        this.controls.addEventListener("start", () => {
            this.controls.autoRotate = false;
            if (this.onInterakcio) this.onInterakcio();
        });

        this.fenyek();
        this.talapzat();
        this.anyagok();
        if (this.glb) this.glbBabu();
        else this.egyszeruBabu();
        this.frissit();
        // a canvas csak a már letöltött betűvel tud írni, ezért betöltés után újrarajzoljuk
        Promise.all(Object.values(BETUK).map(b => document.fonts.load(`${b.vastag} 40px ${b.csalad}`)))
            .then(() => { if (this.fut) this.frissit(); });

        this.fut = true;
        const kor = () => {
            if (!this.fut) return;
            this.controls.update();
            this.renderer.render(this.scene, this.camera);
            requestAnimationFrame(kor);
        };
        kor();

        // ablak átméretezésekor a vászon is igazodik
        this.atmeretez = () => {
            const w2 = tarolo.clientWidth, h2 = tarolo.clientHeight;
            if (!w2 || !h2 || !this.renderer) return;
            this.camera.aspect = w2 / h2;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(w2, h2);
        };
        window.addEventListener("resize", this.atmeretez);
    },

    leallit() {
        this.fut = false;
        if (this.atmeretez) window.removeEventListener("resize", this.atmeretez);
        if (this.renderer) {
            this.renderer.dispose();
            this.renderer.domElement.remove();
        }
        this.renderer = null;
        this.vaszon = null;
        this.onInterakcio = null;
    },

    szin(hex) {
        return new THREE.Color(hex).convertSRGBToLinear();
    },

    fenyek() {
        const s = this.scene;
        s.add(new THREE.HemisphereLight("#dfe7f2", "#1a2436", 0.75));

        // felső reflektor, ez veti az árnyékot a talapzatra
        const fo = new THREE.SpotLight("#ffffff", 1.1, 20, 0.42, 0.7, 1);
        fo.position.set(0, 7.5, 0.4);
        fo.target.position.set(0, 0.8, 0);
        fo.castShadow = true;
        fo.shadow.mapSize.set(1024, 1024);
        s.add(fo, fo.target);

        // elölről, hátulról és a két oldalról is jön egy kis fény
        const helyek = [[1.5, 2.5, 5, 0.5], [-1.5, 2.5, -5, 0.5], [-5, 1.6, 0.6, 0.3], [5, 1.6, -0.6, 0.3]];
        helyek.forEach(([x, y, z, erosseg]) => {
            const feny = new THREE.DirectionalLight("#ffffff", erosseg);
            feny.position.set(x, y, z);
            s.add(feny);
        });
    },

    talapzat() {
        const korong = new THREE.Mesh(
            new THREE.CylinderGeometry(0.68, 0.74, 0.08, 96),
            new THREE.MeshStandardMaterial({ color: this.szin("#2A3A55"), metalness: 0.2, roughness: 0.55 }));
        korong.position.y = -0.04;
        korong.receiveShadow = true;
        this.scene.add(korong);
    },

    // a ruha anyagai: ezek színét a frissit() állítja be a kiválasztott mez szerint
    anyagok() {
        this.shortAnyag = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.7, side: THREE.DoubleSide });
        this.zokniAnyag = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85, side: THREE.DoubleSide });
        this.ujjAnyag = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.72, side: THREE.DoubleSide });
        this.szegelyAnyag = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6, side: THREE.DoubleSide });

        // a mez törzsének anyaga egy canvasból jön, erre rajzoljuk a nevet és a számot
        this.vaszon = document.createElement("canvas");
        this.vaszon.width = 2048;
        this.vaszon.height = 1024;
        this.textura = new THREE.CanvasTexture(this.vaszon);
        this.textura.encoding = THREE.sRGBEncoding;
        if (this.glb) {
            // a glTF fájlban a textúra fejjel lefelé van, és a mez eleje középen körbeér (u=0 és u=1)
            this.textura.flipY = false;
            this.textura.wrapS = THREE.RepeatWrapping;
        }
        this.torzoAnyag = new THREE.MeshStandardMaterial({ map: this.textura, roughness: 0.72, side: THREE.DoubleSide });
    },

    /* ---------- a régi oldal bábuja: egyszerű testekből ---------- */

    egyszeruBabu() {
        const bor = new THREE.MeshStandardMaterial({ color: this.szin("#AEB6C2"), roughness: 0.4 });
        const cipo = new THREE.MeshStandardMaterial({ color: this.szin("#0D1016"), roughness: 0.3 });
        const babu = new THREE.Group();
        this.babu = babu;
        const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
        const fel = new THREE.Vector3(0, 1, 0);

        // végtag két pont között: henger, a két végén egy-egy gömbbel
        const tag = (a, b, r1, r2, anyag, kupak = true) => {
            const irany = new THREE.Vector3().subVectors(b, a);
            const henger = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, irany.length(), 40, 1, !kupak), anyag);
            henger.position.copy(a).addScaledVector(irany, 0.5);
            // a henger alapból függőleges, ezt forgatjuk a két pont irányába
            henger.quaternion.setFromUnitVectors(fel, irany.clone().normalize());
            babu.add(henger);
            if (kupak) {
                [[a, r1], [b, r2]].forEach(([p, r]) => {
                    const gomb = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), anyag);
                    gomb.position.copy(p);
                    babu.add(gomb);
                });
            }
        };

        // törzs és nadrág: egy oldalnézeti profilt körbeforgatunk (LatheGeometry), majd elölről-hátulról lapítjuk.
        // A profil pontjaira görbét illesztünk, hogy ne legyen szögletes.
        const torzo = (pontok, lapit) => {
            const gorbe = new THREE.SplineCurve(pontok.map(p => new THREE.Vector2(p[0], p[1])));
            const geo = new THREE.LatheGeometry(gorbe.getPoints(60), 96);
            geo.scale(1, 1, lapit);
            return geo;
        };

        // fej és nyak (kb. 1,9 egység magas alak)
        const fej = new THREE.Mesh(new THREE.SphereGeometry(0.1, 48, 32), bor);
        fej.scale.set(0.8, 1.15, 0.95);
        fej.position.set(0, 1.79, 0.008);
        babu.add(fej);
        tag(v(0, 1.6), v(0, 1.73), 0.05, 0.044, bor);

        // mez törzse
        const mez = new THREE.Mesh(torzo([
            [0.198, 0.84], [0.188, 0.96], [0.176, 1.1], [0.182, 1.24], [0.196, 1.36],
            [0.21, 1.45], [0.212, 1.5], [0.192, 1.55], [0.15, 1.59], [0.105, 1.625], [0.074, 1.65],
        ], 0.68), this.torzoAnyag);
        babu.add(mez);
        const galler = new THREE.Mesh(new THREE.TorusGeometry(0.074, 0.012, 14, 48), this.szegelyAnyag);
        galler.rotation.x = Math.PI / 2;
        galler.scale.y = 0.68;
        galler.position.y = 1.648;
        babu.add(galler);

        // nadrág
        babu.add(new THREE.Mesh(torzo([[0.19, 0.74], [0.186, 0.84], [0.172, 0.97]], 0.66), this.shortAnyag));

        // a két oldal (o = -1 bal, o = 1 jobb)
        [-1, 1].forEach(o => {
            // kar
            const vall = v(o * 0.2, 1.49), konyok = v(o * 0.24, 1.16, -0.01), csuklo = v(o * 0.26, 0.9, 0.025);
            tag(vall, konyok, 0.046, 0.036, bor);
            tag(konyok, csuklo, 0.036, 0.027, bor);
            // mez ujja
            tag(v(o * 0.196, 1.51), v(o * 0.232, 1.32), 0.066, 0.062, this.ujjAnyag);
            // láb, nadrágszár, sportszár
            tag(v(o * 0.09, 0.9), v(o * 0.095, 0.5, 0.01), 0.072, 0.05, bor);
            tag(v(o * 0.095, 0.5, 0.01), v(o * 0.095, 0.09), 0.049, 0.031, bor);
            tag(v(o * 0.09, 0.9), v(o * 0.102, 0.67), 0.09, 0.082, this.shortAnyag, false);
            tag(v(o * 0.095, 0.09), v(o * 0.095, 0.45, 0.009), 0.035, 0.053, this.zokniAnyag, false);
            // cipő
            const c = new THREE.Mesh(new THREE.SphereGeometry(0.045, 32, 16), cipo);
            c.scale.set(1.1, 0.85, 2.4);
            c.position.set(o * 0.095, 0.038, 0.045);
            babu.add(c);
        });

        babu.traverse(m => { if (m.isMesh) m.castShadow = true; });
        this.scene.add(babu);
    },

    /* ---------- az új oldal bábuja: a Blenderben készült modell ---------- */

    glbBabu() {
        const bor = new THREE.MeshStandardMaterial({ color: this.szin("#E4E2DD"), roughness: 0.34 });
        const cipo = new THREE.MeshStandardMaterial({ color: this.szin("#111318"), roughness: 0.35 });
        // a Blenderben adott anyagnevek -> a mi anyagaink
        const anyagok = {
            bor, cipo,
            mez_torzo: this.torzoAnyag, mez_ujj: this.ujjAnyag, szegely: this.szegelyAnyag,
            short: this.shortAnyag, zokni: this.zokniAnyag,
        };
        const babu = new THREE.Group();
        this.babu = babu;
        this.scene.add(babu);

        const felrak = gltf => {
            if (this.babu !== babu) return; // közben elhagyták az oldalt
            const modell = gltf.scene;
            // a cipőtalp pontosan a talapzat tetejére kerüljön
            const doboz = new THREE.Box3().setFromObject(modell);
            modell.position.y = -doboz.min.y + 0.002;
            modell.traverse(o => {
                if (!o.isMesh) return;
                o.material = anyagok[o.material.name] || bor;
                o.castShadow = true;
            });
            babu.add(modell);
        };
        const hiba = () => {
            // ha nem sikerült betölteni, a régi bábu kerül a helyére
            if (this.babu !== babu) return;
            this.scene.remove(babu);
            this.glb = false;
            this.anyagok();
            this.egyszeruBabu();
            this.frissit();
        };

        // a modell a babu-adat.js-ben van base64 szövegként, így file://-ról megnyitva is működik
        // (a böngésző file:// alatt nem engedi a .glb fájl letöltését)
        try {
            const szoveg = atob(window.BABU_GLB);
            const bajtok = new Uint8Array(szoveg.length);
            for (let i = 0; i < szoveg.length; i++) bajtok[i] = szoveg.charCodeAt(i);
            new THREE.GLTFLoader().parse(bajtok.buffer, "", felrak, hiba);
        } catch (e) {
            hiba();
        }
    },

    /* ---------- a mez textúrája ---------- */

    // újrarajzolja a mezt, ha változik a mez, a név, a szám, a szín vagy a betűtípus
    frissit() {
        if (!this.vaszon) return;
        const a = this.allapot;
        const mez = MEZEK.find(m => m.id === a.mezId);
        const c = this.vaszon.getContext("2d");
        const W = this.vaszon.width, H = this.vaszon.height;
        // a két bábun máshol van a felirat helye, ezért külön méretek tartoznak hozzájuk
        const m = this.glb ? this.meretekGlb(W, H) : this.meretekEgyszeru(W, H);

        c.fillStyle = mez.szin;
        c.fillRect(0, 0, W, H);
        if (mez.csikos) {
            c.fillStyle = mez.szegely;
            for (let x = 0; x < W; x += m.csik * 2) c.fillRect(x, 0, m.csik, H);
        }
        // oldalsó betétek (u = 0,25 és u = 0,75 a két oldal)
        c.fillStyle = "rgba(0,0,0,.12)";
        [0.25, 0.75].forEach(u => c.fillRect(W * u - m.betet / 2, m.betetY, m.betet, H));

        c.textAlign = "center";
        c.textBaseline = "middle";
        // a mez körbe hosszabb, mint amilyen magas a textúra, ezért a szöveget vízszintesen széthúzzuk
        const ir = (szoveg, x, y, max) => {
            c.save();
            c.translate(x, y);
            c.scale(m.szeles, 1);
            c.fillText(szoveg, 0, 0, max ? max / m.szeles : undefined);
            c.restore();
        };

        // címer a bal mellen
        c.save();
        c.translate(m.cimerX, m.cimerY);
        c.scale(m.szeles, 1);
        c.fillStyle = mez.szegely;
        const r = m.cimer;
        c.beginPath();
        c.moveTo(-r, -1.1 * r);
        c.lineTo(r, -1.1 * r);
        c.lineTo(r, 0.15 * r);
        c.quadraticCurveTo(0.95 * r, r, 0, 1.35 * r);
        c.quadraticCurveTo(-0.95 * r, r, -r, 0.15 * r);
        c.closePath();
        c.fill();
        c.restore();

        // gyártói logó a jobb mellen, szponzor a mellkas közepén (u = 0 és u = 1 is a mez eleje)
        c.fillStyle = mez.szegely;
        c.font = `800 ${m.logo}px Barlow Condensed, Arial Narrow, sans-serif`;
        ir("MW", W - m.cimerX, m.cimerY);
        c.font = `800 ${m.szponzor}px Barlow Condensed, Arial Narrow, sans-serif`;
        ir("MATCHWEAR", 0, m.szponzorY);
        ir("MATCHWEAR", W, m.szponzorY);

        // hátul (u = 0,5): név, alatta a szám
        const nev = a.nevJo ? a.nev.toUpperCase() : "";
        const szam = a.szamJo ? String(a.szam) : "";
        const b = BETUK[a.betu] || BETUK.classic;
        if (mez.csikos && (nev || szam)) {
            // csíkos mezen fekete alapra kerül a felirat, hogy olvasható legyen
            c.fillStyle = "#111111";
            c.fillRect(W / 2 - m.feliratSzel / 2, m.alapY, m.feliratSzel, m.alapMag);
        }
        c.fillStyle = a.szin;
        if (nev) {
            c.font = `${b.vastag} ${m.nevMeret}px ${b.csalad}`;
            ir(nev, W / 2, m.nevY, m.feliratSzel * 0.9);
        }
        if (szam) {
            c.font = `${b.vastag} ${m.szamMeret}px ${b.csalad}`;
            ir(szam, W / 2, m.szamY, m.feliratSzel);
        }

        this.textura.needsUpdate = true;
        this.ujjAnyag.color.copy(this.szin(mez.csikos ? mez.szegely : mez.szin));
        this.szegelyAnyag.color.copy(this.szin(mez.csikos ? mez.szin : mez.szegely));
        this.shortAnyag.color.copy(this.szin(mez.short || "#151A23"));
        this.zokniAnyag.color.copy(this.szin(mez.zokni || mez.szin));
    },

    // a régi bábu textúrájának méretei (pixelben, a 2048 x 1024-es vásznon)
    meretekEgyszeru(W, H) {
        return {
            szeles: 1.45, csik: 64, betet: 136, betetY: H * 0.3,
            cimerX: W * 0.075, cimerY: H * 0.38, cimer: 36, logo: 48,
            szponzor: 76, szponzorY: H * 0.55,
            feliratSzel: 760, alapY: H * 0.27, alapMag: H * 0.62,
            nevMeret: 88, nevY: H * 0.34, szamMeret: 370, szamY: H * 0.63,
        };
    },

    // a Blenderes bábu textúrájának méretei. A modellben a textúra így van ráterítve:
    // függőlegesen v = (magasság - 0,83) / 0,87, vízszintesen körbe (elöl középen u = 0, hátul u = 0,5).
    // Így 1 cm magasság kb. 11,8 px, 1 cm szélesség a mez elején és hátán kb. 16,3 px.
    meretekGlb(W, H) {
        const cm = H / 87;                       // 1 cm függőlegesen
        const y = magassag => (1.70 - magassag) * 100 * cm;   // magasságból (m) a vászon y koordinátája
        return {
            szeles: 16.3 / cm, csik: 57, betet: 112, betetY: y(1.36),
            cimerX: W / 12, cimerY: y(1.43), cimer: 3 * cm, logo: 4 * cm,  // címer 10 cm-re a középtől
            szponzor: 7 * cm, szponzorY: y(1.25),
            feliratSzel: 32 * 16.3, alapY: y(1.53), alapMag: 46 * cm,
            nevMeret: 6.6 * cm, nevY: y(1.465), szamMeret: 25 * cm, szamY: y(1.22),
        };
    },

    // a kamera a kiválasztott nézetbe ugrik; a "spin" az automatikus forgást kapcsolja ki-be
    nezet(melyik) {
        if (melyik === "spin") {
            this.controls.autoRotate = !this.controls.autoRotate;
            return this.controls.autoRotate;
        }
        this.controls.autoRotate = false;
        const szog = { front: 0, back: Math.PI, side: Math.PI / 2 }[melyik];
        // gömbi koordináta: távolság, magasság szöge, körbe szög
        this.camera.position.setFromSphericalCoords(this.tavolsag, 1.45, szog).add(this.controls.target);
        return false;
    },
};
