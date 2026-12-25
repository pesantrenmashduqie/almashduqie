/* ==================================================
   DATA WEBSITE PESANTREN AL-QUR'AN AL-MASHDUQIE
   Semua teks yang sering berubah ada di berkas ini.
   Ubah di sini, simpan, lalu muat ulang halaman.
   ================================================== */

/* ---------- 1. KONTAK & PENGATURAN UMUM ----------
   Nomor WhatsApp ditulis diawali 62, tanpa tanda + dan spasi. */
const KONTAK = {
    putra:   { nama: "Badrud", peran: "Admin santri putra", wa: "6282131594960", tampil: "0821-3159-4960" },
    putri:   { nama: "Icha",   peran: "Admin santri putri", wa: "6281232641070", tampil: "0812-3264-1070" },
    smp:     { nama: "SMP Tahfidz", peran: "Admin SMP Tahfidz", wa: "6285346990864", tampil: "0853-4699-0864" },
    kantor:  { nama: "Kantor yayasan", peran: "Telepon kantor", telp: "+6285230800527", tampil: "0852-3080-0527" }
};

const PSB = {
    tahunAjaran: "2026/2027",
    dibuka: true            // ganti jadi false kalau pendaftaran ditutup
};

/* Sambungan formulir ke Google Sheets.
   Tempel alamat aplikasi web dari Apps Script di antara tanda kutip, contoh:
   "https://script.google.com/macros/s/AKfycb.../exec"
   Kalau dikosongkan, formulir hanya dikirim lewat WhatsApp. */
const SHEETS_URL = "https://script.google.com/macros/s/AKfycbwROg74GWdAwreYDOjVjJhqF7G5DItE14BGu_fV6hsUV0SF_886Z5DXhqUW03BuXUYH/exec";

/* ---------- 2. LEMBAGA PENDIDIKAN (jendela "Lihat detail") ---------- */
const dataJenjang = {
    pesantren: {
        badge: "Santri mukim putra dan putri",
        title: "Pesantren Al-Qur'an Al-Mashduqie",
        desc: "Inti dari seluruh lembaga. Santri tinggal di asrama, menghafal dan mempelajari Al-Qur'an, sekaligus mengaji kitab setiap pekan.",
        program: [
            "Setoran hafalan langsung kepada Bu Nyai setiap ba'da Subuh.",
            "Murojaah harian dan khataman Al-Qur'an setiap bulan.",
            "Hafalan Juz 30 wajib bagi santri di luar program tahfidz.",
            "Kajian kitab: Matnus Syarif, At-Tibyan, dan akhlak.",
            "Istighosah, tahlil, Diba', dan kajian tematik."
        ],
        ketentuan: [
            "Terbuka untuk pelajar SD, SMP, SMA, dan mahasiswa.",
            "Asrama putra dan putri dikelola terpisah.",
            "Santri baru mengikuti MATSABA (Masa Ta'aruf Santri Baru).",
            "Biaya awal Rp1.600.000, sudah termasuk syahriah satu semester."
        ],
        pilihan: "Santri mukim (mahasiswa)"
    },
    tk: {
        badge: "NPSN 70004952",
        title: "TK Al-Mashduqie",
        desc: "Anak belajar lewat lagu, gerak, dan permainan, sambil dibiasakan berdoa bersama ustadzah.",
        program: [
            "Pembiasaan doa dan adab.",
            "Belajar sambil bermain, mewarnai, dan bernyanyi.",
            "Satu lingkungan dengan pesantren, SD, SMP, dan SMA."
        ],
        ketentuan: [
            "Sekolah harian, anak pulang ke rumah.",
            "Syarat usia dan biaya ditanyakan ke admin.",
            "Siapkan akta kelahiran dan kartu keluarga."
        ],
        pilihan: "TK Al-Mashduqie"
    },
    sd: {
        badge: "Islamic Full Day School, NPSN 70031625",
        title: "SDI Al-Mashduqie",
        desc: "Sekolah dasar sehari penuh, lima hari sepekan. Kurikulum Merdeka berjalan bersama kurikulum lokal yang menekankan mengaji.",
        program: [
            "Kurikulum Merdeka dari Kemendikdasmen.",
            "Kurikulum lokal: mengaji Al-Qur'an, tauhid, tajwid, dan fikih.",
            "Pramuka dan upacara bendera.",
            "Sekolah diniyah untuk siswa yang mondok."
        ],
        ketentuan: [
            "Sehari penuh, 5 hari sekolah.",
            "Bisa pulang harian, bisa juga mukim di pesantren.",
            "Email sekolah: almasduqie.sd@gmail.com"
        ],
        pilihan: "SDI Al-Mashduqie"
    },
    smp: {
        badge: "Islamic Boarding School",
        title: "SMP Tahfidz Al-Mashduqie",
        desc: "Pelajaran sekolah berjalan pagi sampai siang, sedangkan hafalan Al-Qur'an dan diniyah dilanjutkan bersama santri lain di pesantren.",
        program: [
            "Pelajaran sekolah formal.",
            "Program hafalan Al-Qur'an.",
            "Sekolah diniyah pada malam hari.",
            "Ekstrakurikuler English Club, Bahasa Arab, hadrah, dan kelas media."
        ],
        ketentuan: [
            "Lulusan SD/MI atau sederajat.",
            "Tinggal di asrama pesantren.",
            "Admin SMP: 0853-4699-0864"
        ],
        pilihan: "SMP Tahfidz Al-Mashduqie",
        kontak: "smp"
    },
    sma: {
        badge: "Sekolah menengah atas",
        title: "SMA Unggulan Al-Mashduqie",
        desc: "Jenjang terakhir sebelum kuliah. Siswa belajar di kelas pada pagi hari, lalu mengaji dan mengikuti diniyah di pesantren.",
        program: [
            "Pelajaran sekolah formal.",
            "Halaqoh Al-Qur'an dan sekolah diniyah.",
            "Ekstrakurikuler English Club, Bahasa Arab, hadrah, dan kelas media."
        ],
        ketentuan: [
            "Lulusan SMP/MTs atau sederajat.",
            "Biaya sekolah ditanyakan ke admin."
        ],
        pilihan: "SMA Unggulan Al-Mashduqie"
    },
    mahasiswa: {
        badge: "Untuk mahasiswa UTM dan sekitarnya",
        title: "Santri mahasiswa",
        desc: "Pesantren ini berawal dari asrama mahasiswi pada 2013. Mahasiswa Universitas Trunojoyo Madura bisa kuliah siang hari dan tetap mengaji setiap hari.",
        program: [
            "Program tahfidz atau hafalan Juz 30.",
            "Salat berjamaah Subuh, Maghrib, dan Isya.",
            "Kajian kitab tiga malam sepekan.",
            "English Club, Bahasa Arab, hadrah, dan kelas media."
        ],
        ketentuan: [
            "Jarak ke kampus UTM dekat.",
            "Jam malam pukul 22.00.",
            "Biaya awal Rp1.600.000, sudah termasuk syahriah satu semester."
        ],
        pilihan: "Santri mukim (mahasiswa)"
    }
};

