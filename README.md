# Rekap Pemakaian Bahan Mingguan

Aplikasi lokal untuk melihat dan mengekspor rekap pemakaian bahan per mesin,
dengan periode Senin sampai Minggu.

## Persyaratan

- Node.js 20.19+ (atau 22.12+)
- npm
- File CSV sumber dengan header `no_bukti,tanggal,jam,mesin,jenis,jumlah,keterangan`

Letakkan `pemakaian_bahan.csv` di folder ini sebelum menjalankan perintah impor.
File CSV sumber tidak disertakan dalam proyek ini.

## Menjalankan pertama kali

Dari PowerShell atau terminal VS Code, masuk ke folder proyek:

```powershell
cd "D:\Test Kerja\PT Prima Copper Industri\program"
npm install
npm run import -- pemakaian_bahan.csv
npm run dev
```

Buka alamat Vite yang ditampilkan di terminal (biasanya
`http://localhost:5173`). Server API berjalan di port 3001.

Impor mengosongkan dan mengganti seluruh transaksi di `data/database.sqlite`.
Jalankan kembali perintah impor setelah mengganti CSV sumber.

## Membuat laporan CSV

```powershell
npm run laporan -- pemakaian_bahan.csv laporan-mingguan.csv
```

CLI membaca sumber ke SQLite sementara (in-memory), sehingga tidak mengubah
database aplikasi web. CSV hasil memakai header
`minggu_mulai,mesin,pemakaian_ton`, tiga angka desimal, dan urutan minggu lalu
mesin.

## Pemeriksaan

```powershell
npm test
npm run typecheck
npm run --workspace client build
```

## Aturan laporan

- Transaksi sebelum jam 07:00 dihitung pada tanggal shift sebelumnya.
- Minggu laporan dimulai hari Senin.
- `AMBIL` menambah dan `RETUR` mengurangi pemakaian pada minggu transaksi.
- Baris dengan keterangan yang memuat `trial` tidak dihitung.
- Duplikat dengan `no_bukti` dan isi identik dihitung sekali. Penggunaan
  `no_bukti` yang sama dengan isi berbeda ditolak dan dilaporkan.
- Asumsi yang belum dikonfirmasi: nilai mesin M4 dicatat dalam kilogram dan
  dikonversi ke ton. Mesin lain dianggap sudah dalam ton. Ubah asumsi ini hanya
  setelah satuan sumber dikonfirmasi.
- Nilai dijumlahkan sebelum pembulatan; hasil dibulatkan sekali ke tiga desimal
  menggunakan pembulatan setengah naik.

Jika impor melaporkan baris yang ditolak, terminal menampilkan nomor baris dan
alasannya. Periksa dan perbaiki CSV sumber sebelum mengimpor ulang.
