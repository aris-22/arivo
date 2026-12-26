# Arivo

**Versi 1.5.1** · 26 Des 2026 · [Riwayat perubahan](CHANGELOG.md)

Aplikasi pencatatan keuangan pribadi: web statis (tanpa build), data di browser, sinkron opsional ke Google Sheets milik sendiri, dan draf otomatis dari email bank. Dokumen: [Panduan pengguna](docs/PANDUAN.md) · [Operasional](docs/OPERASIONAL.md) · [API](docs/API.md) · [Notifikasi iPhone](docs/notifikasi.md).

**Alamat aplikasi:** https://aris-22.github.io/arivo/

## Mulai pakai di perangkat baru
1. Buka alamat di atas. Di iPhone/iPad: Safari > Bagikan > Tambah ke Layar Utama.
2. **Home** > **Sinkron Google Sheets & email bank**.
3. Isi alamat web app (Apps Script > Deploy > Manage deployments) dan kunci API (Project Settings > Script Properties > `KUNCI`).
4. **Simpan dan sinkronkan**. Sambungan disimpan per perangkat.

## Status pemasangan (26 Des 2026)
- Kode: repo `aris-22/arivo`, terbit lewat GitHub Pages dari branch `main`.
- Data: Google Sheet **Arivo** di folder Drive **Arivo**, dengan proyek Apps Script menempel pada sheet itu.
- Web app di-deploy versi 5; pemicu `scanEmail` (tiap jam) dan `laporanBulanan` (tanggal 1) aktif.
- Sinkron, Shortcut iPhone, dan mode offline sudah berjalan di iPhone.