/* ---------- 3. KESEHARIAN SANTRI ---------- */
const dataKeseharian = [
    {
        waktu: "Ba'da Subuh", judul: "Setoran hafalan", foto: "setoran.webp",
        alt: "Santri putri duduk menghadap Bu Nyai saat setoran hafalan",
        isi: "Selesai Subuh berjamaah, santri membaca Yasin, Waqi'ah, dan Asmaul Husna. Santri tahfidz lalu menyetorkan hafalan baru kepada Bu Nyai, minimal satu halaman."
    },
    {
        waktu: "Pagi sampai sore", judul: "Sekolah dan kuliah", foto: "smp.webp",
        alt: "Siswa SMP Tahfidz belajar di kelas bersama ustadzah",
        isi: "Siswa belajar di gedung yang sama dengan pesantren. Santri mahasiswa berangkat ke kampus, dan murojaah harian tetap berjalan."
    },
    {
        waktu: "Ba'da Maghrib", judul: "Halaqoh dan kajian kitab", foto: "halaqoh-putra.webp",
        alt: "Santri putra membaca Al-Qur'an bersama dalam halaqoh",
        isi: "Santri putra dan putri berkumpul di tempat terpisah untuk halaqoh Al-Qur'an. Tiga malam sepekan diisi kajian kitab kuning."
    },
    {
        waktu: "Ba'da Isya", judul: "Sekolah diniyah", foto: "diniyah.webp",
        alt: "Santri putri mengikuti sekolah diniyah malam",
        isi: "Santri SD, SMP, dan SMA masuk kelas diniyah. Santri mahasiswa belajar kelompok atau mengerjakan tugas kuliah."
    },
    {
        waktu: "Pukul 22.00", judul: "Jam malam", foto: "gedung-malam.webp",
        alt: "Gedung Pesantren Al-Mashduqie pada malam hari",
        isi: "Semua santri sudah harus berada di pondok, lalu beristirahat sebelum bangun lagi untuk Subuh."
    }
];

