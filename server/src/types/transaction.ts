export interface Transaction {
  no_bukti: string;
  tanggal: string;
  jam: string;
  mesin: string;
  jenis: string;
  jumlah: number;
  keterangan: string | null;
}