## Fitur
| Bagian | Isi |
|---|---|
| Home | Ringkasan dan insight periode berjalan |
| Catat (+) | Keluar, Masuk, Tabung, Transfer, Sesuaikan saldo; biaya admin; saran dari riwayat |
| Tombol cepat | KRL, LRT, parkir stasiun dibayar e-Money, bisa diurungkan |
| Impor screenshot | Riwayat GoPay dan e-Money (Livin'), dibaca di perangkat |
| Tempel teks | Isi form dari teks notifikasi atau screenshot |
| Draf email bank | BTN dan BNI, dicek dulu baru disimpan |
| Bills | Sekali atau bulanan, tombol Bayar, pengingat Google Calendar |
| Budget | Total, per kelompok, per kategori, target tabungan |
| Reports | Per periode gajian (default tanggal 30) atau bulan kalender |
| Impor dan ekspor | CSV, Excel, cadangan JSON |
| History | Filter lengkap dan ekspor |
| Assets | Kekayaan bersih, harga pasar otomatis |
| Cek saldo | Saldo sebenarnya per akun, selisih menjadi penyesuaian |
| Shortcut iPhone | Notifikasi GoPay menjadi draf |
| Laporan bulanan | PDF ke email dan folder Drive Arivo/Laporan |
| Cadangan mingguan | JSON di folder Drive Arivo/Cadangan |
| Offline | Bisa mencatat tanpa internet |
| Tampilan | Tema gelap dan terang, sembunyikan nominal, logo bank/merchant sendiri |

Menu dan judul halaman memakai bahasa Inggris; tombol, isian, dan penjelasan berbahasa Indonesia.

## Susunan berkas
| Berkas | Tugas |
|---|---|
| index.html, shell.js, ux.js, brand.js | Tampilan dan navigasi |
| app.js | Data lokal, form, sinkron, inisialisasi |
| ledger.js | Saldo, periode, angka |
| home.js, insights.js, charts.js, plan.js, manage.js | Beranda, laporan, anggaran, kelola akun/kategori |
| parse.js, import.js, gopay.js, livin.js | Teks dan screenshot menjadi draf |
| io.js | Impor dan ekspor |
| sync.js | Sinkron dengan Google Sheets |
| sw.js, manifest.webmanifest | Offline dan pembaruan versi |
| assets.js, prices.js | Menu Assets dan harga pasar |
| report.js | Laporan PDF dari menu Reports |
| check.js, phone.js | Cek saldo mingguan, panduan Shortcut |
| apps-script/Code.gs | API dan pembaca email (dipasang di Google, bukan di web) |
| apps-script/Laporan.gs | Laporan bulanan (dipasang di Google) |
| apps-script/Cadangan.gs | Cadangan mingguan ke Drive (dipasang di Google) |
| vendor/ | Pembaca teks Tesseract |

## Data di perangkat
localStorage `bukukas` berisi `accounts`, `categories`, `transactions`, `bills`, `budgets`, `goals`.
Transaksi: `id, date (YYYY-MM-DD), type (expense|income|transfer|adjust|save), account_id, to_account_id, category_id, vendor, note, amount (rupiah bulat), tags, bill_id, bill_month, goal_id, source, merchant`.
Aturan hitung: transfer memindahkan saldo dan bukan pengeluaran; `save` (tabungan) tidak dihitung pengeluaran; `adjust` boleh negatif. Saldo akun = saldo awal + semua mutasi.

## Pasang: Google Sheets dan email (sekali saja)
1. Di Google Drive, buat spreadsheet kosong bernama **Arivo**, memakai akun Gmail yang menerima email bank.
2. Menu Extensions > Apps Script. Ganti isi `Code.gs` dengan `apps-script/Code.gs`, simpan.
3. Project Settings: set Time zone ke (GMT+07:00) Jakarta.
4. Pilih fungsi `setup`, klik Run, setujui izin (baca Gmail, ubah spreadsheet ini, jalan berkala).
5. Buka Execution log, salin **kunci API**.
6. Deploy > New deployment > Web app. Execute as: **Me**. Who has access: **Anyone**. Salin alamat `/exec`.
7. Di aplikasi: Home > **Sinkron Google Sheets & email bank**, isi alamat dan kunci.

Sinkron berjalan saat aplikasi dibuka, saat kembali ke aplikasi, beberapa detik setelah perubahan, dan lewat tombol. Email diperiksa otomatis tiap jam.

Setelah `Code.gs` diperbarui: Deploy > Manage deployments > edit > Version: New version (alamat tetap).

Jika muncul peringatan "aplikasi belum diverifikasi" saat memberi izin: itu skrip milik sendiri; pilih Lanjutan.

## Pasang: web (GitHub Pages)
Unggah semua berkas ke repo publik, lalu Settings > Pages > Deploy from a branch > `main` / root.

## Memperbarui
- **Tampilan/aplikasi:** naikkan `VERSI` di `sw.js` dan nomor versi di Settings, lalu push ke `main`; GitHub Pages terbit ulang sendiri dalam beberapa menit, lalu muat ulang aplikasi.
- **Skrip:** tempel `Code.gs` baru di Apps Script, lalu Deploy versi baru (lihat di atas). Data tidak berubah.
Pratinjau di claude.ai tidak bisa menyambung ke Google Sheets; sinkron hanya jalan di halaman yang sudah di-deploy.

## Keamanan dan privasi
- Repo hanya berisi kode. Jangan unggah data transaksi, cadangan JSON, berkas `data-*.js`, alamat web app, atau kunci.
- Web app bisa dipanggil siapa saja yang tahu alamatnya, tetapi semua data butuh kunci. Kunci bocor: hapus `KUNCI` di Script Properties, jalankan `setup` lagi, isi kunci baru di aplikasi.
- Skrip hanya memproses email dari alamat bank yang terdaftar. Yang disimpan: tanggal, jam, nominal, nama lawan transaksi, keterangan, dan ID email. Isi email, nomor rekening, dan OTP tidak disimpan.
- Alamat pengirim bisa dipalsukan, karena itu email hanya menjadi draf yang harus Anda setujui.

- Semua halaman di `aris-22.github.io` berbagi penyimpanan browser yang sama. Situs Pages lain milik akun ini bisa membaca data dan kunci Arivo, jadi jangan pasang skrip pihak ketiga di situs tersebut.
- Aktifkan 2FA GitHub: siapa pun yang bisa mengubah repo bisa mengubah aplikasi yang memegang kunci.

## Email bank
| Email | Menjadi |
|---|---|
| BTN QR Merchant | Pengeluaran |
| BTN Transfer masuk | Pemasukan |
| BTN Pembelian/Pembayaran | Pengeluaran (biaya admin terpisah); top up GoPay menjadi transfer |
| BTN Transfer sesama BTN | Pengeluaran, kategori dicek |
| BNI (BI-FAST berhasil) | Pemasukan; digabung dengan email BTN bila nominal sama dalam 10 menit |

- Kategori: riwayat merchant yang sama dulu, lalu tab `aturan` (kata kunci regex, vendor, kategori; `@waktu` = Breakfast/Lunch/Dinner). Baris paling bawah menang.
- Tanggal mulai baca email ada di Script Property `MULAI` (diisi hari pemasangan). Jangan dimundurkan ke masa yang sudah dipindah lewat impor, nanti ganda.
- Skrip melihat email 14 hari terakhir.
- Jenis email BTN baru yang punya tanggal dan nominal tetap masuk sebagai draf bertanda "cek semuanya".

**Menambah bank:** tambah satu baris di `BANKS` (alamat pengirim dan fungsi parser) di `Code.gs`, fungsi parser mengembalikan daftar draf seperti `parseBni_`, lalu deploy versi baru.

## Masalah umum
| Gejala | Periksa |
|---|---|
| Sinkron gagal | Alamat berakhiran `/exec`, kunci sama persis, akses web app **Anyone** |
| Draf email tidak muncul | Email bertanggal setelah `MULAI`; tekan **Periksa email bank sekarang**; lihat Apps Script > Executions |
| Perubahan aplikasi belum tampak | Tunggu build Pages, lalu muat ulang |

## Mencatat lewat asisten
Skill Claude `arivo` mencatat transaksi sebagai draf di Google Sheet (bila sudah disimpan di akun Claude). Tidak memerlukan kunci API.

## Versi dokumen
Penomoran `MAJOR.MINOR.PATCH`: MAJOR bila format data atau API tidak kompatibel, MINOR untuk fitur baru, PATCH untuk perbaikan. Setiap perubahan dicatat di [CHANGELOG.md](CHANGELOG.md).

## Batasan
- GoPay dan ShopeePay tidak mengirim email per transaksi: pakai screenshot atau catat manual.
- Bila dua perangkat mengubah transaksi yang sama sebelum sinkron, yang sinkron terakhir menang.
- Logo ikut sinkron lewat tab `pengaturan`; pilihan tampilan tidak.