/* Hari: 0 = Ahad, 1 = Senin, ... 6 = Sabtu (dipakai untuk menandai "malam ini") */
const dataKajian = [
    { hari: 2, nama: "Selasa", kitab: "Matnus Syarif", ket: "Fikih, karya Syaikhona Muhammad Kholil Bangkalan" },
    { hari: 3, nama: "Rabu",   kitab: "At-Tibyan",     ket: "Adab penghafal Al-Qur'an, karya Imam Nawawi" },
    { hari: 4, nama: "Kamis",  kitab: "Kajian akhlak", ket: "Malam Jumat juga diisi tahlil dan Diba'" }
];

/* ---------- 4. GALERI ----------
   kategori: mengaji | sekolah | fasilitas | acara
   Tambah foto: simpan ke assets/img, lalu tambahkan satu baris di sini.
   Foto pertama selalu tampil besar. */
const dataGaleri = [
    { foto: "halaqoh-putra.webp", kategori: "mengaji", judul: "Halaqoh santri putra", ket: "Membaca Al-Qur'an bersama setelah salat berjamaah." },
    { foto: "gerbang.webp", kategori: "fasilitas", judul: "Gerbang pesantren", ket: "Jl. Drs. KH. Mashduqie Fadly No. 1-2, Telang." },
    { foto: "sd.webp", kategori: "sekolah", judul: "Upacara di SDI", ket: "Paduan suara siswa saat upacara bendera." },
    { foto: "maulid.webp", kategori: "acara", judul: "Hadrah Maulid Nabi", ket: "Grup hadrah santri mengiringi peringatan Maulid Nabi 2026." },
    { foto: "mushaf.webp", kategori: "mengaji", judul: "Mushaf hafalan", ket: "Mushaf blok warna membantu santri menghafal per bagian." },
    { foto: "aula.webp", kategori: "fasilitas", judul: "Aula", ket: "Tempat salat berjamaah santri putra dan pengajian." },
    { foto: "tk.webp", kategori: "sekolah", judul: "Pagi di TK", ket: "Anak-anak bernyanyi dan bergerak bersama ustadzah." },
    { foto: "diba.webp", kategori: "mengaji", judul: "Pembacaan Diba'", ket: "Santri putri melantunkan selawat bersama." },
    { foto: "matsaba-panitia.webp", kategori: "acara", judul: "Panitia MATSABA 2026", ket: "Santri senior menyambut santri baru." },
    { foto: "kantin.webp", kategori: "fasilitas", judul: "Kantin santri", ket: "Kebutuhan harian tersedia di dalam pondok." },
    { foto: "upacara.webp", kategori: "acara", judul: "Upacara 17 Agustus 2026", ket: "Santri, siswa, dan guru setelah upacara HUT RI." },
    { foto: "sma.webp", kategori: "sekolah", judul: "Kelas SMA", ket: "Siswa mengerjakan soal matematika di papan tulis." },
    { foto: "mengaji.webp", kategori: "mengaji", judul: "Tilawah", ket: "Santri membaca Al-Qur'an dengan pengeras suara." },
    { foto: "pramuka.webp", kategori: "sekolah", judul: "Pramuka", ket: "Latihan pramuka siswa SDI di halaman sekolah." },
    { foto: "khotmil.webp", kategori: "acara", judul: "Makan bersama", ket: "Tradisi setelah khotmil Qur'an." },
    { foto: "parkir.webp", kategori: "fasilitas", judul: "Parkiran", ket: "Area parkir beratap untuk motor dan sepeda." },
    { foto: "dapur.webp", kategori: "fasilitas", judul: "Dapur umum", ket: "Santri bisa memasak sendiri." },
    { foto: "lomba.webp", kategori: "acara", judul: "Lomba 17-an", ket: "Santri putra adu kompak saat lomba Agustusan 2026." },
    { foto: "piala.webp", kategori: "acara", judul: "Lemari piala", ket: "Di antaranya juara 3 gerak jalan umum putra pada peringatan HUT RI." }
];

/* ---------- 5. BERITA ----------
   Dipakai saat web dibuka tanpa server PHP.
   Kalau server aktif, berita diambil dari halaman admin. */
