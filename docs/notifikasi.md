# Notifikasi jadi draf (iPhone XR, iOS 18)

iOS 18 tidak mengizinkan aplikasi membaca notifikasi app lain. Jalurnya: screenshot, dibaca teksnya di iPhone, lalu teksnya dikirim ke web app Arivo.

**Syarat:** Apps Script sudah dipasang versi baru (yang punya aksi `addText`).

## Buat Shortcut "Catat Notifikasi"
Buka app Shortcuts, tekan **+**, lalu tambahkan aksi berikut secara berurutan:

1. **Take Screenshot**
2. **Extract Text from Image** (input: Screenshot)
3. **If** (input: Text) **contains** `OTP`: di dalamnya **Show Notification** "Ada kode OTP, tidak dikirim", lalu **Stop This Shortcut**. Tutup dengan **End If**.
4. **Get Contents of URL**
   - URL: alamat web app Anda (berakhiran `/exec`)
   - Method: **POST**, Request Body: **JSON**
   - Field teks `key`: kunci sinkron Anda
   - Field teks `action`: `addText`
   - Field teks `text`: pilih variabel hasil langkah 2
5. **Get Dictionary Value**: key `added`
6. **Show Notification**: "Draf baru: (Dictionary Value)"

## Pasang ke ketuk punggung
Pengaturan > Aksesibilitas > Sentuh > Ketuk Bagian Belakang > Ketuk Dua Kali > **Catat Notifikasi**.

## Pemakaian
Tarik Pusat Notifikasi sampai notifikasinya terlihat, ketuk punggung dua kali, lalu buka Arivo dan cek draf.

## Yang perlu diketahui
- Tanggal dan jam draf mengikuti waktu Anda mengetuk, bukan waktu notifikasi. Untuk notifikasi kemarin, ubah tanggalnya di draf.
- Screenshot yang sama di hari yang sama tidak membuat draf ganda. Akibatnya, dua pembayaran yang persis sama (akun, nominal, tujuan) dari dua screenshot terpisah hanya tercatat sekali.
- Kalimat yang sudah dikenali: gaya GoPay ("Rp… sent to / paid to / received from") dan padanan Indonesianya. SeaBank dan bank lain perlu contoh asli untuk dipastikan.
- Teks seluruh layar ikut terkirim ke Google Apps Script milik Anda sendiri. Server hanya membuat draf dan tidak menyimpan teksnya.
- Shortcut berisi kunci sinkron: jangan dibagikan ke siapa pun.
