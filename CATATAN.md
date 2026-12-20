# CATATAN — Take-Home Test Junior Full-Stack Developer

Rekap pemakaian bahan mingguan per mesin untuk Pak Dedi. Pertanyaan di bawah ditulis tanpa bisa menanyakan langsung ke Pak Dedi, jadi tiap pertanyaan saya jawab sendiri dengan dugaan terkuat dan saya catat dampaknya kalau dugaan itu salah.

---

## A. Lima pertanyaan untuk Pak Dedi

### 1. Satuan angka di mesin M4 — **paling berisiko**
**Tanya:** "Pak, angka pemakaian mesin M4 jauh lebih besar dari mesin lain. Apakah M4 dicatat dalam kilogram, sedangkan mesin lain dalam ton?"
- **Dugaan jawaban:** Ya. M4 dicatat dalam kg, mesin lain dalam ton, jadi angka M4 dibagi 1.000.
- **Dasar:** Di data, angka M4 berkisar 45–1.007, sedangkan mesin lain 0,07–1,888. Selisih sebesar itu lebih mirip beda satuan daripada beda produksi. Hasil akhir juga diminta dalam ton.
- **Kalau salah:** Seluruh angka M4 meleset 1.000 kali, dan itu muncul di semua minggu. Ini kesalahan terbesar yang mungkin terjadi, jadi aturan konversi saya buat terpisah dan mudah diganti.

### 2. Nomor bukti yang muncul dua kali
**Tanya:** "Pak, ada sembilan nomor bukti yang tercatat dua kali dengan isi persis sama. Apakah itu salah catat (ganda), atau memang dua kali ambil bahan?"
- **Dugaan jawaban:** Salah catat. Dihitung satu kali.
- **Dasar:** Nomor bukti seharusnya unik per transaksi, dan kedua barisnya sama persis (tanggal, jam, mesin, jenis, jumlah, keterangan).
- **Kalau salah:** Pemakaian sembilan transaksi itu kurang terhitung, sebesar jumlah baris kedua. Dampaknya hanya pada mesin dan minggu tempat duplikat itu berada.

### 3. Pemakaian dini hari Senin masuk minggu yang mana
**Tanya:** "Pak, bahan yang dipakai Senin jam 02.00 itu bagian dari shift 3 yang mulai Minggu malam, jadi masuk minggu yang lalu, bukan minggu baru. Betul?"
- **Dugaan jawaban:** Betul. Dihitung ke tanggal mulai shift, yaitu Minggu malam, jadi masuk minggu sebelumnya.
- **Dasar:** Pesan Pak Dedi: shift 3 jalan 23.00 sampai sebelum 07.00, dan yang lewat tengah malam dihitung ke tanggal mulai shift. Jam 07.00 tepat sudah shift berikutnya.
- **Kalau salah:** Transaksi 00.00–06.59 pada hari Senin pindah ke minggu yang salah. Hanya angka di batas minggu yang berubah, total keseluruhan tetap sama.

### 4. Tulisan TRIAL yang bercampur dengan teks lain
**Tanya:** "Pak, kalau di keterangan tertulis 'TRIAL dies baru' atau 'trial' huruf kecil, apakah tetap tidak dihitung?"
- **Dugaan jawaban:** Ya. Semua baris yang keterangannya mengandung kata TRIAL, huruf besar maupun kecil, tidak dihitung.
- **Dasar:** Pesan Pak Dedi: "yang ada tulisan TRIAL jangan dihitung". Kata "ada tulisan" berarti cukup memuat kata itu. Di data ada delapan baris TRIAL.
- **Kalau salah:** Kalau hanya yang persis "TRIAL" yang dibuang, sebagian baris uji coba ikut terhitung dan pemakaian membengkak. Kalau ternyata ada keterangan lain yang tidak boleh dihitung, angka sedikit lebih besar dari seharusnya.

### 5. RETUR yang jatuh di minggu berbeda dari pemakaian aslinya
**Tanya:** "Pak, bahan sisa yang dikembalikan ke gudang saya kurangkan di minggu dan mesin tempat pengembalian dicatat. Kalau bahannya dipakai minggu lalu tapi dikembalikan minggu ini, boleh begitu?"
- **Dugaan jawaban:** Boleh. Retur mengurangi pemakaian pada tanggal shift pencatatan retur itu sendiri, tanpa menelusuri pemakaian aslinya.
- **Dasar:** Pesan Pak Dedi: retur mengurangi pemakaian. Data hanya punya tanggal transaksi retur, tidak ada tautan ke pemakaian asalnya.
- **Kalau salah:** Angka mingguan bisa berubah, terutama minggu dengan retur besar, bahkan bisa negatif untuk satu mesin dalam satu minggu. Total gabungan semua minggu tidak berubah.

---

## B. Prompt AI yang paling menentukan

Semua prompt dikirim ke asisten AI sebagai teks persis di bawah ini.

### Prompt 1 — Analisis struktur dan anomali CSV
```
Saya sedang mengerjakan take-home test Junior Full-Stack Developer menggunakan TypeScript.

Saya memiliki file pemakaian_bahan.csv dengan kolom no_bukti, tanggal, jam, mesin, jenis, jumlah, dan keterangan.

Tolong analisis struktur data tersebut. Identifikasi data yang janggal seperti duplikasi, perbedaan skala angka, nilai kosong, serta pola transaksi yang perlu diperhatikan.

Jangan langsung mengubah atau mengasumsikan satuan data. Jelaskan temuan dan kemungkinan interpretasinya secara terpisah.
```
- **Tujuan:** Mengenali data sebelum membangun, dan memisahkan fakta dari tafsiran, terutama soal satuan.
- **Dipakai:** [ISI: temuan AI yang saya cek sendiri dan terbukti benar di data, misalnya duplikat dan skala M4]
- **Diubah:** [ISI: temuan yang saya perbaiki atau saya lengkapi setelah menghitung sendiri]
- **Ditolak:** [ISI: tebakan AI yang tidak didukung data, dan alasannya]

