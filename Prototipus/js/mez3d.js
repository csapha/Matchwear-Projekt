// 3D mezpróba Three.js segítségével.
// A prototípusban a próbababu egyszerű testekből áll össze, a végleges oldalon .glb modellt töltünk be.

const Mez3D = {
    renderer: null, scene: null, camera: null, controls: null, ora: null, figyelo: null,
    babu: null, gyuru: null, talajFeny: null,
    torzoAnyag: null, ujjAnyag: null, szegelyAnyag: null, shortAnyag: null, zokniAnyag: null,
    vaszon: null, textura: null, allapot: null, fut: false,
    intro: 1, porges: null, kamera: null, utolsoMez: null, csokkentett: false, onInterakcio: null,

    indit(tarolo, allapot) {
        this.allapot = allapot;
        if (typeof THREE === "undefined" || !THREE.OrbitControls) {
            throw new Error("three.js nem töltött be");
        }
        this.csokkentett = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
        const w = tarolo.clientWidth, h = tarolo.clientHeight;
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setSize(w, h);
        this.renderer.setClearColor(0x000000, 0);
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        tarolo.appendChild(this.renderer.domElement);

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 100);
        this.camera.position.set(0, 1.3, -4.9);

        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.target.set(0, 0.95, 0);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.08;
        this.controls.enablePan = false;
        this.controls.minDistance = 1.8;
        this.controls.maxDistance = 8;
        this.controls.minPolarAngle = 0.55;
        this.controls.maxPolarAngle = 1.72;
        this.controls.autoRotate = !this.csokkentett;
        this.controls.autoRotateSpeed = 1.6;
        this.controls.update();
        // ha a felhasználó megfogja a modellt, leáll az automatikus forgás
        this.controls.addEventListener("start", () => {
            this.controls.autoRotate = false;
            this.kamera = null;
            if (this.onInterakcio) this.onInterakcio();
        });

        this.fenyek();
        this.szinpad();
        this.modell();

        this.ora = new THREE.Clock();
        this.intro = this.csokkentett ? 1 : 0;
        this.fut = true;
        const kor = () => {
            if (!this.fut) return;
            this.lepes();
            this.controls.update();
            this.renderer.render(this.scene, this.camera);
            requestAnimationFrame(kor);
        };
        kor();

        // ha változik a terület mérete (pl. megjelenik a görgetősáv), a vászon is igazodik
        this.figyelo = new ResizeObserver(() => {
            const w2 = tarolo.clientWidth, h2 = tarolo.clientHeight;
            if (!w2 || !h2 || !this.renderer) return;
            this.camera.aspect = w2 / h2;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(w2, h2);
        });
        this.figyelo.observe(tarolo);
    },

    leallit() {
        this.fut = false;
        if (this.figyelo) this.figyelo.disconnect();
        if (this.renderer) {
            this.renderer.dispose();
            this.renderer.domElement.remove();
        }
        this.renderer = null;
        this.vaszon = null;
        this.utolsoMez = null;
        this.onInterakcio = null;
    },

    szin(hex) {
        return new THREE.Color(hex).convertSRGBToLinear();
    },

    // kerek, elmosódó folt canvasból (fénytócsa és részecskék)
    folt(meret, belso) {
        const c = document.createElement("canvas");
        c.width = c.height = meret;
        const x = c.getContext("2d");
        const g = x.createRadialGradient(meret / 2, meret / 2, 0, meret / 2, meret / 2, meret / 2);
        g.addColorStop(0, "rgba(255,255,255,1)");
        g.addColorStop(belso, "rgba(255,255,255,.35)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        x.fillStyle = g;
        x.fillRect(0, 0, meret, meret);
        return new THREE.CanvasTexture(c);
    },

    fenyek() {
        const s = this.scene;
        s.add(new THREE.HemisphereLight("#dfe7f2", "#1a2436", 0.65));

        // felső reflektor, ez veti az árnyékot a korongra
        const fo = new THREE.SpotLight("#ffffff", 1.1, 20, 0.42, 0.7, 1);
        fo.position.set(0, 7.5, 0.4);
        fo.target.position.set(0, 0.8, 0);
        fo.castShadow = true;
        fo.shadow.mapSize.set(1024, 1024);
        fo.shadow.bias = -0.0004;
        s.add(fo, fo.target);

        const elol = new THREE.DirectionalLight("#ffffff", 0.5);
        elol.position.set(1.5, 2.5, 5);
        const hatul = new THREE.DirectionalLight("#ffffff", 0.5);
        hatul.position.set(-1.5, 2.5, -5);
        // gyenge oldalfények, hogy a test körvonala kirajzolódjon
        const bal = new THREE.DirectionalLight("#ffffff", 0.3);
        bal.position.set(-5, 1.6, 0.6);
        const jobb = new THREE.DirectionalLight("#ffffff", 0.3);
        jobb.position.set(5, 1.6, -0.6);
        s.add(elol, hatul, bal, jobb);
    },

    szinpad() {
        const s = this.scene;
        const korong = new THREE.Mesh(
            new THREE.CylinderGeometry(0.68, 0.74, 0.08, 96),
            new THREE.MeshStandardMaterial({ color: this.szin("#2A3A55"), metalness: 0.2, roughness: 0.55 }));
        korong.position.y = -0.04;
        korong.receiveShadow = true;
        s.add(korong);

        this.gyuru = new THREE.Mesh(
            new THREE.TorusGeometry(0.685, 0.01, 8, 160),
            new THREE.MeshBasicMaterial({ color: this.szin("#1DB954"), toneMapped: false }));
        this.gyuru.rotation.x = Math.PI / 2;
        s.add(this.gyuru);

        const kulso = new THREE.Mesh(
            new THREE.RingGeometry(1.0, 1.015, 128),
            new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.08, side: THREE.DoubleSide }));
        kulso.rotation.x = -Math.PI / 2;
        kulso.position.y = -0.079;
        s.add(kulso);

        // halvány folt a korong alatt, a mez színét veszi fel
        this.talajFeny = new THREE.Mesh(
            new THREE.PlaneGeometry(3.2, 3.2),
            new THREE.MeshBasicMaterial({ map: this.folt(256, 0.25), transparent: true, opacity: 0.3, depthWrite: false }));
        this.talajFeny.rotation.x = -Math.PI / 2;
        this.talajFeny.position.y = -0.081;
        s.add(this.talajFeny);
    },

    modell() {
        const bor = new THREE.MeshPhysicalMaterial({ color: this.szin("#AEB6C2"), roughness: 0.4, metalness: 0.05, clearcoat: 0.6, clearcoatRoughness: 0.35 });
        const cipo = new THREE.MeshStandardMaterial({ color: this.szin("#0D1016"), roughness: 0.3, metalness: 0.25 });
        this.shortAnyag = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.7, side: THREE.DoubleSide });
        this.zokniAnyag = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85, side: THREE.DoubleSide });
        this.ujjAnyag = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.72, side: THREE.DoubleSide });
        this.szegelyAnyag = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6 });

        // a mez anyaga egy canvasból jön, erre rajzoljuk a nevet és a számot
        this.vaszon = document.createElement("canvas");
        this.vaszon.width = 2048;
        this.vaszon.height = 1024;
        this.textura = new THREE.CanvasTexture(this.vaszon);
        this.textura.encoding = THREE.sRGBEncoding;
        this.textura.anisotropy = 8;
        this.torzoAnyag = new THREE.MeshStandardMaterial({ map: this.textura, roughness: 0.72, side: THREE.DoubleSide });

        const babu = new THREE.Group();
        this.babu = babu;
        const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
        const fel = new THREE.Vector3(0, 1, 0);

        // végtag két pont között: kúpos henger, a végein gömbbel (a nyitott változat ruhához kell)
        const tag = (a, b, r1, r2, anyag, kupak = true) => {
            const ir = new THREE.Vector3().subVectors(b, a);
            const henger = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, ir.length(), 40, 1, !kupak), anyag);
            henger.position.copy(a).addScaledVector(ir, 0.5);
            henger.quaternion.setFromUnitVectors(fel, ir.clone().normalize());
            babu.add(henger);
            if (kupak) {
                [[a, r1], [b, r2]].forEach(([p, r]) => {
                    const gomb = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), anyag);
                    gomb.position.copy(p);
                    babu.add(gomb);
                });
            }
            return henger;
        };

        // forgástest egy profilból, elöl és hátul lapítva (törzs, nadrág)
        const torzo = (pontok, lapit, nyakTol) => {
            const profil = new THREE.SplineCurve(pontok.map(p => new THREE.Vector2(p[0], p[1]))).getSpacedPoints(90);
            const geo = new THREE.LatheGeometry(profil, 128);
            const pos = geo.attributes.position;
            for (let i = 0; i < pos.count; i++) {
                const y = pos.getY(i);
                const t = nyakTol ? THREE.MathUtils.smoothstep(y, nyakTol, pontok[pontok.length - 1][1]) : 0;
                const vall = nyakTol ? THREE.MathUtils.smoothstep(y, 1.38, 1.47) * (1 - THREE.MathUtils.smoothstep(y, 1.52, 1.6)) : 0;
                const z = lapit - 0.06 * vall;
                pos.setZ(i, pos.getZ(i) * (z + (0.95 - z) * t));
            }
            geo.computeVertexNormals();
            // a varratnál (elöl középen) összeátlagoljuk a normálokat, hogy ne látsszon csík
            const n = profil.length, nor = geo.attributes.normal, seg = 128;
            for (let j = 0; j < n; j++) {
                const a = j, b = seg * n + j;
                const x = (nor.getX(a) + nor.getX(b)) / 2, y = (nor.getY(a) + nor.getY(b)) / 2, z = (nor.getZ(a) + nor.getZ(b)) / 2;
                nor.setXYZ(a, x, y, z);
                nor.setXYZ(b, x, y, z);
            }
            return geo;
        };

        // Valódi emberi arányok (kb. 8 fejmagas, 1,9 egység magas alak).
        // fej és nyak
        const fej = new THREE.Mesh(new THREE.SphereGeometry(0.1, 48, 32), bor);
        fej.scale.set(0.8, 1.15, 0.95);
        fej.position.set(0, 1.79, 0.008);
        babu.add(fej);
        const all = new THREE.Mesh(new THREE.SphereGeometry(0.052, 32, 16), bor);
        all.scale.set(1, 0.85, 1);
        all.position.set(0, 1.725, 0.03);
        babu.add(all);
        tag(v(0, 1.6), v(0, 1.73), 0.05, 0.044, bor);

        // mez törzse (laza szabás, kicsit szélesebb a testnél)
        const mez = new THREE.Mesh(torzo([
            [0.198, 0.84], [0.188, 0.96], [0.176, 1.1], [0.182, 1.24], [0.196, 1.36],
            [0.21, 1.45], [0.212, 1.5], [0.192, 1.55], [0.15, 1.59], [0.105, 1.625], [0.074, 1.65],
        ], 0.68, 1.52), this.torzoAnyag);
        babu.add(mez);
        const galler = new THREE.Mesh(new THREE.TorusGeometry(0.074, 0.012, 14, 48), this.szegelyAnyag);
        galler.rotation.x = Math.PI / 2;
        galler.scale.y = 0.95;
        galler.position.y = 1.648;
        babu.add(galler);

        // nadrág
        const nadrag = new THREE.Mesh(torzo([[0.19, 0.74], [0.186, 0.84], [0.172, 0.97]], 0.66, 0), this.shortAnyag);
        babu.add(nadrag);

        [-1, 1].forEach(o => {
            // karok, lazán a test mellett
            const vall = v(o * 0.2, 1.49), konyok = v(o * 0.24, 1.16, -0.01), csuklo = v(o * 0.26, 0.9, 0.025);
            tag(vall, konyok, 0.046, 0.036, bor);
            tag(konyok, csuklo, 0.036, 0.027, bor);
            const kez = new THREE.Mesh(new THREE.SphereGeometry(0.034, 24, 16), bor);
            kez.scale.set(0.7, 1.55, 0.55);
            kez.position.set(o * 0.265, 0.84, 0.03);
            kez.rotation.z = o * 0.06;
            babu.add(kez);

            // ujj: a kar irányát követi, a tetején lekerekített vállal
            const ujjA = v(o * 0.196, 1.51), ujjB = v(o * 0.232, 1.32);
            const ujjIrany = ujjB.clone().sub(ujjA).normalize();
            tag(ujjA, ujjB, 0.066, 0.062, this.ujjAnyag, false);
            const vallKupak = new THREE.Mesh(new THREE.SphereGeometry(0.066, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), this.ujjAnyag);
            vallKupak.scale.set(1, 0.55, 1);
            vallKupak.position.copy(ujjA);
            vallKupak.quaternion.setFromUnitVectors(fel, ujjIrany.clone().negate());
            babu.add(vallKupak);
            const mandzsetta = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.007, 10, 48), this.szegelyAnyag);
            mandzsetta.position.copy(ujjB);
            mandzsetta.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), ujjIrany);
            babu.add(mandzsetta);

            // lábak
            tag(v(o * 0.09, 0.9), v(o * 0.095, 0.5, 0.01), 0.072, 0.05, bor);
            tag(v(o * 0.095, 0.5, 0.01), v(o * 0.095, 0.09), 0.049, 0.031, bor);
            tag(v(o * 0.09, 0.9), v(o * 0.102, 0.67), 0.09, 0.082, this.shortAnyag, false);

            // sportszár csíkkal
            tag(v(o * 0.095, 0.09), v(o * 0.095, 0.45, 0.009), 0.035, 0.053, this.zokniAnyag, false);
            const csik = new THREE.Mesh(new THREE.TorusGeometry(0.051, 0.006, 8, 32), this.szegelyAnyag);
            csik.rotation.x = Math.PI / 2;
            csik.position.set(o * 0.095, 0.415, 0.008);
            babu.add(csik);

            // cipő
            const c = new THREE.Mesh(new THREE.SphereGeometry(0.045, 32, 16), cipo);
            c.scale.set(1.1, 0.85, 2.4);
            c.position.set(o * 0.095, 0.038, 0.045);
            babu.add(c);
        });

        babu.traverse(m => { if (m.isMesh) m.castShadow = true; });
        this.scene.add(babu);
        this.frissit();
    },

    // képkockánként futó animációk
    lepes() {
        const dt = Math.min(this.ora.getDelta(), 0.05);
        const most = performance.now();

        // belépő animáció: a bábu forogva felemelkedik a korongból
        if (this.intro < 1) this.intro = Math.min(1, this.intro + dt / 1.5);
        const ei = 1 - Math.pow(1 - this.intro, 3);

        // mezcserénél egy gyors pörgés
        let porges = 0, pop = 1;
        if (this.porges) {
            const p = Math.min(1, (most - this.porges) / 900);
            const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
            porges = e * Math.PI * 2;
            pop = 1 + Math.sin(p * Math.PI) * 0.05;
            if (p >= 1) this.porges = null;
        }
        this.babu.rotation.y = -(1 - ei) * Math.PI * 1.5 + porges;
        this.babu.position.y = -(1 - ei) * 0.6;
        this.babu.scale.setScalar((0.92 + 0.08 * ei) * pop);

        // kamera átúsztatása a nézet gombokhoz
        if (this.kamera) {
            const k = this.kamera;
            const p = Math.min(1, (most - k.kezd) / k.hossz);
            const e = 1 - Math.pow(1 - p, 3);
            const sph = new THREE.Spherical(k.r0 + (k.r1 - k.r0) * e, k.phi0 + (k.phi1 - k.phi0) * e, k.theta0 + k.d * e);
            this.camera.position.setFromSpherical(sph).add(this.controls.target);
            if (p >= 1) this.kamera = null;
        }
    },

    // újrarajzolja a mezt, ha változik a mez, a név, a szám, a szín vagy a betűtípus
    frissit() {
        if (!this.vaszon) return;
        const a = this.allapot;
        const mez = MEZEK.find(m => m.id === a.mezId);
        const c = this.vaszon.getContext("2d");
        const W = this.vaszon.width, H = this.vaszon.height, k = W / 1024, SZ = 1.45;

        c.fillStyle = mez.szin;
        c.fillRect(0, 0, W, H);
        if (mez.csikos) {
            c.fillStyle = mez.szegely;
            for (let x = 0; x < W; x += 64 * k) c.fillRect(x, 0, 32 * k, H);
        }
        // finom átlós anyagminta
        c.save();
        c.globalAlpha = 0.05;
        c.strokeStyle = "#000000";
        c.lineWidth = 5 * k;
        for (let x = -H; x < W; x += 26 * k) {
            c.beginPath();
            c.moveTo(x, 0);
            c.lineTo(x + H, H);
            c.stroke();
        }
        c.restore();
        // oldalsó betétek (az u=0.25 és u=0.75 a két oldal)
        c.fillStyle = "rgba(0,0,0,.14)";
        [0.25, 0.75].forEach(u => c.fillRect(W * u - 34 * k, H * 0.3, 68 * k, H));

        // címer elöl a bal mellen, gyártói logó a jobb mellen (az u=0 a mez eleje)
        const cimerX = W * 0.075, cimerY = H * 0.38;
        c.fillStyle = mez.szegely;
        c.save();
        c.translate(cimerX, cimerY);
        c.scale(SZ * 0.7, 0.7);
        c.translate(-cimerX, -cimerY);
        c.beginPath();
        c.moveTo(cimerX - 26 * k, cimerY - 28 * k);
        c.lineTo(cimerX + 26 * k, cimerY - 28 * k);
        c.lineTo(cimerX + 26 * k, cimerY + 4 * k);
        c.quadraticCurveTo(cimerX + 24 * k, cimerY + 26 * k, cimerX, cimerY + 36 * k);
        c.quadraticCurveTo(cimerX - 24 * k, cimerY + 26 * k, cimerX - 26 * k, cimerY + 4 * k);
        c.closePath();
        c.fill();
        c.fillStyle = mez.szin;
        c.beginPath();
        c.arc(cimerX, cimerY, 12 * k, 0, Math.PI * 2);
        c.fill();
        c.restore();
        c.fillStyle = mez.szegely;
        c.textAlign = "center";
        c.textBaseline = "middle";
        // a törzs körbe keskenyebb, mint amilyen magas, ezért a szövegeket vízszintesen széthúzzuk
        const szeles = (szoveg, x, y, max) => {
            c.save();
            c.translate(x, y);
            c.scale(SZ, 1);
            c.fillText(szoveg, 0, 0, max ? max / SZ : undefined);
            c.restore();
        };
        c.font = `800 ${24 * k}px Barlow Condensed, Arial Narrow, sans-serif`;
        szeles("MW", W * 0.925, H * 0.36);
        // szponzor felirat a mellkason, a varrat két oldalára rajzolva
        c.font = `800 ${38 * k}px Barlow Condensed, Arial Narrow, sans-serif`;
        szeles("MATCHWEAR", 0, H * 0.55);
        szeles("MATCHWEAR", W, H * 0.55);

        const nev = a.nevJo ? a.nev.toUpperCase() : "";
        const szam = a.szamJo ? String(a.szam) : "";
        const betuk = { classic: "Arial Black, Arial, sans-serif", modern: "Barlow Condensed, Arial Narrow, sans-serif", retro: "Georgia, Times New Roman, serif" };
        const betu = betuk[a.betu];
        if (mez.csikos && (nev || szam)) {
            c.fillStyle = "#111111";
            c.fillRect(W * 0.5 - 190 * k, H * 0.27, 380 * k, H * 0.62);
        }
        c.fillStyle = a.szin;
        if (nev) {
            c.font = `800 ${44 * k}px ${betu}`;
            szeles(nev, W * 0.5, H * 0.34, 360 * k);
        }
        if (szam) {
            c.font = `800 ${185 * k}px ${betu}`;
            szeles(szam, W * 0.5, H * 0.63);
        }
        this.textura.needsUpdate = true;
        this.ujjAnyag.color.copy(this.szin(mez.csikos ? mez.szegely : mez.szin));
        this.szegelyAnyag.color.copy(this.szin(mez.csikos ? mez.szin : mez.szegely));
        this.shortAnyag.color.copy(this.szin(mez.short || "#151A23"));
        this.zokniAnyag.color.copy(this.szin(mez.zokni || mez.szin));
        this.talajFeny.material.color.set(mez.szin === "#FFFFFF" ? "#9FB4D0" : mez.szin);

        if (this.utolsoMez !== null && this.utolsoMez !== mez.id && !this.csokkentett) this.porges = performance.now();
        this.utolsoMez = mez.id;
    },

    // a kamera átúszik a kiválasztott nézetbe; a "spin" az automatikus forgást kapcsolja
    nezet(melyik) {
        if (melyik === "spin") {
            this.controls.autoRotate = !this.controls.autoRotate;
            this.kamera = null;
            return this.controls.autoRotate;
        }
        this.controls.autoRotate = false;
        const cel = { front: 0, back: Math.PI, side: Math.PI / 2 }[melyik];
        const sph = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.controls.target));
        let d = cel - sph.theta;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        this.kamera = { kezd: performance.now(), hossz: this.csokkentett ? 1 : 750, theta0: sph.theta, d, phi0: sph.phi, phi1: 1.45, r0: sph.radius, r1: 4.9 };
        return false;
    },
};
