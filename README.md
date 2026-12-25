# Arivo

Aplikasi pencatatan keuangan pribadi: web statis (tanpa build), data di browser, sinkron opsional ke Google Sheets milik sendiri, dan draf otomatis dari email bank. Rincian API ada di [docs/API.md](docs/API.md).

## Fitur
| Bagian | Isi |
|---|---|
| Beranda | Ringkasan dan insight periode berjalan |
| Catat (+) | Keluar, Masuk, Tabung, Transfer, Sesuaikan saldo; biaya admin; saran dari riwayat |
| Tombol cepat | KRL, LRT, parkir stasiun dibayar e-Money, bisa diurungkan |
| Impor screenshot | Riwayat GoPay dan e-Money (Livin'), dibaca di perangkat |
| Tempel teks | Isi form dari teks notifikasi atau screenshot |
| Draf email bank | BTN dan BNI, dicek dulu baru disimpan |
| Tagihan | Sekali atau bulanan, tombol Bayar, pengingat Google Calendar |
| Anggaran dan target | Total, per kelompok, per kategori, target tabungan |
| Laporan | Per periode gajian (default tanggal 30) atau bulan kalender |
| Impor dan ekspor | CSV, Excel, cadangan JSON |
| Tampilan | Tema gelap dan terang, sembunyikan nominal, logo bank/merchant sendiri |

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
| apps-script/Code.gs | API dan pembaca email (dipasang di Google, bukan di web) |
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
7. Di aplikasi: Beranda > **Sinkron Google Sheets & email bank**, isi alamat dan kunci.

Sinkron berjalan saat aplikasi dibuka, saat kembali ke aplikasi, beberapa detik setelah perubahan, dan lewat tombol. Email diperiksa otomatis tiap jam.

Setelah `Code.gs` diperbarui: Deploy > Manage deployments > edit > Version: New version (alamat tetap).

## Pasang: web (GitHub Pages)
Unggah semua berkas ke repo, lalu Settings > Pages > Deploy from a branch. Di iPhone/iPad: buka di Safari > Bagikan > Tambah ke Layar Utama.
Pratinjau di claude.ai tidak bisa menyambung ke Google Sheets; sinkron hanya jalan di halaman yang sudah di-deploy.

## Keamanan dan privasi
- Repo hanya berisi kode. Jangan unggah data transaksi, cadangan JSON, berkas `data-*.js`, alamat web app, atau kunci.
- Web app bisa dipanggil siapa saja yang tahu alamatnya, tetapi semua data butuh kunci. Kunci bocor: hapus `KUNCI` di Script Properties, jalankan `setup` lagi, isi kunci baru di aplikasi.
- Skrip hanya memproses email dari alamat bank yang terdaftar. Yang disimpan: tanggal, jam, nominal, nama lawan transaksi, keterangan, dan ID email. Isi email, nomor rekening, dan OTP tidak disimpan.
- Alamat pengirim bisa dipalsukan, karena itu email hanya menjadi draf yang harus Anda setujui.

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

## Batasan
- GoPay dan ShopeePay tidak mengirim email per transaksi: pakai screenshot atau catat manual.
- Bila dua perangkat mengubah transaksi yang sama sebelum sinkron, yang sinkron terakhir menang.
- Logo merchant dan pilihan tampilan tidak ikut sinkron.