### Prompt 2 — Skema SQLite
```
Saya ingin membangun aplikasi menggunakan TypeScript, SQLite, React, dan Express.

Aplikasi harus menyimpan transaksi pemakaian bahan dan menghasilkan rekap berdasarkan minggu (Senin sampai Minggu) dan mesin.

Tolong rancang skema SQLite yang sederhana, jelaskan alasan setiap kolom, constraint, dan bagaimana data CSV akan dimasukkan ke database.

Utamakan desain yang mudah dipahami dan tidak overengineering.
```
- **Tujuan:** Mendapat skema yang sederhana tapi tetap menyimpan data mentah apa adanya, supaya aturan bisa diubah tanpa impor ulang.
- **Dipakai:** [ISI: kolom dan constraint yang saya pertahankan]
- **Diubah:** [ISI: kolom yang saya tambah atau hapus]
- **Ditolak:** [ISI: bagian yang terlalu rumit, misalnya tabel tambahan yang tidak perlu]

### Prompt 3 — Tanggal shift dan awal minggu
```
Bantu saya merancang fungsi TypeScript untuk menghitung tanggal shift dan tanggal awal minggu.

Aturannya:

- Shift 3 dimulai pukul 23.00.
- Shift 3 berakhir sebelum pukul 07.00.
- Transaksi pukul 00.00 sampai 06.59 menggunakan tanggal sebelumnya.
- Minggu dimulai pada hari Senin.
- RETUR mengurangi pemakaian.
- Keterangan yang mengandung TRIAL dikecualikan.

Berikan penjelasan, implementasi, dan test case untuk batas waktu 06.59, 07.00, dan 23.00.
```
- **Tujuan:** Mendapat logika tanggal dan minggu, bagian yang paling mudah salah.
- **Dipakai:** [ISI]
- **Diubah:** [ISI: misalnya penanganan zona waktu atau hari Minggu yang saya perbaiki]
- **Ditolak:** [ISI]

### Prompt 4 — Arsitektur CLI dan report service
```
Saya ingin membuat satu report service TypeScript yang dapat digunakan oleh Express API dan CLI.

CLI harus menerima input.csv dan output.csv, lalu menghasilkan rekap dengan format minggu_mulai,mesin,pemakaian_ton.

Tolong usulkan arsitektur dan implementasinya agar logika perhitungan tidak diduplikasi antara backend dan CLI.
```
- **Tujuan:** Satu logika perhitungan dipakai oleh halaman React dan CLI, supaya angkanya pasti sama.
- **Dipakai:** [ISI]
- **Diubah:** [ISI: misalnya format keluaran persis tiga angka desimal dan urutan]
- **Ditolak:** [ISI]

### Prompt 5 — Test perhitungan
```
Bantu saya membuat test case untuk aplikasi rekap pemakaian bahan mingguan.

Fokus pada:

- Shift melewati tengah malam.
- Pergantian minggu pada hari Senin.
- RETUR.
- TRIAL.
- Nomor bukti duplikat.
- Konversi satuan.
- Pembulatan tiga angka desimal.
- Konsistensi hasil React dan CLI.

Berikan skenario input dan hasil yang diharapkan. Jangan menganggap aturan satuan yang belum dikonfirmasi sebagai fakta.
```
- **Tujuan:** Menguji angka sebelum diserahkan.
- **Dipakai:** [ISI]
- **Diubah:** [ISI: hasil yang saya hitung ulang sendiri]
- **Ditolak:** [ISI: kesalahan AI yang saya temukan, ini juga bahan untuk video 2]

---

## C. Kejanggalan di data dan penanganannya

| # | Temuan | Penanganan |
|---|--------|------------|
| 1 | Sembilan nomor bukti muncul dua kali dengan isi identik. | Dibuang satu, dihitung sekali. Kalau nomor sama tapi isinya berbeda, tidak dibuang dan dicatat sebagai peringatan. |
| 2 | Angka `jumlah` mesin M4 berbeda skala dari mesin lain (45–1.007 vs 0,07–1,888). | Diasumsikan kg, dibagi 1.000 menjadi ton. Ini asumsi yang belum dikonfirmasi (pertanyaan 1). |
| 3 | Delapan transaksi memuat kata TRIAL di keterangan. | Dikecualikan, tidak peduli huruf besar atau kecil. |
| 4 | Ada transaksi pukul 00.00–06.59. | Tanggal dimundurkan satu hari ke tanggal mulai shift 3, lalu dicari Senin dari tanggal itu. Jam 07.00 tidak dimundurkan. |

[ISI: kejanggalan lain yang saya temukan saat menjalankan, misalnya nilai kosong atau format jam]

---

## D. Yang sengaja tidak saya bangun

- **Login, peran, dan hak akses** — tidak diminta, dan alat ini dipakai satu orang.
- **Deployment** — tidak diminta. Alat cukup dijalankan dari repo.
- **Dasbor analitik** — Pak Dedi minta rekap mingguan per mesin, bukan grafik.
- **Tambah atau ubah transaksi manual** — sumber datanya file CSV, bukan input tangan.
- **Manajemen mesin** — daftar mesin cukup diambil dari data.
- **Ekspor Excel** — keluaran yang diminta hanya CSV.
- **Penyimpanan laporan lama** — tidak dibangun. Untuk video 4, cara menjaga laporan minggu lama tetap sama cukup dijelaskan lisan.

Alasannya: menjaga pekerjaan tetap sesuai kebutuhan Pak Dedi dalam batas waktu empat jam.