const dataBerita = [
    {
        kategori: "Ucapan", tanggal: "2026-12-10", judul: "Memasuki bulan Rajab 1448 H", gambar: "mushaf.webp",
        isi: "Keluarga besar pesantren mengajak santri dan wali menjadikan Rajab sebagai waktu memperbaiki diri, memperbanyak ibadah, dan menebar kebaikan sebelum bertemu Ramadan.",
        tautan: "https://www.instagram.com/pa_almashduqie/p/DgxSbbVpiOW/"
    },
    {
        kategori: "Kegiatan", tanggal: "2026-10-21", judul: "Semarak Hari Santri Nasional 2026", gambar: "gerbang.webp",
        isi: "Hari Santri tahun ini diisi upacara, lomba selawat, khitobah, drama, dan fashion show, lalu ditutup dengan pembagian hadiah.\nPesan yang dibawa: dari pesantren santri tumbuh, dengan ilmu dan akhlak santri melangkah.",
        tautan: "https://www.instagram.com/pa_almashduqie/p/DeyHR9OpP6v/"
    },
    {
        kategori: "Pendaftaran", tanggal: "2026-09-21", judul: "Pendaftaran santri baru 2026/2027 dibuka", gambar: "gedung-malam.webp",
        isi: "Pesantren membuka pendaftaran santri baru putra dan putri untuk tahun ajaran 2026/2027. Santri mendapat asrama dengan kasur, bantal, dan lemari, serta bisa memilih English Club, Bahasa Arab, hadrah, atau kelas media.\nPendaftaran bisa lewat formulir di web ini atau langsung menghubungi admin putra dan putri.",
        tautan: "https://www.instagram.com/pa_almashduqie/p/Ddk4lGLietI/"
    },
    {
        kategori: "Kegiatan", tanggal: "2026-09-12", judul: "Peringatan Maulid Nabi bersama santri", gambar: "maulid.webp",
        isi: "Santri putra dan putri memperingati Maulid Nabi Muhammad saw. di pesantren. Grup hadrah santri mengiringi pembacaan selawat.",
        tautan: "https://www.instagram.com/pa_almashduqie/p/Dcc63C5p2B7/"
    },
    {
        kategori: "Kegiatan", tanggal: "2026-08-27", judul: "Lomba 17-an, adu kompak antarsantri", gambar: "lomba.webp",
        isi: "Halaman pesantren ramai oleh lomba Agustusan. Santri putra dan putri bertanding dalam berbagai permainan yang menuntut kekompakan.",
        tautan: "https://www.instagram.com/pa_almashduqie/p/Dckff1eILB4/"
    },
    {
        kategori: "Santri baru", tanggal: "2026-08-17", judul: "MATSABA 2026, masa ta'aruf santri baru", gambar: "matsaba.webp",
        isi: "Santri baru mengikuti Masa Ta'aruf Santri Baru (MATSABA) 2026. Kegiatan berlangsung dua hari, diisi penyampaian materi, pentas santri, dan pembagian juara.",
        tautan: ""
    }
];

/* ---------- 6. PRESTASI & TESTIMONI ----------
   Bagian ini tampil otomatis begitu diisi. Isi hanya dengan
   prestasi dan testimoni asli, seizin orangnya.
   Contoh prestasi : { ikon: "fa-trophy", tahun: "2026", judul: "...", ket: "..." }
   Contoh testimoni: { nama: "...", sebagai: "Wali santri SMP", isi: "..." } */
const dataPrestasi = [];
const dataTestimoni = [];

/* ---------- 7. PERTANYAAN UMUM ---------- */
const dataFaq = [
    { t: "Siapa saja yang bisa mondok di sini?", j: "Pelajar SD, SMP, dan SMA, juga mahasiswa. Banyak santri yang kuliah di Universitas Trunojoyo Madura karena letaknya dekat dengan kampus." },
    { t: "Berapa biaya masuknya?", j: "Biaya awal santri mukim Rp1.600.000: administrasi Rp200.000, syahriah satu semester Rp1.200.000, dan almamater Rp200.000. Biaya sekolah TK, SD, SMP, dan SMA ditanyakan langsung ke admin." },
    { t: "Harus sudah hafal Al-Qur'an sebelum masuk?", j: "Tidak. Santri yang belum siap ikut program tahfidz cukup menuntaskan hafalan Juz 30 dengan bimbingan mentor." },
    { t: "Kegiatan mana yang wajib untuk santri mahasiswa?", j: "Salat berjamaah Subuh, Maghrib, dan Isya, halaqoh Al-Qur'an, serta kajian kitab. Dzuhur dan Ashar berjamaah tidak diwajibkan karena banyak santri sedang kuliah." },
    { t: "Bagaimana aturan izin keluar, HP, dan kunjungan orang tua?", j: "Jam malam pukul 22.00. Aturan HP dan jadwal kunjungan berbeda antara santri sekolah dan mahasiswa, jadi tanyakan ke admin putra atau putri sebelum mendaftar." },
    { t: "Setelah mengisi formulir, apa langkah berikutnya?", j: "Admin menghubungi nomor WhatsApp wali. Setelah itu serahkan berkas dan biaya administrasi di kantor pesantren, lalu ikut MATSABA bersama santri baru lainnya." }
];
