/* ==================================================
   ANIMASI WEBSITE PESANTREN AL-QUR'AN AL-MASHDUQIE
   Tanpa pustaka tambahan. Cara kerjanya:
   - Berkas ini hanya mengisi variabel CSS (--p, --t, dan seterusnya).
     Bentuk geraknya ada di animasi.css bagian B.
   - Semua gerak yang mengikuti gulir dihitung dalam satu putaran,
     dan berhenti sendiri kalau tidak ada yang berubah.
   ================================================== */
(function () {
    "use strict";

    const akar = document.documentElement;
    const $ = (p, i) => (i || document).querySelector(p);
    const $$ = (p, i) => Array.from((i || document).querySelectorAll(p));
    const jepit = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
    const halus = t => 1 - Math.pow(1 - t, 3);
    const campur = (a, b, t) => a + (b - a) * t;
    const hidup = () => akar.classList.contains("gerak");
    const isi = (el, nama, nilai) => el.style.setProperty(nama, nilai);
    const angka = n => n.toFixed(4);

    try {
        /* ---------- 1. MEMECAH TEKS MENJADI KATA ---------- */
        function pecahKata(el, dalam) {
            const kata = el.textContent.trim().split(/\s+/);
            el.replaceChildren();
            return kata.map((k, i) => {
                const s = document.createElement("span");
                s.className = "kata";
                if (dalam) {
                    const d = document.createElement("span");
                    d.textContent = k;
                    s.append(d);
                } else s.textContent = k;
                isi(s, "--i", i);
                el.append(s, i < kata.length - 1 ? " " : "");
                return s;
            });
        }
        pecahKata($(".hero h1"), true);
        const kataVisi = pecahKata($(".visi"), false);

        /* ---------- 2. GAMBAR: ROSET, SILUET, BINTANG MALAM ---------- */
        const SVG = "http://www.w3.org/2000/svg";
        const svg = (tag, atr, kelas) => {
            const n = document.createElementNS(SVG, tag);
            Object.entries(atr).forEach(([k, v]) => n.setAttribute(k, v));
            if (kelas) n.setAttribute("class", kelas);
            return n;
        };
        (function roset() {
            const r = $(".roset");
            for (let lapis = 0; lapis < 4; lapis++) {
                const R = 96 - lapis * 21;
                for (let i = 0; i < 8; i++) {
                    r.append(svg("rect", { x: -R / 1.42, y: -R / 1.42, width: R * 1.408, height: R * 1.408, transform: "rotate(" + (i * 11.25 + lapis * 5.625) + ")" }));
                }
                r.append(svg("circle", { r: R }));
            }
        })();
        (function siluet() {
            const s = $(".siluet");
            const kotak = (x, y, w, h, k) => s.append(svg("rect", { x, y, width: w, height: h }, k));
            const palem = (x, y, sk) => {
                const g = svg("g", { transform: "translate(" + x + " " + y + ") scale(" + sk + ")" }, "gelap");
                g.append(svg("path", { d: "M-3 0C-2-40 4-70 0-100L6-100C10-68 5-38 6 0Z" }));
                [-150, -118, -78, -40, -8, 24].forEach(a => g.append(svg("path", { d: "M0 0C18-16 44-14 58 8 40-2 20 0 0 6Z", transform: "translate(3 -100) rotate(" + a + ")" })));
                s.append(g);
            };
            kotak(0, 176, 1600, 24, "gelap");
            kotak(0, 150, 330, 50, "gelap"); kotak(1330, 142, 270, 58, "gelap");
            kotak(500, 66, 560, 134, "dinding"); kotak(1060, 88, 170, 112, "dinding");
            kotak(690, 26, 250, 42, "gelap"); kotak(490, 62, 580, 8, "gelap");
            [106, 148].forEach(y => kotak(494, y, 572, 6, "gelap"));
            for (let x = 500; x <= 1056; x += 70) kotak(x, 66, 7, 134, "gelap");
            for (let x = 518; x < 1050; x += 35) [82, 122, 162].forEach((y, b) => ((x + b * 35) / 35 | 0) % 4 && kotak(x, y, 17, 15, "lampu"));
            for (let x = 1078; x < 1220; x += 36) [104, 140].forEach(y => kotak(x, y, 15, 18, "lampu"));
            [40, 128, 236, 1392, 1480].forEach(x => kotak(x, 160, 14, 12, "lampu"));
            palem(420, 190, 1); palem(372, 192, .72); palem(1280, 190, 1.08); palem(1500, 176, .7); palem(96, 176, .8);
        })();
        let benih = 7;
        const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647;
        $$(".bintang-malam").forEach(b => {
            for (let l = 0; l < 3; l++) {
                const u = document.createElement("u");
                u.style.boxShadow = Array.from({ length: 34 }, () => (acak() * 100).toFixed(2) + "vw " + (acak() * 62).toFixed(2) + "vh 0 " + (acak() * .9).toFixed(2) + "px rgba(255,255,255," + (.45 + acak() * .55).toFixed(2) + ")").join(",");
                b.append(u);
            }
        });

        /* ---------- 3. MUNCUL SAAT TERLIHAT ---------- */
        const pengamat = new IntersectionObserver(d => d.forEach(e => {
            if (!e.isIntersecting) return;
            pengamat.unobserve(e.target);
            const el = e.target._wakil || e.target;
            el.classList.add("tampak");
            if (el._saatTampak) el._saatTampak();
        }), { rootMargin: "0px 0px -10% 0px", threshold: .08 });
        function munculkan(el, gaya, urutan, sesudah) {
            if (!el || el.dataset.muncul) return;
            el.dataset.muncul = gaya;
            if (urutan) isi(el, "--i", urutan);
            el._saatTampak = sesudah;
            /* elemen yang terpotong habis oleh tirai dianggap tidak terlihat, jadi yang diamati induknya */
            const diamati = gaya === "tirai" ? el.parentElement : el;
            if (diamati !== el) diamati._wakil = el;
            pengamat.observe(diamati);
        }
        munculkan($(".pengasuh"), "tirai");
        munculkan($(".pesantren-panel"), "panel");
        munculkan($(".pesantren-panel > div"), "geser");
        $$(".misi li").forEach((li, i) => munculkan(li, "geser", i));
        $$(".kajian li").forEach((li, i) => munculkan(li, "angkat", i));
        $$(".ekskul li").forEach((li, i) => munculkan(li, "lompat", i));
        munculkan($(".kartu-form"), "angkat");
        munculkan($(".kontak-kaca"), "angkat");
        munculkan($(".peta"), "angkat", 1);
        $$(".accordion-item").forEach((a, i) => munculkan(a, "angkat", i));
        const pasangBerita = () => $$(".berita article").forEach((a, i) => munculkan(a, "angkat", i % 3));
        pasangBerita();
        document.addEventListener("berita:berubah", pasangBerita);

        /* ---------- 4. ANGKA MENGHITUNG NAIK ---------- */
        function hitungNaik(el, tunda) {
            const asli = el.textContent, cocok = asli.match(/\d[\d.]*/);
            if (!cocok || !hidup()) return;
            const tujuan = Number(cocok[0].replace(/\./g, "")), bertitik = cocok[0].includes(".");
            const mulai = tujuan > 1900 && !bertitik ? tujuan - 30 : 0, lama = 1300;
            const tulis = n => { el.textContent = asli.replace(cocok[0], bertitik ? n.toLocaleString("id-ID") : String(n)); };
            tulis(mulai);
            let t0 = null;
            const jalan = t => {
                if (t0 === null) t0 = t + (tunda || 0);
                const p = jepit((t - t0) / lama);
                if (p >= 1 || !hidup()) { el.textContent = asli; return; }
                tulis(Math.round(campur(mulai, tujuan, halus(p))));
                requestAnimationFrame(jalan);
            };
            requestAnimationFrame(jalan);
        }
        const pengamatAngka = new IntersectionObserver(d => d.forEach(e => {
            if (!e.isIntersecting) return;
            pengamatAngka.unobserve(e.target);
            hitungNaik(e.target, e.target.matches(".fakta dt") && performance.now() < 2500 ? 1100 : 0);
        }), { threshold: .6 });
        $$(".fakta dt, .biaya td").forEach(e => pengamatAngka.observe(e));

        /* ---------- 5. ADEGAN YANG MENGIKUTI GULIR ---------- */
        const adegan = [];
        const tambah = (el, hitung, tulis, atur) => { if (el) adegan.push(Object.assign({ el, hitung, tulis, v: 0, t: 0, laju: 9 }, atur)); };
        let jalan = false, lalu = 0;
        const minta = () => { if (!jalan && hidup()) { jalan = true; lalu = performance.now(); requestAnimationFrame(langkah); } };
        function langkah(kini) {
            const dt = Math.min(.05, Math.max(.001, (kini - lalu) / 1000));
            lalu = kini;
            const vh = innerHeight;
            /* baca semua ukuran dulu, baru menulis, supaya browser tidak menghitung ulang berkali-kali */
            adegan.forEach(a => {
                const r = a.el.getBoundingClientRect();
                a.dekat = r.bottom > -vh * .6 && r.top < vh * 1.6;
                a.t = a.hitung(r, vh);
                if (a.sekali) a.t = a.puncak = Math.max(a.puncak || 0, a.t);
            });
            let lagi = false;
            adegan.forEach(a => {
                const beda = a.t - a.v;
                if (Math.abs(beda) < .0006 || !a.dekat || !a.laju) { if (a.v === a.t && a.sudah) return; a.v = a.t; } else { a.v += beda * (1 - Math.exp(-dt * a.laju)); lagi = true; }
                a.sudah = true;
                a.tulis(a.v, a.t);
            });
            if (bintang.maju(dt)) lagi = true;
            if (lagi && hidup()) requestAnimationFrame(langkah); else jalan = false;
        }

        const navbar = $("#mainNavbar");
        tambah(document.body, () => jepit(scrollY / Math.max(1, akar.scrollHeight - innerHeight)), v => isi(navbar, "--p", angka(v)), { laju: 0 });
        tambah($(".hero"), r => jepit(-r.top / r.height), v => isi($(".hero"), "--p", angka(v)), { laju: 14 });
        tambah($(".visi"), (r, vh) => jepit((vh * .86 - r.top) / (vh * .42)), v => kataVisi.forEach((k, i) => isi(k, "--t", angka(jepit(v * (kataVisi.length + 5) - i, 0, 5) / 5))), { sekali: true });
        tambah($("#profil"), (r, vh) => jepit((vh - r.top) / (vh + r.height)), v => isi($(".roset"), "--p", angka(v)), { laju: 6 });
        const alur = $$(".alur li");
        tambah($(".alur"), (r, vh) => jepit((vh * .82 - r.top) / (r.height + vh * .08)), v => alur.forEach((li, i) => {
            const u = v * (alur.length + .4) - i;
            isi(li, "--t", angka(halus(jepit(u * 2.4))));
            isi(li, "--g", angka(jepit(u * 1.6 - .4)));
        }), { sekali: true });
        tambah($("#galeriGrid"), (r, vh) => jepit((vh - r.top) / (vh + r.height)), v => isi($("#galeriGrid"), "--p", angka(v)), { laju: 12 });
        tambah($("#kontak"), (r, vh) => jepit((vh - r.top) / r.height), v => isi($(".kaki-foto"), "--p", angka(v)), { laju: 10 });

        /* ---------- 6. TANGGA & BINTANG YANG MELOMPAT ----------
           u = 0: di lantai, u = 1 sampai 5: berdiri di anak tangga ke-u */
        const bingkai = $(".tangga-bingkai"), anak = $$(".tangga li"), gBintang = $(".tangga-bintang");
        const bintang = {
            u: 0, tuju: 0, sorot: null, pijak: [], hp: false,
            ukur() {
                this.hp = getComputedStyle($(".tangga")).display === "flex";
                const lantai = $(".tangga").offsetHeight;
                this.pijak = this.hp
                    ? [[-30, 40]].concat(anak.map(li => [li.offsetLeft + li.offsetWidth - 3, li.offsetTop + li.offsetHeight / 2]))
                    : [[-14, lantai - 6]].concat(anak.map(li => [li.offsetLeft + li.offsetWidth / 2, li.offsetTop]));
                this.taruh();
            },
            taruh() {
                const i = Math.min(4, Math.floor(this.u)), f = this.u - i, a = this.pijak[i], b = this.pijak[i + 1];
                if (!a || !b) return;
                const lompat = Math.sin(Math.PI * f) * (this.hp ? 26 : 74);
                isi(gBintang, "--x", campur(a[0], b[0], f).toFixed(1) + "px");
                isi(gBintang, "--y", (campur(a[1], b[1], f) - lompat).toFixed(1) + "px");
                isi(gBintang, "--r", (this.u * 144).toFixed(1) + "deg");
                isi(gBintang, "--k", (1 + Math.sin(Math.PI * f) * .22).toFixed(3));
            },
            maju(dt) {
                const tuju = this.sorot !== null && this.tuju >= 4.99 ? this.sorot : this.tuju;
                const beda = tuju - this.u;
                if (Math.abs(beda) < .002) { if (beda) { this.u = tuju; this.taruh(); } return false; }
                this.u += Math.sign(beda) * Math.min(Math.abs(beda), dt * 3.4);
                this.taruh();
                return true;
            }
        };
        tambah(bingkai, (r, vh) => jepit((vh * .94 - r.top) / (r.height + vh * .04)), v => {
            anak.forEach((li, i) => isi(li, "--t", angka(halus(jepit((v - i * .17) / .24)))));
            /* bintang baru melompat setelah anak tangganya selesai naik */
            let u = 0;
            anak.forEach((_, i) => { if (v >= i * .17 + .2) u = i + 1; });
            bintang.tuju = u;
        }, { sekali: true, laju: 7 });
        anak.forEach((li, i) => {
            const datang = () => { bintang.sorot = i + 1; minta(); }, pergi = () => { bintang.sorot = null; minta(); };
            li.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") datang(); });
            li.addEventListener("pointerleave", pergi);
            li.addEventListener("focusin", datang);
            li.addEventListener("focusout", pergi);
        });

        /* ---------- 7. SEHARI DI PONDOK ----------
           s = 0 subuh, 1 siang, 2 maghrib, 3 isya, 4 malam */
        const rel = $("#hariRel"), layar = $("#hariLayar"), langit = $(".langit"), tombolWaktu = $$("#sehariTab button");
        const lapisLangit = $$(".langit > i"), matahari = $(".matahari"), bulan = $(".bulan"), awan = $(".awan"), bintangHari = $(".langit .bintang-malam");
        const LAMPU = [.75, 0, .7, 1, .22], N = tombolWaktu.length;
        const nempel = () => hidup() && getComputedStyle(layar).position === "sticky";
        let aktif = 0, dariGulir = false, menempel = false;

        /* Di layar sempit matahari dan bulan lewat di sebelah kanan judul, supaya teks tetap terbaca */
        function warnaiLangit(s) {
            const sempit = innerWidth < 992;
            const i = Math.min(3, Math.floor(s)), f = s - i;
            lapisLangit.forEach((l, k) => { if (k) l.style.opacity = angka(jepit(s - k + 1)); });
            isi(langit, "--lampu", campur(LAMPU[i], LAMPU[i + 1], f).toFixed(3));
            const m = jepit(s / 2.25);
            matahari.style.transform = "translate(" + campur(sempit ? 60 : 6, sempit ? 103 : 97, m).toFixed(2) + "vw," + (74 - Math.sin(Math.PI * m) * (sempit ? 61.5 : 63)).toFixed(2) + "vh)";
            matahari.style.opacity = angka(1 - jepit((s - 2.1) * 4));
            matahari.style.backgroundColor = "rgb(255," + Math.round(campur(178, 240, Math.sin(Math.PI * m))) + "," + Math.round(campur(96, 190, Math.sin(Math.PI * m))) + ")";
            const b = jepit((s - 2.2) / 1.8);
            bulan.style.transform = "translate(" + campur(58, sempit ? 86 : 90, b).toFixed(2) + "vw," + campur(70, sempit ? 12 : 16, Math.sin(b * Math.PI / 2)).toFixed(2) + "vh)";
            bulan.style.opacity = angka(jepit((s - 2.2) * 2.5));
            awan.style.opacity = angka(jepit(1 - Math.abs(s - 1) * 1.15));
            bintangHari.style.opacity = angka(Math.max(jepit(.55 - s * 1.4), jepit((s - 1.9) * .9)));
        }
        function pilihWaktu(i) {
            if (i === aktif) return;
            aktif = i;
            dariGulir = true;
            bootstrap.Tab.getOrCreateInstance(tombolWaktu[i]).show();
            dariGulir = false;
        }
        /* di HP daftar waktu digeser supaya yang aktif selalu kelihatan */
        function geserDaftar(i) {
            const d = $("#sehariTab"), b = tombolWaktu[i];
            if (d.scrollWidth > d.clientWidth) d.scrollTo({ left: b.offsetLeft - (d.clientWidth - b.offsetWidth) / 2, behavior: hidup() ? "smooth" : "auto" });
        }
        tambah(rel, (r, vh) => {
            menempel = nempel();
            return menempel ? jepit(-r.top / Math.max(1, r.height - vh)) * N : aktif + .5;
        }, (v, t) => {
            /* tab mengikuti posisi gulir sebenarnya, langit menyusul dengan halus */
            if (menempel) {
                const i = Math.min(N - 1, Math.floor(t));
                pilihWaktu(i);
                isi(tombolWaktu[i], "--isi", angka(jepit(t - i)));
            } else tombolWaktu.forEach(b => b.style.removeProperty("--isi"));
            warnaiLangit(jepit(v - .5, 0, N - 1));
        }, { laju: 7 });
        tombolWaktu.forEach((b, i) => {
            b.addEventListener("shown.bs.tab", () => {
                geserDaftar(i);
                if (dariGulir) return;
                aktif = i;
                if (nempel()) {
                    /* memilih waktu = pindah ke posisi gulir waktu itu, jadi keduanya selalu sama */
                    const r = rel.getBoundingClientRect();
                    scrollTo({ top: scrollY + r.top + (i + .5) / N * (r.height - innerHeight), behavior: "instant" });
                } else if (!hidup()) warnaiLangit(i);
                minta();
            });
        });
        warnaiLangit(0);

        /* ---------- 8. GALERI ---------- */
        const grid = $("#galeriGrid"), saring = $("#galleryFilters");
        const penanda = document.createElement("span");
        penanda.className = "penanda";
        saring.prepend(penanda);
        saring.classList.add("berpenanda");
        function taruhPenanda() {
            const b = $("button.active", saring);
            penanda.style.width = b.offsetWidth + "px";
            penanda.style.height = b.offsetHeight + "px";
            penanda.style.transform = "translate(" + b.offsetLeft + "px," + b.offsetTop + "px)";
        }
        const siapkanUbin = () => $$("button", grid).forEach((b, i) => {
            munculkan(b, "ubin", i % 4, () => setTimeout(() => b.classList.add("selesai"), 1100));
        });
        siapkanUbin();
        window.Gerak = {
            /* Foto lama bergeser ke tempat barunya, foto baru muncul mengembang */
            susunGaleri(gambar) {
                const lama = new Map($$("button", grid).map(b => [b.dataset.kunci, b.getBoundingClientRect()]));
                gambar();
                taruhPenanda();
                if (!hidup()) return;
                $$("button", grid).forEach((b, i) => {
                    const a = lama.get(b.dataset.kunci), r = b.getBoundingClientRect();
                    const gerak = a
                        ? [{ transformOrigin: "0 0", transform: "translate(" + (a.left - r.left) + "px," + (a.top - r.top) + "px) scale(" + a.width / r.width + "," + a.height / r.height + ")" }, { transformOrigin: "0 0", transform: "none" }]
                        : [{ opacity: 0, transform: "scale(.8)" }, { opacity: 1, transform: "none" }];
                    b.animate(gerak, { duration: 560, delay: a ? 0 : Math.min(i, 12) * 35, easing: "cubic-bezier(.2,.75,.2,1)", fill: "backwards" });
                });
                minta();
            }
        };
        if (matchMedia("(hover: hover)").matches) {
            let miring = null;
            grid.addEventListener("pointermove", e => {
                const b = e.target.closest("button");
                if (miring && miring !== b) lepas();
                if (!b || !hidup()) return;
                miring = b;
                const r = b.getBoundingClientRect(), x = jepit((e.clientX - r.left) / r.width), y = jepit((e.clientY - r.top) / r.height);
                isi(b, "--ry", ((x - .5) * 11).toFixed(2) + "deg");
                isi(b, "--rx", ((.5 - y) * 9).toFixed(2) + "deg");
                isi(b, "--mx", (x * 100).toFixed(1) + "%");
                isi(b, "--my", (y * 100).toFixed(1) + "%");
            });
            const lepas = () => { if (miring) { isi(miring, "--rx", "0deg"); isi(miring, "--ry", "0deg"); miring = null; } };
            grid.addEventListener("pointerleave", lepas);
        }

        /* ---------- 9. BINTANG LOGO MELAYANG DI HERO & PERCIK SAAT BERHASIL DAFTAR ---------- */
        const bentukBintang = (() => { const p = new Path2D(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .4 : 1, a = Math.PI * i / 5 - Math.PI / 2; p.lineTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); return p; })();
        (function heroBintang() {
            const c = $(".hero-bintang"), k = c.getContext("2d");
            let titik = [], w = 0, h = 0, dpr = 1, terlihat = false, putar = false, tikus = 0, geser = 0, t0 = 0;
            const siap = () => {
                dpr = Math.min(1.5, devicePixelRatio || 1); w = c.clientWidth; h = c.clientHeight;
                c.width = w * dpr; c.height = h * dpr;
                titik = Array.from({ length: w < 768 ? 14 : 30 }, () => ({ x: Math.pow(Math.random(), w < 768 ? 1 : 1.5) * w, y: Math.random() * h, r: 1.6 + Math.random() * 4.2, v: 5 + Math.random() * 11, a: Math.random() * 6.3, d: .2 + Math.random() }));
            };
            const lukis = t => {
                if (!terlihat || !hidup() || document.hidden) { putar = false; k.clearRect(0, 0, c.width, c.height); return; }
                requestAnimationFrame(lukis);
                if (t - t0 < 30) return;                       // cukup 30 gambar per detik
                const dt = Math.min(.1, (t - t0) / 1000); t0 = t;
                geser += (tikus - geser) * .06;
                k.setTransform(dpr, 0, 0, dpr, 0, 0); k.clearRect(0, 0, w, h);
                titik.forEach(b => {
                    b.y -= b.v * dt; b.a += dt * b.d;
                    if (b.y < -10) { b.y = h + 10; b.x = Math.random() * w; }
                    k.save(); k.translate(b.x + Math.sin(b.a) * 9 + geser * b.r * 5, b.y); k.rotate(b.a * .5); k.scale(b.r, b.r);
                    k.globalAlpha = .22 + .5 * Math.abs(Math.sin(b.a * 1.2)); k.fillStyle = b.r > 4 ? "#ACCE20" : "#FFFFFF"; k.fill(bentukBintang); k.restore();
                });
            };
            const mulai = () => { if (!putar && terlihat && hidup() && !document.hidden) { putar = true; requestAnimationFrame(lukis); } };
            new IntersectionObserver(d => { terlihat = d[0].isIntersecting; mulai(); }).observe(c);
            document.addEventListener("visibilitychange", mulai);
            document.addEventListener("gerak:ubah", mulai);
            $(".hero").addEventListener("pointermove", e => { tikus = e.clientX / innerWidth - .5; }, { passive: true });
            let lebar = 0;
            new ResizeObserver(() => { if (Math.abs(c.clientWidth - lebar) > 2 || c.clientHeight !== h) { lebar = c.clientWidth; siap(); } }).observe(c);
        })();
        document.addEventListener("psb:masuk", () => {
            if (!hidup()) return;
            const c = document.createElement("canvas"), k = c.getContext("2d"), r = $("#kartuForm").getBoundingClientRect();
            c.className = "percik"; c.setAttribute("aria-hidden", "true"); document.body.append(c);
            c.width = innerWidth; c.height = innerHeight;
            const warna = ["#ACCE20", "#1D6B47", "#FFE08A", "#0B3A2A"];
            const p = Array.from({ length: 70 }, (_, i) => { const a = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = 320 + Math.random() * 520; return { x: r.left + r.width / 2, y: Math.max(120, r.top + 120), vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 4 + Math.random() * 8, a: Math.random() * 6, w: warna[i % 4] }; });
            let t0 = null, t1 = null;
            const lukis = t => {
                if (t0 === null) t0 = t1 = t;
                const dt = Math.min(.04, (t - t1) / 1000), umur = (t - t0) / 1900; t1 = t;
                if (umur >= 1) return c.remove();
                k.clearRect(0, 0, c.width, c.height);
                p.forEach(b => { b.vy += 900 * dt; b.vx *= .99; b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * 5; k.save(); k.translate(b.x, b.y); k.rotate(b.a); k.scale(b.r, b.r); k.globalAlpha = jepit((1 - umur) * 2.2); k.fillStyle = b.w; k.fill(bentukBintang); k.restore(); });
                requestAnimationFrame(lukis);
            };
            requestAnimationFrame(lukis);
        });

        /* ---------- 10. HEMAT TENAGA & TOMBOL ANIMASI ---------- */
        const penjeda = new IntersectionObserver(d => d.forEach(e => e.target.classList.toggle("jeda", !e.isIntersecting)));
        [$(".langit"), $(".kaki-foto")].concat($$(".cahaya")).forEach(e => penjeda.observe(e));

        const tombol = $("#tombolGerak");
        const tulisTombol = () => { tombol.textContent = hidup() ? "Matikan animasi" : "Nyalakan animasi"; tombol.hidden = false; };
        tombol.addEventListener("click", () => {
            const nyala = akar.classList.toggle("gerak");
            try { localStorage.setItem("gerak", nyala ? "hidup" : "mati"); } catch (e) { /* mode privat */ }
            tulisTombol();
            if (!nyala) warnaiLangit(aktif);
            adegan.forEach(a => { a.sudah = false; });
            document.dispatchEvent(new CustomEvent("gerak:ubah"));
            minta();
            tombol.scrollIntoView({ block: "center", behavior: "instant" });
        });
        tulisTombol();

        /* ---------- 11. JALAN ---------- */
        const ukurUlang = () => { bintang.ukur(); taruhPenanda(); minta(); };
        addEventListener("scroll", minta, { passive: true });
        addEventListener("resize", ukurUlang);
        addEventListener("load", ukurUlang);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(ukurUlang);
        new ResizeObserver(ukurUlang).observe(bingkai);
        ukurUlang();
    } catch (galat) {
        /* Ada yang gagal: matikan gerak supaya semua isi tetap terlihat */
        akar.classList.remove("gerak");
        window.Gerak = undefined;
        console.error("Animasi dimatikan:", galat);
    }
})();
