/* ==================================================
   SCRIPT WEBSITE PESANTREN AL-QUR'AN AL-MASHDUQIE
   Isi (teks, foto, berita) ada di data.js.
   Berkas ini hanya mengatur tampilan dan interaksi.
   ================================================== */
(function () {
    "use strict";

    const FOLDER_FOTO = "assets/img/";
    const $ = (pemilih, induk) => (induk || document).querySelector(pemilih);
    const $$ = (pemilih, induk) => Array.from((induk || document).querySelectorAll(pemilih));

    /* Membuat elemen dengan aman: teks selalu lewat textContent, tidak pernah innerHTML */
    function el(tag, atribut, ...anak) {
        const node = document.createElement(tag);
        Object.entries(atribut || {}).forEach(([k, v]) => {
            if (v === undefined || v === null || v === false) return;
            if (k === "class") node.className = v;
            else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
            else node.setAttribute(k, v === true ? "" : v);
        });
        anak.flat().forEach(a => a !== null && a !== undefined && node.append(a));
        return node;
    }

    const modal = id => bootstrap.Modal.getOrCreateInstance(document.getElementById(id));
    const linkWa = (nomor, pesan) => "https://wa.me/" + nomor + (pesan ? "?text=" + encodeURIComponent(pesan) : "");
    const formatTanggal = iso => {
        const [t, b, h] = String(iso).split("-").map(Number);
        if (!t || !b || !h) return String(iso);
        return new Date(t, b - 1, h).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
    };
    const urlFoto = nama => /^(https?:|uploads\/|assets\/)/.test(nama) ? nama : FOLDER_FOTO + nama;

    /* Pindah ke suatu bagian, dan tunggu jendela yang terbuka tertutup dulu */
    function menujuBagian(id, sesudah) {
        const terbuka = $(".modal.show");
        const jalan = () => {
            document.getElementById(id).scrollIntoView();
            if (sesudah) sesudah();
        };
        if (!terbuka) return jalan();
        terbuka.addEventListener("hidden.bs.modal", jalan, { once: true });
        bootstrap.Modal.getInstance(terbuka).hide();
    }

    /* ---------- NAVBAR ---------- */
    const navbar = $("#mainNavbar");
    const navCollapse = $("#navbarNav");
    const cekGulir = () => {
        navbar.classList.toggle("navbar-scrolled", window.scrollY > 30);
        $(".wa-widget-container").classList.toggle("di-atas", window.scrollY < 200);   // baru muncul setelah digulir
    };
    window.addEventListener("scroll", cekGulir, { passive: true });
    cekGulir();
    $$("#navbarNav a:not(.dropdown-toggle)").forEach(a => a.addEventListener("click", () => {
        if (navCollapse.classList.contains("show")) bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
    }));

    /* Menandai menu sesuai bagian yang sedang dibaca */
    const menu = new Map($$("#navbarNav .navbar-nav > .nav-item > .nav-link").map(a => [a.getAttribute("href").slice(1), a]));
    const pantau = new IntersectionObserver(daftar => daftar.forEach(d => {
        if (!d.isIntersecting) return;
        menu.forEach((a, id) => {
            const aktif = id === d.target.id;
            a.classList.toggle("active", aktif);
            if (aktif) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
        });
    }), { rootMargin: "-35% 0px -64% 0px" });
    $$("header[id], main > section[id], footer[id]").forEach(b => pantau.observe(b));

    /* Tombol WhatsApp mengecil di dekat formulir supaya tidak menutupi isian */
    new IntersectionObserver(d => $("#waToggleBtn").classList.toggle("ringkas", d[0].isIntersecting), { rootMargin: "-20% 0px" }).observe($("#kartuForm"));

    /* ---------- DETAIL LEMBAGA ---------- */
    let jenjangAktif = null;
    function bukaDetailJenjang(kunci) {
        const item = dataJenjang[kunci];
        if (!item) return;
        jenjangAktif = item;
        $("#mjTitle").textContent = item.title;
        $("#mjBadge").textContent = item.badge;
        $("#mjDesc").textContent = item.desc;
        $("#mjProgram").replaceChildren(...item.program.map(t => el("li", {}, t)));
        $("#mjKetentuan").replaceChildren(...item.ketentuan.map(t => el("li", {}, t)));
        const admin = KONTAK[item.kontak] || KONTAK.putra;
        $("#mjWaLink").href = linkWa(admin.wa, "Assalamu'alaikum, saya ingin bertanya tentang " + item.title + ".");
        modal("modalJenjang").show();
    }
    document.addEventListener("click", e => {
        const pemicu = e.target.closest("[data-jenjang]");
        if (!pemicu) return;
        bukaDetailJenjang(pemicu.dataset.jenjang);
    });
    $("#mjDaftar").addEventListener("click", () => {
        const pilihan = jenjangAktif && jenjangAktif.pilihan;
        menujuBagian("psb", () => {
            if (pilihan) $("#fProgram").value = pilihan;
            if (!$("#formPsb").hidden) $("#fNama").focus({ preventScroll: true });
        });
    });

    /* ---------- KESEHARIAN ---------- */
    dataKeseharian.forEach((k, i) => {
        const aktif = i === 0;
        $("#sehariTab").append(el("button", {
            type: "button", role: "tab", id: "waktu" + i, class: aktif ? "active" : "",
            "data-bs-toggle": "tab", "data-bs-target": "#isi" + i, "aria-controls": "isi" + i, "aria-selected": String(aktif), tabindex: aktif ? null : "-1"
        }, el("strong", {}, k.waktu), k.judul));
        $("#sehariIsi").append(el("div", { class: "tab-pane" + (aktif ? " show active" : ""), id: "isi" + i, role: "tabpanel", "aria-labelledby": "waktu" + i, tabindex: "0" },
            el("div", { class: "sehari-panel" },
                el("img", { src: urlFoto(k.foto), alt: k.alt, loading: "lazy" }),
                el("div", {}, el("h3", {}, k.judul), el("p", {}, k.isi)))));
    });

    const hariIni = new Date().getDay();
    $("#daftarKajian").replaceChildren(...dataKajian.map(k => el("li", {},
        el("span", { class: "hari" }, k.nama),
        el("span", {}, el("strong", {}, k.kitab), el("span", { class: "ket" }, k.ket)),
        k.hari === hariIni ? el("span", { class: "malam-ini" }, "Malam ini") : null)));

    /* ---------- GALERI & LIGHTBOX ---------- */
    const JUMLAH_AWAL = 10;
    let filterGaleri = "all", galeriPenuh = false, daftarTampil = [], posisiFoto = 0;

    /* Memilih foto mana yang tampil besar supaya baris grid 4 kolom selalu penuh */
    function posisiBesar(n) {
        const jumlah = n % 4;
        if (jumlah === 1) return [0];
        if (jumlah === 2) return n >= 10 ? [0, 7] : n >= 6 ? [0, 1] : [];
        if (jumlah === 3) return n >= 11 ? [0, 7, 10] : n >= 7 ? [0, 1, 2] : [];
        return [];
    }
    function gambarGaleri() {
        daftarTampil = dataGaleri.filter(g => filterGaleri === "all" || g.kategori === filterGaleri);
        const potong = filterGaleri === "all" && !galeriPenuh ? daftarTampil.slice(0, JUMLAH_AWAL) : daftarTampil;
        const besar = posisiBesar(potong.length);
        $("#galeriGrid").replaceChildren(...potong.map((g, i) => el("button", {
            type: "button", class: besar.includes(i) ? "besar" : "", "data-kategori": g.kategori, "data-kunci": g.foto, onclick: () => bukaFoto(i)
        }, el("img", { src: urlFoto(g.foto), alt: "", loading: "lazy" }), el("span", {}, g.judul))));
        $("#galeriSemua").hidden = potong.length === daftarTampil.length;
        $("#galeriSemua").textContent = "Lihat semua " + daftarTampil.length + " foto";
    }
    function tampilkanFoto(i) {
        posisiFoto = (i + daftarTampil.length) % daftarTampil.length;
        const g = daftarTampil[posisiFoto];
        $("#lbImg").src = urlFoto(g.foto);
        $("#lbImg").alt = g.judul;
        $("#lbTitle").textContent = g.judul;
        $("#lbDesc").textContent = g.ket;
        $("#lbHitung").textContent = (posisiFoto + 1) + " dari " + daftarTampil.length;
    }
    function bukaFoto(i) { tampilkanFoto(i); modal("modalLightbox").show(); }

    $$("#galleryFilters button").forEach(tombol => tombol.addEventListener("click", () => {
        $$("#galleryFilters button").forEach(b => {
            b.classList.toggle("active", b === tombol);
            b.setAttribute("aria-pressed", String(b === tombol));
        });
        filterGaleri = tombol.dataset.filter;
        gantiGaleri();
    }));
    $("#galeriSemua").addEventListener("click", () => {
        galeriPenuh = true;
        gantiGaleri();
        $$("#galeriGrid button")[JUMLAH_AWAL].focus({ preventScroll: true });
    });
    $("#lbSebelum").addEventListener("click", () => tampilkanFoto(posisiFoto - 1));
    $("#lbSesudah").addEventListener("click", () => tampilkanFoto(posisiFoto + 1));
    $("#modalLightbox").addEventListener("keydown", e => {
        if (e.key === "ArrowLeft") tampilkanFoto(posisiFoto - 1);
        if (e.key === "ArrowRight") tampilkanFoto(posisiFoto + 1);
    });
    let geserAwal = null;
    $("#lbImg").addEventListener("touchstart", e => { geserAwal = e.changedTouches[0].clientX; }, { passive: true });
    $("#lbImg").addEventListener("touchend", e => {
        if (geserAwal === null) return;
        const jarak = e.changedTouches[0].clientX - geserAwal;
        if (Math.abs(jarak) > 45) tampilkanFoto(posisiFoto + (jarak < 0 ? 1 : -1));
        geserAwal = null;
    }, { passive: true });
    gambarGaleri();
    /* Kalau animasi.js aktif, foto bergeser halus ke tempat barunya */
    const gantiGaleri = () => window.Gerak ? window.Gerak.susunGaleri(gambarGaleri) : gambarGaleri();

    /* ---------- BERITA ---------- */
    const BERITA_AWAL = 4;
    let semuaBerita = dataBerita.slice(), beritaPenuh = false;

    function gambarBerita() {
        semuaBerita.sort((a, b) => b.tanggal.localeCompare(a.tanggal));
        const tampil = beritaPenuh ? semuaBerita : semuaBerita.slice(0, BERITA_AWAL);
        $("#daftarBerita").replaceChildren(...tampil.map(b => el("article", {},
            el("img", { src: urlFoto(b.gambar), alt: "", loading: "lazy" }),
            el("div", { class: "berita-teks" },
                el("p", { class: "berita-meta" }, el("b", {}, b.kategori), el("time", { datetime: b.tanggal }, formatTanggal(b.tanggal))),
                el("h3", {}, b.judul),
                el("p", { class: "berita-ringkas" }, b.isi.replace(/\n+/g, " ")),
                el("button", { type: "button", class: "tautan", "aria-label": "Baca " + b.judul, onclick: () => bukaDetailBerita(b) }, "Baca selengkapnya")))));
        const tombol = $("#beritaSemua");
        tombol.hidden = semuaBerita.length <= BERITA_AWAL;
        tombol.textContent = beritaPenuh ? "Tampilkan lebih sedikit" : "Lihat semua kabar";
        tombol.setAttribute("aria-expanded", String(beritaPenuh));
        $("#berita").hidden = semuaBerita.length === 0;
        document.dispatchEvent(new CustomEvent("berita:berubah"));
    }
    function bukaDetailBerita(b) {
        $("#mbImg").src = urlFoto(b.gambar);
        $("#mbMeta").replaceChildren(el("b", {}, b.kategori), formatTanggal(b.tanggal));
        $("#mbTitle").textContent = b.judul;
        $("#mbContent").replaceChildren(...b.isi.split(/\n+/).filter(Boolean).map(p => el("p", {}, p)));
        const aman = /^https:\/\//.test(b.tautan || "");
        $("#mbTautan").hidden = !aman;
        if (aman) {
            $("#mbTautan").href = b.tautan;
            $("#mbTautan").textContent = b.tautan.includes("instagram.com") ? "Lihat di Instagram" : "Buka tautan";
        }
        modal("modalBerita").show();
    }
    $("#beritaSemua").addEventListener("click", () => {
        beritaPenuh = !beritaPenuh;
        gambarBerita();
        if (!beritaPenuh) $("#berita").scrollIntoView();
    });
    gambarBerita();

    /* ---------- PRESTASI & TESTIMONI (muncul hanya kalau datanya ada) ---------- */
    if (dataPrestasi.length) {
        $("#daftarPrestasi").replaceChildren(...dataPrestasi.map(p => el("div", { class: "col-md-6 col-lg-4" },
            el("div", { class: "kartu-data" }, el("i", { class: "fas " + (p.ikon || "fa-trophy"), "aria-hidden": "true" }),
                el("h3", {}, p.judul), el("p", {}, [p.tahun, p.ket].filter(Boolean).join(". "))))));
        $("#blokPrestasi").hidden = $("#prestasi").hidden = false;
    }
    if (dataTestimoni.length) {
        $("#daftarTestimoni").replaceChildren(...dataTestimoni.map(t => el("div", { class: "col-md-6 col-lg-4" },
            el("figure", { class: "kartu-data mb-0" }, el("blockquote", {}, el("p", {}, "“" + t.isi + "”")),
                el("figcaption", {}, el("strong", {}, t.nama), el("br"), t.sebagai)))));
        $("#blokTestimoni").hidden = $("#prestasi").hidden = false;
    }

    /* ---------- FAQ ---------- */
    $("#accordionFAQ").replaceChildren(...dataFaq.map((f, i) => el("div", { class: "accordion-item" },
        el("h3", { class: "accordion-header" }, el("button", {
            class: "accordion-button" + (i ? " collapsed" : ""), type: "button", "data-bs-toggle": "collapse",
            "data-bs-target": "#faq" + i, "aria-expanded": String(!i), "aria-controls": "faq" + i
        }, f.t)),
        el("div", { id: "faq" + i, class: "accordion-collapse collapse" + (i ? "" : " show"), "data-bs-parent": "#accordionFAQ" },
            el("div", { class: "accordion-body" }, f.j)))));

    /* ---------- WHATSAPP MENGAMBANG ---------- */
    const waTombol = $("#waToggleBtn"), waPopup = $("#waPopup");
    function aturWa(buka) {
        waPopup.hidden = !buka;
        waTombol.setAttribute("aria-expanded", String(buka));
        if (buka) $(".wa-option", waPopup).focus({ preventScroll: true });
    }
    waTombol.addEventListener("click", e => { e.stopPropagation(); aturWa(waPopup.hidden); });
    $("#waCloseBtn").addEventListener("click", () => { aturWa(false); waTombol.focus(); });
    $$("[data-buka-wa]").forEach(b => b.addEventListener("click", e => { e.stopPropagation(); aturWa(true); }));
    document.addEventListener("click", e => { if (!waPopup.hidden && !waPopup.contains(e.target)) aturWa(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !waPopup.hidden) { aturWa(false); waTombol.focus(); } });

    /* ==================================================
       PENDAFTARAN SANTRI BARU
       Ada server PHP  : data masuk ke database, dapat nomor pendaftaran.
       Tanpa server    : data dikirim wali lewat WhatsApp admin.
       ================================================== */
    const form = $("#formPsb");
    /* Urutan tujuan data: Google Sheets (kalau SHEETS_URL diisi), lalu server PHP, lalu WhatsApp saja */
    const alamatSheets = typeof SHEETS_URL === "string" && /^https:\/\/script\.google\.com\/\S+\/exec$/.test(SHEETS_URL.trim()) ? SHEETS_URL.trim() : "";
    if (typeof SHEETS_URL === "string" && SHEETS_URL.trim() && !alamatSheets) console.warn("SHEETS_URL di data.js salah. Alamatnya harus diawali https://script.google.com/ dan diakhiri /exec");
    let adaServer = !!alamatSheets;

    async function panggil(alamat, pilihan) {
        const henti = new AbortController(), batas = setTimeout(() => henti.abort(), 30000);
        let teks;
        try {
            let jawaban;
            if (alamatSheets) {
                /* Dikirim sebagai teks biasa, karena Apps Script tidak melayani permintaan awal (preflight) CORS */
                const kirim = pilihan && pilihan.body
                    ? { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(Object.assign(JSON.parse(pilihan.body), { aksi: alamat.replace(".php", "") })) }
                    : {};
                jawaban = await fetch(alamatSheets, Object.assign({ signal: henti.signal, redirect: "follow" }, kirim));
            } else jawaban = await fetch("api/" + alamat, Object.assign({ headers: { Accept: "application/json" }, cache: "no-store", signal: henti.signal }, pilihan));
            teks = await jawaban.text();
        } finally { clearTimeout(batas); }
        let data;
        try { data = JSON.parse(teks); } catch (_) { throw new Error("bukan-json"); }
        if (data && data.gangguan) throw new Error("gangguan");
        return data;
    }

    function pasangPsb() {
        $$("[data-ta]").forEach(n => { n.textContent = PSB.tahunAjaran; });
        form.hidden = !PSB.dibuka;
        $("#psbTutup").hidden = PSB.dibuka;
        $("#topBarPsb").textContent = PSB.dibuka
            ? "Pendaftaran santri baru " + PSB.tahunAjaran + " sedang dibuka"
            : "Pendaftaran sedang ditutup, hubungi admin untuk jadwal berikutnya";
        $("#ajakanCek").hidden = !adaServer;
    }
    pasangPsb();

    if (alamatSheets || location.protocol !== "file:") {
        panggil("status.php").then(s => {
            if (!s || s.ok !== true) return;
            adaServer = true;
            PSB.dibuka = !!s.psb_dibuka;
            PSB.tahunAjaran = s.tahun_ajaran || PSB.tahunAjaran;
            if ($("#hasilPsb").hidden) pasangPsb();
            if (alamatSheets) return;   // berita tetap dari data.js
            return panggil("berita.php").then(b => {
                if (b && b.ok) { semuaBerita = b.berita; gambarBerita(); }
            });
        }).catch(() => { /* tidak ada server: web tetap jalan lewat WhatsApp */ });
    }

    /* 0812..., +62812..., 62812... menjadi 62812... ; mengembalikan "" kalau tidak sah */
    function rapikanWa(nilai) {
        let n = String(nilai).replace(/[^\d+]/g, "").replace(/^\+/, "");
        if (n.startsWith("0")) n = "62" + n.slice(1);
        else if (n.startsWith("8")) n = "62" + n;
        return /^628\d{8,11}$/.test(n) ? n : "";
    }

    const hariIniIso = () => {
        const d = new Date();
        return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
    };
    $("#fTgl").max = hariIniIso();
    $("#fTgl").min = "1950-01-01";

    function periksa(input) {
        let sah;
        if (input.type === "radio") {
            sah = $$('input[name="' + input.name + '"]', form).some(r => r.checked);
            $(".pilih-dua").classList.toggle("salah", !sah);
            return sah;
        }
        sah = input.checkValidity() && (!input.required || input.type === "checkbox" || input.value.trim() !== "");
        if (sah && input.minLength > 0 && input.value.trim() && input.value.trim().length < input.minLength) sah = false;
        if (input.name === "wa_wali") sah = rapikanWa(input.value) !== "";
        input.classList.toggle("is-invalid", !sah);
        input.setAttribute("aria-invalid", String(!sah));
        return sah;
    }
    const kolom = () => $$("input:not([name=situs]), select, textarea", form);
    /* Tanda merah hanya muncul setelah menekan kirim, lalu hilang begitu isian benar.
       Tidak diperiksa saat pindah kolom, supaya halaman tidak bergeser di bawah jari pengguna. */
    form.addEventListener("input", e => { if (e.target.classList.contains("is-invalid")) periksa(e.target); });
    form.addEventListener("change", e => {
        if (e.target.classList.contains("is-invalid") || e.target.type === "radio") periksa(e.target);
        if (e.target.name === "program" && e.target.value.startsWith("Santri mukim")) $("#fMukim").value = "ya";
    });

    function tampilkanGalat(pesan) {
        $("#formGalat").textContent = pesan;
        $("#formGalat").hidden = false;
        $("#formGalat").scrollIntoView({ block: "center" });
    }

    form.addEventListener("submit", async e => {
        e.preventDefault();
        $("#formGalat").hidden = true;
        const salah = kolom().filter(k => !periksa(k));
        if (salah.length) {
            salah[0].focus({ preventScroll: true });
            (salah[0].type === "radio" ? $(".pilih-dua") : salah[0]).scrollIntoView({ block: "center" });
            return;
        }

        const d = Object.fromEntries(new FormData(form));
        Object.keys(d).forEach(k => { d[k] = d[k].replace(/[ \t]+/g, " ").trim(); });
        d.wa_wali = rapikanWa(d.wa_wali);

        if (!adaServer) return tampilkanHasil(d, null);

        const tombol = $("#btnKirim");
        tombol.disabled = true;
        tombol.textContent = "Mengirim...";
        try {
            const j = await panggil("daftar.php", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(d) });
            if (j.ok) tampilkanHasil(d, j.nomor);
            else {
                Object.keys(j.kolom || {}).forEach(k => {
                    const input = form.elements[k];
                    if (input && input.classList) input.classList.add("is-invalid");
                });
                tampilkanGalat(j.pesan || "Pendaftaran belum terkirim. Periksa lagi isian formulir.");
            }
        } catch (_) {
            /* Server putus di tengah jalan: jangan sampai data hilang, alihkan ke WhatsApp */
            tampilkanHasil(d, null, true);
        } finally {
            tombol.disabled = false;
            tombol.textContent = "Kirim pendaftaran";
        }
    });

    function tampilkanHasil(d, nomor, gagalServer) {
        const admin = d.jk === "putri" ? KONTAK.putri : KONTAK.putra;
        const baris = [
            ["Nama", d.nama],
            ["Pendaftar", d.jk === "putri" ? "Santri putri" : "Santri putra"],
            ["Tempat, tanggal lahir", d.tempat_lahir + ", " + formatTanggal(d.tgl_lahir)],
            ["Mendaftar ke", d.program],
            ["Tempat tinggal", d.mukim === "ya" ? "Tinggal di asrama" : "Pulang harian"],
            ["Asal sekolah/kampus", d.asal_sekolah],
            ["Orang tua/wali", d.nama_wali],
            ["WhatsApp wali", "0" + d.wa_wali.slice(2)],
            ["Alamat", d.alamat],
            ["Catatan", d.catatan]
        ].filter(b => b[1]);

        $("#buktiData").replaceChildren(...baris.map(b => el("div", {}, el("dt", {}, b[0]), el("dd", {}, b[1]))));
        $("#buktiNomor").hidden = !nomor;
        $("#buktiNomor strong").textContent = nomor || "";
        $("#btnCetak").hidden = !nomor;

        if (nomor) {
            $("#hasilJudul").textContent = "Data pendaftaran sudah masuk";
            $("#hasilPesan").textContent = "Simpan nomor pendaftaran ini untuk mengecek status. Kabari juga " + admin.nama + " lewat WhatsApp supaya cepat ditindaklanjuti.";
        } else {
            $("#hasilJudul").textContent = "Tinggal satu langkah lagi";
            $("#hasilPesan").textContent = (gagalServer ? "Sambungan ke server bermasalah, jadi data mungkin belum tersimpan. " : "") +
                "Data belum sampai ke admin sebelum Anda menekan tombol WhatsApp di bawah, lalu menekan kirim di aplikasi WhatsApp.";
        }
        const pesan = "Assalamu'alaikum, saya ingin mendaftarkan santri baru " + PSB.tahunAjaran + ".\n\n" +
            (nomor ? "Nomor pendaftaran: " + nomor + "\n" : "") + baris.map(b => b[0] + ": " + b[1]).join("\n");
        $("#btnWaDaftar").href = linkWa(admin.wa, pesan);
        $("#btnWaDaftar span").textContent = "Kirim ke WhatsApp " + admin.nama;

        document.body.classList.toggle("cetak-bukti", !!nomor);
        form.hidden = true;
        $("#hasilPsb").hidden = false;
        $("#kartuForm").scrollIntoView();
        $("#hasilPsb").focus({ preventScroll: true });
        if (nomor) document.dispatchEvent(new CustomEvent("psb:masuk"));
    }

    $("#btnCetak").addEventListener("click", () => window.print());
    $("#btnDaftarLagi").addEventListener("click", () => {
        form.reset();
        kolom().forEach(k => { k.classList.remove("is-invalid"); k.removeAttribute("aria-invalid"); });
        $(".pilih-dua").classList.remove("salah");
        document.body.classList.remove("cetak-bukti");
        $("#hasilPsb").hidden = true;
        pasangPsb();
        $("#kartuForm").scrollIntoView();
    });

    /* ---------- CEK STATUS ---------- */
    $("#formCek").addEventListener("submit", async e => {
        e.preventDefault();
        const kotak = $("#hasilCek");
        const nomor = $("#cNomor").value.trim().toUpperCase(), wa4 = $("#cWa").value.trim();
        const tulis = (judul, isi, galat) => {
            kotak.className = "hasil-cek" + (galat ? " galat" : "");
            kotak.replaceChildren(el("strong", {}, judul), isi);
            kotak.hidden = false;
        };
        if (!nomor || !/^\d{4}$/.test(wa4)) return tulis("Data belum lengkap", "Isi nomor pendaftaran dan 4 angka terakhir nomor WhatsApp wali.", true);
        try {
            const j = await panggil("cek.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nomor, wa4 }) });
            if (j.ok) tulis(j.status, j.keterangan + " Atas nama " + j.nama + ", didaftarkan " + formatTanggal(j.tanggal) + ".");
            else tulis("Tidak ditemukan", j.pesan, true);
        } catch (_) {
            tulis("Belum bisa dicek", "Sambungan ke server terputus. Coba lagi sebentar, atau tanyakan ke admin.", true);
        }
    });

    $("#tahunIni").textContent = new Date().getFullYear();
})();
